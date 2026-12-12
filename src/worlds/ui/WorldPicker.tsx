import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space, type as typography, useTheme } from '@/theme';
import { usePrefs } from '@/world/prefs';
import { R } from '@/world/refined/paint';
import { artFor, paintFor } from '@/world/theme';
import { GOLD } from '@/world/ui/Gold';

import { WORLD_IDS, WORLDS, type WorldId } from '../index';

/** The height of a card's painting. Its width is the card's own. */
const VIEW_H = 150;
/** The scene is painted at this size and shown through the card's window, cropped to the ground. */
const GROUND = 240;

/**
 * A small painting of a world: its real backdrop and foreground, in the theme being used, so
 * the card shows exactly the place the learner will arrive in.
 */
function Vignette({ world }: { world: WorldId }) {
  const theme = usePrefs((s) => s.theme);
  const art = artFor(theme, world);
  const [w, setW] = useState(0);
  paintFor(art.id);
  return (
    <View style={styles.window} pointerEvents="none" onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))}>
      <View style={[styles.sky, { backgroundColor: art.refined ? R.skyMid : '#8FD3F4' }]} />
      {w > 0 ? (
        <View style={{ position: 'absolute', left: 0, top: VIEW_H - GROUND - 6, width: w, height: GROUND + 20 }}>
          <art.FarmBackdrop key={`b-${art.key}`} width={w} ground={GROUND} />
          <art.FarmForeground key={`f-${art.key}`} width={w} ground={GROUND} lip={20} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * The world picker: one card per world, each a small painting of the place. Choosing a world
 * changes the place, who stands by the fence and what every lesson's sheet is about. Progress,
 * skills and the learner's tree are the same in all of them.
 */
export function WorldPicker({ onPicked }: { onPicked?: (world: WorldId) => void }) {
  const c = useTheme();
  const world = usePrefs((s) => s.world);
  const setWorld = usePrefs((s) => s.setWorld);
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel="World" testID="setting-world">
      {WORLD_IDS.map((id) => {
        const info = WORLDS[id];
        const on = id === world;
        return (
          <Pressable
            key={id}
            testID={`world-${id}`}
            accessibilityRole="radio"
            accessibilityLabel={`${info.name}. ${info.about}`}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            onPress={() => {
              setWorld(id);
              onPicked?.(id);
            }}
            style={({ pressed }) => [styles.card, { backgroundColor: c.surface, borderColor: on ? GOLD.edge : c.line, transform: [{ scale: pressed ? 0.98 : 1 }] }, on && styles.cardOn]}
          >
            <Vignette world={id} />
            <View style={styles.words}>
              <View style={styles.titleRow}>
                <Text style={[typography.bodyStrong, styles.name, { color: c.ink }]} numberOfLines={1}>
                  {info.name}
                </Text>
                {on ? (
                  <View style={styles.tick}>
                    <Text style={styles.tickText}>✓</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.suits, { color: c.accent }]}>{info.suits.toUpperCase()}</Text>
              <Text style={[typography.small, { color: c.inkSoft }]}>{info.about}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  card: { borderRadius: radius.lg, borderWidth: 1.5, overflow: 'hidden' },
  cardOn: { borderWidth: 2.5 },
  window: { width: '100%', height: VIEW_H, overflow: 'hidden' },
  sky: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  words: { padding: space.md, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flex: 1, fontSize: 17 },
  suits: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  tick: { width: 22, height: 22, borderRadius: 11, backgroundColor: GOLD.edge, alignItems: 'center', justifyContent: 'center' },
  tickText: { color: '#231708', fontSize: 13, fontWeight: '900' },
});
