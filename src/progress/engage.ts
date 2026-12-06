import { GRID_LEVELS } from '@/game/gridMaster';
import { GAME_LEVELS } from '@/game/speedTrial';
import type { Summary } from '@/lessons/session';
import { addDays, weekOf } from '@/lib/clock';

import { levelFor } from './level';
import { freshDay, type DayActivity, type ProgressData } from './saved';
import { streakAtRisk, streakToday } from './streak';

/**
 * Reasons to come back, without nagging: three small quests a day with a bonus for
 * finishing them, badges for things worth being proud of, a week of ticks, levels, and
 * Cell saying something that fits the moment. Nothing here takes anything away; missing
 * a day costs nothing but the streak, which already has a free freeze each week.
 */

/** XP for finishing all of the day's quests. */
export const QUEST_BONUS = 10;

export type QuestId = 'lessons' | 'firstTry' | 'combo' | 'game' | 'xp';

const QUESTS: Record<QuestId, { target: number; title: string }> = {
  lessons: { target: 1, title: 'Finish a lesson or a practice round' },
  firstTry: { target: 5, title: 'Get 5 answers right first time' },
  combo: { target: 3, title: 'Get 3 right in a row' },
  game: { target: 1, title: 'Finish a level of a game' },
  xp: { target: 30, title: 'Earn 30 XP' },
};

/** The day's three quests: always a lesson, and two of the others, which change from day to day. */
export function questsFor(day: string): QuestId[] {
  const others: QuestId[] = ['firstTry', 'combo', 'game', 'xp'];
  let hash = 0;
  for (const ch of day) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const first = others[hash % others.length];
  const rest = others.filter((id) => id !== first);
  return ['lessons', first, rest[(hash >>> 3) % rest.length]];
}

export interface Quest {
  id: QuestId;
  title: string;
  target: number;
  /** How far along it is, never past the target. */
  value: number;
  done: boolean;
}

/** What has been done on `day`: the saved record if it is that day's, otherwise nothing yet. */
export const activityOn = (data: ProgressData, day: string): DayActivity => (data.today.day === day ? data.today : freshDay(day));

export function questsToday(data: ProgressData, day: string): Quest[] {
  const done = activityOn(data, day);
  const values: Record<QuestId, number> = {
    lessons: done.lessons,
    firstTry: done.firstTry,
    combo: done.bestCombo,
    game: done.games,
    xp: data.days[day] ?? 0,
  };
  return questsFor(day).map((id) => {
    const { target, title } = QUESTS[id];
    const value = Math.min(target, values[id]);
    return { id, title, target, value, done: value >= target };
  });
}

export type Activity = { kind: 'lesson'; summary: Summary } | { kind: 'game' };

/**
 * Notes something finished today. If that completes the day's quests for the first time,
 * the bonus is added to the XP. Call it after the XP for the thing itself has been added.
 */
export function track(data: ProgressData, day: string, activity: Activity): { data: ProgressData; questsDone: boolean } {
  const before = activityOn(data, day);
  const after: DayActivity =
    activity.kind === 'lesson'
      ? {
          ...before,
          lessons: before.lessons + 1,
          firstTry: before.firstTry + activity.summary.firstTry,
          bestCombo: Math.max(before.bestCombo, activity.summary.bestCombo),
        }
      : { ...before, games: before.games + 1 };
  const tracked: ProgressData = { ...data, today: after };
  if (after.questsDone || !questsToday(tracked, day).every((quest) => quest.done)) return { data: tracked, questsDone: false };
  return {
    data: {
      ...tracked,
      today: { ...after, questsDone: true },
      xp: tracked.xp + QUEST_BONUS,
      days: { ...tracked.days, [day]: (tracked.days[day] ?? 0) + QUEST_BONUS },
      questDays: tracked.questDays.includes(day) ? tracked.questDays : [...tracked.questDays, day],
    },
    questsDone: true,
  };
}

// ---- badges beyond units and streaks ------------------------------------------------------

