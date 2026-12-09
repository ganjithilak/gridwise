import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/theme';

// On the web, sign-in opens in a pop-up that comes back to this page: hand the result to the window that opened it.
WebBrowser.maybeCompleteAuthSession();

/**
 * Where Apple and Google send the browser back after signing in. The sign-in itself is
 * finished by the screen that started it (cloud/auth.ts); on Android the link can also
 * open this screen, so it simply steps back to where the learner was.
 */
export default function AuthCallback() {
  const c = useTheme();
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => (router.canGoBack() ? router.back() : router.replace('/account')), 50);
    return () => clearTimeout(t);
  }, [router]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
      <ActivityIndicator color={c.ink} />
    </View>
  );
}
