// Shared helpers for the node:test suites. Run `astro build` before the tests (npm test does).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

export const CHROME_PATH =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** Contents of a built file, e.g. readDist('index.html') or readDist('km.html'). */
export function readDist(relPath) {
  return readFileSync(path.join(dist, relPath), 'utf8');
}

export function distExists(relPath) {
  return existsSync(path.join(dist, relPath));
}

/** All built CSS, concatenated. */
export function builtCss() {
  const dir = path.join(dist, '_astro');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
}

function parseVars(block) {
  const vars = {};
  for (const m of block.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

/** Custom properties from src/styles/global.css; dark overrides light. */
export function tokens(scheme) {
  const css = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
  const light = parseVars(css.match(/^:root\s*\{([\s\S]*?)^\}/m)[1]);
  if (scheme === 'light') return light;
  const dark = css.match(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/);
  return { ...light, ...parseVars(dark[1]) };
}

const PORT = 4329;

/** Serve dist/ with `astro preview`; resolves once it answers. */
export async function startPreview() {
  const proc = spawn('npx', ['astro', 'preview', '--port', String(PORT)], {
    cwd: root,
    stdio: 'ignore',
    detached: true,
  });
  const url = `http://localhost:${PORT}`;
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  return {
    url,
    async stop() {
      try {
        process.kill(-proc.pid);
      } catch {}
      // `astro preview` may detach its own server; make sure nothing keeps the port.
      spawnSync('pkill', ['-f', `astro preview --port ${PORT}`]);
    },
  };
}
