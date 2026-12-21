import { profile } from '../data/portfolio';
import { Avatar } from './Avatar';
import { ContactStrip } from './ContactStrip';
import { ProfileOrbit } from './ProfileOrbit';

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__stage">
        <div className="hero__visual" role="group" aria-label="Profile portrait and shortcuts">
          <ProfileOrbit />
          <Avatar />
        </div>

        <div className="hero__copy">
          <h1 id="hero-title">{profile.name}</h1>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__intro">{profile.summary}</p>
        </div>

        <a className="hero__scroll" href="#about" aria-label="Scroll to explore the portfolio">
          {/* <span className="hero__scroll-line" /> */}
          <small>SCROLL TO EXPLORE</small>
        </a>
        <div className="hero__contacts">
          <ContactStrip />
        </div>
      </div>
    </section>
  );
}
