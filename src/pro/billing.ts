import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { buildOffer, type Offer } from './offer';
import { ENTITLEMENT } from './plan';

/**
 * The one place that talks to RevenueCat. iPhone and Android buy through the App Store and
 * Google Play; the web build buys through RevenueCat Web Billing, which charges with Stripe.
 * All three unlock the same `pro` entitlement, so the rest of the app never asks which
 * store a learner paid through.
 *
 * Inside Expo Go the SDK switches itself to its Preview API mode: everything runs, with
 * mock purchases, so the paywall can be tried on a phone without a native build. Real
 * purchases need a development or store build (see docs/subscriptions.md).
 *
 * Keys are public SDK keys, read from EXPO_PUBLIC_ variables at build time. With no key
 * for the platform, billing stays off and the paywall shows the fallback prices with
 * buying turned off.
 */
export function apiKey(): string | null {
  const key = Platform.select({
    ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
    android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
    web: process.env.EXPO_PUBLIC_REVENUECAT_WEB_KEY,
    default: undefined,
  });
  return key ? key : null;
}

/** What the app keeps from a learner's RevenueCat record. */
export interface ProState {
  active: boolean;
  /** When Pro ends unless it renews, as an ISO date. Null for lifetime or when not active. */
  expires: string | null;
  /** True while the free trial is running. */
  trial: boolean;
  /** Where the learner manages or cancels: the store's subscription page, or Stripe's portal on the web. */
  manageUrl: string | null;
}

export const NO_PRO: ProState = { active: false, expires: null, trial: false, manageUrl: null };

export function proStateOf(info: CustomerInfo): ProState {
  const pro = info.entitlements.active[ENTITLEMENT];
  if (!pro?.isActive) return { ...NO_PRO, manageUrl: info.managementURL };
  return { active: true, expires: pro.expirationDate, trial: pro.periodType === 'TRIAL', manageUrl: info.managementURL };
}

let configured = false;

/** Starts RevenueCat once. Returns false when there is no key for this platform. */
export function configure(onChange: (state: ProState) => void): boolean {
  if (configured) return true;
  const key = apiKey();
  if (!key) return false;
  try {
    if (__DEV__) void Purchases.setLogLevel(Purchases.LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: key });
    Purchases.addCustomerInfoUpdateListener((info) => onChange(proStateOf(info)));
    configured = true;
  } catch {
    return false;
  }
  return configured;
}

export const isConfigured = (): boolean => configured;

export async function currentState(): Promise<ProState> {
  return proStateOf(await Purchases.getCustomerInfo());
}

export async function loadOffer(): Promise<Offer<PurchasesPackage>> {
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  return buildOffer<PurchasesPackage>(current?.monthly, current?.annual);
}

export type BuyResult = { kind: 'bought'; state: ProState } | { kind: 'cancelled' } | { kind: 'failed'; message: string };

export async function buy(pkg: PurchasesPackage): Promise<BuyResult> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { kind: 'bought', state: proStateOf(customerInfo) };
  } catch (error) {
    const e = error as { userCancelled?: boolean | null; code?: string; message?: string };
    if (e.userCancelled || e.code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { kind: 'cancelled' };
    return { kind: 'failed', message: e.message ?? 'The purchase did not go through.' };
  }
}

export async function restore(): Promise<ProState> {
  return proStateOf(await Purchases.restorePurchases());
}
