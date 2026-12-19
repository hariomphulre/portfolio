import { Pool } from 'pg';
import { env } from './env';
import { logger } from '../utils/logger';

export const db = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  statement_timeout: 8_000,
  application_name: 'hariom-portfolio-api',
});

db.on('error', (error) => {
  logger.error({ err: error }, 'Unexpected idle PostgreSQL client error');
});
