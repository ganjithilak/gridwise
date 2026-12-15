import { Slot, usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Plant } from '@/components/Plant';
import { dayKey } from '@/lib/clock';
import { dueSkills } from '@/progress/srs';
import { useProgress } from '@/progress/store';
import { radius, space, useTheme } from '@/theme';
import { LOOKS } from '@/world/looks';
import { usePrefs } from '@/world/prefs';
import { useWorld } from '@/world/store';
import { GROWING_WORDS, useWorldId, WORLDS } from '@/worlds';
import { GOLD } from '@/world/ui/Gold';
import { TabIcon } from '@/world/ui/TabIcons';

/** Places in the world (Creative Direction V2, section 4). Gestures do the same; the bar means they are never required. */
const TABS = [
  { id: 'games', label: 'Games', col: -1, row: null },
  { id: 'farm', label: 'Farm', col: 0, row: 0 },
  { id: 'roots', label: 'Roots', col: 0, row: 1 },
  { id: 'profile', label: 'Profile', col: 1, row: null },
] as const;
type Tab = (typeof TABS)[number];

/** A screen at least this wide, and wider than it is tall, gets the menu down its left side. */
const SIDE_MENU_FROM = 640;
/** Bar colours: the world's dark glass, gold for where you are. */
const BAR_IDLE = '#CBB891';

/**
 * Games, Farm, Roots and Profile: the places in the world. On a phone held upright there is
 * a plain bar along the bottom to move between them. On its side, or on a computer, the
 * same four sit in a menu down the left, under the app's name.
 */
export default function TabsLayout() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { width, height } = useWindowDimensions();
  const skills = useProgress((s) => s.skills);
  // A small dot on Practice when something is waiting there.
  const waiting = dueSkills(skills, dayKey()).length > 0;
  const sideMenu = width > height && width >= SIDE_MENU_FROM;
  const col = useWorld((s) => s.col);
  const row = useWorld((s) => s.row);
  const move = useWorld((s) => s.go);
  const theme = usePrefs((s) => s.theme);
  // The home place is named for the world: the Farm, the Yard.
  const world = useWorldId();
  const labelOf = (tab: Tab): string => (tab.id === 'farm' ? WORLDS[world].place : tab.id === 'roots' ? GROWING_WORDS[world].below : tab.label);
  // The sky above the farm counts as the farm.
  const isActive = (tab: Tab) => pathname === '/' && tab.col === col && (tab.row === null || (tab.row === 1) === (row === 1));
  const go = (tab: Tab) => {
    move(tab.col, tab.row ?? undefined);
    if (pathname !== '/') router.replace('/');
  };

  if (sideMenu) {
    // Short screens (a phone on its side) drop the picture and the motto to fit the three links.
    const roomy = height >= 520;
    return (
      <View style={[styles.screen, styles.sideways, { backgroundColor: c.bg }]}>
        <View
          accessibilityRole="tablist"
          style={[
            styles.side,
            { backgroundColor: c.sunken, borderColor: c.line, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md, paddingLeft: insets.left + space.md },
          ]}
        >
          <View style={styles.brand}>
            {roomy && world === 'farm' ? <Plant only="roots" size={64} /> : null}
            <Text style={[styles.name, { color: c.ink }]}>Gridwise</Text>
            <Text style={[styles.motto, { color: c.inkSoft }]}>LEARN · PRACTICE · MASTER</Text>
          </View>
          {TABS.map((tab) => {
            const active = isActive(tab);
            return (
              <Pressable
                key={tab.id}
                testID={`tab-${tab.id}`}
                accessibilityRole="tab"
                accessibilityLabel={labelOf(tab)}
                accessibilityState={{ selected: active }}
                aria-selected={active}
                onPress={() => go(tab)}
                style={[styles.link, { backgroundColor: active ? 'rgba(242,193,78,0.14)' : 'transparent', borderColor: active ? GOLD.edge : 'transparent' }]}
              >
                <TabIcon name={tab.id === 'roots' && world !== 'farm' ? 'below' : tab.id} colour={active ? GOLD.edge : c.inkSoft} size={20} />
                <Text style={[styles.linkText, { color: active ? c.ink : c.inkSoft, fontWeight: active ? '800' : '600' }]}>{labelOf(tab)}</Text>
                {tab.id === 'games' && waiting ? <View testID="practice-dot" style={[styles.dot, { backgroundColor: c.spark }]} /> : null}
              </Pressable>
            );
          })}
          {roomy ? <Text style={[styles.motto, styles.foot, { color: c.inkFaint }]}>BUILD SKILLS.{'\n'}GROW POTENTIAL.</Text> : null}
        </View>
        <View style={styles.page}>
          <Slot />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: c.bg }]}>
      <View style={styles.page}>
        <Slot />
      </View>
      <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 6) }, theme !== 'classic' && { backgroundColor: LOOKS[theme].bar }]}>
        {TABS.map((tab) => {
          const active = isActive(tab);
          return (
            <Pressable
              key={tab.id}
              testID={`tab-${tab.id}`}
              accessibilityRole="tab"
              accessibilityLabel={labelOf(tab)}
              accessibilityState={{ selected: active }}
              aria-selected={active}
              onPress={() => go(tab)}
              style={styles.tab}
            >
              <View style={[styles.mark, active && styles.markOn]} />
              <TabIcon name={tab.id === 'roots' && world !== 'farm' ? 'below' : tab.id} colour={active ? GOLD.edgeBright : BAR_IDLE} />
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: active ? GOLD.edgeBright : BAR_IDLE, fontWeight: active ? '800' : '600' }]}>{labelOf(tab)}</Text>
                {tab.id === 'games' && waiting ? <View testID="practice-dot" style={[styles.dot, { backgroundColor: c.spark }]} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  sideways: { flexDirection: 'row' },
  page: { flex: 1 },
  side: { width: 196, borderRightWidth: 1, paddingRight: space.md, gap: 6 },
  brand: { alignItems: 'center', gap: 2, paddingBottom: space.md },
  name: { fontSize: 26, fontWeight: '800', fontStyle: 'italic' },
  motto: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textAlign: 'center' },
  foot: { marginTop: 'auto', lineHeight: 16 },
  link: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: 1, userSelect: 'none' },
  linkText: { fontSize: 15 },
  bar: { flexDirection: 'row', borderTopWidth: 1, borderColor: GOLD.edge, backgroundColor: '#1E1408', paddingTop: 4 },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2, userSelect: 'none' },
  mark: { position: 'absolute', top: -4, width: 40, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  markOn: { backgroundColor: GOLD.edgeBright, shadowColor: GOLD.glow, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 1 } },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  label: { fontSize: 12.5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
