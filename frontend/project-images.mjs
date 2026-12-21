import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));
const imageExtension = /\.(?:png|jpe?g|webp|avif|gif)$/i;
const naturalOrder = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

function entries(directory) {
  try {
    return readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function projectImageManifest() {
  const projects = {};
  // Prefer the explicitly named folder if both locations contain a project.
  for (const root of ['projects', 'hackathons']) {
    const directory = join(publicDirectory, 'images', root);
    for (const folder of entries(directory).filter(entry => entry.isDirectory())) {
      const key = folder.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!key) continue;
      const folderPath = join(directory, folder.name);
      const files = entries(folderPath)
        .filter(entry => entry.isFile() && imageExtension.test(entry.name))
        .sort((a, b) => naturalOrder.compare(a.name, b.name));
      const hashes = new Set();
      const images = [];
      for (const file of files) {
        const hash = createHash('sha256').update(readFileSync(join(folderPath, file.name))).digest('hex');
        if (hashes.has(hash)) continue;
        hashes.add(hash);
        images.push(`/images/${root}/${encodeURIComponent(folder.name)}/${encodeURIComponent(file.name)}`);
        if (images.length === 5) break;
      }
      if (images.length) projects[key] = images;
    }
  }
  return projects;
}

export function projectImagesPlugin() {
  return {
    name: 'project-images',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/project-images.json') return next();
        response.setHeader('Content-Type', 'application/json');
        response.setHeader('Cache-Control', 'no-store');
        response.end(JSON.stringify(projectImageManifest()));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'project-images.json', source: JSON.stringify(projectImageManifest()) });
    },
  };
}
