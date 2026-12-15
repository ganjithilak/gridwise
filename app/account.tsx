import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Mascot } from '@/components/Mascot';
import { Panel, SectionLabel } from '@/components/Panel';
import {
  deleteAccount,
  nativeAppleAvailable,
  sendEmailCode,
  signInWithApple,
  signInWithGoogle,
  appleSignInEnabled,
  googleSignInEnabled,
  signOut,
  useAccount,
  verifyEmailCode,
  type AuthResult,
} from '@/cloud/auth';
import { syncNow, useSyncStatus } from '@/cloud/sync';
import { light, radius, space, type as typography, useTheme } from '@/theme';
import { ScreenSky } from '@/world/ui/ScreenSky';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Signing in to keep progress safe and on every phone, or, once signed in, the account itself. */
export default function AccountScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const status = useAccount((s) => s.status);

  return (
    <View style={[styles.screen, { backgroundColor: c.bg, paddingTop: insets.top + space.md }]}>
      <ScreenSky />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.column} keyboardShouldPersistTaps="handled">
        <Text style={[typography.title, { color: c.ink }]}>Account</Text>
        {status === 'off' ? (
          <Panel style={styles.card}>
            <Text style={[typography.body, { color: c.ink }]}>Accounts are not switched on in this version. Your progress is kept on this phone.</Text>
          </Panel>
        ) : status === 'loading' ? (
          <ActivityIndicator color={c.ink} />
        ) : status === 'signedIn' ? (
          <SignedIn />
        ) : (
          <SignIn />
        )}
        <Button kind="quiet" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} testID="account-back" />
      </ScrollView>
    </View>
  );
}

function SignIn() {
  const c = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [appleSheet, setAppleSheet] = useState(false);
  useEffect(() => {
    void nativeAppleAvailable().then(setAppleSheet);
  }, []);

  const run = async (go: () => Promise<AuthResult>, after?: () => void) => {
    setBusy(true);
    setProblem(null);
    const result = await go();
    setBusy(false);
    if (result.ok) after?.();
    else if (!result.cancelled) setProblem(result.message);
  };
  const done = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <>
      <View style={styles.hero}>
        <Mascot expression="happy" size={64} />
        <Text style={[typography.heading, styles.centre, { color: c.ink }]}>Keep your progress safe</Text>
        <Text style={[typography.body, styles.centre, { color: c.inkSoft }]}>
          Sign in to save your progress. It stays safe if you change or reset your phone, and it follows you to any phone you sign in on.
        </Text>
      </View>

      {!appleSignInEnabled() ? null : appleSheet ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          buttonStyle={c === light ? AppleAuthentication.AppleAuthenticationButtonStyle.BLACK : AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={radius.pill}
          style={styles.apple}
          onPress={() => void run(signInWithApple, done)}
        />
      ) : (
        <Button testID="sign-in-apple" kind="secondary" label="Continue with Apple" disabled={busy} onPress={() => void run(signInWithApple, done)} />
      )}
      {googleSignInEnabled() ? (
        <Button testID="sign-in-google" kind="secondary" label="Continue with Google" disabled={busy} onPress={() => void run(signInWithGoogle, done)} />
      ) : null}

      <SectionLabel>{appleSignInEnabled() || googleSignInEnabled() ? 'Or with your email' : 'With your email'}</SectionLabel>
      <Panel style={styles.card}>
        <TextInput
          testID="email"
          accessibilityLabel="Email address"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setCodeSent(false);
          }}
          placeholder="you@example.com"
          placeholderTextColor={c.inkFaint}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          editable={!busy}
          style={[styles.input, { color: c.ink, borderColor: c.outline, backgroundColor: c.bg }]}
        />
        {codeSent ? (
          <>
            <Text style={[typography.small, { color: c.inkSoft }]}>
              We emailed {email.trim()}. Open the sign-in link in it on this device, or type the 6-digit code if the email has one.
            </Text>
            <TextInput
              testID="email-code"
              accessibilityLabel="Code from the email"
              value={code}
              onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              placeholderTextColor={c.inkFaint}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              editable={!busy}
              style={[styles.input, styles.code, { color: c.ink, borderColor: c.outline, backgroundColor: c.bg }]}
            />
            <Button testID="verify-code" label="Sign in" disabled={busy || code.length < 6} onPress={() => void run(() => verifyEmailCode(email, code), done)} />
            <Button kind="quiet" label="Send another email" disabled={busy} onPress={() => void run(() => sendEmailCode(email))} />
          </>
        ) : (
          <Button
            testID="send-code"
            label="Email me a sign-in link"
            disabled={busy || !EMAIL.test(email.trim())}
            onPress={() => void run(() => sendEmailCode(email), () => setCodeSent(true))}
          />
        )}
      </Panel>

      {busy ? <ActivityIndicator color={c.ink} /> : null}
      {problem ? (
        <View style={[styles.notice, { backgroundColor: c.badSoft }]}>
          <Text style={[typography.small, { color: c.ink }]}>{problem}</Text>
        </View>
      ) : null}
      <Text style={[typography.small, styles.centre, { color: c.inkSoft }]}>
        Signing in is optional. Without an account, your progress is kept on this phone only.
      </Text>
    </>
  );
}

