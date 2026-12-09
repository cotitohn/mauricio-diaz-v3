import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const outPath = join(root, 'docs', 'capturas', 'pr12', 'checks.json');

const FORBIDDEN = [/\bSAP\b/i, /\bERP\b/i, /\.NET\b/i, /mailto:/i];
function walkHtml(dir, files = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name);
    if (name.isDirectory()) walkHtml(path, files);
    else if (name.name.endsWith('.html')) files.push(path);
  }
  return files;
}

function grepDist(pattern) {
  const hits = [];
  for (const file of walkHtml(dist)) {
    const text = readFileSync(file, 'utf8');
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (pattern.test(lines[i])) hits.push({ file: file.replace(dist, ''), line: i + 1, text: lines[i].trim().slice(0, 120) });
    }
  }
  return hits;
}

async function fetchCheck(url, headers = {}) {
  const res = await fetch(url, { headers, redirect: 'follow' });
  const text = await res.text();
  return { url, status: res.status, len: text.length, headers: Object.fromEntries(res.headers), snippet: text.slice(0, 400) };
}

async function main() {
  const htmlFiles = walkHtml(dist);
  const noindex = [];
  const h1Counts = [];
  const hreflang = [];

  for (const file of htmlFiles) {
    const text = readFileSync(file, 'utf8');
    if (!/noindex,\s*follow/i.test(text)) noindex.push(file.replace(dist, ''));
    const h1 = text.match(/<h1\b/gi)?.length ?? 0;
    h1Counts.push({ file: file.replace(dist, ''), h1 });
    const langs = [...text.matchAll(/hreflang="([^"]+)"/gi)].map((m) => m[1]);
    if (langs.length) hreflang.push({ file: file.replace(dist, ''), langs });
  }

  const forbiddenHits = Object.fromEntries(FORBIDDEN.map((p) => [String(p), grepDist(p)]));
  const waLinks = grepDist(/wa\.me\/50433957261/);
  const phoneHits = grepDist(/\+504\s*3395-7261/);

  const twins = ['/index.md', '/es/index.md', '/en/index.md'].map((p) => {
    const full = join(dist, p.slice(1));
    try {
      const st = readFileSync(full, 'utf8');
      return { path: p, ok: true, bytes: st.length, hasName: st.includes('Mauricio Diaz') };
    } catch {
      return { path: p, ok: false };
    }
  });

  const curlBots = [];
  const previewBase = process.env.QA_BASE_URL ?? 'http://127.0.0.1:4332/mauricio-diaz-v3';
  for (const path of ['/es/', '/en/', '/llms.txt', '/es/llms.txt']) {
    for (const ua of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'GPTBot',
      'PerplexityBot',
      '',
    ]) {
      curlBots.push(await fetchCheck(`${previewBase}${path}`, ua ? { 'User-Agent': ua } : {}));
    }
  }

  const external = [];
  for (const url of [
    'https://cotitohn.github.io/mauricio-diaz/',
    'https://cotitohn.github.io/mauricio-diaz-v2/',
  ]) {
    try {
      const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
      external.push({ url, status: res.status });
    } catch (error) {
      external.push({ url, error: String(error) });
    }
  }

  const jsonLdFiles = htmlFiles.filter((f) => readFileSync(f, 'utf8').includes('application/ld+json'));
  const jsonLdOk = jsonLdFiles.map((f) => {
    const text = readFileSync(f, 'utf8');
    const blocks = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    const parsed = blocks.map((b) => {
      try {
        JSON.parse(b);
        return true;
      } catch {
        return false;
      }
    });
    return { file: f.replace(dist, ''), blocks: blocks.length, valid: parsed.every(Boolean) };
  });

  const manifest = JSON.parse(readFileSync(join(root, 'public', 'critical-manifest.json'), 'utf8'));

  const result = {
    generatedAt: new Date().toISOString(),
    htmlCount: htmlFiles.length,
    noindexMissing: noindex,
    h1Counts,
    forbiddenHits,
    waLinkCount: waLinks.length,
    waLinks: waLinks.slice(0, 10),
    phoneDisplayCount: phoneHits.length,
    twins,
    curlBots,
    externalSites: external,
    jsonLdOk,
    hreflang,
    criticalManifest: manifest,
  };

  writeFileSync(outPath, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`wrote ${outPath}`);
}

await main();