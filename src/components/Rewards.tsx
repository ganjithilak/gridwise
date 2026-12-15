import { StyleSheet, Text, View } from 'react-native';

import { BadgeMedal } from '@/components/BadgeMedal';
import { badgeName } from '@/progress/badges';
import { QUEST_BONUS } from '@/progress/engage';
import type { Engagement } from '@/progress/store';
import { radius, space, type as typography, useTheme } from '@/theme';
import { useCourse } from '@/worlds';

/**
 * What finishing something earned besides its own XP: a new level, the day's quests done,
 * new badges. Shown on every results screen, lessons and games alike, and nothing at all
 * when there is nothing to say.
 */
export function Rewards({ levelUp, questsDone, newBadges }: Engagement) {
  const c = useTheme();
  const course = useCourse();
  if (!levelUp && !questsDone && newBadges.length === 0) return null;
  return (
    <View style={styles.list} testID="rewards">
      {levelUp ? (
        <View style={[styles.note, styles.row, { backgroundColor: c.accentSoft, borderColor: c.accent }]} testID="reward-level">
          <View style={[styles.level, { borderColor: c.spark }]}>
            <Text style={[styles.levelText, { color: c.spark }]}>{levelUp}</Text>
          </View>
          <View style={styles.words}>
            <Text style={[styles.big, { color: c.accent }]}>New level</Text>
            <Text style={[typography.small, { color: c.ink }]}>You have reached level {levelUp}.</Text>
          </View>
        </View>
      ) : null}
      {questsDone ? (
        <View style={[styles.note, { backgroundColor: c.goodSoft, borderColor: c.good }]} testID="reward-quests">
          <Text style={[styles.big, { color: c.good }]}>Today’s quests complete</Text>
          <Text style={[typography.small, { color: c.ink }]}>All three are done, so the bonus is added: +{QUEST_BONUS} XP.</Text>
        </View>
      ) : null}
      {newBadges.length > 0 ? (
        <View style={[styles.note, { backgroundColor: c.sparkSoft, borderColor: c.spark }]} testID="new-badges">
          <Text style={[styles.big, { color: c.hint }]}>{newBadges.length === 1 ? 'New badge' : 'New badges'}</Text>
          {newBadges.map((id) => (
            <View key={id} style={styles.row}>
              <BadgeMedal id={id} earned size={36} />
              <Text style={[typography.bodyStrong, styles.words, { color: c.ink }]}>{badgeName(course, id)}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', gap: space.sm },
  note: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, gap: 1 },
  big: { fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  words: { flex: 1, gap: 1 },
  level: { width: 40, height: 40, borderRadius: 20, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  levelText: { fontSize: 18, fontWeight: '900' },
});
