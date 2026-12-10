import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Panel, SectionLabel } from '@/components/Panel';
import { GameFrame, GameTop } from '@/game/ui/GameParts';
import { space, type as typography, useTheme } from '@/theme';

export type InfoAction = { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'quiet'; testID?: string };

export type InfoSection = {
  heading: string;
  body?: string[];
  /** Shown as a numbered list under the body: the steps to follow. */
  steps?: string[];
  /** Questions and answers, each question in bold. */
  faq?: { q: string; a: string }[];
  actions?: InfoAction[];
};

/**
 * A page of plain words: Privacy, Support, Delete your account. Each is a screen in the app and,
 * through the web version, the public page the store listings link to, so they share one look.
 */
export function InfoPage({ testID, title, subtitle, sections, closeLabel }: { testID: string; title: string; subtitle?: string; sections: InfoSection[]; closeLabel: string }) {
  const c = useTheme();
  const router = useRouter();
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  return (
    <GameFrame testID={testID}>
      <GameTop onClose={leave} closeLabel={closeLabel} />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[typography.title, { color: c.ink }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[typography.small, { color: c.inkSoft }]}>{subtitle}</Text> : null}
        {sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <SectionLabel>{section.heading}</SectionLabel>
            <Panel style={styles.panel}>
              {section.body?.map((line) => (
                <Text key={line.slice(0, 32)} style={[typography.body, { color: c.ink }]}>
                  {line}
                </Text>
              ))}
              {section.faq?.map(({ q, a }) => (
                <View key={q} style={styles.faq}>
                  <Text style={[typography.bodyStrong, { color: c.ink }]}>{q}</Text>
                  <Text style={[typography.body, { color: c.inkSoft }]}>{a}</Text>
                </View>
              ))}
              {section.steps?.map((step, i) => (
                <View key={step.slice(0, 32)} style={styles.step}>
                  <Text style={[typography.bodyStrong, styles.stepNumber, { color: c.accent }]}>{i + 1}</Text>
                  <Text style={[typography.body, styles.stepText, { color: c.ink }]}>{step}</Text>
                </View>
              ))}
              {section.actions?.map((action) => (
                <Button key={action.label} testID={action.testID} kind={action.kind ?? 'secondary'} label={action.label} onPress={action.onPress} />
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
  faq: { gap: 2, marginBottom: space.xs },
  step: { flexDirection: 'row', gap: space.sm },
  stepNumber: { width: 18, textAlign: 'right' },
  stepText: { flex: 1 },
});
