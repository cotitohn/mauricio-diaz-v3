import { HEX, HUD, LUZ, HUESO, ABISMO } from './colors.mjs';

function fresnelRings(cx, cy, maxR, ringCount = 9) {
  const parts = [];
  for (let i = ringCount; i >= 1; i -= 1) {
    const r = (maxR * i) / ringCount;
    const stroke =
      i % 3 === 0
        ? HEX.dispersionBlue
        : i % 3 === 1
          ? HEX.dispersionGreen
          : HEX.dispersionRed;
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="none" stroke="${stroke}" stroke-opacity="0.22" stroke-width="${Math.max(0.6, maxR / 50)}"/>`,
    );
  }
  return parts.join('\n');
}

function horizonLights(width, horizonY, count, seed = 7) {
  const lights = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const jitter = (((seed + i) * 41) % 30) - 15;
    const x = width * (0.1 + t * 0.8) + jitter;
    lights.push(
      `<circle cx="${x.toFixed(1)}" cy="${horizonY - 2}" r="2.5" fill="${HEX.luz}" opacity="${0.35 + (i % 3) * 0.12}"/>`,
    );
  }
  return lights.join('\n');
}

/**
 * Level-0 poster: procedural fanal scene (SVG).
 * @param {number} width
 * @param {number} height
 * @param {'desktop' | 'mobile'} layout
 */
export function level0SceneSvg(width, height, layout = 'desktop') {
  const lensCx = layout === 'desktop' ? width * 0.62 : width * 0.5;
  const lensCy = layout === 'desktop' ? height * 0.46 : height * 0.22;
  const lensR = layout === 'desktop' ? Math.min(width, height) * 0.22 : width * 0.36;
  const horizonY = layout === 'desktop' ? height * 0.72 : height * 0.38;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${HEX.sky}"/>
      <stop offset="55%" stop-color="${HEX.abismo}"/>
      <stop offset="100%" stop-color="${HEX.abismoDeep}"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${HEX.sea}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${HEX.abismoDeep}"/>
    </linearGradient>
    <radialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${HEX.luz}" stop-opacity="0.35"/>
      <stop offset="45%" stop-color="${HEX.luz}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${HEX.abismo}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="beam" cx="0%" cy="50%" r="100%">
      <stop offset="0%" stop-color="${HEX.luz}" stop-opacity="0.28"/>
      <stop offset="35%" stop-color="${HEX.luz}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${HEX.luz}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#sky)"/>
  <rect x="0" y="${horizonY}" width="${width}" height="${height - horizonY}" fill="url(#sea)"/>
  <line x1="0" y1="${horizonY}" x2="${width}" y2="${horizonY}" stroke="${HEX.hud}" stroke-opacity="0.25" stroke-width="1"/>
  <rect x="0" y="${horizonY}" width="${width}" height="${height * 0.04}" fill="${HEX.luz}" opacity="0.04"/>
  ${horizonLights(width, horizonY, layout === 'desktop' ? 10 : 6)}
  <ellipse cx="${lensCx + lensR * 0.8}" cy="${lensCy}" rx="${lensR * 2.2}" ry="${lensR * 0.55}" fill="url(#beam)" opacity="0.9" transform="rotate(-12 ${lensCx} ${lensCy})"/>
  <circle cx="${lensCx}" cy="${lensCy}" r="${lensR * 1.05}" fill="url(#lensGlow)"/>
  ${fresnelRings(lensCx, lensCy, lensR)}
  <circle cx="${lensCx}" cy="${lensCy}" r="${lensR * 0.12}" fill="${HEX.luz}" opacity="0.5"/>
</svg>`;
}

export function monogramSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img">
  <rect width="96" height="96" fill="${HEX.abismo}"/>
  <circle cx="48" cy="48" r="40" fill="none" stroke="${HEX.hud}" stroke-width="2.5" opacity="0.85"/>
  <circle cx="48" cy="48" r="34" fill="${HEX.luz}" opacity="0.12"/>
  <text x="48" y="58" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="30" font-weight="800" fill="${HEX.luz}">MD</text>
</svg>`;
}

/**
 * Open Graph poster 1200×630 — distinct layout per variant.
 * @param {'es' | 'en' | 'root'} variant
 */
export function ogPosterSvg(variant, { lineEs, lineEn, positioningEs, positioningEn }) {
  const beamRotate = variant === 'es' ? -18 : variant === 'en' ? 24 : 0;
  const lensCx = variant === 'root' ? 920 : 980;
  const lensCy = variant === 'root' ? 300 : 280;
  const lensR = variant === 'root' ? 100 : 110;

  const kicker =
    variant === 'es'
      ? 'ES · INGENIERO DE PRODUCTO'
      : variant === 'en'
        ? 'EN · PRODUCT ENGINEER'
        : 'FANAL · ES / EN';
  const subline =
    variant === 'es'
      ? positioningEs.slice(0, 72)
      : variant === 'en'
        ? positioningEn.slice(0, 72)
        : lineEs.slice(0, 72);
  const pathLabel =
    variant === 'es'
      ? 'mauricio-diaz-v3/es/'
      : variant === 'en'
        ? 'mauricio-diaz-v3/en/'
        : 'mauricio-diaz-v3/';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${HEX.sky}"/>
      <stop offset="100%" stop-color="${HEX.abismoDeep}"/>
    </linearGradient>
    <radialGradient id="ogBeam" cx="100%" cy="50%" r="80%">
      <stop offset="0%" stop-color="${HEX.luz}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${HEX.luz}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <line x1="0" y1="480" x2="1200" y2="480" stroke="${HEX.hud}" stroke-opacity="0.2"/>
  ${variant === 'root' ? `<text x="72" y="340" fill="${HUESO}" font-family="ui-sans-serif, sans-serif" font-size="26" opacity="0.85">${escapeXml(lineEn)}</text>` : ''}
  <ellipse cx="${lensCx - 80}" cy="${lensCy}" rx="420" ry="90" fill="url(#ogBeam)" transform="rotate(${beamRotate} ${lensCx} ${lensCy})"/>
  ${fresnelRings(lensCx, lensCy, lensR)}
  <circle cx="${lensCx}" cy="${lensCy}" r="18" fill="${HEX.luz}" opacity="0.55"/>
  <text x="72" y="88" fill="${HEX.hud}" font-family="ui-monospace, monospace" font-size="18" letter-spacing="3">${kicker}</text>
  <text x="72" y="${variant === 'root' ? 200 : 220}" fill="${HEX.luz}" font-family="ui-sans-serif, sans-serif" font-size="${variant === 'root' ? 76 : 82}" font-weight="700">Mauricio Diaz</text>
  <text x="72" y="${variant === 'root' ? 280 : 300}" fill="${HUESO}" font-family="ui-sans-serif, sans-serif" font-size="28">${escapeXml(subline)}</text>
  <text x="72" y="580" fill="${HEX.hud}" font-family="ui-monospace, monospace" font-size="16">cotitohn.github.io/${pathLabel}</text>
  ${variant !== 'root' ? `<rect x="72" y="380" width="4" height="72" fill="${HEX.luz}" opacity="0.35"/>` : `<rect x="72" y="400" width="340" height="3" fill="${HEX.luz}" opacity="0.2"/>`}
</svg>`;
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}