import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';

import { finishFromLink } from '@/cloud/auth';
import { useTheme } from '@/theme';

// On the web, Apple and Google sign-in open in a pop-up that comes back to this page: hand the result to the window that opened it.
const inPopup = WebBrowser.maybeCompleteAuthSession().type === 'success';

/**
 * Where sign-in links come back to the app.
 *
 * - The link in the sign-in email opens here: this finishes signing in, then shows Account.
 * - Apple and Google are finished by the screen that started them (cloud/auth.ts); on Android
 *   their link can also open this screen, so it simply steps back.
 */
export default function AuthCallback() {
  const c = useTheme();
  const router = useRouter();
  const url = Linking.useLinkingURL();
  useEffect(() => {
    if (inPopup) return;
    const href = url ?? (Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : null);
    let gone = false;
    const leave = () => {
      if (gone) return;
      if (router.canGoBack()) router.back();
      else router.replace('/account');
    };
    // The link may take a moment to arrive; with none after that, there is nothing to finish.
    if (!href) {
      const t = setTimeout(leave, 1500);
      return () => {
        gone = true;
        clearTimeout(t);
      };
    }
    void finishFromLink(href).then(leave);
    return () => {
      gone = true;
    };
  }, [url, router]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
      <ActivityIndicator color={c.ink} />
    </View>
  );
}
