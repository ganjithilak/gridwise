import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { buzz } from '@/lib/feedback';
import { useTheme } from '@/theme';

import type { SheetController, SheetViewState } from './controller';

interface Props {
  controller: SheetController;
  state: SheetViewState;
  locked?: boolean;
  /** What the app is about to press while it demonstrates: "tab:Prices" lights that tab. */
  flash?: string | null;
}

/** Tall enough for a thumb, short enough to leave the rows their room. */
export const SHEET_TABS_H = 36;

/**
 * The sheet tabs along the bottom of the workbook, as in Excel. Shown only when the
 * workbook has more than one sheet. Mid-formula, tapping a tab brings that sheet up to
 * point at; the tab being typed in keeps a dot so the way back is clear.
 */
export function SheetTabs({ controller, state, locked = false, flash }: Props) {
  const c = useTheme();
  const names = controller.tabNames();
  if (names.length < 2) return null;
  return (
    <View testID="sheet-tabs" style={[styles.bar, { borderTopColor: c.outline, backgroundColor: c.sunken }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {names.map((name, i) => {
          const shown = i === state.tab;
          const typingHere = state.editing !== null && i === state.home && state.tab !== state.home;
          const flashing = flash === `tab:${name}`;
          return (
            <Pressable
              key={name}
              testID={`tab-${name}`}
              accessibilityRole="tab"
              accessibilityLabel={`Sheet ${name}`}
              accessibilityState={{ selected: shown, disabled: locked }}
              disabled={locked}
              onPress={() => {
                buzz('key');
                controller.showTab(i);
              }}
              style={[
                styles.tab,
                {
                  backgroundColor: flashing ? c.spark : shown ? c.surface : 'transparent',
                  borderColor: shown || flashing ? c.accent : 'transparent',
                },
              ]}
            >
              {typingHere ? <View style={[styles.dot, { backgroundColor: c.accent }]} /> : null}
              <Text numberOfLines={1} style={[styles.name, { color: flashing ? c.onAccent : shown ? c.ink : c.inkSoft }, (shown || flashing) && styles.shown]}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: SHEET_TABS_H, borderTopWidth: 1 },
  row: { alignItems: 'stretch', paddingHorizontal: 4 },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    borderTopWidth: 2.5,
    minWidth: 64,
    justifyContent: 'center',
  },
  name: { fontSize: 14 },
  shown: { fontWeight: '700' },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
