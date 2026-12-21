import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { fileURLToPath } from 'node:url';

const repositoryRoot = fileURLToPath(new URL('../', import.meta.url));
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
function isListening(port) {
  return new Promise((resolve) => {
    const socket = createConnection({ host: '127.0.0.1', port });
    const finish = (listening) => {
      socket.destroy();
      resolve(listening);
    };
    socket.setTimeout(350, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
}

const frontendAlreadyRunning = await isListening(5173);
const services = [
  { name: 'backend', script: 'dev' },
  ...(!frontendAlreadyRunning ? [{ name: 'frontend', script: 'dev:vite' }] : []),
];
const children = services.map((service) => spawn(npmCommand, ['run', service.script], {
  cwd: fileURLToPath(new URL(`../${service.name}/`, import.meta.url)),
  stdio: 'inherit',
  env: process.env,
  shell: process.platform === 'win32',
}));

let stopping = false;

function stopAll(signal = 'SIGTERM') {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill(signal);
  }
}

for (const [index, child] of children.entries()) {
  child.on('error', (error) => {
    console.error(`Unable to start ${services[index].name} development server:`, error.message);
    process.exitCode = 1;
    stopAll();
  });
  child.on('exit', (code, signal) => {
    if (stopping) return;
    if (code !== 0) {
      console.error(`${services[index].name} development server exited (${signal ?? code ?? 'unknown'}).`);
      process.exitCode = code ?? 1;
      stopAll();
    }
  });
}

process.on('SIGINT', () => stopAll('SIGINT'));
process.on('SIGTERM', () => stopAll('SIGTERM'));

console.log(frontendAlreadyRunning
  ? `Starting the API for the existing frontend at ${repositoryRoot}`
  : `Starting the API and frontend from ${repositoryRoot}`);
