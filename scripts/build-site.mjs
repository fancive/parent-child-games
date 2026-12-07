import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const outDir = join(root, '_site');

const FILES = [
  'index.html',
  'lobby.css',
  'icon.svg',
  'manifest.json',
  'sw.js',
  'offline.html',
  '404.html',
];

const DIRS = [
  'kitchen-game',
  'bear-supermarket',
  'english-game',
  'coloring-game',
  'number-game',
  'princess-dressup',
  'shared',
];

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, '.nojekyll'), '');

for (const file of FILES) {
  const src = join(root, file);
  if (!existsSync(src)) {
    throw new Error(`Missing required site file: ${file}`);
  }
  cpSync(src, join(outDir, file));
}

for (const dir of DIRS) {
  const src = join(root, dir);
  if (!existsSync(src)) {
    throw new Error(`Missing required site directory: ${dir}`);
  }
  cpSync(src, join(outDir, dir), { recursive: true });
}

// Guard against deployment drift: every asset listed in sw.js must exist in _site/
const swSource = readFileSync(join(root, 'sw.js'), 'utf8');
const swAssets = [...swSource.matchAll(/'(\.\/[^']+)'/g)]
  .map((m) => m[1].replace(/^\.\//, ''))
  .filter((p) => p.length > 0);

const missing = swAssets.filter((rel) => !existsSync(join(outDir, rel)));
if (missing.length > 0) {
  throw new Error(`sw.js assets missing from _site: ${missing.join(', ')}`);
}

console.log(
  `Staged ${FILES.length} files and ${DIRS.length} dirs into _site/ (${swAssets.length} SW assets verified).`,
);
