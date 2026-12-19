import { useEffect, useRef } from 'react';
import { contactDetails, profile, profileLinks } from '../data/portfolio';
import { Avatar } from './Avatar';
import { ProfileOrbit } from './ProfileOrbit';

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const render = () => {
      cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const viewportHeight = Math.max(window.innerHeight, 1);
        const travelled = Math.max(0, -hero.getBoundingClientRect().top);
        const isMobile = window.innerWidth <= 760;
        const transitionDistance = viewportHeight * (isMobile ? 0.34 : 0.46);
        const progress = motionPreference.matches
          ? (travelled > 24 ? 1 : 0)
          : Math.min(1, Math.max(0, travelled / transitionDistance));

        const portraitX = isMobile ? 0 : -window.innerWidth * 0.29;
        const portraitY = -viewportHeight * (isMobile ? 0.055 : 0.035);
        const copyX = isMobile ? 0 : window.innerWidth * 0.16;
        const copyY = isMobile ? -viewportHeight * 0.14 : -viewportHeight * 0.275;
        const compactWidth = isMobile
          ? Math.max(280, window.innerWidth - 36)
          : Math.min(590, window.innerWidth * 0.46);
        const startWidth = isMobile ? Math.max(280, window.innerWidth - 36) : 620;
        const copyWidth = startWidth + (compactWidth - startWidth) * progress;

        hero.style.setProperty('--hero-progress', progress.toFixed(4));
        hero.style.setProperty('--portrait-x', `${(portraitX * progress).toFixed(1)}px`);
        hero.style.setProperty('--portrait-y', `${(portraitY * progress).toFixed(1)}px`);
        hero.style.setProperty('--portrait-scale', (1 - progress * (isMobile ? 0.28 : 0.22)).toFixed(4));
        hero.style.setProperty('--copy-x', `${(copyX * progress).toFixed(1)}px`);
        hero.style.setProperty('--copy-y', `${(copyY * progress).toFixed(1)}px`);
        hero.style.setProperty('--copy-width', `${copyWidth.toFixed(1)}px`);
        hero.classList.toggle('hero--profile-open', progress > 0.1);
        hero.classList.toggle('hero--profile-complete', progress > 0.985);
      });
    };

    render();
    window.addEventListener('scroll', render, { passive: true });
    window.addEventListener('resize', render, { passive: true });
    motionPreference.addEventListener?.('change', render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', render);
      window.removeEventListener('resize', render);
      motionPreference.removeEventListener?.('change', render);
    };
  }, []);

  return (
    <section className="hero" id="top" ref={heroRef} aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__visual" role="group" aria-label="Profile portrait and shortcuts">
          <ProfileOrbit />
          <Avatar />
        </div>

        <div className="hero__copy">
          <h1 id="hero-title">{profile.name}</h1>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__intro">{profile.summary}</p>

          <div className="hero__details" aria-label="Profile details">
            <div className="hero__detail">
              <span>EDUCATION</span>
              <strong>{profile.degree}</strong>
              <small>{profile.education.institution}</small>
            </div>
            <div className="hero__detail">
              <span>ENGINEERING INTERESTS</span>
              <strong>Backend · Distributed systems</strong>
              <small>Problem solving · Scalable software</small>
            </div>
            <div className="hero__detail hero__detail--links">
              <span>FIND ME ONLINE</span>
              <div className="hero__profile-links">
                {profileLinks.map((link) => (
                  <a href={link.href} key={link.label} target="_blank" rel="noopener noreferrer">
                    {link.label}<span aria-hidden="true">↗</span>
                  </a>
                ))}
                <a href={`mailto:${contactDetails.email}`}>Email<span aria-hidden="true">↗</span></a>
                <a href="#contact">Contact<span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </div>

        <a className="hero__scroll" href="#about" aria-label="Scroll to explore the portfolio">
          <span className="hero__scroll-line" />
          <small>SCROLL TO EXPLORE</small>
        </a>
      </div>
    </section>
  );
}
