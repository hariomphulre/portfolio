import { useEffect, useState, type CSSProperties } from 'react';
import { orbitActions, profileLinks } from '../data/portfolio';
import { fetchCodingProfileStats, type CodingProfileStats } from '../lib/api';
import { BrandIcon } from './BrandIcon';

const ringOrder = ['github', 'leetcode', 'codeforces', 'codechef', 'linkedin', 'resume', 'mail', 'hackerrank', 'phone', 'whatsapp'];
const orbitRadius = 40;
const positions: Record<string, { x: number; y: number }> = Object.fromEntries(
  orbitActions.map((action) => {
    const index = ringOrder.indexOf(action.id);
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / orbitActions.length;
    return [action.id, {
      x: 50 + orbitRadius * Math.cos(angle),
      y: 50 + orbitRadius * Math.sin(angle),
    }] as const;
  }),
);

type StatsStatus = 'loading' | 'ready' | 'error';

type TooltipContent =
  | { kind: 'message'; text: string }
  | {
      kind: 'stats';
      service: string;
      rating: string;
      title?: { text: string; color: string };
      topPercentage?: string;
      stars?: { count: number; color: string };
      detail?: string;
    };

const codeforcesTitleColors: Record<string, string> = {
  newbie: '#808080',
  pupil: '#008000',
  specialist: '#03A89E',
  expert: '#0000FF',
  'candidate master': '#AA00AA',
  master: '#FF8C00',
  'international master': '#FF8C00',
  grandmaster: '#FF0000',
  'international grandmaster': '#FF0000',
  'legendary grandmaster': '#FF0000',
};

function formatInteger(value: number | null): string | null {
  return value === null ? null : new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
}

function tooltipFor(
  id: string,
  fallback: string,
  stats: CodingProfileStats | null,
  status: StatsStatus,
): TooltipContent {
  if (!['leetcode', 'codeforces', 'codechef'].includes(id)) return { kind: 'message', text: fallback };
  const service = id === 'leetcode' ? 'LeetCode' : id === 'codeforces' ? 'Codeforces' : 'CodeChef';
  if (status === 'loading') return { kind: 'message', text: `${service} · Loading live stats…` };

  if (id === 'leetcode') {
    const profileStats = stats?.leetcode;
    if (status === 'error' || !profileStats) return { kind: 'message', text: 'LeetCode · Live stats unavailable' };
    const maxRating = formatInteger(profileStats.maxRating);
    const ratingLabel = maxRating ? `Max. Rating ${maxRating}` : 'No rated contests';
    return {
      kind: 'stats',
      service,
      rating: ratingLabel,
      title: profileStats.badge ? { text: profileStats.badge, color: '#FFA116' } : undefined,
      topPercentage: profileStats.topPercentage === null ? undefined : profileStats.topPercentage.toFixed(1),
    };
  }

  if (id === 'codeforces') {
    const profileStats = stats?.codeforces;
    if (status === 'error' || !profileStats) return { kind: 'message', text: 'Codeforces · Live stats unavailable' };
    const maxRating = formatInteger(profileStats.maxRating);
    const ratingLabel = maxRating ? `Max. Rating ${maxRating}` : 'No rated contests';
    const rank = profileStats.maxRank || profileStats.rank;
    return {
      kind: 'stats',
      service,
      rating: ratingLabel,
      title: rank ? {
        text: rank,
        color: codeforcesTitleColors[rank.trim().toLowerCase()] ?? '#555555',
      } : undefined,
    };
  }

  const profileStats = stats?.codechef;
  if (status === 'error' || !profileStats) return { kind: 'message', text: 'CodeChef · Live stats unavailable' };
  const maxRating = formatInteger(profileStats.maxRating);
  const ratingLabel = maxRating ? `Max. Rating ${maxRating}` : 'No rated contests';
  return {
    kind: 'stats',
    service,
    rating: ratingLabel,
    stars: profileStats.stars === null ? undefined : {
      count: profileStats.stars,
      color: profileStats.starsColor ?? '#5B4638',
    },
    detail: profileStats.globalRank === null ? undefined : `Global #${formatInteger(profileStats.globalRank)}`,
  };
}

