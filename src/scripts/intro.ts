/**
 * Intro «Encendido del fanal» — progress from critical-manifest + PerformanceResourceTiming.
 * Target: < 4 KB gzip (measured in PR 6).
 */

const INTRO_KEY = 'fanal-intro-done';
const BOT =
  /bot|crawl|spider|slurp|mediapartners|GPTBot|ChatGPT-User|OAI-SearchBot|PerplexityBot|ClaudeBot|anthropic|Bytespider|CCBot|facebookexternalhit|bingpreview|HeadlessChrome/i;

type ManifestGroup = {
  id: string;
  bytes: number;
  urls: string[];
  optional?: boolean;
  oneOf?: boolean;
};

type Manifest = {
  base: string;
  totalBytes: number;
  groups: ManifestGroup[];
};

type IntroConfig = {
  base: string;
  lightingLabel: string;
  skipLabel: string;
  announceTemplate: string;
};

const params = new URLSearchParams(location.search);
const forceIntro = params.get('intro') === '1';
const freezeAt = params.has('introAt') ? Math.min(100, Math.max(0, Number(params.get('introAt')) || 0)) : null;

function isBot(): boolean {
  return BOT.test(navigator.userAgent);
}

function markIntroDone() {
  document.documentElement.dataset.intro = 'done';
  window.dispatchEvent(new Event('fanal-intro-done'));
}

function shouldSkipIntro(): boolean {
  if (forceIntro) return false;
  if (localStorage.getItem(INTRO_KEY) === '1') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return true;
  if (localStorage.getItem('fanal-motion') === 'off') return true;
  if (document.documentElement.classList.contains('motion-off')) return true;
  if (isBot()) return true;
  return false;
}

function readConfig(): IntroConfig | null {
  const el = document.getElementById('intro-config');
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent.trim()) as IntroConfig;
  } catch {
    return null;
  }
}

function normPath(url: string): string {
  try {
    const u = new URL(url, location.origin);
    return u.pathname;
  } catch {
    return url;
  }
}

function loadedBytesForUrl(pathname: string): number {
  const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  for (const e of entries) {
    if (normPath(e.name) !== pathname) continue;
    if (e.transferSize > 0) return e.transferSize;
    if (e.encodedBodySize > 0) return e.encodedBodySize;
    if (e.decodedBodySize > 0) return e.decodedBodySize;
    return 0;
  }
  return 0;
}

function groupLoaded(g: ManifestGroup): number {
  if (g.optional && !g.urls.length) return 0;
  for (const url of g.urls) {
  const loaded = loadedBytesForUrl(normPath(url));
    if (loaded > 0) return g.bytes;
  }
  return 0;
}

function realProgress(manifest: Manifest, includeScene: boolean): number {
  let loaded = 0;
  let total = 0;
  for (const g of manifest.groups) {
    const count = g.id === 'scene' ? includeScene && g.bytes > 0 : !g.optional;
    if (!count) continue;
    total += g.bytes;
    loaded += groupLoaded(g);
  }
  if (total <= 0) return 100;
  return Math.min(100, (loaded / total) * 100);
}

function padCounter(n: number): string {
  return String(Math.round(n)).padStart(3, '0');
}

function ringCount(progress: number): number {
  return Math.min(9, Math.max(0, Math.floor(progress / 11.12) + (progress > 0 ? 1 : 0)));
}

function connectionSlow(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  const kind = connection.effectiveType;
  return kind === 'slow-2g' || kind === '2g' || kind === '3g';
}

/** El chunk de escena entra en el progreso solo en nivel 2–3 y conexión no lenta. */
async function sceneChunkWanted(): Promise<boolean> {
  const gpu = new URLSearchParams(location.search).get('gpu');
  if (gpu === '0' || gpu === '1') return false;
  if (shouldSkipIntro()) return false;
  if (connectionSlow()) return false;
  const navGpu = (navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<{ isFallbackAdapter?: boolean } | null> } }).gpu;
  if (!navGpu?.requestAdapter) return false;
  try {
    const adapter = await Promise.race([
      navGpu.requestAdapter(),
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 400)),
    ]);
    return Boolean(adapter && !adapter.isFallbackAdapter);
  } catch {
    return false;
  }
}

async function loadManifest(cfg: IntroConfig): Promise<Manifest | null> {
  const url = `${cfg.base}critical-manifest.json`;
  try {
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) return null;
    return (await res.json()) as Manifest;
  } catch {
    return null;
  }
}

function markDone() {
  if (!forceIntro) localStorage.setItem(INTRO_KEY, '1');
}

function enableHeroEnter() {
  document.documentElement.classList.add('hero-enter');
}

