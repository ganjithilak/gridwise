import type { Course } from '@/lessons/types';
import { REVIEW_ID } from '@/progress/finish';
import { isPracticeId, lessonIdOf } from '@/progress/mastery';

/**
 * Gridwise Pro: what is free, what needs Pro, and what Pro costs.
 *
 * Everything here is a first guess, to be tuned once real numbers come in. Change the
 * lists below and the whole app follows: the farm, the Games screen and the lesson player
 * all ask `needsPro` and `gameNeedsPro`.
 */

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
export const unitNeedsPro = (unitId: string): boolean => !FREE_UNITS.includes(unitId);

/**
 * True if what a lesson link opens (a lesson, a unit test, a practice round or the review
 * round) needs Pro. Anything unknown is left to the lesson player to turn away.
 */
export function needsPro(course: Course, playableId: string): boolean {
  if (playableId === REVIEW_ID) return REVIEW_NEEDS_PRO;
  const unit = unitOf(course, playableId);
  return unit !== null && unitNeedsPro(unit);
}

/** True if a mini game needs Pro, by its ID in the games catalogue. */
export const gameNeedsPro = (gameId: string): boolean => !FREE_GAMES.includes(gameId);

/**
 * GUESS: the store listings need a privacy policy and terms of use, linked from the paywall.
 * These pages do not exist yet. Put the real addresses here before sending a build for review.
 */
export const LEGAL = {
  terms: 'https://gridwise.expo.app/terms',
  privacy: 'https://gridwise.expo.app/privacy',
} as const;
