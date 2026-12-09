import type { CollectionEntry } from 'astro:content';
import type { NavItem } from './bearings';
import { hasBitacoraEntries, type BitacoraFile } from './bitacora';

type SiteCopy = CollectionEntry<'site'>['data'];

/** Nav de lectura; la bitácora solo entra si hay entradas reales en el caché. */
export function effectiveNav(copy: SiteCopy, bitacora: BitacoraFile | null | undefined): NavItem[] {
  if (!hasBitacoraEntries(bitacora)) {
    return copy.nav;
  }

  const bitacoraItem: NavItem = {
    href: `#${copy.bitacora.id}`,
    label: copy.bitacora.navLabel,
  };

  const faqIndex = copy.nav.findIndex((item) => item.href === `#${copy.faq.id}`);
  const splitAt = faqIndex === -1 ? copy.nav.length : faqIndex;

  return [...copy.nav.slice(0, splitAt), bitacoraItem, ...copy.nav.slice(splitAt)];
}