const SYNC_WORDS = { off: 'Not syncing', idle: 'Saved to your account', syncing: 'Saving…', offline: 'Offline. Your progress is safe on this phone and will be saved when you are back online.' } as const;

function SignedIn() {
  const c = useTheme();
  const { email, provider } = useAccount();
  const sync = useSyncStatus();
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const by = provider === 'apple' ? 'Apple' : provider === 'google' ? 'Google' : 'email';

  return (
    <>
      <Panel style={styles.card} glow testID="account-card">
        <SectionLabel>Signed in</SectionLabel>
        <Text style={[typography.bodyStrong, { color: c.ink }]}>{email ?? 'Your account'}</Text>
        <Text style={[typography.small, { color: c.inkSoft }]}>With {by}</Text>
        <Text style={[typography.small, { color: sync.state === 'offline' ? c.bad : c.inkSoft }]} testID="sync-status">
          {SYNC_WORDS[sync.state]}
        </Text>
        <Button kind="quiet" label="Sync now" disabled={sync.state === 'syncing'} onPress={() => void syncNow('pull')} />
      </Panel>

      <Button testID="sign-out" kind="secondary" label="Sign out" onPress={() => void signOut()} />
      <Text style={[typography.small, { color: c.inkSoft }]}>Signing out keeps your progress on this phone. Sign in again any time to pick it up on another.</Text>

      {deleting ? (
        <View style={[styles.notice, { backgroundColor: c.badSoft }]}>
          <Text style={[typography.body, { color: c.ink }]}>
            This deletes your account and the copy of your progress saved with it. Progress on this phone stays. It cannot be undone.
          </Text>
          <View style={styles.row}>
            <Button kind="secondary" label="Keep my account" onPress={() => setDeleting(false)} style={styles.half} />
            <Button
              testID="delete-confirm"
              label="Delete it"
              disabled={busy}
              style={styles.half}
              onPress={async () => {
                setBusy(true);
                const result = await deleteAccount();
                setBusy(false);
                if (!result.ok) setProblem(result.message);
              }}
            />
          </View>
          {problem ? <Text style={[typography.small, { color: c.ink }]}>{problem}</Text> : null}
        </View>
      ) : (
        <Button testID="delete-account" kind="quiet" label="Delete my account" onPress={() => setDeleting(true)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  scroll: { flex: 1, width: '100%' },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md },
  hero: { alignItems: 'center', gap: space.sm, marginVertical: space.md },
  centre: { textAlign: 'center' },
  card: { padding: space.md, gap: space.sm },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 12, fontSize: 16 },
  code: { fontSize: 22, letterSpacing: 6, textAlign: 'center', fontWeight: '700' },
  apple: { height: 50, width: '100%' },
  notice: { borderRadius: radius.md, padding: space.md, gap: space.md },
  row: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1 },
});
