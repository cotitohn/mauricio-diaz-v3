export interface NavItem {
  href: string;
  label: string;
}

export interface NavItemWithBearing extends NavItem {
  bearing: string;
  sectionId: string;
}

/** Reparte grados entre secciones de lectura; el hero empieza en 000°. */
export function navWithBearings(items: NavItem[]): NavItemWithBearing[] {
  const count = items.length;
  return items.map((item, index) => {
    const sectionId = item.href.startsWith('#') ? item.href.slice(1) : item.href;
    const deg = count <= 1 ? 0 : Math.round((index * 360) / count) % 360;
    const bearing = `${String(deg).padStart(3, '0')}°`;
    return { ...item, bearing, sectionId };
  });
}

export function bearingPrefix(locale: 'es' | 'en'): string {
  return locale === 'en' ? 'BEARING' : 'RUMBO';
}