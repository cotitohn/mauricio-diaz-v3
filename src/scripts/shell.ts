/**
 * Shell: reloj HN, rumbo, toggles, navegación Guardia y arranque de la óptica.
 * three.js no entra en este archivo: la escena va por import() dinámico.
 */

import { bootOptic } from './optic.ts';

const MOTION_KEY = 'fanal-motion';
const SOUND_KEY = 'fanal-sound';

type SoundApi = {
  setSoundEnabled: (on: boolean) => void;
  onBearingChange: (bearing: string) => void;
  bindSoundLifecycle: () => void;
};

let soundApi: SoundApi | null = null;
let soundLoading: Promise<SoundApi> | null = null;

function loadSound(): Promise<SoundApi> {
  if (soundApi) return Promise.resolve(soundApi);
  if (!soundLoading) {
    soundLoading = import('./sound.ts').then((mod) => {
      soundApi = mod;
      mod.bindSoundLifecycle();
      return mod;
    });
  }
  return soundLoading;
}

type NavEntry = { sectionId: string; label: string; bearing: string };

function readNav(): NavEntry[] {
  const el = document.getElementById('hud-nav-data');
  if (!el?.textContent) return [];
  try {
    return JSON.parse(el.textContent.trim()) as NavEntry[];
  } catch {
    return [];
  }
}

function bearingPrefixFromDom(): string {
  const text =
    document.querySelector('[data-hud-bearing] .hud__mono')?.textContent ??
    document.querySelector('.hud__bearing .hud__mono')?.textContent ??
    '';
  const match = text.match(/^([A-ZÁÉÍÓÚÑ]+)\s/);
  return match?.[1] ?? 'RUMBO';
}

function applyMotionPref(off: boolean) {
  document.documentElement.classList.toggle('motion-off', off);
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(off));
    const onLabel = btn.dataset.motionOn ?? 'Movimiento [ON]';
    const offLabel = btn.dataset.motionOff ?? 'Movimiento [OFF]';
    btn.textContent = off ? offLabel : onLabel;
  });
}

function applySoundPref(on: boolean) {
  document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(on));
    const onLabel = btn.dataset.soundOn ?? 'Sonido [ON]';
    const offLabel = btn.dataset.soundOff ?? 'Sonido [OFF]';
    btn.textContent = on ? onLabel : offLabel;
  });
}

function initToggles() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storedMotion = localStorage.getItem(MOTION_KEY);
  const motionOff = storedMotion === 'off' || (storedMotion === null && reduced);
  applyMotionPref(motionOff);

  const soundOn = localStorage.getItem(SOUND_KEY) === 'on';
  applySoundPref(soundOn);

  document.querySelectorAll('[data-motion-toggle]').forEach((node) => {
    node.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('motion-off');
      localStorage.setItem(MOTION_KEY, next ? 'off' : 'on');
      applyMotionPref(next);
      if (!next) bootMicroDesktop();
    });
  });

  document.querySelectorAll('[data-sound-toggle]').forEach((node) => {
    node.addEventListener('click', () => {
      const next = localStorage.getItem(SOUND_KEY) !== 'on';
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
      applySoundPref(next);
      if (next) {
        void loadSound().then((api) => {
          api.setSoundEnabled(true);
          const bearing =
            document.querySelector('[data-hud-bearing] .hud__mono')?.textContent?.match(/\d{3}°/)?.[0] ?? '';
          api.onBearingChange(bearing);
        });
      } else {
        void soundApi?.setSoundEnabled(false);
      }
    });
  });

  if (soundOn) {
    void loadSound().then((api) => api.setSoundEnabled(true));
  }
}

function initClock() {
  const nodes = document.querySelectorAll('[data-hud-clock]');
  if (!nodes.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Tegucigalpa',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const tick = () => {
    if (document.hidden) return;
    const label = `HN ${fmt.format(new Date())} UTC-6`;
    nodes.forEach((node) => {
      const span = node.querySelector('.hud__mono') ?? node;
      span.textContent = label;
    });
  };

  tick();
  window.setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);
}

function setActiveSection(sectionId: string, nav: NavEntry[]) {
  const entry = nav.find((n) => n.sectionId === sectionId) ?? nav[0];
  if (!entry) return;
  const prefix = bearingPrefixFromDom();
  document.querySelectorAll('[data-hud-bearing] .hud__mono').forEach((bearingEl) => {
    bearingEl.textContent = `${prefix} ${entry.bearing}`;
  });
  document.querySelectorAll('[data-hud-section]').forEach((sectionEl) => {
    sectionEl.textContent = entry.label;
  });

  document.querySelectorAll('[data-rumbo-link], [data-rumbo-sheet-link]').forEach((link) => {
    const el = link as HTMLAnchorElement;
    const active = el.dataset.sectionId === sectionId;
    if (active) el.setAttribute('aria-current', 'location');
    else el.removeAttribute('aria-current');
    el.classList.toggle('is-active', active);
  });
  void soundApi?.onBearingChange(entry.bearing);
}

