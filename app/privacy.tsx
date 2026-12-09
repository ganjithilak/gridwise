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
      'Gridwise does not collect, send or sell any information about you. There is no account to make, no sign-in, no advertising and no tracking.',
    ],
  },
  {
    heading: 'What stays on your phone',
    body: [
      'Your progress (lessons finished, scores, XP, streak, badges, game results), the name you type on the Profile screen, Cell’s colour and your settings are saved on this phone only, so the app can carry on where you left off.',
      'None of it leaves the phone. Deleting the app deletes it, and “Start over from the beginning” on the Profile screen clears it at any time.',
    ],
  },
  {
    heading: 'What Gridwise does not use',
    body: [
      'No camera, microphone, contacts, photos, location or advertising identifier. No analytics or crash-reporting services, and no third-party code that collects data.',
    ],
  },
  {
    heading: 'Children',
    body: [
      'Gridwise is made for learners of every age old enough to use a spreadsheet. Because it collects nothing, it collects nothing from children either.',
    ],
  },
  {
    heading: 'Changes',
    body: [
      'If a later version needs to collect anything (for example, an account to keep progress across phones, or a subscription), this policy will say so first, and the app will ask before anything is collected.',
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
