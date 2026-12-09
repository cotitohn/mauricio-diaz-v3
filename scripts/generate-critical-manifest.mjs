/**
 * Post-build manifest of critical resources for intro progress (brief §6.3).
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const astroDir = join(dist, '_astro');
const publicDir = join(root, 'public');
const BASE = '/mauricio-diaz-v3';

function bytes(path) {
  return statSync(path).size;
}

function findAstroFile(hint) {
  const files = readdirSync(astroDir);
  return files.find((f) => f.includes(hint));
}

function main() {
  const shellJs = findAstroFile('BaseLayout');
  const shellCss = findAstroFile('.css');
  if (!shellJs || !shellCss) {
    throw new Error('critical-manifest: missing shell assets in dist/_astro');
  }

  const introJs = findAstroFile('Intro.astro');

  const groups = [
    {
      id: 'font-hero',
      bytes: bytes(join(publicDir, 'fonts', 'anybody.woff2')),
      urls: [`${BASE}/fonts/anybody.woff2`],
    },
    {
      id: 'css-shell',
      bytes: bytes(join(astroDir, shellCss)),
      urls: [`${BASE}/_astro/${shellCss}`],
    },
    {
      id: 'js-shell',
      bytes: bytes(join(astroDir, shellJs)),
      urls: [`${BASE}/_astro/${shellJs}`],
    },
    {
      id: 'level0',
      bytes: bytes(join(publicDir, 'scene', 'level0-800.webp')),
      oneOf: true,
      urls: [
        `${BASE}/scene/level0-1440.avif`,
        `${BASE}/scene/level0-1440.webp`,
        `${BASE}/scene/level0-800.avif`,
        `${BASE}/scene/level0-800.webp`,
      ],
    },
  ];

  if (introJs) {
    groups.push({
      id: 'js-intro',
      bytes: bytes(join(astroDir, introJs)),
      urls: [`${BASE}/_astro/${introJs}`],
    });
  }

  const sceneFiles = readdirSync(astroDir).filter((name) => /^scene-.*\.js$/.test(name) || /^scene\..*\.js$/.test(name));
  if (!sceneFiles.length) {
    throw new Error('critical-manifest: missing scene chunk in dist/_astro');
  }
  const sceneBytes = sceneFiles.reduce((sum, name) => sum + bytes(join(astroDir, name)), 0);
  const sceneGzip = sceneFiles.reduce(
    (sum, name) => sum + gzipSync(readFileSync(join(astroDir, name))).length,
    0,
  );
  groups.push({
    id: 'scene',
    bytes: sceneBytes,
    gzipBytes: sceneGzip,
    optional: true,
    urls: sceneFiles.map((name) => `${BASE}/_astro/${name}`),
  });
  console.log(`critical-manifest: scene chunk ${sceneFiles.join(', ')} bytes=${sceneBytes} gzip=${sceneGzip}`);

  const totalBytes = groups.filter((g) => !g.optional).reduce((sum, g) => sum + g.bytes, 0);

  const manifest = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    totalBytes,
    groups,
  };

  const json = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(join(dist, 'critical-manifest.json'), json);
  writeFileSync(join(publicDir, 'critical-manifest.json'), json);
  console.log(`critical-manifest: ${groups.length} groups, totalBytes=${totalBytes}`);
}

main();