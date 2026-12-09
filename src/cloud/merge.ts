import type { SkillState } from '@/progress/srs';
import type { DayActivity, GameData, GameLevelRecord, LessonRecord, ProgressData, SavedRun } from '@/progress/saved';
import type { Streak } from '@/progress/streak';

/**
 * Which copy wins where two copies disagree and neither can be added together: the profile
 * (name, colour, settings), the practice rounds still owed, and review schedules held on
 * both sides.
 *
 * - On a push, this device is the one being used, so `local` wins.
 * - On a pull, `remote` wins when it has changed since this device last synced (another
 *   phone was used in between), and `local` wins otherwise.
 */
export type Prefer = 'local' | 'remote';

const keysOf = (...all: Record<string, unknown>[]): string[] => [...new Set(all.flatMap((r) => Object.keys(r)))];

/** Every key of both, with `pick` choosing (or combining) where both have one. */
function byKey<T>(a: Record<string, T>, b: Record<string, T>, pick: (a: T, b: T) => T): Record<string, T> {
  const out: Record<string, T> = {};
  for (const key of keysOf(a, b)) {
    const x = a[key];
    const y = b[key];
    out[key] = x === undefined ? y : y === undefined ? x : pick(x, y);
  }
  return out;
}

/** Both lists, in order, the first one's items first and nothing twice. */
const union = (a: string[], b: string[]): string[] => [...new Set([...a, ...b])];

const later = (a: string | null, b: string | null): string | null => (a === null ? b : b === null ? a : a >= b ? a : b);

function mergeFinished(a: LessonRecord, b: LessonRecord): LessonRecord {
  const newest = a.finishedAt >= b.finishedAt ? a : b;
  return {
    finishedAt: newest.finishedAt,
    times: Math.max(a.times, b.times),
    bestFirstTry: Math.max(a.bestFirstTry, b.bestFirstTry),
    scored: newest.scored,
  };
}

function mergeLevel(a: GameLevelRecord, b: GameLevelRecord): GameLevelRecord {
  const out: GameLevelRecord = {
    bestMs: Math.min(a.bestMs, b.bestMs),
    bestStars: Math.max(a.bestStars, b.bestStars),
    plays: Math.max(a.plays, b.plays),
  };
  if (a.bestAccuracy !== undefined || b.bestAccuracy !== undefined) out.bestAccuracy = Math.max(a.bestAccuracy ?? 0, b.bestAccuracy ?? 0);
  const timed = [a.bestTimedMs, b.bestTimedMs].filter((ms): ms is number => typeof ms === 'number' && ms > 0);
  if (timed.length > 0) out.bestTimedMs = Math.min(...timed);
  return out;
}

function mergeGame(a: GameData, b: GameData): GameData {
  return {
    levels: byKey(a.levels, b.levels, mergeLevel),
    known: byKey(a.known, b.known, Math.max),
  };
}

/** The streak that reaches the later day is the live one. The best run is the best of either. */
function mergeStreak(a: Streak, b: Streak): Streak {
  const lastDay = later(a.lastDay, b.lastDay);
  const live = a.lastDay === b.lastDay ? (a.count >= b.count ? a : b) : a.lastDay === lastDay ? a : b;
  return {
    count: live.count,
    lastDay,
    freezeWeek: later(a.freezeWeek, b.freezeWeek),
    best: Math.max(a.best, b.best, live.count),
  };
}

function mergeToday(a: DayActivity, b: DayActivity): DayActivity {
  if (a.day !== b.day) return a.day > b.day ? a : b;
  return {
    day: a.day,
    lessons: Math.max(a.lessons, b.lessons),
    firstTry: Math.max(a.firstTry, b.firstTry),
    bestCombo: Math.max(a.bestCombo, b.bestCombo),
    games: Math.max(a.games, b.games),
    questsDone: a.questsDone || b.questsDone,
  };
}

/**
 * Brings two copies of the learner's progress together, losing as little as possible.
 *
 * Anything earned is kept from either side: lessons finished, unit tests passed, badges,
 * best game results, the higher XP, each day's XP. Lessons in progress keep whichever copy
 * was saved last, and are dropped once either side has finished that lesson since.
 * Where the two simply disagree (the profile, say), `prefer` decides.
 *
 * Pure, and the same answer whichever way round it is called (apart from `prefer`).
 */
export function mergeProgress(local: ProgressData, remote: ProgressData, prefer: Prefer): ProgressData {
  const [won, lost] = prefer === 'local' ? [local, remote] : [remote, local];
  const finished = byKey(local.finished, remote.finished, mergeFinished);

  const runs: Record<string, SavedRun> = {};
  for (const [id, run] of Object.entries(byKey(local.runs, remote.runs, (a, b) => (a.savedAt >= b.savedAt ? a : b)))) {
    const done = finished[id];
    if (done && done.finishedAt >= run.savedAt) continue;
    runs[id] = run;
  }

  return {
    runs,
    finished,
    // Owed practice is cleared when it is done, so it is taken from one side, not added up.
    toPractise: won.toPractise,
    passed: byKey(local.passed, remote.passed, Math.min),
    skills: byKey<SkillState>(won.skills, lost.skills, (w) => w),
    xp: Math.max(local.xp, remote.xp),
    days: byKey(local.days, remote.days, Math.max),
    streak: mergeStreak(local.streak, remote.streak),
    badges: union(won.badges, lost.badges),
    profile: won.profile,
    game: mergeGame(local.game, remote.game),
    today: mergeToday(local.today, remote.today),
    questDays: union(won.questDays, lost.questDays).sort(),
  };
}

/** Same content, whatever order the keys were written in. */
export function sameProgress(a: ProgressData, b: ProgressData): boolean {
  return stableJson(a) === stableJson(b);
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort()
      .filter((k) => (value as Record<string, unknown>)[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableJson((value as Record<string, unknown>)[k])}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}
