// @ts-nocheck
/**
 * Escena provisional (PR 7). Un quad a pantalla, TSL de three@0.187.0.
 * Uniformes que hereda el shader final: scrollProgress, pointer, beamAngle.
 *
 * API contrastada con el paquete instalado y con la documentación de esa
 * versión (manual WebGPURenderer, NodeMaterial, JSDoc de TSL.js):
 * WebGPURenderer({ forceWebGL, alpha, canvas }), init(), setAnimationLoop(),
 * onDeviceLost, backend.isWebGPUBackend, QuadMesh, fragmentNode,
 * uniform, screenUV, screenSize, vec2/vec3/vec4, float, length, abs, atan,
 * fract, sin, cos, min, smoothstep, mix, step.
 */

import {
  MeshBasicNodeMaterial,
  QuadMesh,
  Vector2,
  WebGPURenderer,
} from 'three/webgpu';
import {
  abs,
  atan,
  cos,
  float,
  fract,
  length,
  min,
  mix,
  screenSize,
  screenUV,
  sin,
  smoothstep,
  step,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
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
  let resolutionScale = 1;
  let lastInteract = performance.now();
  let frameSamples = [];
  let overSince = null;
  let shown = false;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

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
      if (!next || next.deg === activeDeg) return;
      activeDeg = next.deg;
      setTarget(spring, (activeDeg * Math.PI) / 180);
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  );
  sections.forEach((section) => observer.observe(section));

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
    }
    applySize();
    material = new MeshBasicNodeMaterial();
    material.transparent = true;
    material.depthTest = false;
    material.depthWrite = false;
    material.fragmentNode = shade(scrollProgress, pointer, beamAngle, mobile);
    quad = new QuadMesh(material);
    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(() => applySize());
    resizeObserver.observe(document.documentElement);
  }

  function renderFrame(dt) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.value = progress;
    stepSpring(spring, dt);
    beamAngle.value = wrapAngle(spring.angle);
    quad.render(renderer);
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

function shade(scrollProgress, pointer, beamAngle, mobile) {
  const warm = vec3(0.9997, 0.9079, 0.709);
  const bone = vec3(0.8239, 0.8062, 0.7386);
  const glass = vec3(0.012, 0.028, 0.05);
  const aspect = screenSize.x.div(screenSize.y.max(1));
  const sp = scrollProgress;
  // Escritorio: columna derecha, a la derecha del h1 (termina ~46% del ancho).
  // Móvil (≤899, y por tanto ≤640): banda vacía entre el HUD y el h1, hacia la derecha.
  const cx = mix(mix(float(0.78), float(0.84), sp), float(0.72), mobile);
  const cy = mix(mix(float(0.42), float(0.36), sp), float(0.125), mobile);
  const rad = mix(mix(float(0.15), float(0.09), sp), float(0.055), mobile);
  const uv = screenUV;
  const p = vec2(uv.x.sub(cx).mul(aspect), uv.y.sub(cy));
  const d = length(p);
  const aimed = beamAngle.add(pointer.x.mul(0.08));
  const dirx = sin(aimed);
  const diry = cos(aimed).mul(-1);
  const ang = atan(p.y, p.x);
  const beamAng = atan(diry, dirx);
  const raw = abs(ang.sub(beamAng));
  const delta = min(raw, float(6.28318530718).sub(raw));
  const inside = smoothstep(rad, rad.mul(0.9), d);
  const fringe = abs(fract(d.div(rad.max(0.001)).mul(9)).sub(0.5));
  const ring = smoothstep(float(0.4), float(0.08), fringe).mul(step(d, rad.mul(1.02)));
  const reach = mix(rad.mul(1.6), rad.mul(0.5), mobile);
  const beam = smoothstep(float(0.46), float(0.02), delta).mul(smoothstep(reach, float(0), d));
  const core = smoothstep(rad.mul(0.16), float(0), d);
  const rgb = glass.mul(inside)
    .add(bone.mul(ring.mul(0.9)))
    .add(warm.mul(beam.mul(0.85)))
    .add(warm.mul(core.mul(0.45)));
  const alpha = min(float(1), inside.mul(0.78).add(ring.mul(0.85)).add(beam.mul(0.9)).add(core));
  return vec4(rgb, alpha);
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
