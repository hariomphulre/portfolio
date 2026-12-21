import type { Server } from 'node:http';
import { app } from './app';
import { db } from './config/db';
import { env } from './config/env';
import { redis } from './config/redis';
import { logger } from './utils/logger';

let server: Server | undefined;
let isShuttingDown = false;

async function start() {
  if (env.NODE_ENV === 'development') {
    // Keep the local API available while optional development services boot.
    void db.query('SELECT 1').catch((error: unknown) => {
      logger.warn({ err: error }, 'PostgreSQL is unavailable; database-backed routes will retry on request');
    });
    void redis.connect().catch((error: unknown) => {
      // Stop the client's automatic reconnect loop when optional local Redis is
      // absent; restart the API after starting Redis to re-enable the cache.
      redis.disconnect();
      logger.warn({ err: error }, 'Redis is unavailable; routes will use their fallback cache');
    });
  } else {
    // In deployed environments, do not accept traffic until required services are ready.
    await Promise.all([db.query('SELECT 1'), redis.connect()]);
  }

  const host = env.NODE_ENV === 'development' ? '127.0.0.1' : '0.0.0.0';
  server = app.listen(env.PORT, host, () => {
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
