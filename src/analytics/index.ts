import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';
import { AppState, Platform } from 'react-native';

import { cloud } from '@/cloud/client';
import { now } from '@/lib/clock';

/**
 * Product analytics: a short, fixed list of events, each with its own fields, so every
 * event in the table means the same thing. Add a new one here before sending it.
 *
 * Events are kept on the device first and sent in batches to the `events` table, so none
 * are lost offline. Nothing is sent when no Supabase project is set. No names, emails or
 * answers are ever included: an anonymous ID for the install, and the account ID once
 * signed in.
 */
export interface Events {
  /** A lesson, practice round, unit test or review was opened. */
  lesson_start: { lesson_id: string; kind: LessonKind; resumed: boolean };
  /** It was finished. */
  lesson_complete: { lesson_id: string; kind: LessonKind; first_try: number; scored: number; seconds: number; xp: number; passed_test?: boolean };
  /** The paywall was shown. `source` is what led there (a locked lesson, Profile...). */
  paywall_view: { source: string; offering?: string };
  /** A plan was tapped and the store's purchase sheet opened. */
  purchase_start: { product_id: string; source: string };
  /** The store confirmed the purchase. */
  purchase_complete: { product_id: string; source: string; price?: number; currency?: string; trial?: boolean };
  /** Cancelled or refused by the store. */
  purchase_fail: { product_id: string; source: string; reason: 'cancelled' | 'error'; message?: string };
  /** Restore purchases was tapped, and whether it found anything. */
  purchase_restore: { restored: boolean };
  sign_in: { method: SignInMethod };
  sign_out: Record<string, never>;
}

export type LessonKind = 'lesson' | 'practice' | 'test' | 'review';
export type SignInMethod = 'email' | 'apple' | 'google';
export type EventName = keyof Events;

interface Queued {
  id: string;
  name: EventName;
  props: Record<string, unknown>;
  at: string;
  user_id: string | null;
}

const QUEUE_KEY = 'gridwise.analytics';
const DEVICE_KEY = 'gridwise.device';
/** Events kept while offline. Beyond this the oldest are dropped. */
const MAX_QUEUED = 500;
const BATCH = 50;
const FLUSH_MS = 20_000;

let queue: Queued[] | null = null;
let deviceId: string | null = null;
let userId: string | null = null;
let flushing = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;

let loading: Promise<Queued[]> | null = null;

/** The queue, read from the device once. Events tracked while it is being read all land in the same one. */
function load(): Promise<Queued[]> {
  if (queue) return Promise.resolve(queue);
  loading ??= AsyncStorage.getItem(QUEUE_KEY)
    .then((raw) => (raw ? (JSON.parse(raw) as Queued[]) : []))
    .catch(() => [] as Queued[])
    .then((q) => (queue = Array.isArray(q) ? q : []));
  return loading;
}

const save = () => AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue ?? [])).catch(() => undefined);

async function device(): Promise<string> {
  if (deviceId) return deviceId;
  const saved = await AsyncStorage.getItem(DEVICE_KEY).catch(() => null);
  deviceId = saved ?? randomUUID();
  if (!saved) await AsyncStorage.setItem(DEVICE_KEY, deviceId).catch(() => undefined);
  return deviceId;
}

/** Events from here on belong to this account (or none, signed out). */
export function identify(id: string | null): void {
  userId = id;
}

/** Notes an event. Never throws and never waits: analytics must not get in a lesson's way. */
export function track<N extends EventName>(name: N, props: Events[N]): void {
  if (!cloud()) {
    if (__DEV__ && process.env.NODE_ENV !== 'test') console.log('[analytics]', name, props);
    return;
  }
  const event: Queued = { id: randomUUID(), name, props: props as Record<string, unknown>, at: new Date(now()).toISOString(), user_id: userId };
  void load().then((q) => {
    q.push(event);
    if (q.length > MAX_QUEUED) q.splice(0, q.length - MAX_QUEUED);
    void save();
    if (q.length >= BATCH) void flush();
    else schedule();
  });
  start();
}

function schedule(): void {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, FLUSH_MS);
}

function start(): void {
  if (started) return;
  started = true;
  // Send what is waiting as the app goes to the background: the likeliest last chance.
  AppState.addEventListener('change', (state) => {
    if (state !== 'active') void flush();
  });
}

/** Sends waiting events. Those that fail stay queued for next time. */
export async function flush(): Promise<void> {
  const db = cloud();
  if (!db || flushing) return;
  flushing = true;
  try {
    const q = await load();
    const id = await device();
    const version = Constants.expoConfig?.version ?? null;
    while (q.length > 0) {
      const batch = q.slice(0, BATCH);
      // A repeat of an event already sent (its ID is taken) is skipped by the database, so a retry never counts twice.
      const { error } = await db.from('events').upsert(
        batch.map((e) => ({ id: e.id, name: e.name, props: e.props, at: e.at, user_id: e.user_id, device_id: id, platform: Platform.OS, app_version: version })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) break;
      q.splice(0, batch.length);
      await save();
    }
  } catch {
    // Offline: keep them.
  } finally {
    flushing = false;
  }
}

/** Tests only. */
export function resetAnalyticsForTests(): void {
  queue = null;
  loading = null;
  deviceId = null;
  userId = null;
  flushing = false;
  if (timer) clearTimeout(timer);
  timer = null;
}

/** Tests only: what is waiting to be sent. */
export const queuedForTests = async (): Promise<Queued[]> => [...(await load())];
