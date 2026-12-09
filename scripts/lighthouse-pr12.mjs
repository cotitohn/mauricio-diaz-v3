import { readFileSync, rmSync } from 'node:fs';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'capturas', 'pr12');
const port = 4333;
const base = `http://127.0.0.1:${port}/mauricio-diaz-v3/es/`;

const RUNS = [
  { id: 'mobile-con-intro', formFactor: 'mobile', intro: true, gpu: 0 },
  { id: 'mobile-sin-intro', formFactor: 'mobile', intro: false, gpu: 0 },
  { id: 'desktop-con-intro', formFactor: 'desktop', intro: true, gpu: 0 },
  { id: 'desktop-sin-intro', formFactor: 'desktop', intro: false, gpu: 0 },
];

function runPreview() {
  return spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', `--port`, String(port)], {
    cwd: root,
    stdio: 'pipe',
    detached: true,
  });
}

async function waitForServer(ms = 25000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      const res = await fetch(base);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('preview server not ready');
}

async function seedProfile(intro, formFactor) {
  const profileDir = mkdtempSync(join(tmpdir(), 'fanal-lh-'));
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: true,
    viewport:
      formFactor === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  });
  const page = context.pages()[0] ?? (await context.newPage());
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  if (intro) {
    await page.evaluate(() => localStorage.removeItem('fanal-intro-done'));
  } else {
    await page.evaluate(() => localStorage.setItem('fanal-intro-done', '1'));
  }
  await context.close();
  return profileDir;
}

function runLighthouse(url, outFile, formFactor, profileDir) {
  const chromeFlags = `--headless --no-sandbox --disable-gpu --user-data-dir=${profileDir}`;
  const args = [
    'lighthouse',
    url,
    '--output=json',
    `--output-path=${outFile}`,
    '--quiet',
    `--chrome-flags=${chromeFlags}`,
    '--only-categories=performance,accessibility,best-practices,seo',
  ];
  if (formFactor === 'mobile') {
    args.push('--form-factor=mobile', '--throttling.cpuSlowdownMultiplier=4', '--throttling-method=simulate');
  } else {
    args.push('--preset=desktop');
  }
  const res = spawnSync('npx', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 240_000 });
  return res.status;
}

function summarize(jsonPath, opticLevel) {
  try {
    const data = JSON.parse(readFileSync(jsonPath, 'utf8'));
    const c = data.categories;
    const a = data.audits;
    return {
      opticLevel,
      performance: Math.round((c.performance?.score ?? 0) * 100),
      accessibility: Math.round((c.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((c['best-practices']?.score ?? 0) * 100),
      seo: Math.round((c.seo?.score ?? 0) * 100),
      lcp: a['largest-contentful-paint']?.displayValue ?? '',
      cls: a['cumulative-layout-shift']?.displayValue ?? '',
      tbt: a['total-blocking-time']?.displayValue ?? '',
    };
  } catch {
    return { opticLevel, error: 'missing report' };
  }
}

async function opticAfter(url, profileDir) {
  const context = await chromium.launchPersistentContext(profileDir, { headless: true });
  const page = context.pages()[0] ?? (await context.newPage());
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const level = await page.evaluate(() => document.documentElement.dataset.opticLevel ?? '0');
  await context.close();
  return level;
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const preview = runPreview();
  const table = [];
  try {
    await waitForServer();
    for (const run of RUNS) {
      const profileDir = await seedProfile(run.intro, run.formFactor);
      const url = `${base}?gpu=${run.gpu}`;
      const outFile = join(outDir, `lighthouse-${run.id}.json`);
      runLighthouse(url, outFile, run.formFactor, profileDir);
      const opticLevel = await opticAfter(url, profileDir);
      table.push({ run: run.id, ...summarize(outFile, opticLevel) });
      rmSync(profileDir, { recursive: true, force: true });
    }
    writeFileSync(join(outDir, 'lighthouse-summary.json'), `${JSON.stringify(table, null, 2)}\n`);
    console.log(JSON.stringify(table, null, 2));
  } finally {
    try {
      process.kill(-preview.pid, 'SIGTERM');
    } catch {
      preview.kill('SIGTERM');
    }
  }
}

await main();