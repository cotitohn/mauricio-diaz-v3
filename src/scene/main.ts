// @ts-nocheck
/**
 * Escena de la lente (PR 8). Un quad a pantalla, TSL de three@0.187.0.
 * El ciclo de vida y la detección no cambian: este módulo solo dibuja.
 *
 * Uniformes del contrato: scrollProgress, pointer, beamAngle, mobile.
 * reserved y capaActiva los añade el shader (sector y anillo de capa).
 *
 * Niveles 2 y 3: el haz hace raymarching (12 o 24), una sola pasada de
 * resplandor a media resolución, y motas por compute. Nivel 1: haz de
 * gradiente y motas analíticas, sin ese pase y sin compute.
 */

import {
  MeshBasicNodeMaterial,
  NoToneMapping,
  QuadMesh,
  RenderTarget,
  UnsignedByteType,
  Vector2,
  WebGPURenderer,
} from 'three/webgpu';
import { uniform } from 'three/tsl';
import { lensPose, STACK_RINGS } from './layout.ts';
import { createMoteField } from './motes.ts';
import { createBeauty, createBlur, createEmissive, marchStepsFor } from './shade.ts';
import { createSpring, setTarget, stepSpring, wrapAngle } from './spring.ts';

export async function startScene(options) {
  const host = document.querySelector('.scene');
  if (!host) return { dropTo() {} };

  let level = options.level;
  let stopped = false;
  let canvas = null;
  let renderer = null;
  let quad = null;
  let loop = null;
  let resizeObserver = null;
  let intentional = false;
  const spring = createSpring(0);
  const pointerValue = new Vector2();
  const scrollProgress = uniform(0).setName('scrollProgress');
  const pointer = uniform(pointerValue).setName('pointer');
  const beamAngle = uniform(0).setName('beamAngle');
  const mobile = uniform(0).setName('mobile');
  const reserved = uniform(0).setName('reserved');
  const capaActiva = uniform(-1).setName('capaActiva');
  const fogTime = uniform(0).setName('fogTime');
  const moteTime = uniform(0).setName('moteTime');
  const moteDt = uniform(0.016).setName('moteDt');
  const uniforms = {
    scrollProgress,
    pointer,
    beamAngle,
    mobile,
    reserved,
    capaActiva,
    fogTime,
    moteTime,
    moteDt,
  };
  let reservedValue = 0;
  let capaValue = -1;
  let capaTarget = -1;
  let sectionId = '';
  let glowSource = null;
  let glowBlur = null;
  let emissiveQuad = null;
  let blurQuad = null;
  let moteField = null;
  let resolutionScale = 1;
  let lastInteract = performance.now();
  let frameSamples = [];
  let overSince = null;
  let shown = false;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const longTasks = [];
  const sceneStarted = performance.now();
  let longObserver = null;
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      longObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.startTime < sceneStarted || entry.duration <= 50) continue;
          if (longTasks.length < 8) longTasks.push(Math.round(entry.duration));
        }
        host.dataset.opticLong = longTasks.join(',');
      });
      longObserver.observe({ type: 'longtask', buffered: true });
    } catch {
      longObserver = null;
    }
  }

  let material = null;

  const onInteract = () => {
    lastInteract = performance.now();
  };
  const onPointer = (event) => {
    onInteract();
    if (!finePointer || document.documentElement.classList.contains('motion-off')) {
      pointerValue.set(0, 0);
      return;
    }
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    pointerValue.set((event.clientX / w) * 2 - 1, (event.clientY / h) * 2 - 1);
  };
  window.addEventListener('pointerdown', onInteract, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('keydown', onInteract);
  window.addEventListener('wheel', onInteract, { passive: true });
  window.addEventListener('touchstart', onInteract, { passive: true });
  window.addEventListener('scroll', onInteract, { passive: true });

  const nav = readNav();
  let activeDeg = nav[0]?.deg ?? 0;
  sectionId = nav[0]?.sectionId ?? '';
  setTarget(spring, (activeDeg * Math.PI) / 180);
  const ratios = new Map();
  const sections = nav
    .map((entry) => document.getElementById(entry.sectionId))
    .filter(Boolean);
  const pick = () => {
    if (window.scrollY < 48) return nav[0];
    let best = nav[0];
    let bestRatio = -1;
    for (const entry of nav) {
      const ratio = ratios.get(entry.sectionId) ?? 0;
      if (ratio > bestRatio) {
        bestRatio = ratio;
        best = entry;
      }
    }
    return best;
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      }
      const next = pick();
      if (!next) return;
      sectionId = next.sectionId;
      if (next.deg === activeDeg) return;
      activeDeg = next.deg;
      setTarget(spring, (activeDeg * Math.PI) / 180);
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  );
  sections.forEach((section) => observer.observe(section));
  window.addEventListener(
    'scroll',
    () => {
      const next = pick();
      if (!next) return;
      sectionId = next.sectionId;
      if (next.deg === activeDeg) return;
      activeDeg = next.deg;
      setTarget(spring, (activeDeg * Math.PI) / 180);
    },
    { passive: true },
  );

  if (finePointer) {
    for (const [id, ring] of Object.entries(STACK_RINGS)) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.addEventListener('pointerenter', () => {
        capaTarget = ring;
      });
      el.addEventListener('pointerleave', () => {
        if (capaTarget === ring) capaTarget = -1;
      });
      el.addEventListener('focusin', () => {
        capaTarget = ring;
      });
      el.addEventListener('focusout', () => {
        if (capaTarget === ring) capaTarget = -1;
      });
    }
  }

  function dprCap(current) {
    const narrow = matchMedia('(max-width: 899px)').matches;
    if (current === 2 || narrow) return 1.25;
    return 2;
  }

  function applySize() {
    if (!renderer) return;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap(level)) * resolutionScale;
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    mobile.value = matchMedia('(max-width: 899px)').matches ? 1 : 0;
  }

  function publish(next, reason) {
    level = next;
    options.onLevel(next, reason);
  }

  function cutToPoster() {
    host.classList.add('scene--cut');
    host.classList.remove('scene--live');
    canvas?.classList.add('is-cut');
    canvas?.classList.remove('is-on');
  }

  async function destroyRenderer() {
    intentional = true;
    if (renderer) {
      renderer.setAnimationLoop(null);
      await renderer.dispose();
    }
    glowSource?.dispose();
    glowBlur?.dispose();
    material?.dispose();
    emissiveQuad?.material?.dispose();
    blurQuad?.material?.dispose();
    moteField?.dispose();
    glowSource = null;
    glowBlur = null;
    emissiveQuad = null;
    blurQuad = null;
    moteField = null;
    material = null;
    renderer = null;
    quad = null;
    loop = null;
    intentional = false;
    if (canvas) {
      canvas.remove();
      canvas = null;
    }
  }

  async function mount(current) {
    canvas = document.createElement('canvas');
    canvas.className = 'scene__live';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);

    const next = new WebGPURenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      forceWebGL: current < 2,
    });
    next.onDeviceLost = () => {
      next._isDeviceLost = true;
      if (intentional || stopped) return;
      void fail('device-lost');
    };
    renderer = next;
    await next.init();
    const webgpu = next.backend?.isWebGPUBackend === true;
    if (current >= 2 && !webgpu) {
      publish(1, 'hardware');
      intentional = true;
      await next.dispose();
      intentional = false;
      renderer = null;
      canvas.remove();
      canvas = null;
      return mount(1);
    }
    applySize();
    next.toneMapping = NoToneMapping;
    next.setClearColor(0x000000, 0);
    const steps = marchStepsFor(level);
    if (level >= 2) {
      const targetOptions = { type: UnsignedByteType, depthBuffer: false, stencilBuffer: false };
      glowSource = new RenderTarget(2, 2, targetOptions);
      glowBlur = new RenderTarget(2, 2, targetOptions);
      emissiveQuad = new QuadMesh(makeMaterial(createEmissive(uniforms)));
      blurQuad = new QuadMesh(makeMaterial(createBlur(glowSource.texture)));
    }
    material = makeMaterial(createBeauty(uniforms, steps, level >= 2 ? glowBlur.texture : null));
    quad = new QuadMesh(material);
    moteField = createMoteField(uniforms, level);
    if (moteField.initNode) renderer.compute(moteField.initNode);
    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(() => applySize());
    resizeObserver.observe(document.documentElement);
  }

  const glowSize = new Vector2();

  function resizeGlow() {
    if (!glowSource || !glowBlur || !renderer) return;
    renderer.getDrawingBufferSize(glowSize);
    const w = Math.max(1, glowSize.x >> 1);
    const h = Math.max(1, glowSize.y >> 1);
    if (glowSource.width !== w || glowSource.height !== h) {
      glowSource.setSize(w, h);
      glowBlur.setSize(w, h);
    }
  }

  function renderFrame(dt) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.value = progress;
    stepSpring(spring, dt);
    beamAngle.value = wrapAngle(spring.angle);
    const reservedTarget = sectionId === 'confidencialidad' ? 1 : 0;
    reservedValue += (reservedTarget - reservedValue) * (1 - Math.exp(-Math.min(dt, 0.05) * 7));
    if (Math.abs(reservedValue - reservedTarget) < 0.001) reservedValue = reservedTarget;
    reserved.value = reservedValue;
    capaValue += (capaTarget - capaValue) * (1 - Math.exp(-Math.min(dt, 0.05) * 10));
    if (Math.abs(capaValue - capaTarget) < 0.02) capaValue = capaTarget;
    capaActiva.value = capaValue;
    fogTime.value += dt * 0.12;
    const step = Math.min(0.05, dt);
    moteDt.value = step;
    moteTime.value += step;
    const narrow = matchMedia('(max-width: 899px)').matches;
    const pose = lensPose(progress, narrow);
    host.dataset.scroll = progress.toFixed(3);
    host.dataset.lensX = pose.x.toFixed(4);
    host.dataset.lensY = pose.y.toFixed(4);
    host.dataset.lensR = pose.r.toFixed(4);
    host.dataset.beam = Number(beamAngle.value).toFixed(4);
    host.dataset.reserved = reservedValue.toFixed(3);
    host.dataset.section = sectionId;
    host.dataset.opticMarch = String(marchStepsFor(level));
    host.dataset.opticMotes = String(moteField?.count ?? 0);
    if (moteField?.updateNode) renderer.compute(moteField.updateNode);
    if (glowSource && glowBlur && emissiveQuad && blurQuad) {
      resizeGlow();
      renderer.setRenderTarget(glowSource);
      emissiveQuad.render(renderer);
      renderer.setRenderTarget(glowBlur);
      blurQuad.render(renderer);
      renderer.setRenderTarget(null);
    }
    quad.render(renderer);
    if (moteField) {
      const clear = renderer.autoClear;
      renderer.autoClear = false;
      moteField.render(renderer);
      renderer.autoClear = clear;
    }
    host.dataset.opticDraws = String(renderer.info.render.drawCalls);
    const memory = renderer.info.memory?.total;
    if (typeof memory === 'number') host.dataset.opticMemory = String(memory);
    host.dataset.opticEstimate = String(estimateGpuBytes(level, moteField?.bytes ?? 0));
  }

  async function sampleFrames(count) {
    const times = [];
    let prev = performance.now();
    let spins = 0;
    for (let i = 0; i < count && spins < count + 16; i += 1) {
      spins += 1;
      if (stopped) return times;
      await nextFrame();
      const now = performance.now();
      const elapsed = now - prev;
      prev = now;
      if (elapsed > 250) {
        i -= 1;
        continue;
      }
      renderFrame(Math.min(0.05, elapsed / 1000));
      times.push(elapsed);
    }
    return times;
  }

  async function calibrate() {
    await sampleFrames(8);
    const times = await sampleFrames(24);
    const p = percentile95(times);
    document.documentElement.dataset.opticP95 = p.toFixed(1);
    return p;
  }

  function watchFrame(now, frameMs) {
    frameSamples.push(frameMs);
    if (frameSamples.length > 30) frameSamples.shift();
    if (frameSamples.length < 20) return;
    const p = percentile95(frameSamples);
    if (p > 18 && resolutionScale > 0.6) {
      const t = Math.min(1, (p - 18) / 15);
      const target = Math.max(0.6, 1 - 0.4 * t);
      if (target < resolutionScale - 0.02) {
        resolutionScale = target;
        applySize();
      }
    }
    if (p > 33) {
      if (overSince === null) overSince = now;
      else if (now - overSince >= 2000) void fail('uso');
    } else {
      overSince = null;
    }
  }

  function startLoop() {
    let last = performance.now();
    loop = (time) => {
      if (stopped || !renderer || renderer._isDeviceLost) return;
      if (document.hidden) return;
      const idle = performance.now() - lastInteract > 60000;
      const minStep = idle ? 1000 / 30 : 1000 / 60;
      if (time - last < minStep - 1.5) return;
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      renderFrame(dt);
      if (shown) {
        watchFrame(time, dt * 1000);
        const debug = document.querySelector('[data-debug-fps]');
        if (debug) debug.textContent = `NIVEL ${level}  ${Math.round(dt * 1000)} ms`;
      }
    };
    renderer.setAnimationLoop(loop);
  }

  async function fail(reason) {
    if (stopped) return;
    stopped = true;
    cutToPoster();
    const next = reason === 'motion' ? 0 : level > 0 ? level - 1 : 0;
    await destroyRenderer();
    stopped = false;
    if (next <= 0) {
      publish(0, reason);
      return;
    }
    publish(next, reason);
    resolutionScale = 1;
    frameSamples = [];
    overSince = null;
    shown = false;
    await run(next);
  }

  async function run(current) {
    if (stopped) return;
    try {
      await mount(current);
    } catch {
      await fail('hardware');
      return;
    }
    if (stopped) return;
    const p95 = await calibrate();
    if (stopped) return;
    if (p95 > 22 || blocked()) {
      await fail(blocked() ? 'motion' : 'calibracion');
      return;
    }
    shown = true;
    host.classList.remove('scene--cut');
    host.classList.add('scene--live');
    canvas?.classList.remove('is-cut');
    canvas?.classList.add('is-on');
    startLoop();
  }

  document.addEventListener('visibilitychange', () => {
    if (!renderer || stopped) return;
    if (document.hidden) renderer.setAnimationLoop(null);
    else if (loop) renderer.setAnimationLoop(loop);
  });

  await run(level);

  return {
    dropTo(next) {
      if (next >= level) return;
      if (next <= 0) {
        stopped = true;
        cutToPoster();
        void destroyRenderer().then(() => publish(0, 'motion'));
        return;
      }
      void fail('uso');
    },
  };
}

