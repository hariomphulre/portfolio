export type RatingChange = {
  contestId: number;
  contestName: string;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
};

export type CodeforcesProfile = {
  handle: string;
  rank: string | null;
  maxRank: string | null;
  maxRating: number | null;
  ratedContests: number;
  problemsSolved: number;
  history: RatingChange[];
  fetchedAt: string;
};

type User = { handle: string; rank?: string; maxRank?: string; maxRating?: number };
type Submission = {
  verdict?: string;
  contestId?: number;
  problem: { contestId?: number; problemsetName?: string; index: string; name: string };
};

let requestQueue: Promise<unknown> = Promise.resolve();
let lastRequestStarted = 0;

// Codeforces permits one public API request every two seconds.
export function codeforcesRequest<T>(method: string, params: Record<string, string>): Promise<T> {
  const operation = requestQueue.then(async () => {
    const wait = Math.max(0, 2100 - (Date.now() - lastRequestStarted));
    if (wait) await new Promise<void>(resolve => setTimeout(resolve, wait));
    const url = new URL('https://codeforces.com/api/' + method);
    url.search = new URLSearchParams({ ...params, lang: 'en' }).toString();
    lastRequestStarted = Date.now();
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Codeforces returned HTTP ' + response.status);
    const payload = await response.json() as { status: string; comment?: string; result?: T };
    if (payload.status !== 'OK' || payload.result === undefined) {
      throw new Error(payload.comment || 'Codeforces data unavailable');
    }
    return payload.result;
  });
  requestQueue = operation.catch(() => undefined);
  return operation;
}

export async function fetchCodeforcesProfile(handle: string): Promise<CodeforcesProfile> {
  const users = await codeforcesRequest<User[]>('user.info', { handles: handle });
  const user = users[0];
  if (!user) throw new Error('Codeforces user not found');
  const history = await codeforcesRequest<RatingChange[]>('user.rating', { handle: user.handle });
  const solved = new Set<string>();
  const pageSize = 1000;
  for (let from = 1; ; ) {
    const submissions = await codeforcesRequest<Submission[]>('user.status', {
      handle: user.handle, from: String(from), count: String(pageSize),
    });
    for (const submission of submissions) {
      if (submission.verdict !== 'OK' || !submission.problem) continue;
      const problem = submission.problem;
      const contest = problem.contestId ?? submission.contestId;
      const group = contest != null ? 'contest:' + contest : 'set:' + (problem.problemsetName ?? '');
      solved.add(group + ':' + problem.index);
    }
    if (submissions.length < pageSize) break;
    from += submissions.length;
  }
  history.sort((a, b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds);
  return {
    handle: user.handle,
    rank: user.rank ?? null,
    maxRank: user.maxRank ?? null,
    maxRating: user.maxRating ?? null,
    ratedContests: history.length,
    problemsSolved: solved.size,
    history,
    fetchedAt: new Date().toISOString(),
  };
}
