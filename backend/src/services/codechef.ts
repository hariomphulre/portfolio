export type CodeChefProfile = {
  handle: string;
  name: string;
  rating: number | null;
  maxRating: number | null;
  stars: number | null;
  starsColor: string | null;
  globalRank: number | null;
  countryRank: number | null;
  history: Array<{ code: string; name: string; rating: number; date: number }>;
  fetchedAt: string;
};

function finiteNumber(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function decodeHtmlText(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#9733;|&starf;/gi, '★')
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_match, decimal: string) => String.fromCodePoint(Number.parseInt(decimal, 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

function textForClass(html: string, className: string): string | null {
  const openingTag = /<([a-z][\w:-]*)\b[^>]*\bclass\s*=\s*["']([^"']*)["'][^>]*>/gi;
  for (const match of html.matchAll(openingTag)) {
    if (!match[2].split(/\s+/).includes(className) || match.index === undefined) continue;
    const contentStart = match.index + match[0].length;
    const closingTag = new RegExp(`<\\/${match[1]}\\s*>`, 'i').exec(html.slice(contentStart));
    if (closingTag) return decodeHtmlText(html.slice(contentStart, contentStart + closingTag.index));
  }
  return null;
}

function parseInteger(text: string | null | undefined): number | null {
  const match = text?.replace(/,/g, '').match(/\d+/);
  return match ? finiteNumber(match[0]) : null;
}

export async function fetchCodeChefProfile(handle: string): Promise<CodeChefProfile> {
  const response = await fetch(`https://www.codechef.com/users/${encodeURIComponent(handle)}`, {
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      Referer: 'https://www.codechef.com/',
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`CodeChef returned HTTP ${response.status}`);

  const html = await response.text();
  const rating = parseInteger(textForClass(html, 'rating-number'));
  const profileText = decodeHtmlText(html);
  if (rating === null && !/Highest\s+Rating/i.test(profileText)) {
    throw new Error('CodeChef profile did not include rating data');
  }

  const highestRating = profileText.match(/Highest\s+Rating\s*[:\s)]*([\d,]+)/i)?.[1] ?? null;
  const starMarkup = html.match(/<div\b[^>]*class=["'][^"']*\brating-star\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? '';
  const starText = decodeHtmlText(starMarkup);
  const starCount = starText.match(/★/g)?.length ?? parseInteger(starText.match(/[1-7]/)?.[0]) ?? 0;
  const starsColor = starMarkup.match(/background-color\s*:\s*(#[0-9a-f]{3,8})/i)?.[1] ?? null;
  const ranksStart = html.search(/class=["'][^"']*\brating-ranks\b/i);
  const ranksHtml = ranksStart >= 0 ? html.slice(ranksStart, ranksStart + 2400) : '';
  const rankValues = [...ranksHtml.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi)]
    .map((match) => parseInteger(decodeHtmlText(match[1])))
    .filter((value): value is number => value !== null);

  const historyJson = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\])\s*;/)?.[1];
  const rawHistory = historyJson ? JSON.parse(historyJson) as Array<{
    code: string; name: string; rating: string; getyear: string; getmonth: string; getday: string;
  }> : [];
  const history = rawHistory.flatMap(contest => {
    const value = parseInteger(contest.rating);
    const date = Date.UTC(Number(contest.getyear), Number(contest.getmonth) - 1, Number(contest.getday));
    return value !== null && Number.isFinite(date) ? [{ code: contest.code, name: contest.name, rating: value, date }] : [];
  }).sort((a, b) => a.date - b.date);
  const name = html.match(/CodeChef User Profile for ([^|<]+) \| CodeChef/i)?.[1]?.trim();
  return {
    handle,
    name: name ? decodeHtmlText(name) : handle,
    history,
    fetchedAt: new Date().toISOString(),
    rating,
    maxRating: parseInteger(highestRating),
    stars: starCount || null,
    starsColor,
    globalRank: rankValues[0] ?? null,
    countryRank: rankValues[1] ?? null,
  };
}

