import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import facts from '../../generated/facts.json';
import bitacoraFile from '../../data/bitacora.json';
import { renderLlmsFull } from '../../lib/render-text';
import type { BitacoraFile } from '../../lib/bitacora';

export const GET: APIRoute = async () => {
  const entry = await getEntry('site', 'en');
  if (!entry) return new Response('Not found', { status: 404 });
  return new Response(renderLlmsFull(entry.data, facts, bitacoraFile as BitacoraFile), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};