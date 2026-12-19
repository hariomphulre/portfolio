import type { ErrorRequestHandler, RequestHandler } from 'express';
import { logger } from '../utils/logger';

export const notFound: RequestHandler = (_request, response) => {
  response.status(404).json({ error: 'Not found' });
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  logger.error(
    { err: error, method: request.method, path: request.path },
    'Unhandled request error',
  );

  if (response.headersSent) return;

  const typedError = error as { type?: string };
  if (typedError?.type === 'entity.parse.failed') {
    response.status(400).json({ error: 'Invalid JSON body.' });
    return;
  }
  if (typedError?.type === 'entity.too.large') {
    response.status(413).json({ error: 'Request body is too large.' });
    return;
  }

  response.status(500).json({ error: 'Internal server error' });
};
