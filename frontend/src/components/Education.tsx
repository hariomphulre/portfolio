import { profile } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export function Education() {
  return (
    <section className="section section--education" id="education">
      <Reveal parallax={0.035}>
        <SectionHeading index="04" eyebrow="Education" title="Where I’m learning." />
      </Reveal>
      <Reveal parallax={0.055}>
        <article className="education-card">
          <div className="education-card__mark" aria-hidden="true">ED</div>
          <div className="education-card__body">
            <p className="eyebrow">{profile.education.status}</p>
            <h3>{profile.education.program}</h3>
            <p>{profile.education.institution}</p>
            <span>{profile.education.location}</span>
          </div>
          <span className="education-card__arrow" aria-hidden="true">↗</span>
        </article>
      </Reveal>
    </section>
  );
}
