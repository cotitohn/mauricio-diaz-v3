import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr5');
const baseUrl = 'http://127.0.0.1:4321/mauricio-diaz-v3/';

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];

const LOCALES = ['es', 'en'];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4321'], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 15000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      const res = await fetch(`${baseUrl}es/`);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('preview server did not become ready');
}

async function capture(browser, reducedMotion) {
  const suffix = reducedMotion ? '-reduced-motion' : '';
  for (const locale of LOCALES) {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
        reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
      });
      await page.goto(`${baseUrl}${locale}/`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(700);
      const viewportFile = join(outDir, `${locale}-${vp.name}${suffix}-viewport.png`);
      await page.screenshot({ path: viewportFile, fullPage: false });
      console.log(`captured ${viewportFile}`);
      await page.close();
    }
  }
}

async function captureFullEs1440(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${baseUrl}es/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const file = join(outDir, 'es-1440x900-fullpage.png');
  await page.screenshot({ path: file, fullPage: true });
  console.log(`captured ${file}`);
  await page.close();
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  try {
    await waitForServer();
    const browser = await chromium.launch();
    await capture(browser, false);
    await capture(browser, true);
    await captureFullEs1440(browser);
    await browser.close();
  } finally {
    process.kill(-preview.pid);
  }
}

await main();