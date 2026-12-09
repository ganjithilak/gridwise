import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { now } from '@/lib/clock';
import { emptyProgress, migrate, STORE_VERSION, type ProgressData } from '@/progress/saved';
import { dataOf, useProgress } from '@/progress/store';

import { cloud } from './client';
import { mergeProgress, sameProgress, type Prefer } from './merge';

/**
 * Cloud sync of progress, on top of the device's own copy.
 *
 * The device copy (AsyncStorage, through the progress store) stays the one the app reads
 * and writes, so everything works the same offline. When signed in, this keeps one copy
 * per account in the `progress` table and brings the two together:
 *
 * - on signing in, on opening the app again, and every few seconds after a change;
 * - by merging, not overwriting (see merge.ts), so two phones used offline both keep
 *   what was earned on them;
 * - with a revision number on the row, so two phones writing at once cannot lose a write:
 *   the slower one sees the number has moved, merges again and retries.
 *
 * Starting over (from Profile) clears the account's copy too, and every other phone signed
 * in to it follows the next time it syncs.
 */

const META_KEY = 'gridwise.sync';
/** How long after a change before it is sent, so a lesson's many small saves go as one. */
const PUSH_DELAY_MS = 3_000;
/** After a failure (no signal, say), when to try again. */
const RETRY_MS = 60_000;
const MAX_ATTEMPTS = 3;

/** What this device remembers about the account copy. */
export interface SyncMeta {
  /** The account last synced on this device. Kept after signing out, so a different account never takes over its progress. */
  userId: string | null;
  /** The row's revision when this device last synced. Moved on: another device wrote since. */
  rev: number;
  /** The last "start over" this device has seen, so it is applied once. */
  resetAt: string | null;
}

const NO_META: SyncMeta = { userId: null, rev: 0, resetAt: null };

interface Row {
  data: unknown;
  rev: number;
  reset_at: string | null;
}

export type SyncState = 'off' | 'idle' | 'syncing' | 'offline';

interface SyncStatus {
  state: SyncState;
  /** When the device and the account last agreed. */
  lastSyncedAt: number | null;
}

export const useSyncStatus = create<SyncStatus>(() => ({ state: 'off', lastSyncedAt: null }));

async function readMeta(): Promise<SyncMeta> {
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    const meta = raw ? (JSON.parse(raw) as Partial<SyncMeta>) : {};
    return {
      userId: typeof meta.userId === 'string' ? meta.userId : null,
      rev: typeof meta.rev === 'number' ? meta.rev : 0,
      resetAt: typeof meta.resetAt === 'string' ? meta.resetAt : null,
    };
  } catch {
    return NO_META;
  }
}

const writeMeta = (meta: SyncMeta) => AsyncStorage.setItem(META_KEY, JSON.stringify(meta));

function hydrated(): Promise<void> {
  if (useProgress.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = useProgress.persist.onFinishHydration(() => {
      stop();
      resolve();
    });
  });
}

/** True while this module is writing merged progress into the store, so that write is not sent straight back. */
let applying = false;

function apply(data: ProgressData): void {
  if (sameProgress(dataOf(useProgress.getState()), data)) return;
  applying = true;
  try {
    useProgress.setState(data);
  } finally {
    applying = false;
  }
}

/** A fresh start for someone else's account on this device: their settings, none of the progress. */
function freshFor(local: ProgressData): ProgressData {
  const fresh = emptyProgress();
  const { level, computer, feedback, sheetSide, tourSeen, look } = local.profile;
  return { ...fresh, profile: { ...fresh.profile, level, computer, feedback, sheetSide, tourSeen, look } };
}

/**
 * One round: read the account copy, merge, write whichever side is behind.
 * `push` after a change on this device (this device wins disagreements); `pull` otherwise.
 */
