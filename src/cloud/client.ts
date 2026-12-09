import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * The project's address and its publishable key, from `.env` (see docs/accounts-setup.md).
 * Both are safe to ship in the app: every table is locked down by row level security.
 *
 * `process.env.EXPO_PUBLIC_*` must be written out in full for Expo to fill it in at build time.
 */
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** Accounts, sync and analytics are switched on only when the project is set. Without it the app is as before: all on the device. */
export const cloudConfigured = (): boolean => URL.length > 0 && KEY.length > 0;

let client: SupabaseClient | null | undefined;

/** The one Supabase client, made the first time it is asked for. Null when no project is set. */
export function cloud(): SupabaseClient | null {
  if (client !== undefined) return client;
  if (!cloudConfigured()) return (client = null);
  client = createClient(URL, KEY, {
    auth: {
      // The sign-in is kept on the device, so it survives closing the app.
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      // Sign-in links come back through our own callback screen, never read from the address bar.
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });
  if (Platform.OS !== 'web') {
    // Phones: refresh the sign-in only while the app is open (Supabase's advice for React Native).
    const c = client;
    AppState.addEventListener('change', (state) => {
      if (state === 'active') c.auth.startAutoRefresh();
      else c.auth.stopAutoRefresh();
    });
  }
  return client;
}

/** Tests: use a stand-in client (or none). */
export function setCloudForTests(next: SupabaseClient | null | undefined): void {
  client = next;
}
