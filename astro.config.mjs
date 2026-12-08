import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://axing-the-seer.github.io',
  base: process.env.SITE_BASE || '/poteto-ai-learning',
  trailingSlash: 'always',
  vite: {plugins: [tailwindcss()]},
});