function makeMaterial(fragmentNode) {
  const mat = new MeshBasicNodeMaterial();
  mat.transparent = true;
  mat.depthTest = false;
  mat.depthWrite = false;
  mat.toneMapped = false;
  mat.fog = false;
  mat.fragmentNode = fragmentNode;
  return mat;
}

function readNav() {
  const el = document.getElementById('hud-nav-data');
  if (!el?.textContent) return [];
  try {
    const rows = JSON.parse(el.textContent);
    return rows.map((row) => ({
      sectionId: row.sectionId,
      deg: Number.parseInt(String(row.bearing), 10) || 0,
    }));
  } catch {
    return [];
  }
}

function blocked() {
  return (
    document.documentElement.classList.contains('motion-off') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function percentile95(samples) {
  if (samples.length < 20) return 999;
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(0.95 * sorted.length) - 1));
  return sorted[index];
}

function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function estimateGpuBytes(current, moteBytes) {
  const narrow = matchMedia('(max-width: 899px)').matches;
  const cap = current === 2 || narrow ? 1.25 : 2;
  const pr = Math.min(window.devicePixelRatio || 1, cap);
  const w = Math.max(1, Math.round(window.innerWidth * pr));
  const h = Math.max(1, Math.round(window.innerHeight * pr));
  const color = w * h * 4 * 2;
  const glow = current >= 2 ? Math.ceil(w / 2) * Math.ceil(h / 2) * 4 * 2 : 0;
  return color + glow + moteBytes;
}
