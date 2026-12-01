import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const generatedDir = join(root, 'src', 'generated');
const publicDir = join(root, 'public');

const ABISMO = 'oklch(0.15 0.025 250)';
const HUESO = 'oklch(0.93 0.012 95)';
const LUZ = 'oklch(0.97 0.035 88)';
const HUD = 'oklch(0.68 0.025 240)';

function monogramSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-labelledby="title desc">
  <title id="title">Monograma MD de Mauricio Diaz</title>
  <desc id="desc">Monograma v3 sobre fondo abismo</desc>
  <rect width="96" height="96" fill="${ABISMO}"/>
  <circle cx="48" cy="48" r="44" fill="none" stroke="${HUD}" stroke-width="0.75" opacity="0.6"/>
  <text x="48" y="58" text-anchor="middle" font-family="Anybody, sans-serif" font-size="28" font-weight="700" fill="${LUZ}">MD</text>
</svg>
`;
}

function ogSvg({ kicker, line, pathLabel }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${ABISMO}"/>
  <text x="72" y="96" fill="${HUD}" font-family="Martian Mono, monospace" font-size="20" letter-spacing="0.12em">${kicker}</text>
  <text x="72" y="220" fill="${LUZ}" font-family="Anybody, sans-serif" font-size="88" font-weight="660">Mauricio Diaz</text>
  <text x="72" y="300" fill="${HUESO}" font-family="Familjen Grotesk, sans-serif" font-size="32">${line}</text>
  <text x="72" y="560" fill="${HUD}" font-family="Martian Mono, monospace" font-size="18">${pathLabel}</text>
  <circle cx="1020" cy="280" r="120" fill="none" stroke="${HUD}" stroke-width="1"/>
  <text x="1020" y="295" text-anchor="middle" fill="${LUZ}" font-family="Anybody, sans-serif" font-size="56" font-weight="700">MD</text>
</svg>
`;
}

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

  const facts = {
    generatedAt,
    version: pkg.version,
    commitShort: commitShort(),
  };

  await mkdir(generatedDir, { recursive: true });
  await writeFile(join(generatedDir, 'facts.json'), `${JSON.stringify(facts, null, 2)}\n`);

  const mark = monogramSvg();
  await writeFile(join(generatedDir, 'monogram.svg'), mark);
  await writeFile(join(publicDir, 'monogram.svg'), mark);
  await writeFile(join(publicDir, 'favicon.svg'), mark);

  const es = JSON.parse(readFileSync(join(root, 'src/content/site/es.json'), 'utf8'));
  const en = JSON.parse(readFileSync(join(root, 'src/content/site/en.json'), 'utf8'));

  await writeFile(
    join(publicDir, 'og-es.svg'),
    ogSvg({
      kicker: 'ES · INGENIERO DE PRODUCTO',
      line: es.positioning,
      pathLabel: 'cotitohn.github.io/mauricio-diaz-v3/es/',
    }),
  );
  await writeFile(
    join(publicDir, 'og-en.svg'),
    ogSvg({
      kicker: 'EN · PRODUCT ENGINEER',
      line: en.positioning,
      pathLabel: 'cotitohn.github.io/mauricio-diaz-v3/en/',
    }),
  );
  await writeFile(
    join(publicDir, 'og-root.svg'),
    ogSvg({
      kicker: 'ES · EN',
      line: 'Ingeniero de producto. Product engineer.',
      pathLabel: 'cotitohn.github.io/mauricio-diaz-v3/',
    }),
  );

  console.log(`prebuild date=${generatedAt} commit=${facts.commitShort ?? 'none'}`);
}

await main();