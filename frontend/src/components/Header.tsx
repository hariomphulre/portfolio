import { useEffect, useState } from 'react';
import { navigation, profile } from '../data/portfolio';

export function Header({ projectPage = false }: { projectPage?: boolean }) {
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setIsVisible(window.scrollY > 0));
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });

    const sections = navigation
      .filter((item) => item.href.startsWith('#'))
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

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <header className={`site-header ${isVisible || projectPage ? 'site-header--visible' : ''} ${menuOpen ? 'site-header--menu-open' : ''}`}>
      <div className="site-header__inner">
        <a className="header-identity" href={projectPage ? '/#top' : '#top'}>{profile.name}</a>
        <button
          className="site-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="site-nav" id="site-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              className={activeSection === item.href ? 'is-active' : ''}
              href={projectPage && item.href.startsWith('#') && item.href !== '#contact' ? '/' + item.href : item.href}
              target={item.href.endsWith('.pdf') ? '_blank' : undefined}
              rel={item.href.endsWith('.pdf') ? 'noreferrer' : undefined}
              key={item.href}
              aria-current={activeSection === item.href ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
