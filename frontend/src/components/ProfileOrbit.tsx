import type { CSSProperties } from 'react';
import { orbitActions } from '../data/portfolio';
import { BrandIcon } from './BrandIcon';

const ringOrder = ['github', 'leetcode', 'codeforces', 'codechef', 'linkedin', 'resume', 'mail', 'hackerrank', 'phone', 'whatsapp'];
const orbitRadius = 44;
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

export function ProfileOrbit() {
  return (
    <div className="hero__orbit-links" role="group" aria-label="Contact and profile links">
      {orbitActions.map((action) => {
        const position = positions[action.id];
        const style = {
          left: `${position.x}%`,
          top: `${position.y}%`,
          '--brand-color': action.brandColor,
        } as CSSProperties;
        const sideClass = position.x < 50 ? 'hero__orbit-link--tip-left' : 'hero__orbit-link--tip-right';
        const className = `hero__orbit-link hero__orbit-link--${action.id} ${sideClass}`;
        const common = {
          className,
          style,
          'data-tooltip': action.tooltip,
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
          </a>
        );
      })}
    </div>
  );
}
