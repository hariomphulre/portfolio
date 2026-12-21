import { useEffect, useState } from 'react';
import { projectPath, projects, type Project } from '../data/portfolio';
import { projectImages, type ImageManifest } from '../lib/projectImages';
import { ProjectGallery } from './ProjectGallery';
import { ReadmeContent, type Readme } from './ReadmeContent';

type Repository = { name: string; html_url: string; description: string | null; language: string | null; fork: boolean };

export function ProjectDetail() {
  const path = window.location.pathname.replace(/\/$/, '');
  const [project, setProject] = useState<Project | null>(() => projects.find(item => projectPath(item.name) === path) || null);
  const [finding, setFinding] = useState(!project);
  const [images, setImages] = useState<ImageManifest>({});
  const [readme, setReadme] = useState<Readme | null>(null);
  const [readmeState, setReadmeState] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/v1/project-images', { signal: controller.signal })
      .then(response => response.ok ? response.json() as Promise<ImageManifest> : {})
      .then(setImages).catch(() => {});
    if (!projects.some(item => projectPath(item.name) === path)) {
      void fetch('/api/v1/projects', { signal: controller.signal })
        .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<Repository[]>; })
        .then(repos => {
          const repo = repos.find(item => !item.fork && projectPath(item.name.replace(/[-_]/g, ' ')) === path);
          if (repo) setProject({
            name: repo.name.replace(/[-_]/g, ' '), eyebrow: 'GitHub project',
            description: repo.description || '', tags: repo.language ? [repo.language] : [], sourceHref: repo.html_url,
          });
        }).catch(() => {}).finally(() => { if (!controller.signal.aborted) setFinding(false); });
    }
    return () => controller.abort();
  }, [path]);

  useEffect(() => {
    if (!project) return;
    const repository = project.sourceHref?.match(/^https:\/\/github\.com\/hariomphulre\/([^/?#]+)/i)?.[1];
    if (!repository) { setReadmeState('unavailable'); return; }
    const controller = new AbortController();
    setReadmeState('loading');
    void fetch('/api/v1/project-readme/' + encodeURIComponent(repository), { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<Readme>; })
      .then(value => { setReadme(value); setReadmeState('ready'); })
      .catch(() => { if (!controller.signal.aborted) setReadmeState('unavailable'); });
    return () => controller.abort();
  }, [project]);

  return <div className="project-detail-page page-shell">
    <a className="project-detail-back" href="/#work" onClick={event => {
      if (document.referrer && new URL(document.referrer).origin === window.location.origin &&
          new URL(document.referrer).pathname === '/' && window.history.length > 1) {
        event.preventDefault();
        window.history.back();
      }
    }}>← Back to projects</a>
    {finding ? <p role="status">Loading project…</p> : !project ? <p role="status">Project not found.</p> : <>
      <h1>{project.name}</h1>
      <div className="project-detail-gallery"><ProjectGallery name={project.name} images={projectImages(project, images)} /></div>
      <section className="project-readme" aria-label="Project README">
        {readmeState === 'loading' && <p role="status">Loading README…</p>}
        {readmeState === 'ready' && readme && <ReadmeContent readme={readme} />}
        {readmeState === 'unavailable' && <p>README is currently unavailable.</p>}
        {project.sourceHref && <a className="project-readme__source" href={readme?.pageUrl || project.sourceHref}
          target="_blank" rel="noreferrer">View README on GitHub</a>}
      </section>
    </>}
  </div>;
}
