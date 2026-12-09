import { emptyProgress, type ProgressData, type SavedRun } from '@/progress/saved';

import { mergeProgress, sameProgress } from '../merge';

const run = (lessonId: string, savedAt: number): SavedRun => ({
  lessonId,
  queue: [],
  done: [],
  completed: 0,
  total: 4,
  attempt: { wrongChecks: 0, hintsShown: 0, solutionShown: false },
  results: {},
  weakSkills: [],
  combo: 0,
  bestCombo: 0,
  elapsedMs: 0,
  snapshots: {},
  savedAt,
});

const progress = (over: Partial<ProgressData>): ProgressData => ({ ...emptyProgress(), ...over });

describe('mergeProgress', () => {
  it('keeps everything earned on either side', () => {
    const phone = progress({
      xp: 120,
      finished: { a: { finishedAt: 10, times: 1, bestFirstTry: 3, scored: 4 } },
      passed: { u1: 50 },
      badges: ['first'],
      days: { '2026-12-01': 20, '2026-12-02': 10 },
      questDays: ['2026-12-01'],
    });
    const tablet = progress({
      xp: 90,
      finished: { a: { finishedAt: 20, times: 2, bestFirstTry: 2, scored: 5 }, b: { finishedAt: 30, times: 1, bestFirstTry: 4, scored: 4 } },
      passed: { u1: 40, u2: 60 },
      badges: ['streak3', 'first'],
      days: { '2026-12-02': 25 },
      questDays: ['2026-11-30'],
    });
    const merged = mergeProgress(phone, tablet, 'local');
    expect(merged.xp).toBe(120);
    expect(merged.finished.a).toEqual({ finishedAt: 20, times: 2, bestFirstTry: 3, scored: 5 });
    expect(merged.finished.b).toBeDefined();
    expect(merged.passed).toEqual({ u1: 40, u2: 60 });
    expect(merged.badges).toEqual(['first', 'streak3']);
    expect(merged.days).toEqual({ '2026-12-01': 20, '2026-12-02': 25 });
    expect(merged.questDays).toEqual(['2026-11-30', '2026-12-01']);
  });

  it('lets the preferred side decide the profile and owed practice', () => {
    const local = progress({ profile: { ...emptyProgress().profile, name: 'Local' }, toPractise: { a: ['x'] } });
    const remote = progress({ profile: { ...emptyProgress().profile, name: 'Remote' }, toPractise: {} });
    expect(mergeProgress(local, remote, 'local').profile.name).toBe('Local');
    expect(mergeProgress(local, remote, 'local').toPractise).toEqual({ a: ['x'] });
    expect(mergeProgress(local, remote, 'remote').profile.name).toBe('Remote');
    expect(mergeProgress(local, remote, 'remote').toPractise).toEqual({});
  });

  it('keeps the latest save of a lesson in progress, and drops it once finished elsewhere', () => {
    const local = progress({ runs: { a: run('a', 100), b: run('b', 100) } });
    const remote = progress({ runs: { a: run('a', 200) }, finished: { b: { finishedAt: 150, times: 1, bestFirstTry: 4, scored: 4 } } });
    const merged = mergeProgress(local, remote, 'local');
    expect(merged.runs.a.savedAt).toBe(200);
    expect(merged.runs.b).toBeUndefined();
  });

  it('follows the streak that reaches the later day, and keeps the best', () => {
    const local = progress({ streak: { count: 9, lastDay: '2026-12-01', freezeWeek: null, best: 9 } });
    const remote = progress({ streak: { count: 2, lastDay: '2026-12-05', freezeWeek: '2026-11-30', best: 4 } });
    expect(mergeProgress(local, remote, 'local').streak).toEqual({ count: 2, lastDay: '2026-12-05', freezeWeek: '2026-11-30', best: 9 });
  });

  it('combines game bests', () => {
    const local = progress({ game: { levels: { g: { bestMs: 5000, bestStars: 2, plays: 3, bestAccuracy: 80 } }, known: { s: 2 } } });
    const remote = progress({ game: { levels: { g: { bestMs: 7000, bestStars: 3, plays: 5, bestTimedMs: 9000 } }, known: { s: 5, t: 1 } } });
    expect(mergeProgress(local, remote, 'local').game).toEqual({
      levels: { g: { bestMs: 5000, bestStars: 3, plays: 5, bestAccuracy: 80, bestTimedMs: 9000 } },
      known: { s: 5, t: 1 },
    });
  });

  it("adds up today's quests on the same day, and takes the later day otherwise", () => {
    const day = (d: string, lessons: number, questsDone = false) => ({ day: d, lessons, firstTry: lessons, bestCombo: 1, games: 0, questsDone });
    expect(mergeProgress(progress({ today: day('2026-12-09', 2) }), progress({ today: day('2026-12-09', 1, true) }), 'local').today).toEqual(
      { ...day('2026-12-09', 2), questsDone: true },
    );
    expect(mergeProgress(progress({ today: day('2026-12-08', 5) }), progress({ today: day('2026-12-09', 1) }), 'local').today.day).toBe('2026-12-09');
  });

  it('changes nothing when both sides are the same', () => {
    const data = progress({ xp: 40, badges: ['first'], finished: { a: { finishedAt: 1, times: 1, bestFirstTry: 1, scored: 1 } } });
    expect(sameProgress(mergeProgress(data, data, 'remote'), data)).toBe(true);
  });
});
