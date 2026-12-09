/** @jest-environment node */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SupabaseClient } from '@supabase/supabase-js';

import { setCloudForTests } from '@/cloud/client';
import { urlParam } from '@/cloud/auth';

import { flush, identify, queuedForTests, resetAnalyticsForTests, track } from '..';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => {
  let n = 0;
  return { randomUUID: () => `id-${++n}` };
});
jest.mock('expo-apple-authentication', () => ({}));
jest.mock('expo-web-browser', () => ({}));

const sent: Record<string, unknown>[] = [];
let online = true;
const db = {
  from: () => ({
    upsert: async (rows: Record<string, unknown>[]) => {
      if (!online) return { error: { message: 'offline' } };
      sent.push(...rows);
      return { error: null };
    },
  }),
} as unknown as SupabaseClient;

const settle = () => new Promise((r) => setTimeout(r, 0));

beforeEach(async () => {
  resetAnalyticsForTests();
  await AsyncStorage.clear();
  sent.length = 0;
  online = true;
  setCloudForTests(db);
});
afterAll(() => setCloudForTests(undefined));

describe('analytics', () => {
  it('queues events and sends them with the install and account IDs', async () => {
    identify('user-1');
    track('lesson_start', { lesson_id: 'l1', kind: 'lesson', resumed: false });
    track('paywall_view', { source: 'locked-lesson' });
    await settle();
    expect(await queuedForTests()).toHaveLength(2);
    await flush();
    expect(sent.map((e) => e.name)).toEqual(['lesson_start', 'paywall_view']);
    expect(sent[0]).toMatchObject({ user_id: 'user-1', props: { lesson_id: 'l1' } });
    expect(typeof sent[0].device_id).toBe('string');
    expect(await queuedForTests()).toHaveLength(0);
  });

  it('keeps events offline and sends them later', async () => {
    online = false;
    track('purchase_start', { product_id: 'pro_yearly', source: 'profile' });
    await settle();
    await flush();
    expect(sent).toHaveLength(0);
    expect(await queuedForTests()).toHaveLength(1);
    online = true;
    await flush();
    expect(sent.map((e) => e.name)).toEqual(['purchase_start']);
  });

  it('sends nothing when no project is set', async () => {
    setCloudForTests(null);
    track('sign_out', {});
    await settle();
    await flush();
    expect(sent).toHaveLength(0);
  });
});

describe('urlParam', () => {
  it('reads from the query or the fragment', () => {
    expect(urlParam('gridwise://auth/callback?code=abc123&x=1', 'code')).toBe('abc123');
    expect(urlParam('exp://1.2.3.4:8081/--/auth/callback#error_description=Bad+thing', 'error_description')).toBe('Bad thing');
    expect(urlParam('gridwise://auth/callback', 'code')).toBeNull();
  });
});
