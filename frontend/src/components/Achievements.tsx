import { achievements } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export function Achievements() {
  if (achievements.length === 0) return null;

  return (
    <section className="section section--achievements" id="achievements">
      <Reveal parallax={0.025}>
        <SectionHeading
          index="05"
          eyebrow="Recognition & community"
          title="Milestones along the way."
          description="Competition results, hackathons, and contributions to the developer community."
        />
      </Reveal>
      <div className="achievement-list">
        {achievements.map((achievement, index) => (
          <Reveal key={`${achievement.title}-${index}`} delay={index * 55} parallax={0.035}>
            <article className="achievement-row">
              <div>
                <h3>{achievement.title}</h3>
                <p>{achievement.detail}</p>
              </div>
              {achievement.year ? <span>{achievement.year}</span> : null}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
