import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { db } from './config/db';
import { logger } from './utils/logger';

async function migrate() {
  const migrationDirectory = resolve(process.cwd(), 'migrations');
  const migrationFiles = (await readdir(migrationDirectory))
    .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
    .sort();

  for (const file of migrationFiles) {
    const sql = await readFile(resolve(migrationDirectory, file), 'utf8');
    await db.query(sql);
    logger.info({ migration: file }, 'Database migration completed');
  }
}

migrate()
  .catch((error) => {
    logger.error({ err: error }, 'Database migration failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.end();
  });
