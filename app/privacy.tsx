import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Panel, SectionLabel } from '@/components/Panel';
import { GameFrame, GameTop } from '@/game/ui/GameParts';
import { space, type as typography, useTheme } from '@/theme';

/** When this policy last changed. Update it with every change to the text below. */
export const PRIVACY_UPDATED = '9 December 2026';

/**
 * The privacy policy, the same words as the page linked from the App Store and Google Play
 * listings (docs/store/privacy-policy.md). Both stores ask for it to be reachable in the app.
 * Keep the two in step.
 */
const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: 'The short version',
    body: [
      'Gridwise collects only what it needs to keep your progress safe and to make the app better. It never sells your information, shows no ads and does not track you across other apps or websites.',
    ],
  },
  {
    heading: 'If you do not sign in',
    body: [
      'Your progress (lessons finished, scores, XP, streak, badges, game results), the name you type on the Profile screen, Cell’s colour and your settings are saved on this phone only.',
      'Deleting the app deletes them, and “Start over from the beginning” on the Profile screen clears them at any time.',
    ],
  },
  {
    heading: 'If you sign in',
    body: [
      'Signing in is optional. If you sign in with your email, Apple or Google, we keep your email address and a copy of your progress, name and settings with your account, so they survive a new phone or a reinstall and appear on any phone you sign in on. If you use Apple’s “Hide My Email”, we only see the private address Apple gives us.',
      'You can sign out at any time, and delete your account on the Account screen (Profile → Save your progress). Deleting it removes your email address and the saved copy of your progress straight away.',
    ],
  },
  {
    heading: 'How the app is used',
    body: [
      'To learn which lessons work and where people get stuck, the app sends a short note when a lesson starts and finishes (which lesson, the score and the time taken), when the subscription screen is opened, and when a purchase is made, cancelled or restored. Each note carries a random ID made for this install, the kind of device (iPhone, Android or web), the app version and, if you are signed in, your account ID. It never includes your name, email or answers.',
      'These notes are used only by Gridwise to improve the app. They are not shared with advertisers or data brokers.',
    ],
  },
  {
    heading: 'Who stores it',
    body: [
      'Accounts, saved progress and usage notes are stored with Supabase, our database provider, on servers in India (Mumbai). Sign-in through Apple or Google is handled by them under their own privacy policies. Purchases, when available, are handled by Apple, Google and RevenueCat; Gridwise never sees your card details.',
    ],
  },
  {
    heading: 'What Gridwise does not use',
    body: [
      'No camera, microphone, contacts, photos, location or advertising identifier, and no advertising or crash-reporting services.',
    ],
  },
  {
    heading: 'Children',
    body: [
      'Gridwise is made for learners of every age old enough to use a spreadsheet. It works fully without an account, and it never asks for more than an email address.',
    ],
  },
  {
    heading: 'Changes',
    body: [
      'If Gridwise needs to collect anything more, this policy will say so first, with the date it changed at the top.',
    ],
  },
];

export default function PrivacyScreen() {
  const c = useTheme();
  const router = useRouter();
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  return (
    <GameFrame testID="privacy">
      <GameTop onClose={leave} closeLabel="Close the privacy policy" />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[typography.title, { color: c.ink }]} accessibilityRole="header">
          Privacy
        </Text>
        <Text style={[typography.small, { color: c.inkSoft }]}>Last updated {PRIVACY_UPDATED}</Text>
        {SECTIONS.map((section) => (
          <View key={section.heading} style={styles.section}>
            <SectionLabel>{section.heading}</SectionLabel>
            <Panel style={styles.panel}>
              {section.body.map((line) => (
                <Text key={line.slice(0, 24)} style={[typography.body, { color: c.ink }]}>
                  {line}
                </Text>
              ))}
            </Panel>
          </View>
        ))}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.md, paddingBottom: space.xl },
  section: { gap: space.xs },
  panel: { padding: space.md, gap: space.sm },
});
