// Single place for links and contact details used across the site.
// Values marked TODO must be confirmed before the site goes live.

export const site = {
  name: 'Nomi',
  /** Final public origin. Keep in sync with `site` in astro.config.mjs. */
  url: 'https://nomi-chat.app',
  appStoreId: '6835554197',
  appStoreUrl: 'https://apps.apple.com/app/id6835554197',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.nomi.chat',
  /** TODO: confirm this inbox exists and is checked (it is shown publicly). */
  supportEmail: 'support@nomi-chat.app',
  /** TODO: confirm the legal entity / operator name shown on legal pages. */
  operator: 'Nomi',
  /** TODO: add real profile URLs, or leave empty to hide them. */
  social: {
    facebook: '',
    telegram: '',
    tiktok: '',
    instagram: '',
  },
} as const;
