import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { z } from 'zod';

// Local development reads the repository-level .env. Compose injects env vars
// directly, so the missing file inside the container is harmless.
const localEnvPath = process.env.ENV_FILE || '../.env';
if (existsSync(localEnvPath)) dotenv.config({ path: localEnvPath });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  LOG_LEVEL: z.string().default('info'),
  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
  DB_NAME: z.string().min(1).default('portfolio'),
  DB_USER: z.string().min(1).default('portfolio'),
  DB_PASSWORD: z.string().min(1).default('change-this-local-only'),
  REDIS_URL: z.string().url().default('redis://127.0.0.1:6379'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Do not print secrets or raw environment values in startup errors.
  throw new Error(`Invalid environment configuration: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
}

if (parsed.data.NODE_ENV === 'production' && parsed.data.DB_PASSWORD === 'change-this-local-only') {
  throw new Error('DB_PASSWORD must be changed before running in production.');
}

export const env = parsed.data;
