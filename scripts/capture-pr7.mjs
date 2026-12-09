import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr7');
const baseUrl = 'http://127.0.0.1:4327/mauricio-diaz-v3/es/';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 },
];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4327'], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 25000) {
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
    const hud = document.querySelector('[data-hud-optic]')?.textContent?.trim() ?? '';
    return {
      level: document.documentElement.dataset.opticLevel ?? '',
      reason: document.documentElement.dataset.opticReason ?? '',
      p95: document.documentElement.dataset.opticP95 ?? '',
      hud,
      lcpMs: lcp ? Math.round(lcp.startTime) : null,
      canvas: Boolean(document.querySelector('canvas')),
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      whatsapp: Boolean(document.querySelector('a[href*="wa.me/50433957261"]')),
    };
  });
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
    await probe.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const gpuProbe = await probe.evaluate(async () => {
      const gpu = navigator.gpu;
      if (!gpu?.requestAdapter) return { webgpu: false, adapter: false };
      try {
        const adapter = await gpu.requestAdapter();
        return {
          webgpu: true,
          adapter: Boolean(adapter),
          fallback: Boolean(adapter?.isFallbackAdapter),
        };
      } catch (error) {
        return { webgpu: true, adapter: false, error: String(error) };
      }
    });
    await probe.close();
    report.push({ probe: gpuProbe });

    for (const vp of VIEWPORTS) {
      for (const gpu of [0, 1, 2]) {
        const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
        const sceneHits = [];
        const errors = [];
        page.on('request', (req) => {
          if (req.url().includes('/scene.')) sceneHits.push(req.url());
        });
        page.on('pageerror', (err) => errors.push(String(err)));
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
        await page.goto(`${baseUrl}?gpu=${gpu}`, { waitUntil: 'networkidle' });
        await page.waitForFunction(
          () => {
            const level = document.documentElement.dataset.opticLevel;
            if (!level) return false;
            if (level === '0') return true;
            const canvas = document.querySelector('canvas');
            if (!canvas) return false;
            return Number.parseFloat(getComputedStyle(canvas).opacity) > 0.95;
          },
          null,
          { timeout: 25000 },
        );
        await page.waitForTimeout(250);
        const state = await readState(page);
        const file = join(outDir, `es-${vp.name}-gpu${gpu}-viewport.png`);
        await page.screenshot({ path: file, fullPage: false });
        report.push({
          viewport: vp.name,
          forced: gpu,
          ...state,
          sceneRequested: sceneHits.length > 0,
          errors,
          file: `docs/capturas/pr7/es-${vp.name}-gpu${gpu}-viewport.png`,
        });
        console.log(`gpu=${gpu} ${vp.name} level=${state.level} hud=${state.hud} canvas=${state.canvas} scene=${sceneHits.length > 0}`);
        await page.close();
      }
    }

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        javaScriptEnabled: false,
      });
      const page = await context.newPage();
      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      const state = await readState(page);
      const file = join(outDir, `es-${vp.name}-nojs-viewport.png`);
      await page.screenshot({ path: file, fullPage: false });
      report.push({
        viewport: vp.name,
        forced: 'nojs',
        ...state,
        file: `docs/capturas/pr7/es-${vp.name}-nojs-viewport.png`,
      });
      console.log(`nojs ${vp.name} canvas=${state.canvas} h1=${state.h1} wa=${state.whatsapp} hud=${state.hud}`);
      await context.close();
    }

    await browser.close();
    await writeFile(join(outDir, 'niveles.json'), `${JSON.stringify(report, null, 2)}\n`);
  } finally {
    try {
      process.kill(-preview.pid, 'SIGTERM');
    } catch {
      preview.kill('SIGTERM');
    }
  }
}

await main();
