/** @jest-environment node */
import type { Summary } from '@/lessons/session';

import {
  EXTRA_BADGES,
  extraBadges,
  cellLine,
  levelUp,
  QUEST_BONUS,
  questsFor,
  questsToday,
  track,
  weekStrip,
} from '../engage';
import { GAME_LEVELS } from '@/game/speedTrial';

import { emptyProgress, freshDay, type ProgressData } from '../saved';

const MON = '2026-11-16';
const TUE = '2026-11-17';

const summary = (firstTry: number, bestCombo = firstTry): Summary => ({
  scored: firstTry,
  firstTry,
  seconds: 60,
  weakSkills: [],
  bestCombo,
  xp: 10 + 2 * firstTry,
  skills: {},
  missedSkills: [],
  missed: [],
});

/** Adds XP for a day the way finishing something does, before `track` is called. */
const earn = (data: ProgressData, day: string, xp: number): ProgressData => ({
  ...data,
  xp: data.xp + xp,
  days: { ...data.days, [day]: (data.days[day] ?? 0) + xp },
});

describe('daily quests', () => {
  it('are three a day, always starting with a lesson, and change from day to day', () => {
    const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
    for (const day of days) {
      const quests = questsFor(day);
      expect(quests).toHaveLength(3);
      expect(quests[0]).toBe('lessons');
      expect(new Set(quests).size).toBe(3);
      expect(questsFor(day)).toEqual(quests);
    }
    expect(new Set(days.map((day) => questsFor(day).join())).size).toBeGreaterThan(3);
  });

  it('start empty each day, whatever was done the day before', () => {
    const yesterday = { ...emptyProgress(), today: { ...freshDay(MON), lessons: 3, firstTry: 20, bestCombo: 9, games: 2 } };
    expect(questsToday(yesterday, TUE).every((quest) => quest.value === 0)).toBe(true);
  });

  it('count lessons, answers right first time, the best run and games', () => {
    let data = earn(emptyProgress(), MON, 18);
    data = track(data, MON, { kind: 'lesson', summary: summary(4, 3) }).data;
    data = track(data, MON, { kind: 'game' }).data;
    expect(data.today).toMatchObject({ day: MON, lessons: 1, firstTry: 4, bestCombo: 3, games: 1 });
    const quests = questsToday(data, MON);
    expect(quests.find((quest) => quest.id === 'lessons')).toMatchObject({ value: 1, done: true });
    for (const quest of quests) expect(quest.value).toBeLessThanOrEqual(quest.target);
  });

  it('give the bonus once, on the go that finishes the last of them', () => {
    // Enough of everything to finish any day's quests.
    let data = earn(emptyProgress(), MON, 40);
    data = track(data, MON, { kind: 'game' }).data;
    const xpBefore = data.xp;
    const done = track(data, MON, { kind: 'lesson', summary: summary(6) });
    expect(done.questsDone).toBe(true);
    expect(done.data.xp).toBe(xpBefore + QUEST_BONUS);
    expect(done.data.days[MON]).toBe(40 + QUEST_BONUS);
    expect(done.data.questDays).toEqual([MON]);
    const again = track(done.data, MON, { kind: 'lesson', summary: summary(6) });
    expect(again.questsDone).toBe(false);
    expect(again.data.xp).toBe(done.data.xp);
  });

  it('roll over to a fresh day, keeping the list of days they were all done', () => {
    let data = earn(emptyProgress(), MON, 40);
    data = track(track(data, MON, { kind: 'game' }).data, MON, { kind: 'lesson', summary: summary(6) }).data;
    const tuesday = track(earn(data, TUE, 12), TUE, { kind: 'lesson', summary: summary(1) });
    expect(tuesday.data.today).toMatchObject({ day: TUE, lessons: 1, questsDone: false });
    expect(tuesday.data.questDays).toEqual([MON]);
  });
});

