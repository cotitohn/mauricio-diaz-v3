// @ts-nocheck
/**
 * Motas dentro del haz. three@0.187.0.
 *
 * Niveles 2 y 3: compute TSL (`Fn().compute(count)`, `instancedArray`,
 * `instanceIndex`, `element().assign`) sobre un buffer de instancias, con
 * ruido curl 2D suave. Nivel 1: el mismo sprite, posición analítica en el
 * vertex, sin buffer y sin compute. El brillo es `moteIntensity` (el cono
 * del haz en ese fragmento): fuera del cono no se dibujan.
 *
 * La pose (cx, cy, radio, alcance) repite el mix de `frame()` en shade.ts
 * con los extremos de `LENS`.
 */

import { AdditiveBlending, OrthographicCamera, Sprite, SpriteNodeMaterial } from 'three/webgpu';
import {
  Discard,
  Fn,
  If,
  cos,
  float,
  floor,
  fract,
  instanceIndex,
  instancedArray,
  length,
  min,
  mix,
  rand,
  screenSize,
  sin,
  smoothstep,
  sqrt,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { LENS, MOTE_COUNT } from './layout.ts';
import { moteIntensity } from './shade.ts';

const WARM = vec3(0.9997, 0.9079, 0.709);
const TWO_PI = 6.28318530718;

function valueNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3).sub(f.mul(2)));
  const a = rand(i);
  const b = rand(i.add(vec2(1, 0)));
  const c = rand(i.add(vec2(0, 1)));
  const d = rand(i.add(vec2(1, 1)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function curl(p) {
  const e = float(0.18);
  const dndx = valueNoise(p.add(vec2(e, 0))).sub(valueNoise(p.sub(vec2(e, 0))));
  const dndy = valueNoise(p.add(vec2(0, e))).sub(valueNoise(p.sub(vec2(0, e))));
  return vec2(dndy, dndx.mul(-1));
}

function pose(u) {
  const sp = u.scrollProgress;
  const mobile = u.mobile;
  const aspect = screenSize.x.div(screenSize.y.max(float(1)));
  const desk = LENS.desktop;
  const mob = LENS.mobile;
  const cx = mix(
    mix(float(desk.x0), float(desk.x1), sp),
    mix(float(mob.x0), float(mob.x1), sp),
    mobile,
  );
  const cy = mix(
    mix(float(desk.y0), float(desk.y1), sp),
    mix(float(mob.y0), float(mob.y1), sp),
    mobile,
  );
  const rad = mix(
    mix(float(desk.r0), float(desk.r1), sp),
    mix(float(mob.r0), float(mob.r1), sp),
    mobile,
  ).max(float(0.02));
  const reach = mix(rad.mul(1.45), rad.mul(1.05), mobile);
  return { cx, cy, aspect, reach };
}

function place(xy, u) {
  const { cx, cy, aspect, reach } = pose(u);
  const local = xy.mul(reach);
  const uvx = local.x.div(aspect).add(cx);
  const uvy = local.y.add(cy);
  return vec3(uvx.mul(2).sub(1), float(1).sub(uvy.mul(2)), float(0));
}

function analyticXY(u) {
  const id = float(instanceIndex);
  const spin = rand(vec2(id, 4.4)).mul(0.65).add(0.35);
  const ang = rand(vec2(id, 1.7)).mul(TWO_PI).add(u.moteTime.mul(spin));
  const wobble = sin(u.moteTime.mul(0.7).add(rand(vec2(id, 8.1)).mul(TWO_PI))).mul(0.03);
  const rho = sqrt(rand(vec2(id, 3.1))).mul(0.88).add(wobble);
  const limited = min(rho, float(0.92));
  return vec2(cos(ang), sin(ang)).mul(limited);
}

export function moteCountFor(level) {
  if (level >= 3) return MOTE_COUNT[3];
  if (level >= 2) return MOTE_COUNT[2];
  return MOTE_COUNT[1];
}

export function createMoteField(uniforms, level) {
  const count = moteCountFor(level);
  const useCompute = level >= 2;
  const positions = useCompute ? instancedArray(count, 'vec3') : null;
  let initNode = null;
  let updateNode = null;

  if (useCompute) {
    initNode = Fn(() => {
      const id = float(instanceIndex);
      const ang = rand(vec2(id, 1.7)).mul(TWO_PI);
      const rho = sqrt(rand(vec2(id, 3.1))).mul(0.9);
      const size = rand(vec2(id, 5.9)).mul(0.6).add(0.55);
      positions.element(instanceIndex).assign(vec3(cos(ang).mul(rho), sin(ang).mul(rho), size));
    })().compute(count);

    updateNode = Fn(() => {
      const p = positions.element(instanceIndex);
      const xy = p.xy;
      const sample = xy.mul(2.4).add(vec2(uniforms.moteTime.mul(0.17), uniforms.moteTime.mul(0.11)));
      const moved = xy.add(curl(sample).mul(uniforms.moteDt).mul(0.45));
      const len = length(moved).max(float(0.0001));
      const limited = moved.mul(min(float(1), float(0.92).div(len)));
      p.assign(vec3(limited, p.z));
    })().compute(count);
  }

  const material = new SpriteNodeMaterial();
  material.toneMapped = false;
  material.fog = false;
  material.transparent = true;
  material.depthTest = false;
  material.depthWrite = false;
  material.premultipliedAlpha = true;
  material.blending = AdditiveBlending;
  material.positionNode = Fn(() => {
    const xy = useCompute ? positions.toAttribute().xy : analyticXY(uniforms);
    return place(xy, uniforms);
  })();
  material.scaleNode = Fn(() => {
    const id = float(instanceIndex);
    const s = rand(vec2(id, 5.9)).mul(0.006).add(0.0045);
    const aspect = screenSize.x.div(screenSize.y.max(float(1)));
    return vec2(s.div(aspect), s);
  })();
  material.fragmentNode = Fn(() => {
    const q = uv().mul(2).sub(1);
    const disk = float(1).sub(smoothstep(float(0.15), float(1), length(q)));
    const intensity = moteIntensity(uniforms).mul(disk);
    If(intensity.lessThan(0.04), () => {
      Discard();
    });
    return vec4(WARM, intensity);
  })();

  const sprite = new Sprite(material);
  sprite.count = count;
  sprite.frustumCulled = false;
  sprite.scale.set(1, 1, 1);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 2);
  camera.position.z = 1;

  return {
    count,
    bytes: useCompute ? count * 12 : 0,
    initNode,
    updateNode,
    render(renderer) {
      renderer.render(sprite, camera);
    },
    dispose() {
      material.dispose();
    },
  };
}
