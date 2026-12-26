import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.shivayinteriorhub.com',
  trailingSlash: 'never',
  // Critical CSS ships inside each page, so nothing blocks the first paint.
  build: { inlineStylesheets: 'always' },
  // Load the next page when a visitor hovers or taps a link.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  vite: { plugins: [tailwindcss()] },
});
