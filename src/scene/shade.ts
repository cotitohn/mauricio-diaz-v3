// @ts-nocheck
/**
 * Lente de Fresnel, haz y horizonte. TSL de three@0.187.0.
 *
 * Nodos contrastados con `three/tsl` de esa versión (build/three.tsl.js):
 * Fn, If, Loop, uniform, float, vec2, vec3, vec4, screenUV, screenSize,
 * mix, smoothstep, step, clamp, min, max, abs, length, normalize, dot,
 * sin, cos, atan, fract, floor, pow, exp, refract, rand, texture,
 * textureSize, oneMinus, saturate.
 *
 * El grano usa rand() y solo multiplica la luz. No hay textura de archivo.
 * La dispersión es el único color saturado: cada canal refracta con un
 * índice distinto y se queda con su componente.
 */

import {
  Fn,
  If,
  Loop,
  abs,
  atan,
  clamp,
  cos,
  dot,
  exp,
  float,
  floor,
  fract,
  length,
  max,
  min,
  mix,
  normalize,
  oneMinus,
  pow,
  rand,
  refract,
  saturate,
  screenSize,
  screenUV,
  sin,
  smoothstep,
  step,
  texture,
  textureSize,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { HORIZON_LIGHTS, LENS, SHUTTER_CENTER, SHUTTER_HALF } from './layout.ts';

const WARM = vec3(0.9997, 0.9079, 0.709);
const GLASS = vec3(0.016, 0.022, 0.034);
const TWO_PI = float(6.28318530718);

function angDist(a, b) {
  const raw = abs(a.sub(b));
  return min(raw, TWO_PI.sub(raw));
}

function sampleEnv(rd) {
  const u = float(0.5).add(rd.x.mul(0.8));
  const v = float(0.5).add(rd.y.mul(0.8));
  const sky = mix(
    vec3(0.01, 0.014, 0.022),
    vec3(0.045, 0.052, 0.062),
    smoothstep(float(0.12), float(0.48), v),
  );
  const sea = mix(
    vec3(0.02, 0.028, 0.034),
    vec3(0.006, 0.008, 0.012),
    smoothstep(float(0.52), float(0.88), v),
  );
  let color = mix(sky, sea, smoothstep(float(0.46), float(0.54), v));
  for (const light of HORIZON_LIGHTS) {
    const ex = float((light.x - 0.66) / 0.26);
    const hit = length(vec2(u.sub(ex.mul(0.62).add(0.19)), v.sub(0.5)));
    const spark = oneMinus(smoothstep(float(0), float(0.016 * light.gain), hit));
    color = color.add(WARM.mul(spark.mul(light.gain)));
  }
  return color;
}

function frame(u) {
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
  const uv = screenUV;
  const p = vec2(uv.x.sub(cx).mul(aspect), uv.y.sub(cy));
  const d = length(p);
  const aimed = u.beamAngle.add(u.pointer.x.mul(0.08)).add(sp.mul(0.04).sub(0.02));
  const dirx = sin(aimed);
  const diry = cos(aimed).mul(-1);
  const phi = atan(p.y, p.x);
  const beamAng = atan(diry, dirx);
  const reach = mix(rad.mul(1.45), rad.mul(1.05), mobile);
  const inside = oneMinus(smoothstep(rad.mul(0.94), rad, d));
  const gap = angDist(phi, float(SHUTTER_CENTER));
  const shutter = oneMinus(smoothstep(float(SHUTTER_HALF * 0.72), float(SHUTTER_HALF), gap)).mul(
    u.reserved,
  );
  const core = oneMinus(smoothstep(rad.mul(0.012), rad.mul(0.055), d));
  return {
    sp,
    mobile,
    aspect,
    uv,
    p,
    d,
    rad,
    dirx,
    diry,
    phi,
    beamAng,
    reach,
    inside,
    shutter,
    core,
    cx,
    cy,
    pointer: u.pointer,
    capaActiva: u.capaActiva,
  };
}

function coneIntensity(ctx) {
  const delta = angDist(ctx.phi, ctx.beamAng);
  const cone = oneMinus(smoothstep(float(0.015), float(0.2), delta));
  const fall = oneMinus(smoothstep(ctx.rad.mul(0.12), ctx.reach, ctx.d));
  return cone.mul(fall).mul(mix(float(1), float(0.08), ctx.shutter));
}

function gradientBeam(ctx) {
  const cheap = rand(screenUV.mul(vec2(380, 240))).mul(0.16).add(0.84);
  return coneIntensity(ctx).mul(cheap);
}

/** Brillo del cono en el fragmento actual. Las motas lo usan tal cual. */
export function moteIntensity(u) {
  return coneIntensity(frame(u));
}

function marchedBeam(ctx, u, steps) {
  const accum = float(0).toVar();
  const gate = angDist(ctx.phi, ctx.beamAng).lessThan(0.45).and(ctx.d.lessThan(ctx.reach.mul(1.05)));
  If(gate, () => {
    const axis = normalize(vec3(ctx.dirx, ctx.diry, float(0.26)));
    Loop(steps, ({ i }) => {
      const dist = float(i).add(0.5).div(float(steps)).mul(ctx.reach);
      const pos = vec3(ctx.p.x, ctx.p.y, dist);
      const along = dot(pos, axis);
      const radial = length(pos.sub(axis.mul(along)));
      const radius = along.mul(0.2).add(ctx.rad.mul(0.045));
      const inCone = oneMinus(smoothstep(radius.mul(0.22), radius, radial)).mul(step(float(0), along));
      const fog = rand(pos.xy.mul(3.2).add(float(i).mul(0.17)).add(u.fogTime))
        .mul(0.62)
        .add(rand(pos.xy.mul(7.5).sub(u.fogTime.mul(0.6))).mul(0.38));
      const atten = exp(along.mul(-1.25));
      accum.addAssign(inCone.mul(fog.mul(0.7).add(0.3)).mul(atten));
    });
  });
  return saturate(accum.div(float(steps)).mul(3.4)).mul(mix(float(1), float(0.08), ctx.shutter));
}

function seaPlacement(ctx) {
  const endMix = smoothstep(float(0.78), float(0.92), ctx.sp);
  const yMob = mix(ctx.cy.add(ctx.rad.mul(0.42)), float(0.86), endMix);
  const y = mix(float(0.78), yMob, ctx.mobile);
  const gate = oneMinus(smoothstep(float(0.02), float(0.055), abs(ctx.uv.y.sub(y))));
  const right = smoothstep(float(0.74), float(0.8), ctx.uv.x);
  const span = smoothstep(float(0.08), float(0.16), ctx.uv.x).mul(
    oneMinus(smoothstep(float(0.66), float(0.78), ctx.uv.x)),
  );
  const mob = mix(ctx.inside, gate.mul(span).add(ctx.inside), endMix);
  return { y, endMix, mask: mix(gate.mul(right), mob, ctx.mobile) };
}

function seaLightX(light, ctx, endMix) {
  const t = (light.x - 0.78) / (0.928 - 0.78);
  const xMob = 0.18 + t * 0.48;
  return mix(float(light.x), mix(float(light.x), float(xMob), endMix), ctx.mobile);
}

function horizon(ctx) {
  const sea = seaPlacement(ctx);
  const y = sea.y;
  const mask = sea.mask;
  const rgb = vec3(0).toVar();
  const alpha = float(0).toVar();
  If(mask.greaterThan(0.03), () => {
    const line = oneMinus(smoothstep(float(0), float(0.0026), abs(ctx.uv.y.sub(y))));
    const below = smoothstep(y, y.add(0.01), ctx.uv.y);
    const band = oneMinus(smoothstep(float(0), float(0.04), ctx.uv.y.sub(y))).mul(below);
    let color = vec3(0.42, 0.46, 0.5).mul(line.mul(0.5).add(band.mul(0.1)));
    let cover = line.mul(0.65).add(band.mul(0.18));
    for (const light of HORIZON_LIGHTS) {
      const lx = seaLightX(light, ctx, sea.endMix);
      const ly = y.sub(float(light.lift).mul(0.018));
      const dist = length(vec2(ctx.uv.x.sub(lx).mul(ctx.aspect), ctx.uv.y.sub(ly)));
      const dotLight = oneMinus(smoothstep(float(0), float(0.008 * light.gain), dist));
      const lit = smoothstep(float(light.on - 0.04), float(light.on), ctx.sp);
      const mirror = oneMinus(
        smoothstep(
          float(0),
          float(0.016),
          length(vec2(ctx.uv.x.sub(lx).mul(ctx.aspect), ctx.uv.y.sub(y.add(0.012)))),
        ),
      );
      color = color.add(WARM.mul(dotLight.mul(lit).mul(light.gain)));
      color = color.add(WARM.mul(mirror.mul(lit).mul(0.16)));
      cover = cover.add(dotLight.mul(lit).mul(0.8));
    }
    rgb.assign(color.mul(mask));
    alpha.assign(cover.mul(mask));
  });
  return { rgb, alpha };
}

function lensColor(ctx) {
  const rNorm = clamp(ctx.d.div(ctx.rad), 0, 0.999);
  const ringF = rNorm.mul(9);
  const ringIndex = floor(ringF);
  const local = fract(ringF);
  const slope = float(0.16).add(ringIndex.mul(0.06));
  const face = smoothstep(float(0.14), float(0.3), local);
  const radial = mix(float(-0.72), slope, face);
  const tilt = float(1).sub(ctx.mobile);
  const normal = normalize(
    vec3(
      cos(ctx.phi).mul(radial).add(ctx.pointer.x.mul(0.04).mul(tilt)),
      sin(ctx.phi).mul(radial).add(ctx.pointer.y.mul(0.04).mul(tilt)),
      float(1),
    ),
  );
  const fres = float(0.04).add(pow(oneMinus(saturate(normal.z)), float(5)).mul(0.96));
  const groove = oneMinus(smoothstep(float(0), float(0.035), abs(local.sub(0.22))));
  const ringLit = oneMinus(smoothstep(float(0), float(0.45), abs(ringIndex.add(1).sub(ctx.capaActiva))));
  const incident = vec3(0, 0, -1);
  const red = sampleEnv(refract(incident, normal, float(1 / 1.44)));
  const green = sampleEnv(refract(incident, normal, float(1 / 1.52)));
  const blue = sampleEnv(refract(incident, normal, float(1 / 1.6)));
  const dispersed = vec3(red.r, green.g, blue.b);
  const grooves = WARM.mul(groove.mul(0.62).add(ringLit.mul(0.85)));
  const rim = WARM.mul(fres.mul(0.8));
  const discEdge = oneMinus(smoothstep(float(0), float(0.016), abs(ctx.d.sub(ctx.rad.mul(0.985)))));
  const body = GLASS.add(dispersed.mul(0.72)).add(grooves).add(rim).add(WARM.mul(discEdge.mul(0.4)));
  const dim = mix(float(1), float(0.015), ctx.shutter);
  return body.mul(dim).mul(ctx.inside).add(WARM.mul(ctx.core.mul(mix(float(0.95), float(0.2), ctx.shutter))));
}

export function createBeauty(u, marchSteps, glowTexture) {
  return Fn(() => {
    const ctx = frame(u);
    const beam = marchSteps > 0 ? marchedBeam(ctx, u, marchSteps) : gradientBeam(ctx);
    const sea = horizon(ctx);
    const lens = vec3(0).toVar();
    If(ctx.d.lessThan(ctx.rad.mul(1.02)), () => {
      lens.assign(lensColor(ctx));
    });
    const lightMask = saturate(beam.add(ctx.core));
    const grain = rand(screenUV.mul(screenSize)).sub(0.5).mul(0.055);
    let rgb = lens.add(WARM.mul(beam)).add(sea.rgb).add(WARM.mul(grain).mul(lightMask));
    let alpha = saturate(ctx.inside.mul(0.94).add(beam.mul(0.78)).add(ctx.core).add(sea.alpha));
    if (glowTexture) {
      const glow = texture(glowTexture).sample(screenUV).rgb;
      rgb = rgb.add(glow.mul(0.9));
      alpha = max(alpha, glow.r.mul(0.5));
    }
    const color = vec4(rgb, alpha).toVar();
    If(alpha.lessThan(0.004), () => {
      color.assign(vec4(0, 0, 0, 0));
    });
    return color;
  })();
}

export function createEmissive(u) {
  return Fn(() => {
    const ctx = frame(u);
    const beam = gradientBeam(ctx);
    const rim = ctx.inside.mul(0.35).mul(mix(float(1), float(0.05), ctx.shutter));
    const sea = seaPlacement(ctx);
    const y = sea.y;
    const sparks = float(0).toVar();
    const mask = sea.mask;
    If(mask.greaterThan(0.03), () => {
      for (const light of HORIZON_LIGHTS) {
        const lx = seaLightX(light, ctx, sea.endMix);
        const ly = y.sub(float(light.lift).mul(0.02));
        const dist = length(vec2(ctx.uv.x.sub(lx).mul(ctx.aspect), ctx.uv.y.sub(ly)));
        const dotLight = oneMinus(smoothstep(float(0), float(0.012), dist));
        const lit = smoothstep(float(light.on - 0.045), float(light.on), ctx.sp);
        sparks.addAssign(dotLight.mul(lit).mul(light.gain));
      }
    });
    const rgb = WARM.mul(beam.mul(0.9).add(ctx.core).add(rim.mul(0.65)).add(sparks.mul(mask)));
    return vec4(rgb, 1);
  })();
}

export function createBlur(sourceTexture) {
  const src = texture(sourceTexture);
  return Fn(() => {
    const texel = vec2(1).div(textureSize(src));
    const acc = vec3(0).toVar();
    const taps = [
      [0, 0, 4],
      [1, 0, 2],
      [-1, 0, 2],
      [0, 1, 2],
      [0, -1, 2],
      [1, 1, 1],
      [1, -1, 1],
      [-1, 1, 1],
      [-1, -1, 1],
    ];
    for (const [x, y, w] of taps) {
      acc.addAssign(src.sample(screenUV.add(vec2(x, y).mul(texel).mul(2.75))).rgb.mul(w));
    }
    return vec4(acc.div(16), 1);
  })();
}

export function marchStepsFor(level) {
  if (level >= 3) return 24;
  if (level >= 2) return 12;
  return 0;
}
