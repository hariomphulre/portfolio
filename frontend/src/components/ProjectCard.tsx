import { projectAnchor, projectPath, type Project } from '../data/portfolio';
import { ProjectGallery } from './ProjectGallery';
import { ProjectTechTags } from './ProjectTechTags';

export function ProjectCard({ project, images = [] }: { project: Project; images?: string[] }) {
  const titleBreak = project.titleBreakBefore ? project.name.indexOf(project.titleBreakBefore) : -1;
  return (
    <article className="project-card" id={projectAnchor(project.name)} tabIndex={-1}>
      <ProjectGallery name={project.name} images={images} />
      <div className="project-card__body">
      <div className="project-card__heading">
        <h3>{titleBreak > 0 ? <>{project.name.slice(0, titleBreak).trimEnd()}<br />{project.name.slice(titleBreak)}</> : project.name}</h3>
        {project.domains && <ul className="project-domains" aria-label="Project domains">
          {project.domains.map(domain => <li key={domain}>{domain}</li>)}
        </ul>}
      </div>
      <p className="project-card__description">{project.description}</p>
      <ProjectTechTags tags={project.tags} />
      <div className="project-card__links">
        <a href={projectPath(project.name)}>Details</a>
        {project.sourceHref && <a href={project.sourceHref} target="_blank" rel="noreferrer">GitHub</a>}
        {project.href && <a href={project.href} target="_blank" rel="noreferrer">Live</a>}
      </div>
      </div>
    </article>
  );
}
