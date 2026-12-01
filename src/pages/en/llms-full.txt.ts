import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import facts from '../../generated/facts.json';
import { renderLlmsFull } from '../../lib/render-text';

export const GET: APIRoute = async () => {
  const entry = await getEntry('site', 'en');
  if (!entry) return new Response('Not found', { status: 404 });
  return new Response(renderLlmsFull(entry.data, facts), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};