import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr8');
const baseUrl = 'http://127.0.0.1:4328/mauricio-diaz-v3/es/';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844 },
];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', '4328'], {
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

function circleHitsRect(cx, cy, r, rect) {
  const x = Math.max(rect.left, Math.min(cx, rect.right));
  const y = Math.max(rect.top, Math.min(cy, rect.bottom));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy < r * r;
}

function wedgeHitsRect(cx, cy, angle, reach, half, rect) {
  const dirx = Math.sin(angle);
  const diry = -Math.cos(angle);
  const points = [
    [rect.left, rect.top],
    [rect.right, rect.top],
    [rect.left, rect.bottom],
    [rect.right, rect.bottom],
    [(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2],
  ];
  return points.some(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 1 || dist > reach) return false;
    const dot = (dx / dist) * dirx + (dy / dist) * diry;
    return dot > Math.cos(half);
  });
}

function relLuma(r, g, b) {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a, b) {
  const L1 = Math.max(a, b);
  const L2 = Math.min(a, b);
  return (L1 + 0.05) / (L2 + 0.05);
}

async function boxContrast(png, viewportW, viewportH, rect) {
  const meta = await sharp(png).metadata();
  const scaleX = (meta.width ?? viewportW) / viewportW;
  const scaleY = (meta.height ?? viewportH) / viewportH;
  const left = Math.max(0, Math.floor(rect.left * scaleX));
  const top = Math.max(0, Math.floor(rect.top * scaleY));
  const right = Math.min(meta.width ?? 0, Math.ceil(rect.right * scaleX));
  const bottom = Math.min(meta.height ?? 0, Math.ceil(rect.bottom * scaleY));
  if (right - left < 2 || bottom - top < 2) return null;
  const img = sharp(png).extract({
    left,
    top,
    width: right - left,
    height: bottom - top,
  });
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lumas = [];
  for (let i = 0; i < data.length; i += 4) {
    lumas.push(relLuma(data[i], data[i + 1], data[i + 2]));
  }
  lumas.sort((a, b) => a - b);
  const q = (p) => lumas[Math.min(lumas.length - 1, Math.floor(p * (lumas.length - 1)))];
  const dark = q(0.08);
  const light = q(0.92);
  return {
    pixels: lumas.length,
    dark: Number(dark.toFixed(4)),
    light: Number(light.toFixed(4)),
    ratio: Number(contrast(light, dark).toFixed(2)),
    width: info.width,
    height: info.height,
  };
}

async function readGeometry(page) {
  return page.evaluate(() => {
    const host = document.querySelector('.scene');
    const boxes = (sel) =>
      [...document.querySelectorAll(sel)].flatMap((el) =>
        [...el.getClientRects()].map((r) => ({
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        })),
      );
    return {
      scroll: host?.dataset.scroll ?? '',
      lensX: Number(host?.dataset.lensX ?? NaN),
      lensY: Number(host?.dataset.lensY ?? NaN),
      lensR: Number(host?.dataset.lensR ?? NaN),
      beam: Number(host?.dataset.beam ?? NaN),
      reserved: host?.dataset.reserved ?? '',
      section: host?.dataset.section ?? '',
      march: host?.dataset.opticMarch ?? '',
      draws: host?.dataset.opticDraws ?? '',
      level: document.documentElement.dataset.opticLevel ?? '',
      reason: document.documentElement.dataset.opticReason ?? '',
      p95: document.documentElement.dataset.opticP95 ?? '',
      hud: document.querySelector('[data-hud-optic]')?.textContent?.trim() ?? '',
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      declaration: document.querySelector('.declaration__text')?.textContent?.trim() ?? '',
      canvas: Boolean(document.querySelector('canvas')),
      canvasZ: document.querySelector('canvas')
        ? getComputedStyle(document.querySelector('canvas')).zIndex
        : '',
      canvasPe: document.querySelector('canvas')
        ? getComputedStyle(document.querySelector('canvas')).pointerEvents
        : '',
      h1Boxes: boxes('h1'),
      declarationBoxes: boxes('.declaration__text'),
      w: window.innerWidth,
      h: window.innerHeight,
    };
  });
}

