// Single place for links and contact details used across the site.
// Values marked TODO must be confirmed before the site goes live.

export const site = {
  name: 'Nomi',
  /** Final public origin. Keep in sync with `site` in astro.config.mjs. */
  url: 'https://nomi-chat.app',
  appStoreId: '6835554197',
  appStoreUrl: 'https://apps.apple.com/app/id6835554197',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.nomi.chat',
  /** Public, unauthenticated endpoint behind the contact form on /support. */
  supportContactApi: 'https://api.nomi-chat.app/api/v1/support/contact',
  /** Subjects for that form ({ code, label }); the page loads them, with `supportSubjects` as fallback. */
  supportSubjectsApi: 'https://api.nomi-chat.app/api/v1/support/subjects',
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

/** Copy of the API's subject list, shown if it can't be loaded. */
export const supportSubjects = [
  { code: 'CANNOT_LOGIN', label: 'Cannot login' },
  { code: 'VERIFICATION_CODE', label: 'Verification code not received' },
  { code: 'ACCOUNT_LOCKED', label: 'Account locked or disabled' },
  { code: 'CHAT_OR_NOTIFICATION', label: 'Chat or notification issue' },
  { code: 'CALL_ISSUE', label: 'Voice or video call issue' },
  { code: 'BUG_OR_CRASH', label: 'Bug or app crash' },
  { code: 'ACCOUNT_DELETION', label: 'Account deletion or privacy' },
  { code: 'OTHER', label: 'Other' },
] as const;

export type SupportSubject = (typeof supportSubjects)[number]['code'];

/** Link to the contact form on /support, with the subject filled in when given. */
export function contactHref(subject?: SupportSubject): string {
  return subject ? `/support?subject=${encodeURIComponent(subject)}#contact` : '/support#contact';
}
