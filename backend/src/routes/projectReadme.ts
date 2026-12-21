import { Router } from 'express';
import { redis } from '../config/redis';

const router = Router();
type Readme = { markdown: string; rawUrl: string; pageUrl: string };

router.get('/:repository', async (request, response) => {
  const repository = String(request.params.repository);
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(repository)) {
    response.status(400).json({ error: 'Invalid repository name.' });
    return;
  }
  const key = 'portfolio:readme:v1:' + repository.toLowerCase();
  if (redis.status === 'ready') {
    try {
      const cached = await redis.get(key);
      if (cached) { response.json(JSON.parse(cached)); return; }
    } catch { /* Fetch directly if the cache is unavailable. */ }
  }
  try {
    const upstream = await fetch(`https://api.github.com/repos/hariomphulre/${encodeURIComponent(repository)}/readme`, {
      headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) throw new Error('README unavailable');
    const data = await upstream.json() as { content: string; encoding: string; download_url: string; html_url: string };
    if (data.encoding !== 'base64' || !data.content) throw new Error('README unavailable');
    const readme: Readme = { markdown: Buffer.from(data.content, 'base64').toString('utf8'), rawUrl: data.download_url, pageUrl: data.html_url };
    if (redis.status === 'ready') {
      try { await redis.set(key, JSON.stringify(readme), 'EX', 300); } catch { /* Cache is optional. */ }
    }
    response.json(readme);
  } catch {
    response.status(503).json({ error: 'README is currently unavailable.' });
  }
});

export default router;
