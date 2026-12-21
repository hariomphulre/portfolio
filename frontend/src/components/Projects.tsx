import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { projects, type Project } from '../data/portfolio';
import { ProjectCard } from './ProjectCard';
import { projectImages, type ImageManifest } from '../lib/projectImages';

type Repository = { name: string; html_url: string; description: string | null; language: string | null; fork: boolean };
type FilterKind = 'domain' | 'tech';

const domainPriority = ['AI', 'Machine Learning', 'Cloud', 'Live Streaming'];
const techGroups = [
  ['Node.js', 'Flask', 'Python', 'Java', 'Go', 'C++', 'C#', '.NET', 'JavaScript', 'TypeScript', 'PostgreSQL', 'MongoDB', 'Redis', 'MySQL'],
  ['React.js', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Vue.js', 'Angular'],
  ['YOLOv11', 'Computer Vision', 'Face Recognition', 'OCR', 'TensorFlow', 'PyTorch', 'Vertex AI'],
  ['Docker', 'Nginx', 'GitHub Actions', 'Kubernetes', 'Git', 'Linux', 'VPS', 'HLS', 'FFmpeg'],
  ['AWS S3', 'Google Cloud', 'Google Earth Engine', 'Firebase', 'Cloudinary'],
  ['System Design', 'Microservices', 'Kafka', 'RabbitMQ'],
];
const techRank = new Map(techGroups.flatMap((group, index) => group.map(value => [value.toLowerCase(), index] as const)));
const topTech = new Map([['node.js', 0], ['next.js', 1], ['flask', 2], ['react.js', 3], ['typescript', 4]]);
function ordered(values: string[], priority: string[]): string[] {
  const ranks = new Map(priority.map((value, index) => [value.toLowerCase(), index]));
  return values.sort((a, b) => (ranks.get(a.toLowerCase()) ?? Infinity) - (ranks.get(b.toLowerCase()) ?? Infinity) || a.localeCompare(b));
}


function FilterMenu({ label, options, selected, open, onOpen, onSelect }: {
  label: string; options: string[]; selected: string[]; open: boolean;
  onOpen: () => void; onSelect: (value: string) => void;
}) {
  return <div className="project-filter-menu" data-project-filter-menu>
    <button type="button" className="project-filter-button" aria-expanded={open} onClick={onOpen}>
      <span className="material-symbols-outlined" aria-hidden="true">filter_alt</span>
      {label}{selected.length > 0 && <span className="project-filter-count">{selected.length}</span>}
    </button>
    {open && <div className="project-filter-options" aria-label={label}>
      {options.length ? options.map(option => <label key={option}>
        <input type="checkbox" checked={selected.includes(option)} onChange={() => onSelect(option)} />
        <span>{option}</span>
      </label>) : <span className="project-filter-empty">No options available</span>}
    </div>}
  </div>;
}

export function Projects() {
  const [expanded, setExpanded] = useState(false);
  const [extra, setExtra] = useState<Project[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<ImageManifest>({});
  const [domains, setDomains] = useState<string[]>([]);
  const [tech, setTech] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [openMenu, setOpenMenu] = useState<FilterKind | null>(null);
  const pending = useRef(false);
  const toolbar = useRef<HTMLDivElement>(null);
  const filtering = !!(domains.length || tech.length || query.trim());

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v1/project-images', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Project images unavailable');
        return response.json() as Promise<ImageManifest>;
      })
      .then(setImages)
      .catch(() => { /* Cards remain available if the image service is offline. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const close = (event: PointerEvent) => {
      if (!toolbar.current?.contains(event.target as Node) ||
          !(event.target as Element).closest('[data-project-filter-menu]')) setOpenMenu(null);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenMenu(null); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [openMenu]);

  const loadProjects = useCallback(async () => {
    if (extra || pending.current) return;
    pending.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch('/api/v1/projects');
      if (!response.ok) throw new Error('Projects unavailable');
      const repos = await response.json() as Repository[];
      const existing = new Set(projects.map(project => project.sourceHref?.toLowerCase().replace(/\/$/, '')));
      setExtra(repos.filter(repo => !repo.fork && repo.name.toLowerCase() !== 'hariomphulre' && !existing.has(repo.html_url.toLowerCase())).map(repo => ({
        name: repo.name.replace(/[-_]/g, ' '),
        eyebrow: 'GitHub project',
        description: repo.description || 'View the repository for project details.',
        tags: repo.language ? [repo.language] : [],
        sourceHref: repo.html_url,
      })));
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }, [extra]);

  useEffect(() => {
    if (expanded || filtering) void loadProjects();
  }, [expanded, filtering, loadProjects]);

  const allProjects = useMemo(() => [...projects, ...(extra || [])], [extra]);
  const options = useMemo(() => {
    const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));
    return {
      domain: ordered(unique(allProjects.flatMap(project => project.domains || [])), domainPriority),
      tech: unique(allProjects.flatMap(project => project.tags)).sort((a, b) =>
        (topTech.get(a.toLowerCase()) ?? 5) - (topTech.get(b.toLowerCase()) ?? 5) ||
        (techRank.get(a.toLowerCase()) ?? 99) - (techRank.get(b.toLowerCase()) ?? 99) || a.localeCompare(b)),
    };
  }, [allProjects]);
  const visible = filtering ? allProjects.filter(project => {
    const matchesDomain = !domains.length || domains.some(value => project.domains?.includes(value));
    const matchesTech = !tech.length || tech.some(value => project.tags.includes(value));
    const searchable = [project.name, project.description, ...(project.domains || []), ...project.tags].join(' ').toLowerCase();
    const matchesQuery = query.toLowerCase().trim().split(/\s+/).every(word => searchable.includes(word));
    return matchesDomain && matchesTech && matchesQuery;
  }) : [...projects.slice(0, 6), ...(expanded ? (extra || []) : [])];

  function toggleFilter(kind: FilterKind, value: string) {
    const update = kind === 'domain' ? setDomains : setTech;
    update(previous => previous.includes(value) ? previous.filter(item => item !== value) : [...previous, value]);
  }

  function clearAll() {
    setDomains([]);
    setTech([]);
    setQuery('');
    setOpenMenu(null);
  }

  return <section className="section portfolio-section" id="work">
    <div className="projects-toolbar" ref={toolbar}>
      <h2>Projects</h2>
      <div className="projects-toolbar__filters">
        {(['domain', 'tech'] as const).map(kind => <FilterMenu key={kind}
          label={kind === 'domain' ? 'Domain Filter' : 'Tech Filter'} options={options[kind]}
          selected={kind === 'domain' ? domains : tech} open={openMenu === kind}
          onOpen={() => setOpenMenu(current => current === kind ? null : kind)}
          onSelect={value => toggleFilter(kind, value)} />)}
        <button type="button" className="project-clear-filters" disabled={!filtering} onClick={clearAll}>
          <span className="material-symbols-outlined" aria-hidden="true">close</span>Clear All
        </button>
      </div>
      <label className="projects-search">
        <span className="material-symbols-outlined" aria-hidden="true">search</span>
        <input type="search" placeholder="Search tech, languages, tools, etc..." aria-label="Search projects by technology, domain or name"
          value={query} onChange={event => setQuery(event.target.value)} />
      </label>
    </div>
    <div className="portfolio-grid" id="project-list">
      {visible.map(project => <ProjectCard key={project.sourceHref || project.name}
        project={project} images={projectImages(project, images)} />)}
    </div>
    {filtering && !visible.length && <p className="load-message" role="status">No matching projects.</p>}
    {(expanded || filtering) && loading && <p className="load-message" role="status">Loading more projects…</p>}
    {(expanded || filtering) && failed && <p className="load-message" role="status">More projects could not be loaded.
      {' '}<button type="button" onClick={() => void loadProjects()}>Retry</button></p>}
    {!filtering && <button className="expand-projects" type="button" aria-expanded={expanded}
      aria-controls="project-list" onClick={() => setExpanded(value => !value)}>
      {expanded ? 'View less projects ↑' : 'View all projects ↓'}
    </button>}
  </section>;
}
