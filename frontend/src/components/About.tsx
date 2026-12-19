import { profile } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export function About() {
  return (
    <section className="section section--about" id="about">
      <Reveal parallax={0.025}>
        <SectionHeading
          index="01"
          eyebrow="A little about me"
          title="Engineering with intent."
          description="A quick introduction, without the long read."
        />
      </Reveal>
      <div className="about-grid">
        <Reveal className="about-copy" parallax={0.035}>
          <p className="about-copy__lead">{profile.summary}</p>
          <p>{profile.about}</p>
        </Reveal>
        <Reveal className="about-facts" delay={70} parallax={0.045}>
          <div className="fact-row">
            <span className="fact-row__label">Currently</span>
            <strong>{profile.education.status}</strong>
          </div>
          <div className="fact-row">
            <span className="fact-row__label">Studying</span>
            <strong>{profile.degree}</strong>
          </div>
          <div className="fact-row">
            <span className="fact-row__label">Based in</span>
            <strong>{profile.education.location}</strong>
          </div>
          <div className="fact-row">
            <span className="fact-row__label">Focus</span>
            <strong>Backend · Systems · Algorithms</strong>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
