import { useEffect, useState } from 'react';
import { navigation, profile } from '../data/portfolio';
import { Avatar } from './Avatar';

export function Header() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setIsVisible(window.scrollY > 28));
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });

    const sections = navigation
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((section): section is HTMLElement => Boolean(section));

    if (!('IntersectionObserver' in window) || sections.length === 0) {
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', updateVisibility);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(`#${visible.target.id}`);
      },
      { rootMargin: '-24% 0px -60% 0px', threshold: [0, 0.1, 0.25, 0.5] },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={`site-header ${isVisible ? 'site-header--visible' : ''}`}>
      <div className="site-header__inner">
        <a className="header-identity" href="#top" aria-label="Back to top">
          <Avatar size="small" />
          <span className="header-identity__text">
            <strong>{profile.name}</strong>
            <small>{profile.role}</small>
          </span>
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              className={activeSection === item.href ? 'is-active' : ''}
              href={item.href}
              key={item.href}
              aria-current={activeSection === item.href ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
