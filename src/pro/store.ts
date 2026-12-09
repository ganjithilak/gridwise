import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import type { PurchasesPackage } from 'react-native-purchases';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { now } from '@/lib/clock';

import * as billing from './billing';
import { proEnabled } from './plan';
import { buildOffer, type Offer, type PlanId } from './offer';

type Status = 'idle' | 'loading' | 'buying' | 'restoring';

interface ProStore {
  /** The last answer from RevenueCat, kept on the device so Pro still opens offline. */
  pro: billing.ProState;
  /** Development only: pretend to have Pro, to try the locked content in Expo Go. */
  devPro: boolean;
  /** Prices to show. Fallback guesses until the store answers. */
  offer: Offer<PurchasesPackage>;
  /** False when this platform has no RevenueCat key yet, so nothing can be bought. */
  canBuy: boolean;
  status: Status;
  /** The last thing that went wrong, in words for the learner. */
  error: string | null;
  /** Starts billing and asks for the learner's state and prices. Safe to call more than once. */
  start: () => Promise<void>;
  buy: (plan: PlanId) => Promise<'bought' | 'cancelled' | 'failed'>;
  restore: () => Promise<boolean>;
  setDevPro: (on: boolean) => void;
}

export const useProStore = create<ProStore>()(
  persist(
    (set, get) => ({
      pro: billing.NO_PRO,
      devPro: false,
      offer: buildOffer<PurchasesPackage>(null, null),
      canBuy: false,
      status: 'idle',
      error: null,
      start: async () => {
        // Version 1 ships free: with Pro switched off, RevenueCat is never started.
        const on = proEnabled() && billing.configure((pro) => set({ pro }));
        if (!on) {
          set({ canBuy: false });
          return;
        }
        set({ status: get().status === 'idle' ? 'loading' : get().status, canBuy: true });
        try {
          const [pro, offer] = await Promise.all([billing.currentState(), billing.loadOffer()]);
          set({ pro, offer, error: null });
        } catch {
          // Offline, or the store is not set up yet: keep the saved state and the fallback prices.
        } finally {
          set((s) => (s.status === 'loading' ? { status: 'idle' } : s));
        }
      },
      buy: async (plan) => {
        const pkg = get().offer[plan].pkg;
        if (!pkg) {
          set({ error: 'Prices have not loaded yet. Check your connection and try again.' });
          return 'failed';
        }
        set({ status: 'buying', error: null });
        const result = await billing.buy(pkg);
        if (result.kind === 'bought') set({ pro: result.state, status: 'idle' });
        else set({ status: 'idle', error: result.kind === 'failed' ? result.message : null });
        return result.kind;
      },
      restore: async () => {
        if (!billing.isConfigured()) return false;
        set({ status: 'restoring', error: null });
        try {
          const pro = await billing.restore();
          set({ pro, status: 'idle', error: pro.active ? null : 'No Gridwise Pro subscription was found for this account.' });
          return pro.active;
        } catch (error) {
          set({ status: 'idle', error: (error as Error).message ?? 'Restoring did not work. Try again in a moment.' });
          return false;
        }
      },
      setDevPro: (on) => set({ devPro: __DEV__ && on }),
    }),
    {
      name: 'gridwise.pro',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // Only the learner's state is kept. Prices and packages are asked for afresh each launch.
      partialize: (s) => ({ pro: s.pro, devPro: s.devPro }),
    },
  ),
);

/** True if Pro is open: a live subscription or trial, or the development switch. */
export function isProActive(s: Pick<ProStore, 'pro' | 'devPro'>): boolean {
  if (__DEV__ && s.devPro) return true;
  if (!s.pro.active) return false;
  // A saved answer that has run out does not keep Pro open while offline. Online, RevenueCat
  // sends the renewed state as soon as billing starts.
  return s.pro.expires === null || Date.parse(s.pro.expires) > now();
}

export const useIsPro = (): boolean => useProStore(isProActive);

/** False for the first moment after launch, while the saved Pro state is read. Gates wait for it. */
export function useProHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useProStore.persist.onFinishHydration(onChange),
    () => useProStore.persist.hasHydrated(),
    () => false,
  );
}
