export const SITE_ORIGIN = 'https://cotitohn.github.io';
export const BASE_PATH = '/mauricio-diaz-v3';
export const PHONE_E164 = '50433957261';
export const PHONE_DISPLAY = '+504 3395-7261';
export const LINKEDIN = 'https://www.linkedin.com/in/mauriciodiazhn/';
export const GITHUB = 'https://github.com/cotitohn';
export const STUDIO_URL = 'https://cotitohn.github.io/';
export const STUDIO_NAME = 'CotitoHN Autonomous Digital Studio';
export const PERSON_NAME = 'Mauricio Diaz';
export const CANONICAL_PUBLIC_V1 = 'https://cotitohn.github.io/mauricio-diaz/';

/** Contenido en /es/ y /en/: indexable desde 2026-12-10 (v3 canónica). */
export const CONTENT_INDEXABLE = true;

export function robotsForContent(): string {
  return CONTENT_INDEXABLE ? 'index, follow' : 'noindex, follow';
}

export const ROBOTS_GATE = 'noindex, follow';

export function pageCanonical(locale: 'es' | 'en'): string {
  return abs(`/${locale}/`);
}

export function abs(pathname: string): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(`${BASE_PATH}${path}`, SITE_ORIGIN).href;
}

export function wa(message: string): string {
  return `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(message)}`;
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}