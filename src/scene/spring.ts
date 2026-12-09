/**
 * Resorte crítico del haz. Sin rebote. El cruce dura 700–1200 ms
 * según la distancia angular, y el camino es el corto (nunca una vuelta).
 *
 * La constante 5,8 sale de e^{-ωT}(1+ωT) ≈ 0,02: el 98 % del salto
 * llega en T segundos cuando ω = 5,8 / T.
 */

const TAU = Math.PI * 2;
const SETTLE = 5.8;
const MIN_S = 0.86;
const MAX_S = 1.16;
/** Pico del salto de π en 1,2 s, para no alargar ese cruce. */
export const MAX_ANGULAR_SPEED = Math.PI * SETTLE / (MAX_S * Math.E);

export interface BeamSpring {
  angle: number;
  velocity: number;
  target: number;
  omega: number;
}

export function wrapAngle(rad: number): number {
  const m = rad % TAU;
  return m < 0 ? m + TAU : m;
}

/** Diferencia con signo en (−π, π]. */
export function shortestDelta(from: number, to: number): number {
  let d = wrapAngle(to) - wrapAngle(from);
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

export function createSpring(angle = 0): BeamSpring {
  return { angle, velocity: 0, target: angle, omega: SETTLE / MIN_S };
}

export function setTarget(spring: BeamSpring, absolute: number): void {
  const delta = shortestDelta(spring.angle, absolute);
  const next = spring.angle + delta;
  if (Math.abs(next - spring.target) < 1e-4) return;
  spring.target = next;
  const span = Math.min(1, Math.abs(delta) / Math.PI);
  const duration = MIN_S + (MAX_S - MIN_S) * span;
  spring.omega = SETTLE / duration;
}

export function stepSpring(spring: BeamSpring, dt: number): void {
  const step = Math.min(Math.max(dt, 0), 0.05);
  const delta = spring.target - spring.angle;
  if (Math.abs(delta) < 1e-4 && Math.abs(spring.velocity) < 1e-4) {
    spring.angle = spring.target;
    spring.velocity = 0;
    return;
  }
  const w = spring.omega;
  const accel = w * w * delta - 2 * w * spring.velocity;
  spring.velocity += accel * step;
  if (spring.velocity > MAX_ANGULAR_SPEED) spring.velocity = MAX_ANGULAR_SPEED;
  if (spring.velocity < -MAX_ANGULAR_SPEED) spring.velocity = -MAX_ANGULAR_SPEED;
  const next = spring.angle + spring.velocity * step;
  if (delta * (spring.target - next) <= 0) {
    spring.angle = spring.target;
    spring.velocity = 0;
    return;
  }
  spring.angle = next;
}
