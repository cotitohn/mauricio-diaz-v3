import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const solveItem = z.object({
  title: z.string(),
  problem: z.string(),
  result: z.string(),
  width: z.enum(['wide', 'mid', 'narrow']).optional(),
});

const stackLayer = z.object({
  id: z.string(),
  bearing: z.string(),
  heading: z.string(),
  text: z.string(),
});

const site = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/site' }),
  schema: z.object({
    locale: z.enum(['es', 'en']),
    htmlLang: z.string(),
    ogLocale: z.string(),
    title: z.string(),
    description: z.string(),
    ogAlt: z.string(),
    jobTitle: z.string(),
    knowsAbout: z.array(z.string()).min(1),
    skip: z.string(),
    positioning: z.string(),
    nav: z.array(z.object({ href: z.string(), label: z.string() })).min(1),
    hero: z.object({
      id: z.string(),
      tagline: z.string(),
      cta: z.string(),
      seeking: z.string(),
      waMessage: z.string(),
    }),
    declaration: z.object({
      id: z.string(),
      text: z.string(),
    }),
    solves: z.object({
      id: z.string(),
      heading: z.string(),
      problemLabel: z.string(),
      resultLabel: z.string(),
      items: z.array(solveItem).length(3),
    }),
    how: z.object({
      id: z.string(),
      heading: z.string(),
      text: z.string(),
    }),
    stack: z.object({
      id: z.string(),
      heading: z.string(),
      layers: z.array(stackLayer).length(4),
    }),
    education: z.object({
      id: z.string(),
      heading: z.string(),
      text: z.string(),
    }),
    confidentiality: z.object({
      id: z.string(),
      bearing: z.string(),
      heading: z.string(),
      text: z.string(),
    }),
    bitacora: z.object({
      id: z.string(),
      heading: z.string(),
      navLabel: z.string(),
      disclaimer: z.string(),
    }),
    faq: z.object({
      id: z.string(),
      heading: z.string(),
      lede: z.string(),
      items: z.array(z.object({ q: z.string(), a: z.string() })).length(6),
    }),
    facts: z.object({
      id: z.string(),
      heading: z.string(),
      updated: z.string(),
      items: z.array(z.object({ term: z.string(), detail: z.string() })).min(1),
    }),
    contact: z.object({
      id: z.string(),
      heading: z.string(),
      lede: z.string(),
      noChannels: z.string(),
      messageLabel: z.string(),
      phoneLabel: z.string(),
    }),
    footer: z.object({
      portfolio: z.string(),
      updated: z.string(),
      monogram: z.string(),
      fonts: z.string(),
      langLabel: z.string(),
      introAgain: z.string(),
      reviewNote: z.string(),
      translationPending: z.string().optional(),
    }),
    header: z.object({
      opticLabel: z.string(),
      opticStatic: z.string(),
      opticWebgl: z.string(),
      opticWebgpu: z.string(),
    }),
    hud: z.object({
      motionLabel: z.string(),
      motionOff: z.string(),
      soundLabel: z.string(),
      soundOff: z.string(),
    }),
    rumbo: z.object({
      watchLabel: z.string(),
      fabLabel: z.string(),
      sheetTitle: z.string(),
      closeLabel: z.string(),
      keyboardHelp: z.string(),
    }),
    intro: z.object({
      lightingLabel: z.string(),
      skipLabel: z.string(),
      announceTemplate: z.string(),
    }),
  }),
});

const gate = defineCollection({
  loader: glob({ pattern: 'gate.json', base: './src/content' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    choose: z.string(),
    es: z.object({ heading: z.string(), text: z.string(), cta: z.string() }),
    en: z.object({ heading: z.string(), text: z.string(), cta: z.string() }),
    contact: z.string(),
    footer: z.object({
      portfolio: z.string(),
      updated: z.string(),
      reviewNote: z.string(),
    }),
  }),
});

export const collections = { site, gate };