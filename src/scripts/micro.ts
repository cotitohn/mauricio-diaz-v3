/**
 * Micro-interacciones de escritorio: destello del puntero e imán del CTA.
 * Solo se importa con puntero fino y sin movimiento reducido / OFF.
 */

const SPRING = 0.14;
const MAX_PULL = 6;
const MAG_RADIUS = 24;

export function bootMicro() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (document.documentElement.classList.contains('motion-off')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);
  document.documentElement.classList.add('micro-on');

  let tx = window.innerWidth / 2;
  let ty = window.innerHeight / 2;
  let x = tx;
  let y = ty;
  let vx = 0;
  let vy = 0;

  const step = () => {
    vx += (tx - x) * SPRING;
    vy += (ty - y) * SPRING;
    vx *= 0.72;
    vy *= 0.72;
    x += vx;
    y += vy;
    glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);

  window.addEventListener(
    'pointermove',
    (event) => {
      tx = event.clientX;
      ty = event.clientY;
    },
    { passive: true },
  );

  document.querySelectorAll<HTMLElement>('.cta-primary').forEach((cta) => {
    cta.addEventListener('pointermove', (event) => {
      const rect = cta.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > MAG_RADIUS || dist < 0.5) {
        cta.style.setProperty('--mag-x', '0px');
        cta.style.setProperty('--mag-y', '0px');
        return;
      }
      const pull = (1 - dist / MAG_RADIUS) * MAX_PULL;
      cta.style.setProperty('--mag-x', `${(dx / dist) * pull}px`);
      cta.style.setProperty('--mag-y', `${(dy / dist) * pull}px`);
    });
    cta.addEventListener('pointerleave', () => {
      cta.style.setProperty('--mag-x', '0px');
      cta.style.setProperty('--mag-y', '0px');
    });
  });

  const stop = () => {
    glow.remove();
    document.documentElement.classList.remove('micro-on');
  };
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (ev) => {
    if (ev.matches) stop();
  });
  const classObserver = new MutationObserver(() => {
    if (document.documentElement.classList.contains('motion-off')) stop();
  });
  classObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}