import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPageMd, renderRootMd } from '../src/lib/render-text.ts';

function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const facts = readJson('src/generated/facts.json');
const es = readJson('src/content/site/es.json');
const en = readJson('src/content/site/en.json');
const gate = readJson('src/content/gate.json');
let bitacora = null;
try {
  bitacora = readJson('src/data/bitacora.json');
} catch {
  bitacora = { fetchedAt: null, entries: [] };
}

writeFileSync(join(dist, 'index.md'), renderRootMd(gate, facts));
writeFileSync(join(dist, 'es', 'index.md'), renderPageMd(es, facts, bitacora));
writeFileSync(join(dist, 'en', 'index.md'), renderPageMd(en, facts, bitacora));

console.log('postbuild: wrote index.md twins for /, /es/, /en/');

const manifest = spawnSync(process.execPath, ['scripts/generate-critical-manifest.mjs'], {
  cwd: root,
  stdio: 'inherit',
});
if (manifest.status !== 0) {
  process.exit(manifest.status ?? 1);
}