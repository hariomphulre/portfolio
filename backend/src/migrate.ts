import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { db } from './config/db';
import { logger } from './utils/logger';

async function migrate() {
  const migrationPath = resolve(process.cwd(), 'migrations/001_create_contact_messages.sql');
  const sql = await readFile(migrationPath, 'utf8');
  await db.query(sql);
  logger.info('Database migrations completed');
}

migrate()
  .catch((error) => {
    logger.error({ err: error }, 'Database migration failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.end();
  });
