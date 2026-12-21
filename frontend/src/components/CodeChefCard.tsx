import { useEffect, useRef, useState } from 'react';

type Profile = {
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

const bands = [
  { from: 0, to: 1400, color: '#DADADA' },
  { from: 1400, to: 1600, color: '#C9E0CA' },
  { from: 1600, to: 1800, color: '#CEDAF3' },
  { from: 1800, to: 2000, color: '#DBD2DE' },
  { from: 2000, to: 2200, color: '#FFF0C2' },
  { from: 2200, to: 2500, color: '#FFE3C8' },
  { from: 2500, to: Infinity, color: '#F1C1C8' },
];

function RatingGraph({ history }: { history: Profile['history'] }) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 300, height: 152 });
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      setSize({ width: Math.max(150, Math.round(rect.width)), height: Math.max(70, Math.round(rect.height)) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [history.length]);
  const { width, height } = size;
  if (!history.length) return <p className="cc-graph-empty">No rating history available.</p>;

  const ratings = history.map(item => item.rating);
  const min = Math.max(0, Math.floor((Math.min(...ratings) - 75) / 100) * 100);
  const max = Math.max(min + 200, Math.ceil((Math.max(...ratings) + 75) / 100) * 100);
  const left = 33, right = width - 5, top = 5, bottom = height - 21;
  const first = history[0].date, last = history[history.length - 1].date;
  const x = (date: number) => first === last ? (left + right) / 2 : left + (date - first) / (last - first) * (right - left);
  const y = (rating: number) => bottom - (rating - min) / (max - min) * (bottom - top);
  const points = history.map(item => `${x(item.date)},${y(item.rating)}`).join(' ');
  const step = Math.max(100, Math.ceil((max - min) / 400) * 100);
  const ticks: number[] = [];
  for (let rating = min; rating <= max; rating += step) ticks.push(rating);
  const count = Math.min(width > 260 ? 4 : 3, history.length);
  const indexes = Array.from({ length: count }, (_, i) => Math.round(i * (history.length - 1) / Math.max(1, count - 1)));

  return <div className="cc-graph" ref={container}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="CodeChef rating progress">
      {bands.map(band => {
        const low = Math.max(min, band.from), high = Math.min(max, band.to);
        return high > low ? <rect key={band.from} x={left} y={y(high)} width={right - left} height={y(low) - y(high)} fill={band.color} /> : null;
      })}
      {ticks.map(tick => <g key={tick}>
        <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#fff" strokeDasharray="4 3" />
        <text x={left - 4} y={y(tick) + 3} textAnchor="end">{tick}</text>
      </g>)}
      <polyline points={points} fill="none" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      {history.map((item, index) => <circle key={item.code + index} cx={x(item.date)} cy={y(item.rating)} r="2.2" fill="#000">
        <title>{item.name} · {item.rating} · {new Date(item.date).toLocaleDateString('en', { timeZone: 'UTC' })}</title>
      </circle>)}
      {indexes.map(index => <text key={index} x={x(history[index].date)} y={height - 5} textAnchor={index === 0 ? 'start' : index === history.length - 1 ? 'end' : 'middle'}>
        {new Date(history[index].date).getUTCFullYear()}
      </text>)}
    </svg>
  </div>;
}

export function CodeChefCard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      let next = 60000;
      try {
        const base = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
        const response = await fetch(base + '/codechef-profile', { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error('CodeChef profile unavailable');
        const data = await response.json() as { profile: Profile | null; refreshing: boolean };
        if (!active) return;
        if (data.profile) setProfile(data.profile);
        next = data.refreshing ? 4000 : data.profile ? 15 * 60 * 1000 : 60000;
      } catch {
        // Keep the last saved profile visible while retrying.
      } finally {
        if (active) { setLoading(false); timer = setTimeout(load, next); }
      }
    }
    void load();
    return () => { active = false; clearTimeout(timer); };
  }, []);

  const stat = (value: number | null | undefined, rank = false) => value == null ? '—' : (rank ? '#' : '') + value;
  return <a className="cc-card" href="https://www.codechef.com/users/hariom_phulre" target="_blank" rel="noreferrer">
    <div className="cc-card__header">
      <img src="/images/codechef-wordmark.svg" alt="CodeChef" />
      <div className="cc-card__identity">
        <div className="cc-card__name">
          <strong>{profile?.name || 'CodeChef'}</strong>
          {profile?.stars ? <span className="cc-card__stars" style={{ color: profile.starsColor || '#666666' }} aria-label={profile.stars + ' stars'}>
            {'★'.repeat(profile.stars)}
          </span> : null}
        </div>
        {profile && <span className="cc-card__handle">@{profile.handle}</span>}
      </div>
    </div>
    {profile ? <>
      <dl className="cc-card__stats">
        <div><dt>Rating</dt><dd>{stat(profile.rating)}</dd></div>
        <div><dt>Highest</dt><dd>{stat(profile.maxRating)}</dd></div>
        <div><dt>Rank</dt><dd>{stat(profile.globalRank, true)}</dd></div>
        <div><dt>Country</dt><dd>{stat(profile.countryRank, true)}</dd></div>
      </dl>
      <div className="cc-card__graph-title">Rating progress</div>
      <RatingGraph history={profile.history} />
    </> : <p className="cc-graph-empty" role="status">{loading ? 'Loading CodeChef data…' : 'CodeChef data is temporarily unavailable.'}</p>}
  </a>;
}
