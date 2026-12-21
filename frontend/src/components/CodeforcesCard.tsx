import { useEffect, useRef, useState } from 'react';

type RatingChange = {
  contestId: number;
  contestName: string;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
};
type Profile = {
  handle: string;
  rank: string | null;
  maxRank: string | null;
  maxRating: number | null;
  ratedContests: number;
  problemsSolved: number;
  history: RatingChange[];
  fetchedAt: string;
};

const ranks = [
  { min: 0, color: '#808080', names: ['newbie'] },
  { min: 1200, color: '#008000', names: ['pupil'] },
  { min: 1400, color: '#03a89e', names: ['specialist'] },
  { min: 1600, color: '#0000ff', names: ['expert'] },
  { min: 1900, color: '#aa00aa', names: ['candidate master'] },
  { min: 2100, color: '#ff8c00', names: ['master', 'international master'] },
  { min: 2400, color: '#ff0000', names: ['grandmaster', 'international grandmaster', 'legendary grandmaster'] },
];
function lightTitleColor(color: string) {
  const channels = [1, 3, 5].map(offset => parseInt(color.slice(offset, offset + 2), 16));
  return '#' + channels.map(channel => Math.round(channel + (255 - channel) * 0.78).toString(16).padStart(2, '0')).join('');
}

function titleColor(title: string | null) {
  const color = ranks.find(rank => rank.names.includes(title?.toLowerCase() || ''))?.color;
  return color;
}

function StatIcon({ name }: { name: 'rating' | 'contests' | 'solved' }) {
  return <svg className="cf-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'rating' && <><path d="M8 3h8v5a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 12v5m-4 3h8m-6-3h4v3h-4z" /></>}
    {name === 'contests' && <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h3" /></>}
    {name === 'solved' && <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>}
  </svg>;
}

function RatingChart({ history }: { history: RatingChange[] }) {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 300, height: 160 });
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
  if (!history.length) return <p className="cf-chart-empty">No rated contests yet.</p>;
  const values = history.map(item => item.newRating);
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const rawStep = Math.max(100, (highest - lowest + 200) / 4);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = ([1, 2, 5, 10].find(n => n * magnitude >= rawStep) ?? 10) * magnitude;
  const min = Math.max(0, Math.floor((lowest - 50) / step) * step);
  const max = Math.max(min + step, Math.ceil((highest + 50) / step) * step);
  const left = 37, right = width - 7, top = 8, bottom = height - 17;
  const firstTime = history[0].ratingUpdateTimeSeconds;
  const lastTime = history[history.length - 1].ratingUpdateTimeSeconds;
  const x = (time: number) => firstTime === lastTime ? (left + right) / 2 : left + (time - firstTime) / (lastTime - firstTime) * (right - left);
  const y = (rating: number) => bottom - (rating - min) / (max - min) * (bottom - top);
  const points = history.map(item => `${x(item.ratingUpdateTimeSeconds)},${y(item.newRating)}`).join(' ');
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);
  const dateCount = Math.min(width > 270 ? 3 : 2, history.length);
  const dateIndexes = Array.from({ length: dateCount }, (_, index) =>
    Math.round(index * (history.length - 1) / Math.max(1, dateCount - 1)));
  return <div className="cf-chart-wrap" ref={container}>
    <svg className="cf-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Codeforces contest rating history">
      <defs>
        <clipPath id="cf-chart-clip"><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
        <linearGradient id="cf-chart-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity=".12" />
          <stop offset="100%" stopColor="#000000" stopOpacity=".01" />
        </linearGradient>
      </defs>
      <g clipPath="url(#cf-chart-clip)">
        {ranks.map((rank, index) => {
          const upper = ranks[index + 1]?.min ?? max;
          const lower = Math.max(min, rank.min);
          const high = Math.min(max, upper);
          return high > lower ? <rect key={rank.min} x={left} y={y(high)} width={right - left} height={y(lower) - y(high)} fill={lightTitleColor(rank.color)} /> : null;
        })}
        {ticks.map(tick => <line key={tick} x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#8793a2" strokeOpacity=".4" />)}
        <polygon points={`${x(firstTime)},${bottom} ${points} ${x(lastTime)},${bottom}`} fill="url(#cf-chart-area)" />
        <polyline points={points} fill="none" stroke="#000000" strokeWidth="1.8" strokeLinejoin="round" />
        {history.map(item => <circle key={item.contestId} cx={x(item.ratingUpdateTimeSeconds)} cy={y(item.newRating)} r="2.7" fill="#000000">
          <title>{item.contestName} · {item.newRating} · {new Date(item.ratingUpdateTimeSeconds * 1000).toLocaleDateString()}</title>
        </circle>)}
      </g>
      {ticks.map(tick => <text key={tick} x={left - 5} y={y(tick) + 3} textAnchor="end">{tick}</text>)}
      {dateIndexes.map(index => <text key={index} x={x(history[index].ratingUpdateTimeSeconds)} y={height - 3} textAnchor={index === 0 ? 'start' : index === history.length - 1 ? 'end' : 'middle'}>
        {new Date(history[index].ratingUpdateTimeSeconds * 1000).toLocaleDateString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' })}
      </text>)}
    </svg>
  </div>;
}

export function CodeforcesCard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    let active = true;
    let firstLoad = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      let next = 60000;
      try {
        const base = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
        const refreshQuery = firstLoad ? '?refresh=1' : '';
        firstLoad = false;
        const response = await fetch(base + '/codeforces-profile' + refreshQuery, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error('Profile unavailable');
        const data = await response.json() as { profile: Profile | null; refreshing: boolean };
        if (!active) return;
        if (data.profile) setProfile(data.profile);
        setRefreshing(data.refreshing);
        next = data.refreshing ? 4000 : data.profile ? 15 * 60 * 1000 : 60000;
      } catch {
        if (!active) return;
        setRefreshing(false);
      } finally {
        if (active) { setLoading(false); timer = setTimeout(load, next); }
      }
    }
    void load();
    return () => { active = false; clearTimeout(timer); };
  }, []);
  return <a className="cf-card" href={profile ? 'https://codeforces.com/profile/' + encodeURIComponent(profile.handle) : 'https://codeforces.com/profile/HariomPhulre'} target="_blank" rel="noreferrer">
    <div className="cf-card__header">
      <img className="cf-card__wordmark" src="/images/codeforces-wordmark.svg" alt="CodeForces" />
      <span className="cf-card__username" style={{ color: titleColor(profile?.rank ?? null) }}>{profile?.handle || 'HariomPhulre'}</span>
    </div>
    {profile ? <>
      <p className="cf-card__rank">
        <span style={{ color: titleColor(profile.rank) }}>{profile.rank || 'Unrated'}</span>
        {' (Max. '}<span style={{ color: titleColor(profile.maxRank) }}>{profile.maxRank || 'Unrated'}</span>{')'}
      </p>
      <dl className="cf-card__stats">
        <div><dt><StatIcon name="rating" />Max. Contest Rating</dt><dd>{profile.maxRating ?? '—'}</dd></div>
        <div><dt><StatIcon name="contests" />Rated Contests</dt><dd>{profile.ratedContests}</dd></div>
        <div><dt><StatIcon name="solved" />Problems Solved</dt><dd>{profile.problemsSolved}</dd></div>
      </dl>
      <RatingChart history={profile.history} />
    </> : <p className="cf-chart-empty" role="status">{loading || refreshing ? 'Loading Codeforces data…' : 'Codeforces data is temporarily unavailable.'}</p>}
  </a>;
}
