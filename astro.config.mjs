// @ts-check
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const prebuild = spawnSync(process.execPath, ['scripts/prebuild.mjs'], {
  stdio: 'inherit',
});
if (prebuild.status !== 0) {
  throw new Error('prebuild failed');
}

const facts = JSON.parse(
  readFileSync(new URL('./src/generated/facts.json', import.meta.url), 'utf8'),
);
const ORIGIN = 'https://cotitohn.github.io/mauricio-diaz-v3';
const PAGES = [`${ORIGIN}/`, `${ORIGIN}/es/`, `${ORIGIN}/en/`];
const ALTERNATES = [
  { lang: 'es', url: `${ORIGIN}/es/` },
  { lang: 'en', url: `${ORIGIN}/en/` },
  { lang: 'x-default', url: `${ORIGIN}/` },
];

export default defineConfig({
  site: 'https://cotitohn.github.io',
  base: '/mauricio-diaz-v3/',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      lastmod: new Date(`${facts.generatedAt}T00:00:00Z`),
      filter(page) {
        return PAGES.includes(page);
      },
      serialize(item) {
        const url = item.url.endsWith('/') ? item.url : `${item.url}/`;
        if (PAGES.includes(url)) {
          item.url = url;
          item.links = ALTERNATES;
        }
        return item;
      },
    }),
  ],
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replaceAll('\\', '/');
            if (norm.includes('/node_modules/three/') || norm.includes('/src/scene/')) {
              return 'scene';
            }
            if (norm.includes('/src/scripts/sound')) return 'sound';
            if (norm.includes('/src/scripts/micro')) return 'micro';
          },
        },
      },
    },
  },
});