function initSectionObserver(nav: NavEntry[]) {
  const ids = nav.map((n) => n.sectionId);
  const sections = ids
    .map((id) => document.getElementById(id))
    .filter((s): s is HTMLElement => Boolean(s));
  if (!sections.length) return;

  const ratios = new Map<string, number>();
  const pickActive = () => {
    if (window.scrollY < 48) return sections[0].id;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScroll - window.scrollY < 64) return sections[sections.length - 1].id;
    let best = sections[0].id;
    let bestRatio = -1;
    for (const id of ids) {
      const r = ratios.get(id) ?? 0;
      if (r > bestRatio) {
        bestRatio = r;
        best = id;
      }
    }
    return best;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const id = e.target.id;
        ratios.set(id, e.isIntersecting ? e.intersectionRatio : 0);
      }
      setActiveSection(pickActive(), nav);
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  );
  sections.forEach((s) => observer.observe(s));
  setActiveSection(sections[0].id, nav);
  window.addEventListener(
    'scroll',
    () => {
      setActiveSection(pickActive(), nav);
    },
    { passive: true },
  );
}

function sectionElements(nav: NavEntry[]): HTMLElement[] {
  return nav
    .map((n) => document.getElementById(n.sectionId))
    .filter((s): s is HTMLElement => Boolean(s));
}

function scrollToSection(el: HTMLElement, instant: boolean) {
  el.scrollIntoView({ behavior: instant ? 'instant' : 'smooth', block: 'start' });
}

function initKeyboard(nav: NavEntry[]) {
  const sections = sectionElements(nav);
  document.addEventListener('keydown', (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    const sheet = document.querySelector('[data-rumbo-sheet]');
    if (sheet && !sheet.hasAttribute('hidden') && ev.key === 'Escape') {
      closeSheet();
      ev.preventDefault();
      return;
    }

    const key = ev.key.toLowerCase();
    if (!['arrowleft', 'arrowright', 'j', 'k'].includes(key)) return;
    const active = document.querySelector<HTMLElement>('[data-rumbo-link].is-active, [data-rumbo-link][aria-current="location"]');
    let index = 0;
    if (active?.dataset.sectionId) {
      index = nav.findIndex((n) => n.sectionId === active.dataset.sectionId);
    }
    const next =
      key === 'arrowright' || key === 'k'
        ? Math.min(index + 1, sections.length - 1)
        : Math.max(index - 1, 0);
    if (next === index) return;
    ev.preventDefault();
    const instant =
      document.documentElement.classList.contains('motion-off') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollToSection(sections[next], instant);
  });
}

function openSheet() {
  const sheet = document.querySelector('[data-rumbo-sheet]');
  const backdrop = document.querySelector('[data-rumbo-backdrop]');
  const fab = document.querySelector('[data-rumbo-open]');
  sheet?.removeAttribute('hidden');
  backdrop?.removeAttribute('hidden');
  fab?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('rumbo-sheet-open');
  const close = document.querySelector<HTMLButtonElement>('[data-rumbo-close]');
  close?.focus();
}

function closeSheet() {
  const sheet = document.querySelector('[data-rumbo-sheet]');
  const backdrop = document.querySelector('[data-rumbo-backdrop]');
  const fab = document.querySelector('[data-rumbo-open]');
  sheet?.setAttribute('hidden', '');
  backdrop?.setAttribute('hidden', '');
  fab?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('rumbo-sheet-open');
}

function initRumboSheet() {
  document.querySelector('[data-rumbo-open]')?.addEventListener('click', openSheet);
  document.querySelector('[data-rumbo-close]')?.addEventListener('click', closeSheet);
  document.querySelector('[data-rumbo-backdrop]')?.addEventListener('click', closeSheet);
  document.querySelectorAll('[data-rumbo-sheet-link]').forEach((link) => {
    link.addEventListener('click', () => closeSheet());
  });
}

function stashToggleLabels() {
  document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach((btn) => {
    const off = btn.textContent?.trim() ?? '';
    btn.dataset.motionOff = off;
    btn.dataset.motionOn = off.replace('[OFF]', '[ON]').replace('OFF', 'ON');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]').forEach((btn) => {
    const off = btn.textContent?.trim() ?? '';
    btn.dataset.soundOff = off;
    btn.dataset.soundOn = off.replace('[OFF]', '[ON]').replace('OFF', 'ON');
  });
}

function bootMicroDesktop() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (document.documentElement.classList.contains('motion-off')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  void import('./micro.ts').then((mod) => mod.bootMicro());
}

function boot() {
  stashToggleLabels();
  initToggles();
  initClock();
  const nav = readNav();
  if (nav.length) {
    initSectionObserver(nav);
    initKeyboard(nav);
  }
  initRumboSheet();
  bootOptic();
  bootMicroDesktop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}