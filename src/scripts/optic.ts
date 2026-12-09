/**
 * Detección de nivel y arranque diferido de la escena.
 * No importa three: el chunk entra solo con import() dinámico.
 */

type Level = 0 | 1 | 2 | 3;

type GpuAdapterLike = {
  isFallbackAdapter?: boolean;
  limits?: {
    maxTextureDimension2D?: number;
    maxStorageBufferBindingSize?: number;
    maxComputeWorkgroupStorageSize?: number;
  };
};

type GpuNavigator = Navigator & {
  gpu?: { requestAdapter: () => Promise<GpuAdapterLike | null> };
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

type SceneModule = {
  startScene: (options: {
    level: 1 | 2 | 3;
    onLevel: (level: Level, reason: string) => void;
  }) => Promise<{ dropTo: (level: Level) => void }>;
};

let handle: { dropTo: (level: Level) => void } | null = null;
let chosen: Level = 0;
let booted = false;

function nav(): GpuNavigator {
  return navigator as GpuNavigator;
}

function motionOff(): boolean {
  if (document.documentElement.classList.contains('motion-off')) return true;
  try {
    return localStorage.getItem('fanal-motion') === 'off';
  } catch {
    return false;
  }
}

function immediateZero(): boolean {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (matchMedia('(prefers-reduced-data: reduce)').matches) return true;
  const connection = nav().connection;
  if (connection?.saveData) return true;
  return motionOff();
}

function forcedParam(): Level | null {
  const value = new URLSearchParams(location.search).get('gpu');
  if (value === '0' || value === '1' || value === '2' || value === '3') {
    return Number(value) as Level;
  }
  return null;
}

function desktopSignal(): boolean {
  return (
    matchMedia('(hover: hover) and (pointer: fine)').matches &&
    matchMedia('(min-width: 900px)').matches
  );
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function adapterUsable(adapter: GpuAdapterLike): boolean {
  return (adapter.limits?.maxTextureDimension2D ?? 0) >= 2048;
}

function adapterStrong(adapter: GpuAdapterLike): boolean {
  const limits = adapter.limits;
  if (!limits) return false;
  return (
    (limits.maxTextureDimension2D ?? 0) >= 4096 &&
    (limits.maxStorageBufferBindingSize ?? 0) >= 128 * 1024 * 1024 &&
    (limits.maxComputeWorkgroupStorageSize ?? 0) >= 16384
  );
}

async function requestGpu(): Promise<GpuAdapterLike | null> {
  const gpu = nav().gpu;
  if (!gpu?.requestAdapter) return null;
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter || adapter.isFallbackAdapter || !adapterUsable(adapter)) return null;
    return adapter;
  } catch {
    return null;
  }
}

function autoWebGpuLevel(adapter: GpuAdapterLike): 2 | 3 {
  const cores = navigator.hardwareConcurrency || 1;
  const memory = nav().deviceMemory;
  const memoryOk = memory === undefined || memory >= 4;
  if (desktopSignal() && cores >= 4 && memoryOk && adapterStrong(adapter)) {
    return 3;
  }
  return 2;
}

async function detectLevel(): Promise<Level> {
  const forced = forcedParam();
  if (forced === 0 || immediateZero()) return 0;
  const adapter = await requestGpu();
  const webgl2 = hasWebGL2();
  if (forced === 1) return webgl2 ? 1 : 0;
  if (forced === 2) {
    if (adapter) return 2;
    return webgl2 ? 1 : 0;
  }
  if (forced === 3) {
    if (adapter) return 3;
    return webgl2 ? 1 : 0;
  }
  if (adapter) return autoWebGpuLevel(adapter);
  return webgl2 ? 1 : 0;
}

function publish(level: Level, reason: string) {
  chosen = level;
  const root = document.documentElement;
  root.dataset.opticLevel = String(level);
  root.dataset.opticReason = reason;
  const key = level <= 1 ? String(level) : '2';
  document.querySelectorAll<HTMLElement>('[data-hud-optic]').forEach((node) => {
    const label = node.getAttribute(`data-optic-${key}`);
    if (label) node.textContent = label;
  });
  const debug = document.querySelector('[data-debug-fps]');
  if (debug && level === 0) debug.textContent = 'NIVEL 0';
}

function whenLCP(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    try {
      const observer = new PerformanceObserver((list) => {
        if (list.getEntries().length) finish();
      });
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      finish();
    }
    window.setTimeout(finish, 8000);
  });
}

function whenIntro(): Promise<void> {
  if (document.documentElement.dataset.intro === 'done') return Promise.resolve();
  if (!document.getElementById('fanal-intro')) return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => resolve();
    window.addEventListener('fanal-intro-done', finish, { once: true });
    window.setTimeout(finish, 7000);
  });
}

function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    const idle = window.requestIdleCallback;
    if (typeof idle === 'function') idle(() => resolve(), { timeout: 1500 });
    else window.setTimeout(resolve, 200);
  });
}

function watchMotion() {
  const drop = () => {
    if (!motionOff() && !matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (chosen === 0) return;
    handle?.dropTo(0);
    if (!handle) publish(0, 'motion');
  };
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', drop);
  const classObserver = new MutationObserver(drop);
  classObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

function armDebug() {
  if (!new URLSearchParams(location.search).has('debug')) return;
  const node = document.createElement('p');
  node.className = 'scene-debug';
  node.setAttribute('data-debug-fps', '');
  node.textContent = 'NIVEL —';
  document.body.appendChild(node);
}

export function bootOptic() {
  if (booted || !document.querySelector('.scene')) return;
  booted = true;
  armDebug();
  watchMotion();
  const forced = forcedParam();
  if (forced !== null) document.documentElement.dataset.opticForced = String(forced);

  void (async () => {
    await whenLCP();
    await whenIntro();
    await whenIdle();
    if (immediateZero()) {
      publish(0, 'descartado');
      return;
    }
    const level = await detectLevel();
    publish(level, forcedParam() !== null ? 'forzado' : 'detectado');
    if (level === 0) return;
    const scene = (await import('../scene/main.ts')) as SceneModule;
    if (immediateZero() || chosen === 0) {
      publish(0, 'motion');
      return;
    }
    handle = await scene.startScene({
      level,
      onLevel: (next, reason) => publish(next, reason),
    });
  })();
}
