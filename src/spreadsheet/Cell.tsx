import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { CellAlign } from '@/engine';
import { useTheme } from '@/theme';

interface Props {
  col: number;
  row: number;
  label: string;
  text: string;
  align: CellAlign;
  bold: boolean;
  /** Error values are shown in the "not quite" colour. */
  isError: boolean;
  width: number;
  height: number;
  fontSize: number;
  disabled: boolean;
  onPress: (col: number, row: number) => void;
  /** A highlight rule's fill and ink. */
  fill?: string;
  tint?: string;
  /** A small mark at the cell's right edge: a filter button on a heading, or a list's arrow. */
  badge?: { glyph: string; colour: string; label: string } | null;
}

const ALIGN = { left: 'flex-start', right: 'flex-end', center: 'center' } as const;

function CellImpl({ col, row, label, text, align, bold, isError, width, height, fontSize, disabled, onPress, fill, tint, badge }: Props) {
  const c = useTheme();
  return (
    <Pressable
      testID={`cell-${label}`}
      accessibilityRole="button"
      accessibilityLabel={`${text === '' ? `${label}, empty` : `${label}, ${text}`}${fill ? ', highlighted' : ''}${badge ? `, ${badge.label}` : ''}`}
      disabled={disabled}
      onPress={() => onPress(col, row)}
      style={[
        styles.cell,
        { width, height, alignItems: ALIGN[align], backgroundColor: fill ?? c.surface, borderColor: c.line },
        badge ? styles.withBadge : null,
      ]}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="clip"
        style={[
          styles.text,
          { fontSize, color: isError ? c.bad : (tint ?? c.ink), fontWeight: bold ? '700' : '400' },
        ]}
      >
        {text}
      </Text>
      {badge ? (
        <Text testID={`badge-${label}`} style={[styles.badge, { color: badge.colour }]} accessibilityElementsHidden>
          {badge.glyph}
        </Text>
      ) : null}
    </Pressable>
  );
}

export const Cell = memo(CellImpl);

const styles = StyleSheet.create({
  withBadge: { paddingRight: 16 },
  badge: { position: 'absolute', right: 3, fontSize: 11, fontWeight: '800' },
  cell: {
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    userSelect: 'none',
  },
  text: { fontVariant: ['tabular-nums'] },
});
