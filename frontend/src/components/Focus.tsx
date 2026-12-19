import { focusAreas } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export function Focus() {
  return (
    <section className="section section--focus" id="focus">
      <Reveal parallax={0.035}>
        <SectionHeading
          index="03"
          eyebrow="What I care about"
          title="My engineering mindset."
          description="The principles I bring to a project, from the first idea to the final details."
        />
      </Reveal>
      <div className="focus-grid">
        {focusAreas.map((area, index) => (
          <Reveal key={area.number} delay={index * 80} parallax={0.065}>
            <article className="focus-card">
              <span className="focus-card__number">{area.number}</span>
              <h3>{area.title}</h3>
              <p>{area.detail}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
