/**
 * Where people reach Gridwise: the public web pages the App Store and Google Play listings link
 * to, and the support email. One place, so the app, the pages and the store answers agree.
 */

/**
 * The shared business address, shown publicly on the store listings and on the Support and Delete
 * your account pages. If it is ever emptied, those pages leave every email line out.
 */
export const SUPPORT_EMAIL: string = 'gridwise.app.team@gmail.com';

/** The web version, on Expo's hosting. The pages below are screens of the app served from it. */
export const WEB_URL = 'https://gridwise.expo.app';

/** The public pages, as the store listings link to them (docs/store-listing.md). */
export const PAGES = {
  privacy: `${WEB_URL}/privacy`,
  support: `${WEB_URL}/support`,
  deleteAccount: `${WEB_URL}/delete-account`,
  account: `${WEB_URL}/account`,
} as const;

/** True once a real support email is set above. */
export const hasSupportEmail = (): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(SUPPORT_EMAIL);

/** A mailto: link to support with a subject line filled in. */
export const supportMailto = (subject: string): string => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
