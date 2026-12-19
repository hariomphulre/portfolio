import { profile, profileLinks } from '../data/portfolio';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <a href="#top" className="footer-mark" aria-label="Back to top">{profile.initials}</a>
        <p>Designed and built by {profile.name}.</p>
        <div className="footer-links">
          {profileLinks.map((link) => (
            <a href={link.href} key={link.label} target="_blank" rel="noreferrer">{link.label}</a>
          ))}
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
