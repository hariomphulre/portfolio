import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(15).max(3_000),
  website: z.string().max(200).optional().default(''),
});

const RATE_LIMIT_WINDOW_SECONDS = 10 * 60;
const RATE_LIMIT_MAX = 5;

router.post('/', async (request, response, next) => {
  try {
    const parsed = contactSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: 'Please check the submitted fields.',
        fields: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { name, email, message, website } = parsed.data;

    // Quietly accept the request if the hidden honeypot was filled by a bot.
    if (website.length > 0) {
      response.status(202).json({ success: true });
      return;
    }

    const ip = request.ip || 'unknown';
    const ipAddress = ip === 'unknown' ? null : ip;
    const key = `portfolio:contact:${ip}`;
    const rateLimitResult = await redis.eval(
      `local current = redis.call('INCR', KEYS[1])
       if current == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
       return { current, redis.call('TTL', KEYS[1]) }`,
      1,
      key,
      RATE_LIMIT_WINDOW_SECONDS,
    ) as [number, number];
    const [count, ttl] = rateLimitResult.map(Number);

    if (count > RATE_LIMIT_MAX) {
      response.setHeader('Retry-After', String(Math.max(1, ttl)));
      response.status(429).json({ error: 'Please try again later.' });
      return;
    }

    await db.query(
      `INSERT INTO contact_messages (name, email, message, ip_address)
       VALUES ($1, $2, $3, $4)`,
      [name, email.toLowerCase(), message, ipAddress],
    );

    logger.info({ contactReceived: true }, 'Portfolio contact message stored');
    response.status(201).json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