function overlapReport(state) {
  if (!state.canvas || !Number.isFinite(state.lensR)) {
    return { lensHitsH1: false, lensHitsDeclaration: false, beamHitsH1: false, beamHitsDeclaration: false };
  }
  const cx = state.lensX * state.w;
  const cy = state.lensY * state.h;
  const radius = state.lensR * state.h;
  const reach = radius * (state.w < 900 ? 1.05 : 1.45);
  const lensHits = (boxes) => boxes.some((box) => circleHitsRect(cx, cy, radius, box));
  const beamHits = (boxes) =>
    boxes.some((box) => wedgeHitsRect(cx, cy, state.beam, reach * 0.9, 0.2, box));
  return {
    lensHitsH1: lensHits(state.h1Boxes),
    lensHitsDeclaration: lensHits(state.declarationBoxes),
    beamHitsH1: beamHits(state.h1Boxes),
    beamHitsDeclaration: beamHits(state.declarationBoxes),
    cx: Math.round(cx),
    cy: Math.round(cy),
    radius: Math.round(radius),
  };
}

async function prepare(page) {
  const errors = [];
  const sceneHits = [];
  page.on('request', (req) => {
    if (req.url().includes('/scene.')) sceneHits.push(req.url());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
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
  return { errors, sceneHits };
}

async function waitLive(page) {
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
  await page.waitForTimeout(350);
}

async function shoot(page, file) {
  await page.screenshot({ path: file, fullPage: false });
  const state = await readGeometry(page);
  const h1c = [];
  const dec = [];
  for (const box of state.h1Boxes) {
    const c = await boxContrast(file, state.w, state.h, box);
    if (c) h1c.push(c);
  }
  for (const box of state.declarationBoxes) {
    const c = await boxContrast(file, state.w, state.h, box);
    if (c) dec.push(c);
  }
  return {
    ...state,
    overlap: overlapReport(state),
    contrastH1: h1c,
    contrastDeclaration: dec,
    h1Boxes: undefined,
    declarationBoxes: undefined,
  };
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const preview = runPreview();
  const report = [];
  try {
    await waitForServer();
    const browser = await chromium.launch({
      args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan'],
    });

    const probe = await browser.newPage();
    await probe.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const gpuProbe = await probe.evaluate(async () => {
      const gpu = navigator.gpu;
      let webgl2 = false;
      try {
        webgl2 = Boolean(document.createElement('canvas').getContext('webgl2'));
      } catch {
        webgl2 = false;
      }
      if (!gpu?.requestAdapter) return { webgpu: false, adapter: false, webgl2 };
      try {
        const adapter = await gpu.requestAdapter();
        return {
          webgpu: true,
          adapter: Boolean(adapter),
          fallback: Boolean(adapter?.isFallbackAdapter),
          webgl2,
        };
      } catch (error) {
        return { webgpu: true, adapter: false, error: String(error), webgl2 };
      }
    });
    await probe.close();
    report.push({ probe: gpuProbe });
    console.log('probe', JSON.stringify(gpuProbe));

    for (const vp of VIEWPORTS) {
      for (const gpu of [0, 1, 2]) {
        const file = join(outDir, `es-${vp.name}-gpu${gpu}-viewport.png`);
        let state = null;
        let errors = [];
        let sceneHits = [];
        const attempts = gpu === 0 ? 1 : 3;
        for (let attempt = 0; attempt < attempts; attempt += 1) {
          const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
          const prepared = await prepare(page);
          errors = prepared.errors;
          sceneHits = prepared.sceneHits;
          await page.goto(`${baseUrl}?gpu=${gpu}`, { waitUntil: 'networkidle' });
          await waitLive(page);
          state = await shoot(page, file);
          await page.close();
          if (gpu === 0 || state.level !== '0') break;
        }
        report.push({
          shot: 'viewport',
          viewport: vp.name,
          forced: gpu,
          ...state,
          sceneRequested: sceneHits.length > 0,
          errors,
          file: `docs/capturas/pr8/es-${vp.name}-gpu${gpu}-viewport.png`,
        });
        console.log(
          `gpu=${gpu} ${vp.name} level=${state.level} hud=${state.hud} p95=${state.p95} draws=${state.draws} march=${state.march} overlap=${JSON.stringify(state.overlap)} h1c=${JSON.stringify(state.contrastH1)} dec=${JSON.stringify(state.contrastDeclaration)} err=${errors.length}`,
        );
        if (errors.length) console.log(errors.slice(0, 4).join('\n'));
      }
    }

    for (const vp of VIEWPORTS) {
      const file = join(outDir, `es-${vp.name}-gpu1-confidencialidad.png`);
      let state = null;
      let errors = [];
      let sceneHits = [];
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
        const prepared = await prepare(page);
        errors = prepared.errors;
        sceneHits = prepared.sceneHits;
        await page.goto(`${baseUrl}?gpu=1`, { waitUntil: 'networkidle' });
        await waitLive(page);
        await page.locator('#confidencialidad').scrollIntoViewIfNeeded();
        await page.waitForTimeout(1600);
        state = await shoot(page, file);
        await page.close();
        if (state.level !== '0' && state.section === 'confidencialidad') break;
      }
      report.push({
        shot: 'confidencialidad',
        viewport: vp.name,
        forced: 1,
        ...state,
        sceneRequested: sceneHits.length > 0,
        errors,
        file: `docs/capturas/pr8/es-${vp.name}-gpu1-confidencialidad.png`,
      });
      console.log(
        `confidencialidad ${vp.name} section=${state.section} reserved=${state.reserved} level=${state.level} p95=${state.p95} overlap=${JSON.stringify(state.overlap)}`,
      );
    }

    for (const vp of VIEWPORTS) {
      let state = null;
      let errors = [];
      let sceneHits = [];
      const file = join(outDir, `es-${vp.name}-gpu1-horizonte.png`);
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
        const prepared = await prepare(page);
        errors = prepared.errors;
        sceneHits = prepared.sceneHits;
        await page.goto(`${baseUrl}?gpu=1`, { waitUntil: 'networkidle' });
        await waitLive(page);
        await page.evaluate(() => {
          const el = document.getElementById('contacto');
          if (!el) return;
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, Math.max(0, top - window.innerHeight * 0.32));
        });
        await page.waitForTimeout(1400);
        state = await shoot(page, file);
        await page.close();
        if (state.level !== '0') break;
      }
      report.push({
        shot: 'horizonte',
        viewport: vp.name,
        forced: 1,
        ...state,
        sceneRequested: sceneHits.length > 0,
        errors,
        file: `docs/capturas/pr8/es-${vp.name}-gpu1-horizonte.png`,
      });
      console.log(
        `horizonte ${vp.name} section=${state.section} level=${state.level} scroll=${state.scroll} p95=${state.p95} hud=${state.hud}`,
      );
    }

    const quiet = await browser.newContext({ javaScriptEnabled: false });
    for (const vp of VIEWPORTS) {
      const page = await quiet.newPage();
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      const info = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent?.trim() ?? '',
        declaration: document.querySelector('.declaration__text')?.textContent?.trim() ?? '',
        canvas: Boolean(document.querySelector('canvas')),
        whatsapp: [...document.querySelectorAll('a')].filter((a) => a.href.includes('wa.me') || a.href.includes('whatsapp')).length,
        robots: document.querySelector('meta[name="robots"]')?.content ?? '',
      }));
      report.push({ shot: 'no-js', viewport: vp.name, ...info });
      console.log(`no-js ${vp.name}`, JSON.stringify(info));
      await page.close();
    }
    await quiet.close();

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
