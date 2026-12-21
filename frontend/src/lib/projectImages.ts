import type { Project } from '../data/portfolio';

export type ImageManifest = Record<string, string[]>;

export function projectImages(project: Project, manifest: ImageManifest): string[] {
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const repository = project.sourceHref?.split('/').filter(Boolean).pop();
  return (project.imageFolder && manifest[normalize(project.imageFolder)]) ||
    (repository && manifest[normalize(repository)]) || manifest[normalize(project.name)] || [];
}
