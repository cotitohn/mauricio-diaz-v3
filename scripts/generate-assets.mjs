import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { level0SceneSvg, monogramSvg, ogPosterSvg } from './lib/fanal-svg.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const sceneDir = join(publicDir, 'scene');

const POSTERS = [
  { name: 'level0-1440', width: 1440, height: 900, layout: 'desktop' },
  { name: 'level0-800', width: 800, height: 1734, layout: 'mobile' },
];

async function rasterPoster({ name, width, height, layout }) {
  const svg = level0SceneSvg(width, height, layout);
  const base = join(sceneDir, name);
  const webp = await sharp(Buffer.from(svg)).webp({ quality: 82, effort: 6 }).toBuffer();
  const avif = await sharp(Buffer.from(svg)).avif({ quality: 55, effort: 6 }).toBuffer();
  await writeFile(`${base}.webp`, webp);
  await writeFile(`${base}.avif`, avif);
  return {
    name,
    webp: webp.length,
    avif: avif.length,
    width,
    height,
  };
}

async function rasterOg(variant, svg) {
  const path = join(publicDir, `og-${variant}.png`);
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(path, png);
  return { variant, bytes: png.length };
}

async function rasterIcons() {
  const svg = monogramSvg();
  const favicon = await sharp(Buffer.from(svg)).resize(32, 32).png().toBuffer();
  const apple = await sharp(Buffer.from(svg)).resize(180, 180).png().toBuffer();
  await writeFile(join(publicDir, 'favicon.png'), favicon);
  await writeFile(join(publicDir, 'apple-touch-icon.png'), apple);
  return { favicon: favicon.length, apple: apple.length };
}

async function main() {
  await mkdir(sceneDir, { recursive: true });

  const es = JSON.parse(readFileSync(join(root, 'src/content/site/es.json'), 'utf8'));
  const en = JSON.parse(readFileSync(join(root, 'src/content/site/en.json'), 'utf8'));

  const posterStats = [];
  for (const poster of POSTERS) {
    posterStats.push(await rasterPoster(poster));
  }

  const ogStats = [];
  for (const variant of ['es', 'en', 'root']) {
    const svg = ogPosterSvg(variant, {
      lineEs: es.positioning,
      lineEn: en.positioning,
      positioningEs: es.positioning,
      positioningEn: en.positioning,
    });
    ogStats.push(await rasterOg(variant, svg));
  }

  const icons = await rasterIcons();

  const manifest = {
    generatedAt: new Date().toISOString(),
    level0: posterStats,
    og: ogStats.map(({ variant, bytes }) => ({ variant, bytes })),
    icons,
    note: 'Procedural SVG raster until PR 12 scene capture replaces level 0.',
  };
  await writeFile(join(sceneDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  console.log('generate-assets:');
  for (const p of posterStats) {
    console.log(
      `  ${p.name}: ${p.width}x${p.height} webp=${(p.webp / 1024).toFixed(1)}KB avif=${(p.avif / 1024).toFixed(1)}KB`,
    );
  }
  for (const o of ogStats) {
    console.log(`  og-${o.variant}.png: ${(o.bytes / 1024).toFixed(1)}KB`);
  }
  console.log(
    `  favicon.png=${icons.favicon}B apple-touch-icon.png=${icons.apple}B`,
  );
}

await main();