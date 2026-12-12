import type { Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { identify, track, type SignInMethod } from '@/analytics';

import { cloud } from './client';
import { forgetAccount, startSync, stopSync } from './sync';

/**
 * Accounts, through Supabase Auth. Signing in is optional: the app works the same without,
 * keeping progress on the device. An account adds a copy in the cloud (see sync.ts), so
 * progress survives reinstalling and follows the learner to another phone.
 *
 * Three ways in, all of which run inside Expo Go (no custom native build):
 * - Email: a 6-digit code is emailed and typed in, so no link has to open the app.
 * - Apple: the system sheet on iPhone; the web page elsewhere.
 * - Google: Google's web page, in the in-app browser.
 */

export type AccountStatus =
  /** No Supabase project set in this build: accounts are hidden. */
  | 'off'
  | 'loading'
  | 'signedOut'
  | 'signedIn';

interface Account {
  status: AccountStatus;
  userId: string | null;
  email: string | null;
  /** How they signed in: email, apple or google. */
  provider: string | null;
}

export const useAccount = create<Account>(() => ({ status: 'off', userId: null, email: null, provider: null }));

export type AuthResult = { ok: true } | { ok: false; cancelled?: boolean; message: string };

const failed = (message: string): AuthResult => ({ ok: false, message });
const cancelled: AuthResult = { ok: false, cancelled: true, message: '' };

function applySession(session: Session | null): void {
  const user = session?.user ?? null;
  const before = useAccount.getState().userId;
  useAccount.setState({
    status: user ? 'signedIn' : 'signedOut',
    userId: user?.id ?? null,
    email: user?.email ?? null,
    provider: (user?.app_metadata?.provider as string | undefined) ?? null,
  });
  identify(user?.id ?? null);
  if (user && user.id !== before) void startSync(user.id);
  if (!user && before) stopSync();
}

let started = false;

/** Reads any saved sign-in and follows changes from then on. Called once, from the root layout. */
export function initAuth(): void {
  if (started) return;
  started = true;
  const db = cloud();
  if (!db) return;
  useAccount.setState({ status: 'loading' });
  void db.auth.getSession().then(({ data }) => applySession(data.session));
  db.auth.onAuthStateChange((_event, session) => {
    // Supabase advises against awaiting other Supabase calls inside this callback: defer them.
    setTimeout(() => applySession(session), 0);
  });
}

const signedIn = (method: SignInMethod): AuthResult => {
  track('sign_in', { method });
  return { ok: true };
};

/**
 * Emails a sign-in link, and a 6-digit code too once the project's email template includes
 * one (that needs custom SMTP: see docs/accounts-setup.md). A new address makes a new account.
 * The link comes back to /auth/callback on this device, which finishes signing in.
 */
export async function sendEmailCode(email: string): Promise<AuthResult> {
  const db = cloud();
  if (!db) return failed('Accounts are not set up in this build.');
  const { error } = await db.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, emailRedirectTo: redirectUrl() } });
  return error ? failed(error.message) : { ok: true };
}

export async function verifyEmailCode(email: string, code: string): Promise<AuthResult> {
  const db = cloud();
  if (!db) return failed('Accounts are not set up in this build.');
  const { error } = await db.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
  return error ? failed(error.message) : signedIn('email');
}

/** Reads one parameter from the query or the fragment of a URL, without relying on URL's searchParams. */
export function urlParam(url: string, name: string): string | null {
  const match = new RegExp(`[?&#]${name}=([^&#]*)`).exec(url);
  return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : null;
}

/** The address Supabase sends the browser back to: gridwise://auth/callback in a build, exp://…/--/auth/callback in Expo Go. */
export const redirectUrl = (): string => Linking.createURL('auth/callback');

/** Sign-in through the provider's web page, in the in-app browser (PKCE: the code is swapped for a session here). */
async function webSignIn(provider: 'google' | 'apple'): Promise<AuthResult> {
  const db = cloud();
  if (!db) return failed('Accounts are not set up in this build.');
  const redirectTo = redirectUrl();
  const { data, error } = await db.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) return failed(error?.message ?? 'Could not start signing in.');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return cancelled;
  const problem = urlParam(result.url, 'error_description');
  if (problem) return failed(problem);
  const code = urlParam(result.url, 'code');
  if (!code) return failed('Signing in did not finish. Please try again.');
  const { error: exchangeError } = await db.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    // On Android the same link can also open /auth/callback, which may have finished signing in first.
    const { data: now } = await db.auth.getSession();
    return now.session ? signedIn(provider) : failed(exchangeError.message);
  }
  return signedIn(provider);
}

/**
 * Finishes a sign-in from a link that opened the app (the email link). Does nothing if
 * already signed in, or if the link has no code. Returns whether it signed in.
 */
export async function finishFromLink(url: string): Promise<boolean> {
  const db = cloud();
  const code = urlParam(url, 'code');
  if (!db || !code) return false;
  const { data } = await db.auth.getSession();
  if (data.session) return false;
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) return false;
  track('sign_in', { method: 'email' });
  return true;
}

/**
 * Apple and Google sign-in only work once their provider is switched on in Supabase
 * (docs/accounts-setup.md, steps 5 and 6). Until then their buttons stay hidden, so nobody
 * taps one and lands on an error page. Turn each on with EXPO_PUBLIC_AUTH_APPLE=true or
 * EXPO_PUBLIC_AUTH_GOOGLE=true in .env once its provider works.
 */
export const appleSignInEnabled = (): boolean => process.env.EXPO_PUBLIC_AUTH_APPLE === 'true';
/**
 * Google is offered on iPhone only alongside Apple: App Store rules require Sign in with Apple
 * in any iOS app that offers Google sign-in, so Google waits on iOS until Apple is on too.
 */
export const googleSignInEnabled = (): boolean =>
  process.env.EXPO_PUBLIC_AUTH_GOOGLE === 'true' && (Platform.OS !== 'ios' || appleSignInEnabled());

export const signInWithGoogle = (): Promise<AuthResult> => webSignIn('google');

/** True where Apple's own sign-in sheet can be used: iPhones. */
export async function nativeAppleAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  return AppleAuthentication.isAvailableAsync().catch(() => false);
}

export async function signInWithApple(): Promise<AuthResult> {
  const db = cloud();
  if (!db) return failed('Accounts are not set up in this build.');
  if (!(await nativeAppleAvailable())) return webSignIn('apple');
  try {
    // Apple is given a hash of a one-time value, Supabase the value itself, so the token can't be replayed.
    const rawNonce = Crypto.randomUUID();
    const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
    if (!credential.identityToken) return failed('Apple did not return a sign-in token.');
    const { error } = await db.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: rawNonce });
    return error ? failed(error.message) : signedIn('apple');
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return cancelled;
    return failed(e instanceof Error ? e.message : 'Signing in with Apple failed.');
  }
}

/** Signs out on this device. Progress stays here; it just stops syncing. */
export async function signOut(): Promise<void> {
  const db = cloud();
  if (!db) return;
  track('sign_out', {});
  await db.auth.signOut({ scope: 'local' });
}

/**
 * Deletes the account and its cloud copy of progress, as the App Store requires an app with
 * accounts to offer. Progress on this device is kept.
 */
export async function deleteAccount(): Promise<AuthResult> {
  const db = cloud();
  if (!db) return failed('Accounts are not set up in this build.');
  const { error } = await db.rpc('delete_my_account');
  if (error) return failed(error.message);
  await forgetAccount();
  await db.auth.signOut({ scope: 'local' });
  return { ok: true };
}
