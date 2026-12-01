// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://cotitohn.github.io',
  base: '/mauricio-diaz-v3/',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
});