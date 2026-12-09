import { Redirect, useRouter } from 'expo-router';
import type { ComponentType } from 'react';
import { View } from 'react-native';

import { defaultCourse } from '@/content';
import { useTheme } from '@/theme';

import { gameNeedsPro, needsPro } from './plan';
import { isProActive, useIsPro, useProHydrated, useProStore } from './store';

/** True right now (outside React) if this lesson link needs Pro and the learner has not got it. */
export const lockedNow = (playableId: string): boolean => needsPro(defaultCourse, playableId) && !isProActive(useProStore.getState());

/** Opens the paywall, saying what the learner was trying to open. */
export function usePaywall() {
  const router = useRouter();
  return (from?: string) => router.push({ pathname: '/paywall', params: from ? { from } : {} });
}

/** Turns a direct visit to a Pro screen (a link, the back stack, the browser bar) into the paywall. */
export function ProOnly({ from, locked, children }: { from: string; locked: boolean; children: React.ReactNode }) {
  const c = useTheme();
  const hydrated = useProHydrated();
  const pro = useIsPro();
  if (!locked) return <>{children}</>;
  if (!hydrated) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!pro) return <Redirect href={{ pathname: '/paywall', params: { from } }} />;
  return <>{children}</>;
}

/** Wraps a mini game's screen so it only opens with Pro (or when the game is in FREE_GAMES). */
export function proGame<P extends object>(gameId: string, Screen: ComponentType<P>): ComponentType<P> {
  function Gated(props: P) {
    return (
      <ProOnly from={gameId} locked={gameNeedsPro(gameId)}>
        <Screen {...props} />
      </ProOnly>
    );
  }
  Gated.displayName = `Pro(${Screen.displayName ?? Screen.name ?? gameId})`;
  return Gated;
}
