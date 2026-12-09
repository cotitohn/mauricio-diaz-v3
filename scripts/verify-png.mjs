import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');

async function isAllBlack(path) {
  const { data, info } = await sharp(await readFile(path))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const threshold = 8;
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r > threshold || g > threshold || b > threshold) {
      return false;
    }
  }
  return true;
}

async function main() {
  const files = await readdir(publicDir);
  const pngs = files.filter((f) => f.endsWith('.png') && (f.startsWith('og-') || f === 'favicon.png' || f === 'apple-touch-icon.png'));
  const failures = [];
  for (const file of pngs) {
    const path = join(publicDir, file);
    if (await isAllBlack(path)) {
      failures.push(file);
    }
  }
  if (failures.length > 0) {
    console.error(`verify-png: all-black PNG(s): ${failures.join(', ')}`);
    process.exit(1);
  }
  console.log(`verify-png: ok (${pngs.length} files)`);
}

await main();