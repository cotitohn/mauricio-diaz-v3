import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'docs', 'capturas', 'pr12', 'axe-es.json');
const url = process.env.AXE_URL ?? 'http://127.0.0.1:4334/mauricio-diaz-v3/es/?gpu=0';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('fanal-intro-done', '1');
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  const results = await new AxeBuilder({ page }).analyze();
  writeFileSync(outFile, `${JSON.stringify(results, null, 2)}\n`);
  const summary = {
    url,
    critical: results.violations.filter((v) => v.impact === 'critical').map((v) => v.id),
    serious: results.violations.filter((v) => v.impact === 'serious').map((v) => v.id),
    moderate: results.violations.filter((v) => v.impact === 'moderate').map((v) => v.id),
    violationCount: results.violations.length,
    incomplete: results.incomplete.map((v) => v.id),
  };
  writeFileSync(join(root, 'docs', 'capturas', 'pr12', 'axe-summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
  const violations = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  console.log(
    JSON.stringify({
      url,
      violationCount: results.violations.length,
      critical: results.violations.filter((v) => v.impact === 'critical').length,
      serious: results.violations.filter((v) => v.impact === 'serious').length,
      incomplete: results.incomplete.length,
    }),
  );
  if (violations.length) {
    console.log(violations.map((v) => `${v.id} (${v.impact})`).join(', '));
    process.exitCode = 1;
  }
  await context.close();
  await browser.close();
}

await main();