import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr12');
const port = 4332;
const baseUrl = `http://127.0.0.1:${port}/mauricio-diaz-v3/es/`;

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];

const INTRO_STEPS = [0, 25, 50, 75, 100];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', `--port`, String(port)], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 30000) {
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

async function readState(page) {
  return page.evaluate(() => {
    const lcp = performance.getEntriesByType('largest-contentful-paint').at(-1);
    return {
      level: document.documentElement.dataset.opticLevel ?? '0',
      reason: document.documentElement.dataset.opticReason ?? '',
      hud: document.querySelector('[data-hud-optic]')?.textContent?.trim() ?? '',
      h1: document.querySelectorAll('h1').length,
      h1Text: document.querySelector('h1')?.textContent?.trim() ?? '',
      cta: document.querySelectorAll('a.cta-primary').length,
      wa: document.querySelectorAll('a[href*="wa.me/50433957261"]').length,
      canvas: Boolean(document.querySelector('canvas')),
      lcpMs: lcp ? Math.round(lcp.startTime) : null,
    };
  });
}

async function prepareNormal(page, gpu) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('fanal-intro-done', '1');
      localStorage.setItem('fanal-motion', 'on');
    } catch {
      /* ignore */
    }
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(type, attrs) {
      if (String(type).includes('webgl')) {
        attrs = { ...attrs, preserveDrawingBuffer: true };
      }
      return original.call(this, type, attrs);
    };
  });
  const q = gpu === undefined ? '' : `?gpu=${gpu}`;
  await page.goto(`${baseUrl}${q}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(
    () => {
      const level = document.documentElement.dataset.opticLevel;
      if (!level) return false;
      if (level === '0') return true;
      const canvas = document.querySelector('canvas');
      return canvas && Number.parseFloat(getComputedStyle(canvas).opacity) > 0.9;
    },
    null,
    { timeout: 28000 },
  ).catch(() => {});
  await page.waitForTimeout(300);
}

async function captureViewportModes(browser, report) {
  for (const vp of VIEWPORTS) {
    const normal = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await prepareNormal(normal, 0);
    const normalFile = join(outDir, `es-${vp.name}-normal-gpu0-viewport.png`);
    await normal.screenshot({ path: normalFile, fullPage: false });
    report.push({ mode: 'normal', viewport: vp.name, gpu: 0, file: normalFile, ...(await readState(normal)) });
    await normal.close();

    const reduced = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: 'reduce',
    });
    await prepareNormal(reduced, 0);
    const reducedFile = join(outDir, `es-${vp.name}-reduced-motion-viewport.png`);
    await reduced.screenshot({ path: reducedFile, fullPage: false });
    report.push({
      mode: 'reduced-motion',
      viewport: vp.name,
      file: reducedFile,
      ...(await readState(reduced)),
    });
    await reduced.close();

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      javaScriptEnabled: false,
    });
    const nojs = await context.newPage();
    await nojs.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await nojs.waitForTimeout(200);
    const nojsFile = join(outDir, `es-${vp.name}-nojs-viewport.png`);
    await nojs.screenshot({ path: nojsFile, fullPage: false });
    report.push({ mode: 'no-js', viewport: vp.name, file: nojsFile, ...(await readState(nojs)) });
    await context.close();
  }
}

async function captureGpuLevels(browser, report) {
  for (const vp of VIEWPORTS) {
    for (const gpu of [0, 1, 2, 3]) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      await prepareNormal(page, gpu);
      const state = await readState(page);
      const file = join(outDir, `es-${vp.name}-gpu${gpu}-viewport.png`);
      await page.screenshot({ path: file, fullPage: false });
      if (gpu === 1 && vp.name === '1440x900') {
        await page.locator('#confidencialidad').scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        const confFile = join(outDir, `es-${vp.name}-gpu1-confidencialidad-viewport.png`);
        await page.screenshot({ path: confFile, fullPage: false });
        report.push({ type: 'confidencialidad', file: confFile });
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(400);
        const endFile = join(outDir, `es-${vp.name}-gpu1-contacto-final-viewport.png`);
        await page.screenshot({ path: endFile, fullPage: false });
        report.push({ type: 'contact-final', file: endFile });
      }
      report.push({ type: 'gpu', viewport: vp.name, forced: gpu, result: Number(state.level), ...state, file });
      await page.close();
    }
  }
}

async function captureIntro(browser, report) {
  for (const vp of VIEWPORTS) {
    for (const step of INTRO_STEPS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      await page.addInitScript(() => {
        try {
          localStorage.removeItem('fanal-intro-done');
        } catch {
          /* ignore */
        }
      });
      await page.goto(`${baseUrl}?intro=1&introAt=${step}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#fanal-intro:not([hidden])', { timeout: 12000 }).catch(() => {});
      await page.waitForTimeout(250);
      const file = join(outDir, `es-${vp.name}-intro-${step}-viewport.png`);
      await page.screenshot({ path: file, fullPage: false });
      report.push({ type: 'intro', viewport: vp.name, step, file });
      await page.close();
    }
  }
}

async function lifecycleChecks(browser, report) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await prepareNormal(page, 1);
  const before = await readState(page);
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(150);
  const hidden = await page.evaluate(() => document.hidden);
  report.push({ type: 'visibilitychange', levelBefore: before.level, documentHidden: hidden });

  const loss = await page.evaluate(async () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return { tested: false, reason: 'no canvas' };
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { tested: false, reason: 'no gl context' };
    const ext = gl.getExtension('WEBGL_lose_context');
    if (!ext) return { tested: false, reason: 'no lose_context ext' };
    const levelBefore = document.documentElement.dataset.opticLevel;
    ext.loseContext();
    await new Promise((r) => setTimeout(r, 600));
    const levelAfter = document.documentElement.dataset.opticLevel;
    const poster = Boolean(document.querySelector('.scene__poster, .scene__img'));
    return { tested: true, levelBefore, levelAfter, posterVisible: poster };
  });
  report.push({ type: 'webglcontextlost', ...loss });
  await page.close();
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  const report = [];
  try {
    await waitForServer();
    const browser = await chromium.launch({
      args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan'],
    });

    const probe = await browser.newPage();
    const gpuProbe = await probe.evaluate(async () => {
      const gpu = navigator.gpu;
      if (!gpu?.requestAdapter) return { adapter: false };
      const adapter = await gpu.requestAdapter();
      return { adapter: Boolean(adapter), fallback: Boolean(adapter?.isFallbackAdapter) };
    });
    await probe.close();
    report.push({ probe: gpuProbe });

    await captureViewportModes(browser, report);
    await captureGpuLevels(browser, report);
    await captureIntro(browser, report);
    await lifecycleChecks(browser, report);

    await browser.close();
    await writeFile(join(outDir, 'niveles.json'), `${JSON.stringify(report, null, 2)}\n`);
    console.log(`wrote ${join(outDir, 'niveles.json')} (${report.length} entries)`);
  } finally {
    try {
      process.kill(-preview.pid, 'SIGTERM');
    } catch {
      preview.kill('SIGTERM');
    }
  }
}

await main();