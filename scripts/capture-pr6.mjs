import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr6');
const baseUrl = 'http://127.0.0.1:4321/mauricio-diaz-v3/';

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];

const STEPS = [0, 25, 50, 75, 100];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4321'], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 20000) {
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

async function captureIntro(browser) {
  for (const vp of VIEWPORTS) {
    for (const step of STEPS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      await page.addInitScript(() => {
        try {
          localStorage.removeItem('fanal-intro-done');
        } catch {
          /* ignore */
        }
      });
      await page.goto(`${baseUrl}es/?intro=1&introAt=${step}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#fanal-intro:not([hidden])', { timeout: 10000 });
      await page.waitForFunction(
        (expected) => {
          const text = document.querySelector('.intro__counter')?.textContent?.trim() ?? '0';
          const value = Number.parseInt(text, 10);
          return Number.isFinite(value) && Math.abs(value - expected) <= 3;
        },
        step,
        { timeout: 8000 },
      );
      await page.waitForTimeout(200);
      const file = join(outDir, `es-${vp.name}-intro-${step}-viewport.png`);
      await page.screenshot({ path: file, fullPage: false });
      console.log(`captured ${file}`);
      await page.close();
    }

    const after = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await after.addInitScript(() => {
      try {
        localStorage.setItem('fanal-intro-done', '1');
      } catch {
        /* ignore */
      }
    });
    await after.goto(`${baseUrl}es/`, { waitUntil: 'networkidle' });
    await after.waitForTimeout(600);
    const afterFile = join(outDir, `es-${vp.name}-after-intro-viewport.png`);
    await after.screenshot({ path: afterFile, fullPage: false });
    console.log(`captured ${afterFile}`);
    await after.close();
  }
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  try {
    await waitForServer();
    const browser = await chromium.launch();
    await captureIntro(browser);
    await browser.close();
  } finally {
    process.kill(-preview.pid);
  }
}

await main();