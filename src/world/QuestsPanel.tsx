import { StyleSheet, Text, View } from 'react-native';

import { QUEST_BONUS, questsToday, weekStrip } from '@/progress/engage';
import type { ProgressData } from '@/progress/saved';

import { W } from './palette';
import { GlassPanel, GOLD, tagStyle } from './ui/Gold';

/**
 * Today in Cell's sky: the day's three quests, with a bonus for finishing all of them, and
 * this week's days with a tick for each one that had some learning in it. A missed day is
 * just an empty circle: nothing is taken away for it.
 */
export function QuestsPanel({ data, today, compact }: { data: ProgressData; today: string; compact?: boolean }) {
  const quests = questsToday(data, today);
  const allDone = quests.every((quest) => quest.done);
  const week = weekStrip(data, today);
  const learnedDays = week.filter((d) => d.learned).length;

  return (
    <GlassPanel tone="light" style={[styles.panel, compact && styles.compact]} testID="today">
      <View style={styles.head}>
        <Text style={[styles.tag, tagStyle]}>TODAY’S QUESTS</Text>
        <Text style={[tagStyle, { color: allDone ? W.grassEdge : GOLD.tagOnLight }]} testID="quest-bonus">
          {allDone ? 'BONUS ADDED' : `ALL 3: +${QUEST_BONUS} XP`}
        </Text>
      </View>

      {quests.map((quest) => (
        <View
          key={quest.id}
          style={styles.quest}
          testID={`quest-${quest.id}`}
          accessible
          accessibilityLabel={`${quest.title}: ${quest.value} of ${quest.target}${quest.done ? ', complete' : ''}`}
        >
          <View style={[styles.box, quest.done ? styles.boxDone : null]}>{quest.done ? <Text style={styles.tick}>✓</Text> : null}</View>
          <View style={styles.words}>
            <View style={styles.line}>
              <Text style={[styles.title, quest.done ? styles.titleDone : null]} numberOfLines={1}>
                {quest.title}
              </Text>
              <Text style={styles.count}>
                {quest.value}/{quest.target}
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round((quest.value / quest.target) * 100)}%`, backgroundColor: quest.done ? '#3FAE5A' : W.gold }]} />
            </View>
          </View>
        </View>
      ))}

      <View style={styles.week} accessible accessibilityLabel={`This week: ${learnedDays} ${learnedDays === 1 ? 'day' : 'days'} with some learning`} testID="week">
        {week.map((d) => (
          <View key={d.day} style={styles.day}>
            <View style={[styles.dot, d.learned ? styles.dotLearned : null, d.isToday ? styles.dotToday : null, d.ahead ? styles.ahead : null]}>
              {d.learned ? <Text style={styles.tick}>✓</Text> : null}
            </View>
            <Text style={[styles.letter, d.isToday ? styles.letterToday : null]}>{d.letter}</Text>
          </View>
        ))}
      </View>
    </GlassPanel>
  );
}

/** How many of today's quests are complete, for the farm's heads-up line. */
export const questsDoneToday = (data: ProgressData, today: string): number => questsToday(data, today).filter((quest) => quest.done).length;

const styles = StyleSheet.create({
  panel: { alignSelf: 'stretch', padding: 14, gap: 8 },
  compact: { paddingVertical: 10, gap: 6 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { color: GOLD.tagOnLight },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: GOLD.edge, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  boxDone: { backgroundColor: '#3FAE5A', borderColor: '#3FAE5A' },
  tick: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  words: { flex: 1, gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, color: GOLD.onLight, fontSize: 14, fontWeight: '700' },
  titleDone: { color: GOLD.onLightSoft },
  count: { color: GOLD.onLightSoft, fontSize: 13, fontWeight: '800' },
  track: { height: 5, borderRadius: 3, backgroundColor: W.cardLine, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  week: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 2 },
  day: { alignItems: 'center', gap: 2 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: W.cardLine, alignItems: 'center', justifyContent: 'center' },
  dotLearned: { backgroundColor: W.gold, borderColor: GOLD.deep },
  dotToday: { borderWidth: 2, borderColor: GOLD.deep },
  ahead: { opacity: 0.45 },
  letter: { color: GOLD.onLightSoft, fontSize: 10, fontWeight: '800' },
  letterToday: { color: GOLD.deep },
});
