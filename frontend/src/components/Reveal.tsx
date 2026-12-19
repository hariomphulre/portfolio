import type { CSSProperties, ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  parallax?: number;
};

type RevealStyle = CSSProperties & {
  '--reveal-delay'?: string;
};

export function Reveal({ children, className = '', delay = 0, parallax }: RevealProps) {
  const { ref, visible } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${parallax ? 'parallax-layer' : ''} ${className}`.trim()}
      data-parallax={parallax}
      style={{ '--reveal-delay': `${delay}ms` } as RevealStyle}
    >
      {children}
    </div>
  );
}
