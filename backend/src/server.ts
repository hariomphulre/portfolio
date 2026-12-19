import type { Server } from 'node:http';
import { app } from './app';
import { db } from './config/db';
import { env } from './config/env';
import { redis } from './config/redis';
import { logger } from './utils/logger';

let server: Server | undefined;
let isShuttingDown = false;

async function start() {
  // Fail fast rather than accepting traffic while a required service is down.
  await Promise.all([db.query('SELECT 1'), redis.connect()]);
  server = app.listen(env.PORT, '0.0.0.0', () => {
    logger.info({ port: env.PORT }, 'Portfolio API listening');
  });
}

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info({ signal }, 'Graceful shutdown started');

  const forceExit = setTimeout(() => {
    logger.error('Graceful shutdown timed out');
    process.exit(1);
  }, 12_000);
  forceExit.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => error ? reject(error) : resolve());
      });
    }
    await Promise.allSettled([db.end(), redis.quit()]);
    clearTimeout(forceExit);
    logger.info('Graceful shutdown complete');
    process.exit(0);
  } catch (error) {
    logger.error({ err: error }, 'Error during shutdown');
    process.exit(1);
  }
}

void start().catch(async (error: unknown) => {
  logger.fatal({ err: error }, 'Portfolio API failed to start');
  await Promise.allSettled([db.end(), redis.disconnect()]);
  process.exit(1);
});

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, 'Unhandled promise rejection');
  void shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  logger.fatal({ err: error }, 'Uncaught exception');
  void shutdown('uncaughtException');
});
