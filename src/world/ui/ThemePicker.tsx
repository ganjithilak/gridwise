import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { radius, space, type as typography, useTheme } from '@/theme';

import { LOOKS, PAINTED_LOOKS, type Look } from '../looks';
import { W } from '../palette';
import { usePrefs, type WorldThemeId } from '../prefs';
import { R_BASE, type SceneColours } from '../refined/paint';

import { GOLD } from './Gold';

/** What a card needs to paint its little view of the farm. */
interface Card {
  id: WorldThemeId;
  name: string;
  about: string;
  paint: SceneColours;
  weather: Look['weather'];
  /** The interface colour, shown as the card's own background. */
  ui: string;
}

/**
 * The themes in words for the worlds away from the farm. The farm's own words talk of fields,
 * stubble and the farm asleep; swapping in "studio" read as "evening on the studio".
 */
const AWAY: Partial<Record<WorldThemeId, string>> = {
  refined: 'The app’s own: a clear, bright day, painted without outlines.',
  sunset: 'Evening: a peach and violet sky and long, warm light.',
  night: 'Night: everything asleep under a full moon and a sky full of stars.',
  frost: 'Winter: fresh snow, evergreen trees and a pale winter sun.',
  blossom: 'Spring: blossom on the trees, soft pink light and fresh green.',
  harvest: 'Autumn: copper and red leaves, golden light and a low sun.',
};

const CARDS: Card[] = [
  ...PAINTED_LOOKS.map((id) => ({
    id,
    name: LOOKS[id].name,
    about: LOOKS[id].about,
    paint: { ...R_BASE, ...LOOKS[id].scene },
    weather: LOOKS[id].weather,
    ui: LOOKS[id].ui.surface,
  })),
  {
    id: 'classic' as const,
    name: 'Classic Farm',
    about: 'The first, brighter cartoon style, drawn with outlines.',
    paint: {
      ...R_BASE,
      skyTop: W.skyTop,
      skyHigh: W.skyHigh,
      skyMid: W.skyMid,
      skyLow: W.skyLow,
      haze: W.haze,
      ridgeFar: W.hillFar,
      ridgeNear: W.hillNear,
      grassLight: W.grassLight,
      grass: W.grass,
      grassDeep: W.grassDark,
      leafLight: W.leafLight,
      leaf: W.leaf,
      leafDeep: W.leafShade,
      wheat: W.flowerYellow,
    },
    weather: 'none' as const,
    ui: '#0E1628',
  },
];

/**
 * The world theme picker: one card per theme, each with a small painting of the farm in that
 * theme's light, so the choice is made by looking rather than by reading names.
 */
