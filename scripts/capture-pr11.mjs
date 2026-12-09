import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr11');
const baseUrl = 'http://127.0.0.1:4331/mauricio-diaz-v3/es/';

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1440x900', width: 1440, height: 900 },
];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4331'], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 20000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      const res = await fetch(baseUrl);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('preview server did not become ready');
}

async function preparePage(page) {
  await page.addInitScript(() => {
    localStorage.setItem('fanal-intro-done', '1');
    localStorage.setItem('fanal-motion', 'on');
  });
  await page.goto(`${baseUrl}?gpu=0`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  try {
    await waitForServer();
    const browser = await chromium.launch();

    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      await preparePage(page);
      const section = page.locator('#bitacora');
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const file = join(outDir, `es-${vp.name}-viewport.png`);
      await page.screenshot({ path: file, fullPage: false });
      const box = await section.boundingBox();
      if (!box || box.height < 24) {
        throw new Error(`bitacora not visible in ${vp.name}`);
      }
      console.log(`captured ${file} sectionHeight=${box.height.toFixed(0)}`);
      await page.close();
    }

    await browser.close();
  } finally {
    process.kill(-preview.pid);
  }
}

await main();