export function ProfileOrbit() {
  const [stats, setStats] = useState<CodingProfileStats | null>(null);
  const [statsStatus, setStatsStatus] = useState<StatsStatus>('loading');

  useEffect(() => {
    const handleFor = (label: string) => profileLinks.find((link) => link.label === label)?.handle ?? '';
    let cancelled = false;
    let hasSavedStats = false;
    let refreshPollTimer: number | undefined;

    const refreshStats = () => {
      fetchCodingProfileStats({
        leetcode: handleFor('LeetCode'),
        codeforces: handleFor('Codeforces'),
        codechef: handleFor('CodeChef'),
      }).then((result) => {
        if (cancelled) return;
        if (result.stats) {
          hasSavedStats = true;
          setStats(result.stats);
          setStatsStatus('ready');
        } else if (!hasSavedStats) {
          setStatsStatus(result.refreshing ? 'loading' : 'error');
        }

        if (result.refreshing) {
          refreshPollTimer = window.setTimeout(refreshStats, 1_500);
        }
      }).catch(() => {
        if (!cancelled && !hasSavedStats) setStatsStatus('error');
      });
    };

    refreshStats();
    const refreshTimer = window.setInterval(refreshStats, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
      if (refreshPollTimer !== undefined) window.clearTimeout(refreshPollTimer);
    };
  }, []);

  return (
    <div className="hero__orbit-links" role="group" aria-label="Contact and profile links">
      {orbitActions.map((action) => {
        const position = positions[action.id];
        const tooltip = tooltipFor(action.id, action.tooltip, stats, statsStatus);
        const style = {
          left: `${position.x}%`,
          top: `${position.y}%`,
          '--brand-color': action.brandColor,
        } as CSSProperties;
        const sideClass = position.x < 50 ? 'hero__orbit-link--tip-left' : 'hero__orbit-link--tip-right';
        const structuredTooltip = tooltip.kind === 'stats';
        const className = `hero__orbit-link hero__orbit-link--${action.id} ${sideClass}${structuredTooltip ? ' hero__orbit-link--structured-tooltip' : ''}`;
        const tooltipParts = tooltip.kind === 'stats'
          ? [
              `${tooltip.service} ${tooltip.rating}`,
              tooltip.title?.text,
              tooltip.topPercentage ? `Top ${tooltip.topPercentage}%` : undefined,
              tooltip.stars ? `${tooltip.stars.count} stars` : undefined,
              tooltip.detail,
            ].filter((part): part is string => Boolean(part))
          : [];
        const tooltipLabel = tooltip.kind === 'message'
          ? tooltip.text
          : tooltip.stars && tooltip.detail
            ? `${tooltipParts.slice(0, -1).join(' · ')} ${tooltip.detail}`
            : tooltipParts.join(' · ');
        const common = {
          className,
          style,
          'data-tooltip': tooltipLabel,
          'data-tooltip-side': position.x < 50 ? 'left' : 'right',
          'aria-label': action.href ? action.label : `${action.label}: not configured`,
        };

        if (!action.href) {
          return (
            <span {...common} key={action.id} className={`${className} hero__orbit-link--disabled`} role="link" aria-disabled="true" tabIndex={0}>
              <span className="hero__orbit-disc" aria-hidden="true" />
              <BrandIcon name={action.icon} />
            </span>
          );
        }

        return (
          <a
            {...common}
            key={action.id}
            href={action.href}
            target={action.external ? '_blank' : undefined}
            rel={action.external ? 'noopener noreferrer' : undefined}
          >
            <span className="hero__orbit-disc" aria-hidden="true" />
            <BrandIcon name={action.icon} />
            {structuredTooltip && (
              <span className="hero__orbit-tooltip" aria-hidden="true">
                <span>{tooltip.service} {tooltip.rating}</span>
                {tooltip.title && (
                  <>
                    <span className="hero__orbit-tooltip-separator">·</span>
                    <span style={{ color: tooltip.title.color }}>{tooltip.title.text}</span>
                  </>
                )}
                {tooltip.topPercentage && (
                  <>
                    <span className="hero__orbit-tooltip-separator">·</span>
                    <span>Top {tooltip.topPercentage}%</span>
                  </>
                )}
                {tooltip.stars && (
                  <>
                    <span className="hero__orbit-tooltip-separator">·</span>
                    <span
                      className="hero__orbit-tooltip-stars"
                      style={{ color: tooltip.stars.color }}
                      aria-label={`${tooltip.stars.count} stars`}
                    >
                      {Array.from({ length: tooltip.stars.count }, (_, index) => <span key={index}>★</span>)}
                    </span>
                  </>
                )}
                {tooltip.detail && (
                  <>
                    {!tooltip.stars && <span className="hero__orbit-tooltip-separator">·</span>}
                    <span>{tooltip.detail}</span>
                  </>
                )}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}
