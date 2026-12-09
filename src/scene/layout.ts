/**
 * Pose de la lente. Los extremos los lee el shader (mix con scrollProgress)
 * y lensPose(), para que la prueba de solape use la misma recta.
 *
 * x, y: fracción de la ventana, origen arriba a la izquierda (screenUV de three 0.187).
 * r: radio en alturas de pantalla. En píxeles el disco es un círculo de radio r * alto.
 */

export const LENS = {
  // Escritorio: el disco vive en el hueco a la derecha de «Diaz» y de la
  // declaración. El centro queda bajo la «o» para que el haz, que en el
  // hero apunta hacia arriba, se apague antes de las letras.
  desktop: { x0: 0.73, x1: 0.88, y0: 0.64, y1: 0.34, r0: 0.22, r1: 0.072 },
  // Móvil: en el hero, la banda entre el HUD y el nombre. Al final, una
  // lente chica sobre la franja del horizonte.
  mobile: { x0: 0.7, x1: 0.42, y0: 0.092, y1: 0.87, r0: 0.055, r1: 0.038 },
} as const;

/** Motas por nivel. 0 no dibuja motas. */
export const MOTE_COUNT = { 1: 1500, 2: 8000, 3: 24000 } as const;

export function lensPose(scroll: number, mobile: boolean): { x: number; y: number; r: number } {
  const a = mobile ? LENS.mobile : LENS.desktop;
  const t = Math.min(1, Math.max(0, scroll));
  return {
    x: a.x0 + (a.x1 - a.x0) * t,
    y: a.y0 + (a.y1 - a.y0) * t,
    r: a.r0 + (a.r1 - a.r0) * t,
  };
}

/** Semilla fija del horizonte. Nueve luces. No cambia entre cargas. */
export const HORIZON_SEED = 1847;

/**
 * Posiciones fijas, lado derecho de la ventana (la columna de lectura queda a la izquierda).
 * `on` es el scrollProgress en el que cada luz termina de encenderse, de la primera a la última.
 * `lift` sube la luz sobre la línea de mar. `gain` es el brillo relativo.
 */
export const HORIZON_LIGHTS = [
  { x: 0.78, lift: 0.2832, gain: 0.87, on: 0.58 },
  { x: 0.796, lift: 0.4874, gain: 1.005, on: 0.625 },
  { x: 0.812, lift: 0.3177, gain: 0.949, on: 0.67 },
  { x: 0.834, lift: 0.9361, gain: 1.064, on: 0.715 },
  { x: 0.849, lift: 0.4398, gain: 0.946, on: 0.76 },
  { x: 0.865, lift: 0.4252, gain: 0.937, on: 0.805 },
  { x: 0.885, lift: 0.3341, gain: 0.912, on: 0.85 },
  { x: 0.91, lift: 0.8488, gain: 0.814, on: 0.895 },
  { x: 0.928, lift: 0.7197, gain: 1.28, on: 0.94 },
] as const;

/** Anillos 1-based que corresponden a las cuatro capas. El centro es el 1, el borde el 9. */
export const STACK_RINGS: Record<string, number> = {
  'capa-movil': 2,
  'capa-web': 4,
  'capa-datos': 6,
  'capa-infra': 8,
};

/** Sector reservado, en el mismo espacio que atan(y, x) del haz (y hacia abajo). 216° de brújula. */
export const SHUTTER_CENTER = 2.199;
export const SHUTTER_HALF = 0.52;
