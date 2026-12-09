import { FALLBACK_PRICES, yearlySaving } from './plan';

/** The parts of a RevenueCat package the paywall uses. Kept small so it can be tested without the SDK. */
export interface PackageLike {
  identifier: string;
  packageType: string;
  product: {
    price: number;
    priceString: string;
    currencyCode?: string;
    introPrice?: { price: number; periodUnit: string; periodNumberOfUnits: number } | null;
    defaultOption?: { freePhase?: { billingPeriod?: { unit: string; value: number } | null } | null } | null;
  };
}

export type PlanId = 'monthly' | 'yearly';

/** One plan as the paywall shows it. */
export interface Plan<P = PackageLike> {
  id: PlanId;
  /** "$39.99", in the store's own currency once the store has answered. */
  priceLabel: string;
  price: number;
  /** "$3.33 / month", for the yearly plan. */
  perMonthLabel: string | null;
  /** Days of free trial, or null when there is none (or the learner has used it). */
  trialDays: number | null;
  /** The store's package, to buy. Null while the prices are the fallback guesses. */
  pkg: P | null;
}

export interface Offer<P = PackageLike> {
  monthly: Plan<P>;
  yearly: Plan<P>;
  /** Whole percent saved by the yearly plan. */
  saving: number;
  /** False while the prices are the fallback guesses rather than the store's. */
  live: boolean;
}

const DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

/** Free days a product starts with: iOS calls it an intro price of 0, Google a free phase. */
export function trialDaysOf(product: PackageLike['product']): number | null {
  const free = product.defaultOption?.freePhase?.billingPeriod;
  if (free) return free.value * (DAYS[free.unit] ?? 1);
  const intro = product.introPrice;
  if (intro && intro.price === 0) return intro.periodNumberOfUnits * (DAYS[intro.periodUnit] ?? 1);
  return null;
}

/** "$3.33", with the same symbol and placing the store used in its own price string. */
export function perMonth(priceString: string, yearly: number): string {
  const monthly = (Math.floor((yearly / 12) * 100) / 100).toFixed(2);
  const replaced = priceString.replace(/\d[\d.,\s]*\d|\d/, monthly);
  return replaced === priceString ? monthly : replaced;
}

function fallbackPlan<P>(id: PlanId): Plan<P> {
  const { price, label } = FALLBACK_PRICES[id];
  return { id, price, priceLabel: label, perMonthLabel: id === 'yearly' ? `${perMonth(label, price)} / month` : null, trialDays: FALLBACK_PRICES.trialDays, pkg: null };
}

function planOf<P extends PackageLike>(id: PlanId, pkg: P): Plan<P> {
  const { price, priceString } = pkg.product;
  return { id, price, priceLabel: priceString, perMonthLabel: id === 'yearly' ? `${perMonth(priceString, price)} / month` : null, trialDays: trialDaysOf(pkg.product), pkg };
}

/**
 * The offer to show: the store's monthly and yearly packages from the current offering, or
 * the fallback guesses where a package is missing (no keys set yet, offline, or the store
 * has not answered).
 */
export function buildOffer<P extends PackageLike>(monthly: P | null | undefined, yearly: P | null | undefined): Offer<P> {
  const m = monthly ? planOf('monthly', monthly) : fallbackPlan<P>('monthly');
  const y = yearly ? planOf('yearly', yearly) : fallbackPlan<P>('yearly');
  return { monthly: m, yearly: y, saving: yearlySaving(m.price, y.price), live: !!(monthly && yearly) };
}
