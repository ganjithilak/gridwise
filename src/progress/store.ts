import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Course } from '@/lessons/types';
import type { Computer } from '@/spreadsheet/shortcuts';

import { gridXp, recordGrid, type GridOutcome } from '@/game/gridMaster';
import { playXp, recordPlay, type PlayOutcome, type PlayResult } from '@/game/records';

import { extraBadges, levelUp, track, type Activity } from './engage';
import { applyFinish, type Finished, type FinishResult } from './finish';
import {
  emptyProgress,
  migrate,
  NAME_LENGTH,
  STORE_VERSION,
  type Level,
  type Look,
  type ProfileColour,
  type ProgressData,
  type SavedRun,
  type Side,
} from './saved';
import { learnedToday } from './streak';

interface ProgressStore extends ProgressData {
  /** Keeps where a lesson was left. Called on every step, so leaving never loses anything. */
  saveRun: (run: SavedRun) => void;
  /** Forgets a lesson in progress, so it starts from the beginning next time. */
  clearRun: (lessonId: string) => void;
  /** A lesson, unit test or practice round was finished. Returns what that earned. */
  finish: (course: Course, event: Finished) => FinishResult & Engagement;
  setLevel: (level: Level) => void;
  setComputer: (computer: Computer) => void;
  setFeedback: (on: boolean) => void;
  setName: (name: string) => void;
  setColour: (colour: ProfileColour) => void;
  /** Which half the sheet takes when the phone is on its side. */
  setSheetSide: (side: Side) => void;
  /** The tour has been taken or skipped. */
  setTourSeen: () => void;
  setLook: (look: Look) => void;
  /**
   * A go at one of the core games (or a Speed Trial level) was finished, by the game's ID.
   * Returns how it went against earlier goes, and what it earned towards quests and badges.
   */
  finishGame: (id: string, result: PlayResult, today: string) => PlayOutcome & { xp: number } & Engagement;
  /** A level of Grid Master was finished. Returns how it went against earlier goes. */
  finishGrid: (levelIndex: number, result: { ms: number; stars: number }, today: string) => GridOutcome & { xp: number } & Engagement;
  /** Wipes everything and starts the app as new. */
  reset: () => void;
}

const DATA_KEYS: (keyof ProgressData)[] = [
  'runs',
  'finished',
  'toPractise',
  'passed',
  'skills',
  'xp',
  'days',
  'streak',
  'badges',
  'profile',
  'game',
  'today',
  'questDays',
];

/** Just the saved part of the store, without its functions. */
export function dataOf(store: ProgressData): ProgressData {
  const out = {} as Record<string, unknown>;
  for (const key of DATA_KEYS) out[key] = store[key];
  return out as unknown as ProgressData;
}

/** What finishing something did besides its own XP: to be celebrated on the results screen. */
export interface Engagement {
  /** This finished the day's quests, and the bonus was added. */
  questsDone: boolean;
  /** The level just reached, if this crossed into a new one. */
  levelUp: number | null;
  /** Badges earned by this. */
  newBadges: string[];
}

/**
 * Notes a finished lesson or game against the day's quests, then works out the badges and
 * whether a new level was reached. `before` is how things stood before it was finished.
 */
function settle(before: ProgressData, after: ProgressData, today: string, activity: Activity): { data: ProgressData } & Engagement {
  const tracked = track(after, today, activity);
  const badges = [...new Set([...tracked.data.badges, ...extraBadges(tracked.data)])];
  return {
    data: { ...tracked.data, badges },
    questsDone: tracked.questsDone,
    levelUp: levelUp(before.xp, tracked.data.xp),
    newBadges: badges.filter((badge) => !before.badges.includes(badge)),
  };
}

/** A finished game level: its results, its XP, and a day of learning for the streak, like a practice round. */
const playedGame = (data: ProgressData, game: ProgressData['game'], xp: number, today: string): ProgressData => ({
  ...data,
  game,
  xp: data.xp + xp,
  days: { ...data.days, [today]: (data.days[today] ?? 0) + xp },
  streak: learnedToday(data.streak, today),
});

const without = <T,>(all: Record<string, T>, key: string): Record<string, T> => {
  const rest = { ...all };
  delete rest[key];
  return rest;
};

/**
 * What the learner has done, kept on the device (and synced to an account, if signed in: see src/cloud/sync.ts). It is written
 * through AsyncStorage, which is the phone's own storage in Expo Go and the browser's on web.
 */
export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),
      saveRun: (run) => set((s) => ({ runs: { ...s.runs, [run.lessonId]: run } })),
      clearRun: (lessonId) => set((s) => (lessonId in s.runs ? { runs: without(s.runs, lessonId) } : s)),
      finish: (course, event) => {
        const before = dataOf(get());
        const result = applyFinish(before, course, event);
        const { data, ...engagement } = settle(before, result.data, event.today, { kind: 'lesson', summary: event.summary });
        set(data);
        return { ...result, data, ...engagement };
      },
      setLevel: (level) => set((s) => ({ profile: { ...s.profile, level } })),
      setComputer: (computer) => set((s) => ({ profile: { ...s.profile, computer } })),
      setFeedback: (feedback) => set((s) => ({ profile: { ...s.profile, feedback } })),
      setName: (name) => set((s) => ({ profile: { ...s.profile, name: name.trim().slice(0, NAME_LENGTH) } })),
      setColour: (colour) => set((s) => ({ profile: { ...s.profile, colour } })),
      setSheetSide: (sheetSide) => set((s) => ({ profile: { ...s.profile, sheetSide } })),
      setTourSeen: () => set((s) => (s.profile.tourSeen ? s : { profile: { ...s.profile, tourSeen: true } })),
      setLook: (look) => set((s) => ({ profile: { ...s.profile, look } })),
      finishGame: (id, result, today) => {
        const before = dataOf(get());
        const outcome = recordPlay(before.game, id, result);
        const xp = playXp(outcome.stars);
        // A game counts as learning today, like a practice round does, and towards the quests.
        const { data, ...engagement } = settle(before, playedGame(before, outcome.game, xp, today), today, { kind: 'game' });
        set(data);
        return { ...outcome, game: data.game, xp, ...engagement };
      },
      finishGrid: (levelIndex, result, today) => {
        const before = dataOf(get());
        const outcome = recordGrid(before.game, levelIndex, result);
        const xp = gridXp(result.stars);
        const { data, ...engagement } = settle(before, playedGame(before, outcome.game, xp, today), today, { kind: 'game' });
        set(data);
        return { ...outcome, game: data.game, xp, ...engagement };
      },
      reset: () => set(emptyProgress()),
    }),
    {
      name: 'gridwise.progress',
      version: STORE_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state): ProgressData => dataOf(state),
      migrate,
      // A save from this version can still be missing fields added since; fill them in.
      merge: (persisted, current) => ({ ...current, ...migrate(persisted, STORE_VERSION) }),
    },
  ),
);

/**
 * False for the first moment after launch, while saved progress is being read. Screens
 * wait for it, so a lesson is never started afresh on top of one that was in progress.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useProgress.persist.onFinishHydration(onChange),
    () => useProgress.persist.hasHydrated(),
    () => false,
  );
}
