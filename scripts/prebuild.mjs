import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { monogramSvg } from './lib/fanal-svg.mjs';
import { updateBitacoraCache } from './fetch-bitacora.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const generatedDir = join(root, 'src', 'generated');
const publicDir = join(root, 'public');

function commitShort() {
  const result = spawnSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status === 0) {
    return result.stdout.trim();
  }
  return null;
}

async function main() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const generatedAt = formatter.format(new Date());
  const buildTimeHn = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Tegucigalpa',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

  const facts = {
    generatedAt,
    buildTimeHn,
    version: pkg.version,
    commitShort: commitShort(),
  };

  await mkdir(generatedDir, { recursive: true });
  await writeFile(join(generatedDir, 'facts.json'), `${JSON.stringify(facts, null, 2)}\n`);

  const mark = monogramSvg();
  await writeFile(join(generatedDir, 'monogram.svg'), mark);
  await writeFile(join(publicDir, 'monogram.svg'), mark);
  await writeFile(join(publicDir, 'favicon.svg'), mark);

  console.log(`prebuild date=${generatedAt} commit=${facts.commitShort ?? 'none'}`);

  await updateBitacoraCache();
}

await main();