import { Router } from 'express';
import { redis } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../utils/logger';

type Manifest = Record<string, string[]>;
const router = Router();
const cacheKey = 'portfolio:project-images:v1';
const ttlSeconds = 30;
const manifestUrl = process.env.PROJECT_IMAGES_MANIFEST_URL ||
  (env.NODE_ENV === 'production' ? 'http://frontend:8080/project-images.json' : 'http://127.0.0.1:5173/project-images.json');
let memory: { value: Manifest; expires: number } | undefined;
let pending: Promise<Manifest> | undefined;

function parseManifest(value: unknown): Manifest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid project image manifest');
  const manifest: Manifest = {};
  for (const [key, images] of Object.entries(value)) {
    if (!/^[a-z0-9]+$/.test(key) || !Array.isArray(images)) throw new Error('Invalid project image entry');
    manifest[key] = images.filter((image): image is string => typeof image === 'string' &&
      /^\/images\/(?:projects|hackathons)\//.test(image)).slice(0, 5);
  }
  return manifest;
}

async function loadManifest(): Promise<Manifest> {
  if (redis.status === 'ready') {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return parseManifest(JSON.parse(cached));
    } catch (error) {
      logger.warn({ err: error }, 'Could not read project images from Redis');
    }
  }
  if (memory && memory.expires > Date.now()) return memory.value;
  const response = await fetch(manifestUrl, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Project image manifest unavailable');
  const value = parseManifest(await response.json());
  memory = { value, expires: Date.now() + ttlSeconds * 1000 };
  if (redis.status === 'ready') {
    try {
      await redis.set(cacheKey, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (error) {
      logger.warn({ err: error }, 'Could not cache project images in Redis');
    }
  }
  return value;
}

router.get('/', async (_request, response) => {
  try {
    if (!pending) pending = loadManifest().finally(() => { pending = undefined; });
    response.json(await pending);
  } catch (error) {
    logger.warn({ err: error }, 'Project images unavailable');
    response.status(503).json({ error: 'Project images are temporarily unavailable.' });
  }
});

export default router;
