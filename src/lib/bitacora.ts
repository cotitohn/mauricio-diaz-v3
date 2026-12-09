export interface BitacoraEntry {
  repo: string;
  sha: string;
  url: string;
  message: string;
  committedAt: string;
}

export interface BitacoraFile {
  fetchedAt: string | null;
  entries: BitacoraEntry[];
}

export function hasBitacoraEntries(data: BitacoraFile | null | undefined): boolean {
  return Boolean(data?.entries?.length);
}

export function formatBitacoraDate(iso: string, locale: 'es' | 'en'): string {
  const tag = locale === 'es' ? 'es-HN' : 'en';
  return new Intl.DateTimeFormat(tag, {
    timeZone: 'America/Tegucigalpa',
    dateStyle: 'long',
  }).format(new Date(iso));
}