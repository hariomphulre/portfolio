const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  website: string;
};

export type CodingProfileStats = {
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

export type CodingProfileStatsResponse = {
  stats: CodingProfileStats | null;
  refreshing: boolean;
};

export type CodingProfileHandles = {
  leetcode: string;
  codeforces: string;
  codechef: string;
};

export async function fetchCodingProfileStats(handles: CodingProfileHandles): Promise<CodingProfileStatsResponse> {
  const query = new URLSearchParams(handles);
  const response = await fetch(`${API_BASE}/coding-stats?${query}`, {
    signal: AbortSignal.timeout(12_000),
  });

  if (!response.ok) throw new Error('Live coding profile stats are unavailable.');
  return response.json() as Promise<CodingProfileStatsResponse>;
}

export async function sendContactMessage(payload: ContactPayload): Promise<void> {
  const response = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000),
  });

  if (response.ok) return;

  if (response.status === 429) {
    throw new Error('Too many messages were sent from this network. Please try again later.');
  }

  if (response.status === 400) {
    throw new Error('Please check your details and try again.');
  }

  throw new Error('The message could not be sent right now. Please try again later.');
}
