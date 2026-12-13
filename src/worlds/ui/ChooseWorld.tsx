import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { space, type as typography, useTheme } from '@/theme';
import { ScreenSky } from '@/world/ui/ScreenSky';

import { WorldPicker } from './WorldPicker';

/**
 * The one screen that asks where to learn. A new learner meets it on the way in; someone who
 * was learning before there was a choice meets it once, the next time they come home.
 * `returning` says which, and only changes the words. The choice can be changed on Profile.
 */
export function ChooseWorld({ returning = false, onDone }: { returning?: boolean; onDone: () => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: c.bg }]}>
      <ScreenSky />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.column, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}
        showsVerticalScrollIndicator={false}
        testID="choose-world"
      >
        <View style={styles.hero}>
          <Text style={[typography.title, styles.centre, { color: c.ink }]}>Choose your world</Text>
          <Text style={[typography.body, styles.centre, { color: c.inkSoft }]}>
            {returning
              ? 'Gridwise now has more than one place to learn. Your progress and skills stay the same in each. You can change it later on Profile.'
              : 'Every lesson teaches the same skills. The world decides what the sheets are about. You can change it later.'}
          </Text>
        </View>
        <WorldPicker />
        <Button testID="world-continue" label="Continue" onPress={onDone} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center' },
  scroll: { flex: 1, width: '100%' },
  column: { flexGrow: 1, justifyContent: 'flex-start', width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: space.lg, gap: space.lg },
  hero: { alignItems: 'center', gap: space.sm },
  centre: { textAlign: 'center' },
});
