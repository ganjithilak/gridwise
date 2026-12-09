/** @jest-environment node */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SupabaseClient } from '@supabase/supabase-js';

import { emptyProgress, type ProgressData } from '@/progress/saved';
import { dataOf, useProgress } from '@/progress/store';

import { setCloudForTests } from '../client';
import { forgetAccount, resetSyncForTests, startOver, startSync, syncNow } from '../sync';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

interface Row {
  user_id: string;
  data: ProgressData;
  rev: number;
  reset_at: string | null;
}

/** Just enough of the Supabase query builder for the progress table, kept in memory. */
function fakeDb(rows: Map<string, Row>, opts: { offline?: boolean; beforeUpdate?: () => void } = {}) {
  const fail = { data: null, error: { message: 'offline', code: 'NET' } };
  const from = () => {
    const filters: Record<string, unknown> = {};
    let op: 'select' | 'update' = 'select';
    let patch: Partial<Row> = {};
    const builder = {
      select: () => builder,
      eq: (col: string, value: unknown) => {
        filters[col] = value;
        return builder;
      },
      maybeSingle: async () => {
        if (opts.offline) return fail;
        const row = rows.get(filters.user_id as string);
        return { data: row ? JSON.parse(JSON.stringify(row)) : null, error: null };
      },
      insert: async (row: Row) => {
        if (opts.offline) return fail;
        if (rows.has(row.user_id)) return { error: { code: '23505', message: 'dup' } };
        rows.set(row.user_id, { ...row, reset_at: row.reset_at ?? null });
        return { error: null };
      },
      upsert: async (row: Row) => {
        if (opts.offline) return fail;
        rows.set(row.user_id, { ...rows.get(row.user_id), ...row });
        return { error: null };
      },
      update: (p: Partial<Row>) => {
        op = 'update';
        patch = p;
        return builder;
      },
      then: (resolve: (v: unknown) => void) => {
        if (op !== 'update') return resolve({ data: null, error: null });
        if (opts.offline) return resolve(fail);
        opts.beforeUpdate?.();
        const row = rows.get(filters.user_id as string);
        if (!row || row.rev !== filters.rev) return resolve({ data: [], error: null });
        rows.set(row.user_id, { ...row, ...patch } as Row);
        return resolve({ data: [{ rev: patch.rev }], error: null });
      },
    };
    return builder;
  };
  return { from } as unknown as SupabaseClient;
}

const finishedLesson = (id: string, at: number) => ({ [id]: { finishedAt: at, times: 1, bestFirstTry: 4, scored: 4 } });

beforeEach(async () => {
  resetSyncForTests();
  await AsyncStorage.clear();
  useProgress.setState(emptyProgress());
});
afterAll(() => setCloudForTests(undefined));

describe('cloud sync', () => {
  it('uploads progress made before signing in, as a new account', async () => {
    const rows = new Map<string, Row>();
    setCloudForTests(fakeDb(rows));
    useProgress.setState({ xp: 50, finished: finishedLesson('a', 1) });
    await startSync('u1');
    expect(rows.get('u1')?.data.xp).toBe(50);
    expect(rows.get('u1')?.rev).toBe(1);
  });

  it('brings an account to a new phone, keeping what was done on both', async () => {
    const remote = { ...emptyProgress(), xp: 300, finished: finishedLesson('a', 1), profile: { ...emptyProgress().profile, name: 'Thilak' } };
    const rows = new Map<string, Row>([['u1', { user_id: 'u1', data: remote, rev: 4, reset_at: null }]]);
    setCloudForTests(fakeDb(rows));
    useProgress.setState({ xp: 10, finished: finishedLesson('b', 2) });
    await startSync('u1');
    const local = dataOf(useProgress.getState());
    expect(local.xp).toBe(300);
    expect(Object.keys(local.finished).sort()).toEqual(['a', 'b']);
    expect(local.profile.name).toBe('Thilak');
    expect(rows.get('u1')?.rev).toBe(5);
    expect(Object.keys(rows.get('u1')!.data.finished).sort()).toEqual(['a', 'b']);
  });

  it("does not hand one account's progress to another account on the same phone", async () => {
    const rows = new Map<string, Row>();
    setCloudForTests(fakeDb(rows));
    useProgress.setState({ xp: 70 });
    await startSync('u1');
    resetSyncForTests();
    await startSync('u2');
    expect(dataOf(useProgress.getState()).xp).toBe(0);
    expect(rows.get('u2')?.data.xp).toBe(0);
    expect(rows.get('u1')?.data.xp).toBe(70);
  });

  it('merges and retries when another phone wrote in between', async () => {
    const rows = new Map<string, Row>([['u1', { user_id: 'u1', data: { ...emptyProgress(), xp: 5 }, rev: 1, reset_at: null }]]);
    let raced = false;
    setCloudForTests(
      fakeDb(rows, {
        beforeUpdate: () => {
          if (raced) return;
          raced = true;
          const row = rows.get('u1')!;
          rows.set('u1', { ...row, rev: 2, data: { ...row.data, badges: ['other-phone'] } });
        },
      }),
    );
    useProgress.setState({ xp: 40 });
    await startSync('u1');
    const row = rows.get('u1')!;
    expect(row.rev).toBe(3);
    expect(row.data.xp).toBe(40);
    expect(row.data.badges).toEqual(['other-phone']);
    expect(dataOf(useProgress.getState()).badges).toEqual(['other-phone']);
  });

  it('keeps working offline, with progress safe on the device', async () => {
    setCloudForTests(fakeDb(new Map(), { offline: true }));
    useProgress.setState({ xp: 25 });
    await startSync('u1');
    expect(dataOf(useProgress.getState()).xp).toBe(25);
  });

  it('starting over clears the account, and another phone follows instead of merging it back', async () => {
    const rows = new Map<string, Row>();
    setCloudForTests(fakeDb(rows));
    useProgress.setState({ xp: 90, finished: finishedLesson('a', 1) });
    await startSync('u1');
    // A second phone, already synced, still holds the old progress.
    const otherPhoneMeta = await AsyncStorage.getItem('gridwise.sync');

    await startOver();
    expect(rows.get('u1')?.data.xp).toBe(0);
    expect(rows.get('u1')?.reset_at).not.toBeNull();

    await AsyncStorage.setItem('gridwise.sync', otherPhoneMeta!);
    useProgress.setState({ xp: 90, finished: finishedLesson('a', 1) });
    await syncNow('pull');
    expect(dataOf(useProgress.getState()).xp).toBe(0);
    expect(dataOf(useProgress.getState()).finished).toEqual({});
  });

  it('after deleting an account, the next account keeps this phone’s progress', async () => {
    const rows = new Map<string, Row>();
    setCloudForTests(fakeDb(rows));
    useProgress.setState({ xp: 60 });
    await startSync('u1');
    await forgetAccount();
    await startSync('u2');
    expect(rows.get('u2')?.data.xp).toBe(60);
  });
});
