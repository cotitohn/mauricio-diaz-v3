/**
 * Audio sintetizado con Web Audio. Solo tras gesto explícito en el HUD.
 */

let ctx: AudioContext | null = null;
let humOsc: OscillatorNode | null = null;
let humGain: GainNode | null = null;
let master: GainNode | null = null;
let lastBearing = '';
let enabled = false;

function ensureCtx() {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  humOsc = ctx.createOscillator();
  humOsc.type = 'sine';
  humOsc.frequency.value = 52;
  humGain = ctx.createGain();
  humGain.gain.value = 0.018;
  humOsc.connect(humGain);
  humGain.connect(master);
  humOsc.start();
  return ctx;
}

function fadeMaster(to: number, ms: number) {
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(to, now + ms / 1000);
}

function click() {
  if (!enabled || !ctx || !master) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(380, now + 0.04);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.045, now + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  osc.connect(g);
  g.connect(master);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (!on) {
    fadeMaster(0, 220);
    return;
  }
  const audio = ensureCtx();
  if (audio.state === 'suspended') void audio.resume();
  fadeMaster(1, 380);
}

export function onBearingChange(bearing: string) {
  if (!enabled || bearing === lastBearing) return;
  if (lastBearing) click();
  lastBearing = bearing;
}

export function bindSoundLifecycle() {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      void ctx.suspend();
      return;
    }
    if (enabled) void ctx.resume();
  });
}