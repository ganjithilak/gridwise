import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useProgress } from '@/progress/store';
import { isWorldId, type WorldId } from '@/worlds/ids';

import { PAINTED_LOOKS } from './looks';

/**
 * The world's art direction. `refined` is the app's own; the other painted themes are the
 * same farm in another light or season (see `looks.ts`); `classic` is the first Classic Farm prototype.
 */
export const WORLD_THEMES = [...PAINTED_LOOKS, 'classic'] as const;
export type WorldThemeId = (typeof WORLD_THEMES)[number];

/** How much the app animates between places: the lesson transition, mainly. */
export const MOTIONS = ['full', 'reduced', 'off'] as const;
export type Motion = (typeof MOTIONS)[number];

interface Prefs {
  theme: WorldThemeId;
  /** Where the course is set: the farm, the builders' yard and so on (see `@/worlds`). */
  world: WorldId;
  motion: Motion;
  setTheme: (theme: WorldThemeId) => void;
  setMotion: (motion: Motion) => void;
  setWorld: (world: WorldId) => void;
}

/**
 * Look-and-feel choices, saved on the device apart from learning progress, so changing the
 * art never touches (or migrates) progress data.
 */
export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      theme: 'refined',
      world: 'farm',
      motion: 'full',
      setTheme: (theme) => set({ theme }),
      setWorld: (world) =>
        set((s) => {
          if (world === s.world) return s;
          // A lesson left half done keeps its place, but not its sheet: the cells were the old world's.
          useProgress.setState((p) => ({ runs: Object.fromEntries(Object.entries(p.runs).map(([id, run]) => [id, { ...run, snapshots: {} }])) }));
          // Classic Farm is a drawing of the farm alone; the other worlds are painted.
          return { world, theme: world !== 'farm' && s.theme === 'classic' ? 'refined' : s.theme };
        }),
      setMotion: (motion) => set({ motion }),
    }),
    {
      name: 'gridwise.prefs',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ theme: s.theme, motion: s.motion, world: s.world }),
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<Prefs>;
        const world = isWorldId(s.world) ? s.world : current.world;
        const theme = (WORLD_THEMES as readonly unknown[]).includes(s.theme) ? (s.theme as WorldThemeId) : current.theme;
        return {
          ...current,
          world,
          theme: world !== 'farm' && theme === 'classic' ? 'refined' : theme,
          motion: (MOTIONS as readonly unknown[]).includes(s.motion) ? (s.motion as Motion) : current.motion,
        };
      },
    },
  ),
);
