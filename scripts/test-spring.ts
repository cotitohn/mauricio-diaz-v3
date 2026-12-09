import assert from 'node:assert/strict';
import { createSpring, setTarget, shortestDelta, stepSpring, wrapAngle } from '../src/scene/spring.ts';

function settle(from: number, to: number, dt = 1 / 60) {
  const spring = createSpring(from);
  setTarget(spring, to);
  const path = shortestDelta(from, to);
  let travelled = 0;
  let previous = spring.angle;
  let overshoot = false;
  let frames = 0;
  for (; frames < 180; frames += 1) {
    stepSpring(spring, dt);
    const moved = spring.angle - previous;
    if (path !== 0 && moved * path < -1e-4) overshoot = true;
    travelled += Math.abs(moved);
    previous = spring.angle;
    if (Math.abs(spring.target - spring.angle) < Math.max(0.02, Math.abs(path) * 0.02)) break;
  }
  return { frames, seconds: frames * dt, travelled, path, overshoot, angle: spring.angle, target: spring.target };
}

const small = settle(0, 0.4);
assert.ok(small.seconds >= 0.68 && small.seconds <= 0.95, `small ${small.seconds}`);
assert.equal(small.overshoot, false);
assert.ok(small.travelled < Math.PI + 0.05);

const half = settle(0.2, 0.2 + Math.PI);
assert.ok(half.seconds >= 1.0 && half.seconds <= 1.25, `half ${half.seconds}`);
assert.equal(half.overshoot, false);
assert.ok(half.travelled <= Math.PI + 0.08, `travel ${half.travelled}`);

const wrap = shortestDelta(0.1, 0.1 - (Math.PI * 2 - 0.2));
assert.ok(Math.abs(wrap - 0.2) < 1e-6 || Math.abs(wrap + (Math.PI * 2 - 0.2)) < 1e-6);

const longWay = settle(0, Math.PI * 2 - 0.3);
assert.ok(Math.abs(longWay.path) <= Math.PI + 1e-6);
assert.ok(longWay.travelled <= Math.PI + 0.08, `long travel ${longWay.travelled}`);
assert.equal(longWay.overshoot, false);

const same = wrapAngle(Math.PI * 4 + 0.2);
assert.ok(Math.abs(same - 0.2) < 1e-9);

console.log('spring ok', { small: small.seconds.toFixed(3), half: half.seconds.toFixed(3), long: longWay.seconds.toFixed(3) });
