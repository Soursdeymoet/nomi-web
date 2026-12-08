// @ts-check
import { defineConfig } from 'astro/config';

// Static marketing site for Nomi. Deployed to Firebase Hosting (see firebase.json).
// `site` is the final public origin: canonical URLs, hreflang and Open Graph tags use it.
export default defineConfig({
  site: 'https://nomi-chat.app',
  trailingSlash: 'never',
  build: {
    // privacy.astro -> privacy.html; Firebase `cleanUrls` serves it at /privacy.
    format: 'file',
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'km'],
    routing: { prefixDefaultLocale: false },
  },
});
