import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';
import { fetchCodeChefProfile } from '../services/codechef';
import { codeforcesRequest, type RatingChange } from '../services/codeforces';

const router = Router();
const REDIS_TTL_SECONDS = 3_600;
const REFRESH_INTERVAL_MS = 60_000;
const DATABASE_RETRY_DELAY_MS = 10_000;
const handleSchema = z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9_.-]+$/);
const handlesSchema = z.object({
  leetcode: handleSchema,
  codeforces: handleSchema,
  codechef: handleSchema,
});
let localCache: { key: string; stats: CodingStats } | null = null;
const refreshesInFlight = new Set<string>();
let databaseUnavailableUntil = 0;

type LeetCodeResponse = {
  errors?: Array<{ message?: string }>;
  data?: {
    userContestRanking?: {
      rating?: number | null;
      topPercentage?: number | null;
      badge?: { name?: string | null } | null;
    } | null;
    userContestRankingHistory?: Array<{ attended?: boolean; rating?: number | null }> | null;
  };
};

type CodeforcesResponse = {
  status?: string;
  comment?: string;
  result?: Array<{
    rating?: number;
    maxRating?: number;
    rank?: string;
    maxRank?: string;
  }>;
};

type CodingStats = {
  fetchedAt: string;
  leetcode: {
    rating: number | null;
    maxRating: number | null;
    topPercentage: number | null;
    badge: string | null;
  } | null;
  codeforces: {
    rating: number | null;
    maxRating: number | null;
    rank: string | null;
    maxRank: string | null;
    history?: number[];
  } | null;
  codechef: {
    rating: number | null;
    maxRating: number | null;
    stars: number | null;
    starsColor: string | null;
    globalRank: number | null;
    countryRank: number | null;
  } | null;
};

type CodingStatsResponse = {
  stats: CodingStats | null;
  refreshing: boolean;
};

const leetCodeQuery = `
  query userContestRankingInfo($username: String!) {
    userContestRanking(username: $username) {
      rating
      topPercentage
      badge { name }
    }
    userContestRankingHistory(username: $username) {
      attended
      rating
    }
  }
`;

function finiteNumber(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

async function fetchLeetCode(handle: string): Promise<NonNullable<CodingStats['leetcode']>> {
  const response = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://leetcode.com',
      Referer: `https://leetcode.com/${encodeURIComponent(handle)}/`,
      'User-Agent': 'Mozilla/5.0 (compatible; HariomPortfolio/1.0)',
    },
    body: JSON.stringify({ query: leetCodeQuery, variables: { username: handle } }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`LeetCode returned HTTP ${response.status}`);

  const payload = await response.json() as LeetCodeResponse;
  if (payload.errors?.length || !payload.data) throw new Error('LeetCode did not return public contest data');

  const ranking = payload.data.userContestRanking;
  const ratings = (payload.data.userContestRankingHistory ?? [])
    .filter((contest) => contest.attended)
    .map((contest) => finiteNumber(contest.rating))
    .filter((rating): rating is number => rating !== null);
  const currentRating = finiteNumber(ranking?.rating);
  if (currentRating !== null) ratings.push(currentRating);

  return {
    rating: currentRating,
    maxRating: ratings.length ? Math.max(...ratings) : null,
    topPercentage: finiteNumber(ranking?.topPercentage),
    badge: ranking?.badge?.name?.trim() || null,
  };
}

async function fetchCodeforces(handle: string): Promise<NonNullable<CodingStats['codeforces']>> {
  const users = await codeforcesRequest<NonNullable<CodeforcesResponse['result']>>('user.info', { handles: handle });
  const user = users[0];
  if (!user) throw new Error('Codeforces user was not found');
  let history: number[] = [];
  try {
    const changes = await codeforcesRequest<RatingChange[]>('user.rating', { handle });
    history = changes.map(change => change.newRating).filter(Number.isFinite);
  } catch {
    // Keep the profile available if its history cannot be fetched.
  }
  return {
    history,
    rating: user.rating ?? null,
    maxRating: user.maxRating ?? null,
    rank: user.rank ?? null,
    maxRank: user.maxRank ?? null,
  };
}


async function safelyFetch<T>(platform: string, fetchStats: () => Promise<T>): Promise<T | null> {
  try {
    return await fetchStats();
  } catch (error) {
    logger.warn({ platform, err: error }, 'Unable to refresh competitive profile stats');
    return null;
  }
}

function statsAreFresh(stats: CodingStats): boolean {
  const fetchedAt = Date.parse(stats.fetchedAt);
  return Number.isFinite(fetchedAt) && Date.now() - fetchedAt < REFRESH_INTERVAL_MS;
}

async function ensureRedisReady(): Promise<boolean> {
  if (redis.status === 'ready') return true;
  if (redis.status === 'end') {
    try {
      await redis.connect();
    } catch {
      return false;
    }
  }
  return isRedisReady();
}

function isRedisReady(): boolean {
  return redis.status === 'ready';
}

async function readRedisStats(cacheKey: string): Promise<string | null> {
  return await ensureRedisReady() ? redis.get(cacheKey) : null;
}

