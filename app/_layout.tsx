import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { initAuth } from '@/cloud/auth';
import { setFeedbackEnabled } from '@/lib/feedback';
import { useProStore } from '@/pro/store';
import { useProgress } from '@/progress/store';
import { useTheme } from '@/theme';
import { GridTransition } from '@/world/transition/GridTransition';

export default function RootLayout() {
  const c = useTheme();
  // Picks up a saved sign-in, which starts cloud sync. Does nothing when no Supabase project is set.
  useEffect(() => initAuth(), []);
  // One switch in Profile turns sound and vibration on or off everywhere.
  const feedback = useProgress((s) => s.profile.feedback);
  useEffect(() => setFeedbackEnabled(feedback), [feedback]);
  // Billing starts once: it reads whether the learner has Pro and loads the store's prices.
  useEffect(() => {
    void useProStore.getState().start();
  }, []);
  // The clock and battery at the top have to stay readable on whichever look is chosen.
  const look = useProgress((s) => s.profile.look);

  return (
    <>
      <StatusBar style={look === 'dark' ? 'light' : look === 'light' ? 'dark' : 'auto'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: 'fade',
          animationDuration: 180,
        }}
      >
        <Stack.Screen name="paywall" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      {/* The spreadsheet-sky transition into and out of lessons, drawn over everything. */}
      <GridTransition />
    </>
  );
}
