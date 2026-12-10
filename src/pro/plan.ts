import type { Course } from '@/lessons/types';
import { REVIEW_ID } from '@/progress/finish';
import { isPracticeId, lessonIdOf } from '@/progress/mastery';
import { PAGES, WEB_URL } from '@/support';

/**
 * Gridwise Pro: what is free, what needs Pro, and what Pro costs.
 *
 * Everything here is a first guess, to be tuned once real numbers come in. Change the
 * lists below and the whole app follows: the farm, the Games screen and the lesson player
 * all ask `needsPro` and `gameNeedsPro`.
 */

/**
 * The switch for the whole of Pro. Version 1 launches free, so it is off unless the build sets
 * EXPO_PUBLIC_PRO_ENABLED=true. While it is off nothing needs Pro, billing never starts, and
 * the paywall and the Pro card on Profile are not shown.
 */
export const proEnabled = (): boolean => process.env.EXPO_PUBLIC_PRO_ENABLED === 'true';

/** The RevenueCat entitlement that unlocks Pro, on every platform. */
export const ENTITLEMENT = 'pro';

/**
 * GUESS: Start Here and First Formulas are free, which is enough to learn SUM, AVERAGE and
 * fill down and to feel the app's loop. Everything from IF onwards needs Pro.
 */
export const FREE_UNITS: readonly string[] = ['xl.u0', 'xl.u1'];

/** GUESS: every mini game needs Pro. Put a game's ID here to give it away as a taster. */
export const FREE_GAMES: readonly string[] = [];

/** GUESS: the Practice review round (spaced repetition) needs Pro. */
export const REVIEW_NEEDS_PRO = true;

/**
 * GUESS: prices shown on the paywall until the stores answer with the real, local ones.
 * The real prices are set in App Store Connect, Google Play Console and RevenueCat's Web
 * Billing (Stripe); the stores' own price strings always win over these.
 */
export const FALLBACK_PRICES = {
  monthly: { price: 6.99, label: '$6.99' },
  yearly: { price: 39.99, label: '$39.99' },
  currency: 'USD',
  /** GUESS: a 7-day free trial on both plans. */
  trialDays: 7,
} as const;

/** Whole percent saved by paying yearly instead of twelve months. */
export function yearlySaving(monthly: number, yearly: number): number {
  if (monthly <= 0 || yearly <= 0) return 0;
  return Math.max(0, Math.round((1 - yearly / (monthly * 12)) * 100));
}

/** The unit a lesson, unit test or lesson practice round belongs to. */
export function unitOf(course: Course, playableId: string): string | null {
  const id = isPracticeId(playableId) ? lessonIdOf(playableId) : playableId;
  for (const unit of course.units) {
    if (unit.checkpoint?.id === id) return unit.id;
    if (unit.lessons.some((lesson) => lesson.id === id)) return unit.id;
  }
  return null;
}

/** True if a whole unit needs Pro. */
export const unitNeedsPro = (unitId: string): boolean => proEnabled() && !FREE_UNITS.includes(unitId);

/**
 * True if what a lesson link opens (a lesson, a unit test, a practice round or the review
 * round) needs Pro. Anything unknown is left to the lesson player to turn away.
 */
export function needsPro(course: Course, playableId: string): boolean {
  if (!proEnabled()) return false;
  if (playableId === REVIEW_ID) return REVIEW_NEEDS_PRO;
  const unit = unitOf(course, playableId);
  return unit !== null && unitNeedsPro(unit);
}

/** True if a mini game needs Pro, by its ID in the games catalogue. */
export const gameNeedsPro = (gameId: string): boolean => proEnabled() && !FREE_GAMES.includes(gameId);

/** True if the Practice review round needs Pro. */
export const reviewNeedsPro = (): boolean => proEnabled() && REVIEW_NEEDS_PRO;

/**
 * The privacy policy and terms of use, linked from the paywall. The privacy page exists
 * (src/support.ts). GUESS: the terms page does not exist yet; it is only needed once Pro is on.
 */
export const LEGAL = {
  terms: `${WEB_URL}/terms`,
  privacy: PAGES.privacy,
} as const;
