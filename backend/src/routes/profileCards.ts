import { Router } from 'express';

const router = Router();
const cardUrls: Record<string, string> = {
  leetcode: 'https://leetcard.jacoblin.cool/Hariom_Phulre?theme=dark&ext=contest',
  codeforces: 'https://codeforces-readme-stats.vercel.app/api/card?username=HariomPhulre',
  codechef: 'https://codechef-stats-api.vercel.app/api/card?username=hariom_phulre&v=3',
};

router.get('/:platform', async (request, response) => {
  const url = cardUrls[request.params.platform];
  if (!url) {
    response.status(404).end();
    return;
  }
  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const contentType = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !contentType.startsWith('image/')) throw new Error('Card unavailable');
    const image = Buffer.from(await upstream.arrayBuffer());
    response.setHeader('Content-Type', contentType);
    response.setHeader('Cache-Control', 'public, max-age=300');
    response.send(image);
  } catch {
    response.status(503).end();
  }
});

export default router;