export interface BadgeInfo {
  id: string;
  name: string;
  /** How to earn it, shown until it is earned. */
  how: string;
}

export const EXTRA_BADGES: readonly BadgeInfo[] = [
  { id: 'first:lesson', name: 'First steps', how: 'Finish your first lesson' },
  { id: 'flawless', name: 'Flawless', how: 'Get every answer in a lesson right first time' },
  { id: 'lessons:10', name: 'Ten lessons', how: 'Finish 10 lessons' },
  { id: 'level:5', name: 'Level 5', how: 'Reach level 5' },
  { id: 'quests:1', name: 'Quest complete', how: "Finish all of one day's quests" },
  { id: 'quests:7', name: 'Quest week', how: 'Finish all the quests on 7 different days' },
  { id: 'game:first', name: 'Game on', how: 'Finish a level of either game' },
  { id: 'trial:all', name: 'Shortcut sprinter', how: 'Finish every Speed Trial level' },
  { id: 'grid:stars', name: 'Grid Master', how: 'Get 3 stars on every Grid Master level' },
];

/** The badges from this list that have been earned. */
export function extraBadges(data: ProgressData): string[] {
  const finished = Object.values(data.finished);
  const earned: Record<string, boolean> = {
    'first:lesson': finished.length >= 1,
    flawless: finished.some((record) => record.scored > 0 && record.bestFirstTry >= record.scored),
    'lessons:10': finished.length >= 10,
    'level:5': levelFor(data.xp).level >= 5,
    'quests:1': data.questDays.length >= 1,
    'quests:7': data.questDays.length >= 7,
    'game:first': Object.keys(data.game.levels).length >= 1,
    'trial:all': GAME_LEVELS.every((level) => data.game.levels[level.id] !== undefined),
    'grid:stars': GRID_LEVELS.every((level) => (data.game.levels[level.id]?.bestStars ?? 0) >= 3),
  };
  return EXTRA_BADGES.filter((badge) => earned[badge.id]).map((badge) => badge.id);
}

// ---- levels ----------------------------------------------------------------------------

/** The new level, if going from `before` XP to `after` XP crossed into one. */
export function levelUp(before: number, after: number): number | null {
  const now = levelFor(after).level;
  return now > levelFor(before).level ? now : null;
}

// ---- the week, and what Cell says ------------------------------------------------------

export interface WeekDay {
  day: string;
  /** M, T, W, T, F, S, S. */
  letter: string;
  /** Something was learned that day. */
  learned: boolean;
  isToday: boolean;
  /** Still to come this week. */
  ahead: boolean;
}

/** Monday to Sunday of this week, and which days had some learning in them. */
export function weekStrip(data: ProgressData, today: string): WeekDay[] {
  const monday = weekOf(today);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    return { day, letter: 'MTWTFSS'[i], learned: (data.days[day] ?? 0) > 0, isToday: day === today, ahead: day > today };
  });
}

/**
 * One friendly line for the top of the Learn screen. It always points at something to
 * do next, and it never scolds: a missed day is never mentioned.
 */
export function greeting(data: ProgressData, today: string, hour: number, next: { title: string; practice: boolean } | null): string {
  const hello = hour < 5 ? 'Up late' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const lead = data.profile.name ? `${hello}, ${data.profile.name}!` : `${hello}!`;
  const quests = questsToday(data, today);
  const left = quests.filter((quest) => !quest.done).length;
  if (left === 0) return `${lead} Every quest done today. Anything more is a bonus.`;
  if (next?.practice) return `${lead} A short practice round is next. It makes the last lesson stick.`;
  if (streakAtRisk(data.streak, today)) {
    return `${lead} One lesson today makes it ${streakToday(data.streak, today) + 1} days in a row.`;
  }
  if ((data.days[today] ?? 0) === 0) return next ? `${lead} Ready for "${next.title}"?` : `${lead} The games are a fun way to keep sharp.`;
  return `${lead} ${left === 1 ? 'One quest' : `${left} quests`} left today.`;
}
