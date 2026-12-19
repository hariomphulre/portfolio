import type { Project } from '../data/portfolio';

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 12.5 12 4m0 0H5m7 0v7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProjectCard({ project, index }: { project: Project; index: string }) {
  return (
    <article className="project-card">
      <div className="project-card__topline">
        <span className="project-card__index">{index}</span>
        {project.status ? <span className="status-label"><i />{project.status}</span> : null}
      </div>
      <p className="project-card__eyebrow">{project.eyebrow}</p>
      <h3>{project.name}</h3>
      <p className="project-card__description">{project.description}</p>
      <ul className="tag-list" aria-label="Technologies">
        {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
      </ul>
      {(project.href || project.sourceHref) ? (
        <div className="project-card__links">
          {project.href ? <a href={project.href} target="_blank" rel="noreferrer">Live project <ArrowIcon /></a> : null}
          {project.sourceHref ? <a href={project.sourceHref} target="_blank" rel="noreferrer">Source code <ArrowIcon /></a> : null}
        </div>
      ) : null}
    </article>
  );
}
