import { projects } from '../data/portfolio';
import { ProjectCard } from './ProjectCard';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export function Projects() {
  return (
    <section className="section section--work" id="work">
      <Reveal parallax={0.035}>
        <SectionHeading
          index="02"
          eyebrow="Selected work"
          title="Things I’m building."
          description="A few projects that show how I think, build, and solve problems."
        />
      </Reveal>
      <div className="projects-grid">
        {projects.map((project, index) => (
          <Reveal key={project.name} delay={index * 80} parallax={0.055}>
            <ProjectCard project={project} index={String(index + 1).padStart(2, '0')} />
          </Reveal>
        ))}
        {projects.length === 0 ? (
          <p className="empty-note">Selected projects will appear here.</p>
        ) : null}
      </div>
    </section>
  );
}
