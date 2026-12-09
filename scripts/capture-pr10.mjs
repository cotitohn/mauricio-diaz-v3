import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr10');
const baseUrl = 'http://127.0.0.1:4330/mauricio-diaz-v3/es/';

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4330'], {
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
  await page.waitForTimeout(500);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  try {
    await waitForServer();
    const browser = await chromium.launch();

    const hoverPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await preparePage(hoverPage);
    const cta = hoverPage.locator('.cta-primary').first();
    await cta.scrollIntoViewIfNeeded();
    await cta.hover();
    await hoverPage.waitForTimeout(280);
    const hoverFile = join(outDir, 'es-1440x900-cta-hover-viewport.png');
    await hoverPage.screenshot({ path: hoverFile, fullPage: false });
    console.log(`captured ${hoverFile}`);
    await hoverPage.close();

    const focusPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await preparePage(focusPage);
    const link = focusPage.locator('.landing a:not(.cta-primary)').first();
    await link.scrollIntoViewIfNeeded();
    await link.focus();
    await focusPage.waitForTimeout(200);
    const focusFile = join(outDir, 'es-1440x900-link-focus-viewport.png');
    await focusPage.screenshot({ path: focusFile, fullPage: false });
    console.log(`captured ${focusFile}`);
    await focusPage.close();

    const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await preparePage(mobilePage);
    await mobilePage.evaluate(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, max);
    });
    await mobilePage.waitForTimeout(400);
    const mobileFile = join(outDir, 'es-390x844-page-end-hud-viewport.png');
    await mobilePage.screenshot({ path: mobileFile, fullPage: false });
    const rumbo = await mobilePage.locator('[data-hud-bearing] .hud__mono').first().textContent();
    if (!rumbo?.includes('324') && !rumbo?.includes('Contacto')) {
      throw new Error(`HUD rumbo at page end unexpected: ${rumbo}`);
    }
    console.log(`captured ${mobileFile} (HUD: ${rumbo?.trim()})`);
    await mobilePage.close();

    await browser.close();
  } finally {
    process.kill(-preview.pid);
  }
}

await main();