export function ThemePicker() {
  const c = useTheme();
  const theme = usePrefs((s) => s.theme);
  const setTheme = usePrefs((s) => s.setTheme);
  // Classic Farm is a drawing of the farm alone, so it is only offered there.
  const world = usePrefs((s) => s.world);
  const onFarm = world === 'farm';
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="World theme" testID="setting-theme">
      {CARDS.filter((card) => onFarm || card.id !== 'classic').map((card) => {
        const on = card.id === theme;
        return (
          <Pressable
            key={card.id}
            testID={`theme-${card.id}`}
            accessibilityRole="radio"
            accessibilityLabel={card.name}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            onPress={() => setTheme(card.id)}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: card.ui, borderColor: on ? GOLD.edge : c.line, transform: [{ scale: pressed ? 0.97 : 1 }] },
              on && styles.cardOn,
            ]}
          >
            <Scene card={card} />
            <View style={styles.words}>
              <View style={styles.titleRow}>
                <Text style={[typography.bodyStrong, styles.name]} numberOfLines={1}>
                  {card.name}
                </Text>
                {on ? (
                  <View style={styles.tick}>
                    <Text style={styles.tickText}>✓</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.about} numberOfLines={3}>
                {onFarm ? card.about : (AWAY[card.id] ?? card.about)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A thumbnail of the farm: sky, sun or moon, hills, a field with rows, and a tree. */
function Scene({ card }: { card: Card }) {
  const [w, setW] = useState(0);
  const h = 74;
  const p = card.paint;
  const gid = `tp-${card.id}`;
  const night = card.weather === 'stars';
  return (
    <View style={styles.scene} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={p.skyTop} />
              <Stop offset="0.45" stopColor={p.skyMid} />
              <Stop offset="1" stopColor={p.haze} />
            </LinearGradient>
            <LinearGradient id={`${gid}-field`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={p.grassLight} />
              <Stop offset="1" stopColor={p.grassDeep} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill={`url(#${gid}-sky)`} />
          {night
            ? [0.1, 0.32, 0.5, 0.7, 0.86, 0.62, 0.22, 0.42].map((f, i) => <Circle key={i} cx={w * f} cy={6 + ((i * 7) % 22)} r={i % 3 === 0 ? 1.1 : 0.7} fill="#FFFFFF" opacity={0.85} />)
            : null}
          <Circle cx={w * 0.22} cy={20} r={night ? 6 : 13} fill={p.sunGlow} opacity={night ? 0.35 : 0.5} />
          <Circle cx={w * 0.22} cy={20} r={night ? 4.5 : 6} fill={p.sun} />
          <Path d={`M0,${h * 0.56} Q${w * 0.3},${h * 0.4} ${w * 0.55},${h * 0.52} T${w},${h * 0.48} L${w},${h} L0,${h} Z`} fill={p.ridgeFar} />
          <Path d={`M0,${h * 0.62} Q${w * 0.4},${h * 0.52} ${w},${h * 0.6} L${w},${h} L0,${h} Z`} fill={p.wheat} />
          <G stroke={p.rowInk} strokeWidth={0.6} opacity={0.25}>
            {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((f) => (
              <Path key={f} d={`M${w * 0.5},${h * 0.58} L${w * f * 1.2 - w * 0.1},${h * 0.76}`} />
            ))}
          </G>
          <Path d={`M0,${h * 0.76} Q${w * 0.5},${h * 0.7} ${w},${h * 0.76} L${w},${h} L0,${h} Z`} fill={`url(#${gid}-field)`} />
          <Rect x={w * 0.8 - 1.5} y={h * 0.6} width={3} height={h * 0.18} fill={p.barkDark} />
          <Ellipse cx={w * 0.8} cy={h * 0.52} rx={11} ry={10} fill={p.leaf} />
          <Ellipse cx={w * 0.8 - 3} cy={h * 0.48} rx={6} ry={5} fill={p.leafLight} />
          {p.snow ? <Ellipse cx={w * 0.8} cy={h * 0.42} rx={8} ry={3} fill={p.snow} /> : null}
          {card.weather === 'snow'
            ? [0.08, 0.3, 0.45, 0.6, 0.92, 0.38, 0.7].map((f, i) => <Circle key={i} cx={w * f} cy={8 + ((i * 11) % 40)} r={1.3} fill="#FFFFFF" opacity={0.9} />)
            : null}
          {card.weather === 'petals' || card.weather === 'leaves'
            ? [0.12, 0.4, 0.62, 0.9, 0.55].map((f, i) => (
                <Ellipse key={i} cx={w * f} cy={10 + ((i * 13) % 36)} rx={2.2} ry={1.3} fill={card.weather === 'petals' ? '#FFC2D6' : '#E2872F'} opacity={0.9} />
              ))
            : null}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: { flexBasis: '47%', flexGrow: 1, borderWidth: 1.5, borderRadius: radius.lg, overflow: 'hidden' },
  cardOn: { shadowColor: GOLD.glow, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  scene: { height: 74, width: '100%' },
  words: { paddingHorizontal: space.sm + 2, paddingTop: space.sm, paddingBottom: space.sm + 2, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flex: 1, color: '#FFF6E6', fontSize: 15 },
  about: { fontSize: 12, lineHeight: 16, color: 'rgba(255, 246, 230, 0.72)' },
  tick: { width: 20, height: 20, borderRadius: 10, backgroundColor: GOLD.edge, alignItems: 'center', justifyContent: 'center' },
  tickText: { color: GOLD.ink, fontSize: 12, fontWeight: '900' },
});