async function readCachedStats(cacheKey: string): Promise<CodingStats | null> {
  const databaseQuery = Date.now() < databaseUnavailableUntil
    ? Promise.resolve(null)
    : db.query<{ stats: CodingStats }>(
        'SELECT stats FROM coding_profile_stats WHERE cache_key = $1',
        [cacheKey],
      );
  const [databaseResult, redisResult] = await Promise.allSettled([
    databaseQuery,
    readRedisStats(cacheKey),
  ]);

  if (databaseResult.status === 'fulfilled' && databaseResult.value) {
    databaseUnavailableUntil = 0;
    const databaseStats = databaseResult.value.rows[0]?.stats;
    if (databaseStats && typeof databaseStats === 'object') {
      localCache = { key: cacheKey, stats: databaseStats };
      return databaseStats;
    }
  } else {
    if (databaseResult.status === 'rejected') {
      databaseUnavailableUntil = Date.now() + DATABASE_RETRY_DELAY_MS;
      logger.warn({ err: databaseResult.reason }, 'Unable to read saved competitive profile stats');
    }
  }

  if (redisResult.status === 'fulfilled' && redisResult.value) {
    try {
      const redisStats = JSON.parse(redisResult.value) as CodingStats;
      if (redisStats && typeof redisStats === 'object' && typeof redisStats.fetchedAt === 'string') {
        localCache = { key: cacheKey, stats: redisStats };
        return redisStats;
      }
      await redis.del(cacheKey).catch(() => undefined);
    } catch {
      await redis.del(cacheKey).catch(() => undefined);
    }
  } else if (redisResult.status === 'rejected') {
    logger.warn({ err: redisResult.reason }, 'Unable to read Redis competitive profile cache');
  }

  return localCache?.key === cacheKey ? localCache.stats : null;
}

async function refreshAndStore(cacheKey: string, handles: z.infer<typeof handlesSchema>, previous: CodingStats | null) {
  const [leetcode, codeforces, codechef] = await Promise.all([
    safelyFetch('leetcode', () => fetchLeetCode(handles.leetcode)),
    safelyFetch('codeforces', () => fetchCodeforces(handles.codeforces)),
    safelyFetch('codechef', () => fetchCodeChefProfile(handles.codechef)),
  ]);
  const stats: CodingStats = {
    fetchedAt: new Date().toISOString(),
    leetcode: leetcode ?? previous?.leetcode ?? null,
    codeforces: codeforces ?? previous?.codeforces ?? null,
    codechef: codechef ?? previous?.codechef ?? null,
  };

  localCache = { key: cacheKey, stats };
  const writes = await Promise.allSettled([
    db.query(
      `INSERT INTO coding_profile_stats (cache_key, stats, fetched_at)
       VALUES ($1, $2::jsonb, $3::timestamptz)
       ON CONFLICT (cache_key) DO UPDATE
       SET stats = EXCLUDED.stats, fetched_at = EXCLUDED.fetched_at, updated_at = NOW()`,
      [cacheKey, JSON.stringify(stats), stats.fetchedAt],
    ),
    ensureRedisReady().then((ready) => ready
      ? redis.set(cacheKey, JSON.stringify(stats), 'EX', REDIS_TTL_SECONDS)
      : 'skipped'),
  ]);

  for (const [index, result] of writes.entries()) {
    if (result.status === 'rejected') {
      if (index === 0) databaseUnavailableUntil = Date.now() + DATABASE_RETRY_DELAY_MS;
      logger.warn({ store: index === 0 ? 'postgres' : 'redis', err: result.reason }, 'Unable to persist competitive profile stats');
    }
  }
}

function scheduleRefresh(cacheKey: string, handles: z.infer<typeof handlesSchema>, previous: CodingStats | null) {
  if (refreshesInFlight.has(cacheKey)) return;
  refreshesInFlight.add(cacheKey);
  void refreshAndStore(cacheKey, handles, previous)
    .catch((error: unknown) => logger.error({ err: error }, 'Competitive profile refresh failed'))
    .finally(() => refreshesInFlight.delete(cacheKey));
}

router.get('/', async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  const parsed = handlesSchema.safeParse(request.query);
  if (!parsed.success) {
    response.status(400).json({ error: 'Valid public profile handles are required.' });
    return;
  }

  const handles = parsed.data;
  const cacheKey = `portfolio:coding-stats:v2:${handles.leetcode}:${handles.codeforces}:${handles.codechef}`;
  try {
    const stats = await readCachedStats(cacheKey);
    if (!stats || !statsAreFresh(stats)) scheduleRefresh(cacheKey, handles, stats);
    const result: CodingStatsResponse = {
      stats,
      refreshing: refreshesInFlight.has(cacheKey),
    };
    response.json(result);
  } catch (error) {
    logger.error({ err: error }, 'Unable to load competitive profile stats');
    scheduleRefresh(cacheKey, handles, localCache?.key === cacheKey ? localCache.stats : null);
    response.json({
      stats: localCache?.key === cacheKey ? localCache.stats : null,
      refreshing: true,
    } satisfies CodingStatsResponse);
  }
});

export default router;
