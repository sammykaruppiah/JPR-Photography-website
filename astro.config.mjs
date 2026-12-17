import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages serves the site from /<repo>/ ; Cloudflare Pages (or a custom domain) from / .
// Override with SITE_URL and BASE_PATH environment variables when needed.
const onGitHub = !!process.env.GITHUB_ACTIONS;
const site = process.env.SITE_URL || (onGitHub ? 'https://sammykaruppiah.github.io' : 'https://jprphotography.pages.dev');
const base = process.env.BASE_PATH || (onGitHub ? '/JPR-Photography-website' : '/');

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'ta', locales: { ta: 'ta-IN', en: 'en-IN' } },
    }),
  ],
  build: { inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 700 }, define: { 'import.meta.env.PREVIEW_BUILD': JSON.stringify(process.env.PREVIEW_BUILD || '') } },
});