function runIntro() {
  const overlay = document.getElementById('fanal-intro');
  const shell = document.querySelector<HTMLElement>('[data-page-shell]');
  const cfg = readConfig();
  if (!overlay || !cfg) {
    markIntroDone();
    enableHeroEnter();
    return;
  }

  if (shouldSkipIntro()) {
    markIntroDone();
    enableHeroEnter();
    return;
  }

  const skipBtn = overlay.querySelector<HTMLButtonElement>('.intro__skip');
  const counterEl = overlay.querySelector('.intro__counter');
  const rings = overlay.querySelectorAll<SVGCircleElement>('[data-intro-ring]');
  const ticks = overlay.querySelectorAll<HTMLElement>('[data-intro-tick]');
  const progressFill = overlay.querySelector<HTMLElement>('.intro__rule-fill');
  const statusEl = overlay.querySelector('[data-intro-status]');
  const announceTpl = cfg.announceTemplate || '{n}%';

  let display = 0;
  let target = 0;
  let announced = new Set<number>();
  let finishing = false;
  let startedAt = 0;
  let skipArmed = false;
  let tapArmed = false;
  const isMobile = window.matchMedia('(max-width: 899px)').matches;
  const minVisible = isMobile ? 1000 : 1400;
  const maxWait = 4500;
  const safetyMs = 6000;

  const announce = (n: number) => {
    const step = Math.round(n);
    if (![25, 50, 75, 100].includes(step) || announced.has(step)) return;
    announced.add(step);
    if (statusEl) statusEl.textContent = announceTpl.replace('{n}', String(step));
  };

  const paint = (progress: number) => {
    if (counterEl) counterEl.textContent = padCounter(progress);
    const lit = ringCount(progress);
    rings.forEach((ring, i) => {
      ring.classList.toggle('is-lit', i < lit);
    });
    ticks.forEach((tick) => {
      const mark = Number(tick.dataset.mark ?? 0);
      tick.classList.toggle('is-lit', mark <= progress);
    });
    if (progressFill) progressFill.style.setProperty('--intro-progress', String(progress));
    announce(progress);
  };

  const teardown = () => {
    overlay.classList.add('intro--out');
    shell?.removeAttribute('inert');
    document.documentElement.classList.remove('intro-active');
    markDone();
    markIntroDone();
    enableHeroEnter();
    window.setTimeout(() => {
      overlay.setAttribute('hidden', '');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.remove();
    }, 750);
  };

  const finish = () => {
    if (finishing) return;
    finishing = true;
    display = 100;
    target = 100;
    paint(100);
    overlay.classList.add('intro--ignite');
    window.setTimeout(() => {
      overlay.classList.add('intro--reveal');
      window.setTimeout(teardown, 720);
    }, 520);
  };

  const tryFinish = (now: number) => {
    const elapsed = now - startedAt;
    const atTarget = display >= 99.5 && target >= 100;
    if (freezeAt !== null) return;
    if (elapsed >= maxWait && display >= 85) finish();
    else if (elapsed >= minVisible && atTarget) finish();
  };

  const skip = () => {
    if (!skipArmed && !forceIntro) return;
    markDone();
    markIntroDone();
    shell?.removeAttribute('inert');
    document.documentElement.classList.remove('intro-active');
    overlay.remove();
    enableHeroEnter();
  };

  overlay.removeAttribute('hidden');
  overlay.setAttribute('aria-hidden', 'false');
  shell?.setAttribute('inert', '');
  document.documentElement.classList.add('intro-active');
  startedAt = performance.now();

  window.setTimeout(() => {
    skipArmed = true;
    skipBtn?.classList.add('is-visible');
    skipBtn?.focus({ preventScroll: true });
  }, 400);

  window.setTimeout(() => {
    tapArmed = true;
  }, 600);

  skipBtn?.addEventListener('click', (ev) => {
    ev.stopPropagation();
    skip();
  });

  overlay.addEventListener('click', () => {
    if (tapArmed) skip();
  });

  document.addEventListener(
    'keydown',
    (ev) => {
      if (!skipArmed) return;
      if (['Escape', 'Enter', ' '].includes(ev.key)) {
        ev.preventDefault();
        skip();
      }
    },
    { capture: true },
  );

  window.setTimeout(() => {
    if (!finishing) finish();
  }, safetyMs);

  void Promise.all([loadManifest(cfg), sceneChunkWanted()]).then(([manifest, includeScene]) => {
    if (includeScene && manifest) {
      const scene = manifest.groups.find((group) => group.id === 'scene');
      const url = scene?.urls[0];
      if (url && scene && scene.bytes > 0) {
        fetch(url, { credentials: 'same-origin' }).catch(() => undefined);
      }
    }
    const tick = (now: number) => {
      if (finishing) return;
      if (freezeAt !== null) {
        display = freezeAt;
        target = freezeAt;
        paint(display);
        if (freezeAt >= 100) overlay.classList.add('intro--ignite');
        return;
      }

      if (manifest) target = realProgress(manifest, includeScene);
      else target = Math.min(100, ((now - startedAt) / minVisible) * 100);

      const delta = Math.min(12, target - display);
      display = Math.max(display, display + Math.max(0, delta));
      if (manifest && target >= 100) display = Math.min(100, display + 12);
      paint(display);
      tryFinish(now);
      if (!finishing && freezeAt === null) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  (window as unknown as { __fanalIntro?: { progress: number } }).__fanalIntro = {
    get progress() {
      return display;
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runIntro);
} else {
  runIntro();
}