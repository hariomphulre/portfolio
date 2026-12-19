import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { db } from './config/db';
import { redis } from './config/redis';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import contactRouter from './routes/contact';
import { logger } from './utils/logger';

export const app = express();

app.disable('x-powered-by');
// Host Nginx overwrites X-Forwarded-For with its remote address. The
// container Nginx preserves that value, so Express trusts only that proxy hop.
app.set('trust proxy', 1);

app.use(pinoHttp({
  logger,
  autoLogging: {
    ignore: (request) => request.url === '/health/live' || request.url === '/health/ready',
  },
}));
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-site' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(compression());
app.use(express.json({ limit: '16kb', strict: true }));

app.get('/health/live', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.get('/health/ready', async (_request, response) => {
  try {
    await Promise.all([db.query('SELECT 1'), redis.ping()]);
    response.status(200).json({ status: 'ready' });
  } catch (error) {
    logger.warn({ err: error }, 'Readiness check failed');
    response.status(503).json({ status: 'not-ready' });
  }
});

app.get('/api/v1', (_request, response) => {
  response.json({ name: 'Hariom Phulre Portfolio API', version: '1.0.0' });
});
app.use('/api/v1/contact', contactRouter);

app.use(notFound);
app.use(errorHandler);

if (env.NODE_ENV !== 'test') {
  logger.info({ port: env.PORT }, 'API routes registered');
}
