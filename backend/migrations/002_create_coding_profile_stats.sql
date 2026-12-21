CREATE TABLE IF NOT EXISTS coding_profile_stats (
  cache_key TEXT PRIMARY KEY,
  stats JSONB NOT NULL CHECK (jsonb_typeof(stats) = 'object'),
  fetched_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS coding_profile_stats_fetched_at_idx
  ON coding_profile_stats (fetched_at DESC);
