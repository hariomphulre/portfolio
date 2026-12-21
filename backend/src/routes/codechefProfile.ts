import { Router } from 'express';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { fetchCodeChefProfile, type CodeChefProfile } from '../services/codechef';
import { logger } from '../utils/logger';

const router = Router();
const handle = 'hariom_phulre';
const key = 'portfolio:codechef-profile:v1:' + handle.toLowerCase();
const refreshAfter = 15 * 60 * 1000;
const redisTtl = 60 * 60;
let memory: CodeChefProfile | null = null;
let refresh: Promise<void> | null = null;
let retryAfter = 0;

async function readSaved(): Promise<CodeChefProfile | null> {
  try {
    if (redis.status === 'ready') {
      const value = await redis.get(key);
      if (value) return JSON.parse(value) as CodeChefProfile;
    }
  } catch (error) {
    logger.warn({ err: error }, 'Unable to read CodeChef cache');
  }
  try {
    const result = await db.query<{ stats: CodeChefProfile }>(
      'SELECT stats FROM coding_profile_stats WHERE cache_key = $1', [key],
    );
    if (result.rows[0]?.stats) {
      const saved = result.rows[0].stats;
      if (redis.status === 'ready') {
        void redis.set(key, JSON.stringify(saved), 'EX', redisTtl)
          .catch((error: unknown) => logger.warn({ err: error }, 'Unable to warm CodeChef cache'));
      }
      return saved;
    }
  } catch (error) {
    logger.warn({ err: error }, 'Unable to read saved CodeChef profile');
  }
  return memory;
}

async function update() {
  const profile = await fetchCodeChefProfile(handle);
  memory = profile;
  const writes = await Promise.allSettled([
    db.query(
      `INSERT INTO coding_profile_stats (cache_key, stats, fetched_at)
       VALUES ($1, $2::jsonb, $3::timestamptz)
       ON CONFLICT (cache_key) DO UPDATE SET stats = EXCLUDED.stats,
       fetched_at = EXCLUDED.fetched_at, updated_at = NOW()`,
      [key, JSON.stringify(profile), profile.fetchedAt],
    ),
    redis.status === 'ready' ? redis.set(key, JSON.stringify(profile), 'EX', redisTtl) : Promise.resolve(),
  ]);
  for (const write of writes) {
    if (write.status === 'rejected') logger.warn({ err: write.reason }, 'Unable to save CodeChef profile');
  }
}

router.get('/', async (_request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  const profile = await readSaved();
  if (profile) memory = profile;
  const timestamp = profile ? Date.parse(profile.fetchedAt) : 0;
  if ((!Number.isFinite(timestamp) || Date.now() - timestamp >= refreshAfter) && !refresh && Date.now() >= retryAfter) {
    refresh = update().catch((error: unknown) => {
      retryAfter = Date.now() + 60000;
      logger.warn({ err: error }, 'Unable to refresh CodeChef profile');
    }).finally(() => { refresh = null; });
  }
  response.json({ profile, refreshing: Boolean(refresh) });
});

export default router;
