import { StyleSheet, Text, View } from 'react-native';

import { QUEST_BONUS, questsToday, weekStrip } from '@/progress/engage';
import type { ProgressData } from '@/progress/saved';
import { radius, space, type as typography, useTheme } from '@/theme';

import { Mascot } from './Mascot';

interface Props {
  data: ProgressData;
  today: string;
  /** What Cell says: worked out by the screen, which knows what comes next. */
  line: string;
}

/**
 * Today, at the top of the Learn screen: Cell saying something that fits the moment,
 * this week's days with a tick for each one with some learning in it, and the day's three
 * quests with a bonus for finishing them all.
 */
export function TodayCard({ data, today, line }: Props) {
  const c = useTheme();
  const quests = questsToday(data, today);
  const allDone = quests.every((quest) => quest.done);
  const week = weekStrip(data, today);
  const learnedDays = week.filter((d) => d.learned).length;

  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }]} testID="today">
      <View style={styles.talk}>
        <Mascot expression={allDone ? 'cheering' : 'happy'} size={40} />
        <View style={[styles.bubble, { backgroundColor: c.sunken, borderColor: c.line }]}>
          <Text style={[typography.small, { color: c.ink }]} testID="greeting">
            {line}
          </Text>
        </View>
      </View>

      <View style={styles.week} accessibilityLabel={`This week: ${learnedDays} ${learnedDays === 1 ? 'day' : 'days'} with some learning`} testID="week">
        {week.map((d) => (
          <View key={d.day} style={styles.day}>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: d.learned ? c.spark : 'transparent',
                  borderColor: d.isToday ? c.accent : d.learned ? c.spark : c.line,
                  borderWidth: d.isToday ? 2 : 1.5,
                  opacity: d.ahead ? 0.45 : 1,
                },
              ]}
            >
              {d.learned ? <Text style={[styles.tick, { color: c.bg }]}>✓</Text> : null}
            </View>
            <Text style={[styles.letter, { color: d.isToday ? c.accent : c.inkSoft }]}>{d.letter}</Text>
          </View>
        ))}
      </View>

      <View style={styles.head}>
        <Text style={[typography.label, { color: c.inkSoft }]}>TODAY&apos;S QUESTS</Text>
        <Text style={[typography.label, { color: allDone ? c.good : c.spark }]} testID="quest-bonus">
          {allDone ? 'BONUS EARNED' : `ALL 3: +${QUEST_BONUS} XP`}
        </Text>
      </View>
      {quests.map((quest) => (
        <View key={quest.id} style={styles.quest} testID={`quest-${quest.id}`} accessibilityLabel={`${quest.title}: ${quest.value} of ${quest.target}${quest.done ? ', done' : ''}`}>
          <View style={[styles.box, { borderColor: quest.done ? c.good : c.outline, backgroundColor: quest.done ? c.good : 'transparent' }]}>
            {quest.done ? <Text style={[styles.tick, { color: c.bg }]}>✓</Text> : null}
          </View>
          <View style={styles.questWords}>
            <View style={styles.questLine}>
              <Text style={[typography.small, styles.grow, { color: quest.done ? c.inkSoft : c.ink }]} numberOfLines={1}>
                {quest.title}
              </Text>
              <Text style={[typography.small, { color: c.inkSoft, fontWeight: '700' }]}>
                {quest.value}/{quest.target}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: c.sunken }]}>
              <View style={[styles.fill, { backgroundColor: quest.done ? c.good : c.accent, width: `${Math.round((quest.value / quest.target) * 100)}%` }]} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  talk: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bubble: { flex: 1, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.sm, paddingVertical: 6 },
  week: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 },
  day: { alignItems: 'center', gap: 2 },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tick: { fontSize: 12, fontWeight: '900' },
  letter: { fontSize: 10, fontWeight: '800' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  quest: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  questWords: { flex: 1, gap: 3 },
  questLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  grow: { flex: 1 },
  track: { height: 5, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