describe('badges beyond units and streaks', () => {
  const finished = (scored: number, bestFirstTry: number) => ({ finishedAt: 1, times: 1, bestFirstTry, scored });

  it('are earned for a first lesson, a lesson right first time and ten lessons', () => {
    expect(extraBadges(emptyProgress())).toEqual([]);
    const one = { ...emptyProgress(), finished: { a: finished(5, 4) } };
    expect(extraBadges(one)).toEqual(['first:lesson']);
    const perfect = { ...emptyProgress(), finished: { a: finished(5, 5) } };
    expect(extraBadges(perfect)).toContain('flawless');
    const ten = { ...emptyProgress(), finished: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`l${i}`, finished(5, 2)])) };
    expect(extraBadges(ten)).toContain('lessons:10');
  });

  it('are earned for levels, quests and the games', () => {
    expect(extraBadges({ ...emptyProgress(), xp: 400 })).toContain('level:5');
    expect(extraBadges({ ...emptyProgress(), questDays: [MON] })).toEqual(['quests:1']);
    const week = Array.from({ length: 7 }, (_, i) => `2026-11-0${i + 1}`);
    expect(extraBadges({ ...emptyProgress(), questDays: week })).toContain('quests:7');
    const record = (stars: number) => ({ bestMs: 9_000, bestStars: stars, plays: 1 });
    const trial = Object.fromEntries(GAME_LEVELS.map((level) => [level.id, record(1)]));
    const grid = { 'grid.1': record(3), 'grid.2': record(3), 'grid.3': record(3), 'grid.4': record(2) };
    const played = extraBadges({ ...emptyProgress(), game: { levels: { ...trial, ...grid }, known: {} } });
    expect(played).toEqual(expect.arrayContaining(['game:first', 'trial:all']));
    expect(played).not.toContain('grid:stars');
    const allStars = { ...grid, 'grid.4': record(3) };
    expect(extraBadges({ ...emptyProgress(), game: { levels: allStars, known: {} } })).toContain('grid:stars');
  });
});

describe('levels', () => {
  it('says when a new level is reached, and only then', () => {
    expect(levelUp(90, 110)).toBe(2);
    expect(levelUp(110, 150)).toBeNull();
    expect(levelUp(0, 250)).toBe(3);
  });
});

describe('the week', () => {
  it('runs Monday to Sunday with a tick for each day something was learned', () => {
    const data = { ...emptyProgress(), days: { [MON]: 12, '2026-11-18': 5 } };
    const week = weekStrip(data, TUE);
    expect(week.map((d) => d.letter).join('')).toBe('MTWTFSS');
    expect(week[0]).toMatchObject({ day: MON, learned: true, isToday: false, ahead: false });
    expect(week[1]).toMatchObject({ day: TUE, learned: false, isToday: true });
    expect(week[2]).toMatchObject({ learned: true, ahead: true });
    expect(week[6].day).toBe('2026-11-22');
  });
});

describe('what Cell says', () => {
  const next = { title: 'Add it up', practice: false };

  it('leaves the usual line about the next lesson when there is nothing more to say', () => {
    expect(cellLine(emptyProgress(), MON, next)).toBeNull();
  });

  it('points at the next thing to do, and never scolds or celebrates', () => {
    expect(cellLine(emptyProgress(), MON, { ...next, practice: true })).toContain('practice round');
    const keeping = { ...emptyProgress(), streak: { count: 4, lastDay: '2026-11-15', freezeWeek: null, best: 4 } };
    expect(cellLine(keeping, MON, next)).toContain('makes it 5 days in a row');
    for (const line of [cellLine(emptyProgress(), MON, { ...next, practice: true }), cellLine(keeping, MON, next)]) {
      expect(line).not.toMatch(/miss|lost|lose|shame|again\?|!/i);
    }
  });

  it('says so when every quest is complete', () => {
    let data = earn(emptyProgress(), MON, 40);
    data = track(track(data, MON, { kind: 'game' }).data, MON, { kind: 'lesson', summary: summary(6) }).data;
    expect(cellLine(data, MON, next)).toContain('quests are complete');
  });
});

describe('badge and quest wording', () => {
  it('follows the editorial standards: no exclamation marks or praise', () => {
    const words = [...EXTRA_BADGES.flatMap((badge) => [badge.name, badge.how]), ...questsToday(emptyProgress(), MON).map((quest) => quest.title)];
    for (const text of words) expect(text).not.toMatch(/!|\b(great|amazing|awesome|flawless|superstar|excellent)\b/i);
  });
});