async function round(userId: string, kind: 'push' | 'pull'): Promise<void> {
  const db = cloud();
  if (!db) return;
  await hydrated();

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const meta = await readMeta();
    const { data: row, error } = await db.from('progress').select('data, rev, reset_at').eq('user_id', userId).maybeSingle<Row>();
    if (error) throw error;

    const local = dataOf(useProgress.getState());
    const remote = row ? migrate(row.data, STORE_VERSION) : null;
    const otherAccount = meta.userId !== null && meta.userId !== userId;
    const resetElsewhere = !otherAccount && meta.userId === userId && row?.reset_at != null && row.reset_at !== meta.resetAt;

    let next: ProgressData;
    if (!remote) {
      // A new account: what is on this device becomes its first copy (unless it belongs to another account).
      next = otherAccount ? freshFor(local) : local;
    } else if (otherAccount || resetElsewhere) {
      // Another account's progress, or the account was started over on another phone: take the account's copy as it is.
      next = remote;
    } else {
      // First sync on this device: the account's copy wins disagreements (progress made before signing in is still added).
      const prefer: Prefer = meta.userId === null ? 'remote' : kind === 'push' ? 'local' : row!.rev !== meta.rev ? 'remote' : 'local';
      next = mergeProgress(local, remote, prefer);
    }
    apply(next);

    let rev = row?.rev ?? 0;
    if (!row) {
      const { error: insertError } = await db.from('progress').insert({ user_id: userId, data: next, rev: 1 });
      if (insertError) {
        if (insertError.code === '23505') continue; // Another device made the row just now: go again.
        throw insertError;
      }
      rev = 1;
    } else if (!remote || !sameProgress(remote, next)) {
      const { data: updated, error: updateError } = await db
        .from('progress')
        .update({ data: next, rev: row.rev + 1, updated_at: new Date(now()).toISOString() })
        .eq('user_id', userId)
        .eq('rev', row.rev)
        .select('rev');
      if (updateError) throw updateError;
      if (!updated || updated.length === 0) continue; // Someone else wrote first: merge with theirs and try again.
      rev = row.rev + 1;
    }

    await writeMeta({ userId, rev, resetAt: row?.reset_at ?? null });
    return;
  }
  throw new Error('Progress kept changing on another device; will try again shortly.');
}

let signedInAs: string | null = null;
let running: Promise<void> | null = null;
let again: 'push' | 'pull' | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

/** Runs a round, one at a time. A round asked for while one is running runs straight after it. */
export function syncNow(kind: 'push' | 'pull' = 'pull'): Promise<void> {
  if (!signedInAs) return Promise.resolve();
  if (running) {
    again = again === 'pull' || kind === 'pull' ? 'pull' : 'push';
    return running;
  }
  const userId = signedInAs;
  useSyncStatus.setState({ state: 'syncing' });
  running = round(userId, kind)
    .then(() => {
      useSyncStatus.setState({ state: 'idle', lastSyncedAt: now() });
    })
    .catch(() => {
      // Offline, or the server could not be reached: the device copy is safe. Try again later.
      useSyncStatus.setState({ state: 'offline' });
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(() => void syncNow('pull'), RETRY_MS);
    })
    .finally(() => {
      running = null;
      const next = again;
      again = null;
      if (next && signedInAs) void syncNow(next);
    });
  return running;
}

function schedulePush(): void {
  if (!signedInAs || applying) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void syncNow('push');
  }, PUSH_DELAY_MS);
}

let unsubscribeStore: (() => void) | null = null;
let appStateSub: { remove: () => void } | null = null;

/** Called by auth when someone signs in (or the app opens already signed in). */
export function startSync(userId: string): Promise<void> {
  signedInAs = userId;
  unsubscribeStore ??= useProgress.subscribe(schedulePush);
  appStateSub ??= AppState.addEventListener('change', (state) => {
    if (state === 'active') void syncNow('pull');
    // Leaving the app: send anything waiting, rather than wait for the timer.
    else if (state === 'background' && pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
      void syncNow('push');
    }
  });
  return syncNow('pull');
}

/** Called by auth on signing out. Progress stays on this device; it just stops following the account. */
export function stopSync(): void {
  signedInAs = null;
  unsubscribeStore?.();
  unsubscribeStore = null;
  appStateSub?.remove();
  appStateSub = null;
  for (const timer of [pushTimer, retryTimer]) if (timer) clearTimeout(timer);
  pushTimer = retryTimer = null;
  useSyncStatus.setState({ state: 'off' });
}

/**
 * Profile's "start over": clears progress on this device and, when signed in, on the
 * account, so other phones follow rather than merge the old progress back in.
 */
export async function startOver(): Promise<void> {
  useProgress.getState().reset();
  const db = cloud();
  const userId = signedInAs;
  if (!db || !userId) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = null;
  const resetAt = new Date(now()).toISOString();
  const data = dataOf(useProgress.getState());
  try {
    const meta = await readMeta();
    const { data: row } = await db.from('progress').select('rev').eq('user_id', userId).maybeSingle<{ rev: number }>();
    const rev = (row?.rev ?? meta.rev) + 1;
    const { error } = await db.from('progress').upsert({ user_id: userId, data, rev, reset_at: resetAt, updated_at: resetAt });
    if (error) throw error;
    await writeMeta({ userId, rev, resetAt });
  } catch {
    // Offline: the next sync will merge the account's old progress back. Better than losing it by accident.
    useSyncStatus.setState({ state: 'offline' });
  }
}

/** After the account is deleted: this device's progress is no longer tied to any account. */
export async function forgetAccount(): Promise<void> {
  stopSync();
  await writeMeta(NO_META);
}

/** Tests only. */
export function resetSyncForTests(): void {
  stopSync();
  running = null;
  again = null;
}
