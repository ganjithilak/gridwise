/**
 * Where people reach Gridwise: the public web pages the App Store and Google Play listings link
 * to, and the support email. One place, so the app, the pages and the store answers agree.
 */

/**
 * PLACEHOLDER: the support email is not chosen yet. Put the real address here before sending a
 * build for review or redeploying the web version for the stores. While it is empty, the Support
 * and Delete your account pages leave every email line out and point to the in-app ways only.
 */
export const SUPPORT_EMAIL: string = '';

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
