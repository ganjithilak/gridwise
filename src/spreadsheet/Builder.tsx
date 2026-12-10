import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CHART_TYPES, headingsOf, lettersToCol, OP_WORDS, OPS, PIVOT_FNS, range as rangeOf, RULE_COLOURS, type Op, type RuleColour } from '@/engine';
import { buzz } from '@/lib/feedback';
import { radius, useTheme } from '@/theme';

import { FILTER_BY_TICKING, type BuilderField, type BuilderState, type KeyId, type SheetController } from './controller';
import { KEY_GAP } from './FormulaKeyboard';

interface Props {
  controller: SheetController;
  builder: BuilderState;
  /** Demo: what the app is pressing right now, as "pick:op:>" or "builder:apply". */
  flash?: string | null;
  locked?: boolean;
  keyHeight?: number;
}

/** The fill and ink Excel gives each preset highlight. */
export const RULE_FILL: Record<RuleColour, { fill: string; ink: string; name: string }> = {
  red: { fill: '#FFC7CE', ink: '#9C0006', name: 'Red' },
  amber: { fill: '#FFEB9C', ink: '#9C5700', name: 'Amber' },
  green: { fill: '#C6EFCE', ink: '#006100', name: 'Green' },
};

const CHART_NAMES = { column: 'Column', bar: 'Bar', line: 'Line', pie: 'Pie' } as const;
const CHART_GLYPHS = { column: '▮▮▮', bar: '☰', line: '⟋', pie: '◔' } as const;
const FN_NAMES = { sum: 'Sum', count: 'Count', average: 'Average' } as const;

const TITLES: Record<BuilderState['kind'], string> = {
  filter: 'Filter',
  highlight: 'Highlight',
  validate: 'Drop-down list',
  chart: 'Chart',
  pivot: 'Pivot table',
  dropdown: 'List',
};

/** Two rows, so the pad fits in the keyboard's height under the form's own rows. */
const PAD: KeyId[][] = [
  ['1', '2', '3', '4', '5', 'backspace'],
  ['6', '7', '8', '9', '0', '.'],
];

/** The steps a form goes through, in order, so the header can show them as pills. */
function fieldsOf(builder: BuilderState): { field: BuilderField; label: string; value: string }[] {
  const { kind, picks } = builder;
  if (kind === 'filter') {
    const ticking = (picks.op ?? FILTER_BY_TICKING) === FILTER_BY_TICKING;
    return [
      { field: 'column', label: 'Column', value: picks.column ? `col ${picks.column}` : '' },
      { field: 'op', label: 'Show', value: ticking ? 'ticked values' : `${OP_WORDS[picks.op as Op]} ${picks.value ?? ''}`.trim() },
      ticking ? { field: 'values', label: 'Values', value: `${builder.ticked.length} ticked` } : { field: 'value', label: 'Number', value: picks.value ?? '' },
    ];
  }
  if (kind === 'highlight') {
    return [
      { field: 'op', label: 'Cells', value: picks.op ? OP_WORDS[picks.op as Op] : '' },
      { field: 'value', label: 'Value', value: picks.value ?? '' },
      { field: 'colour', label: 'Colour', value: picks.colour ? RULE_FILL[picks.colour as RuleColour].name : '' },
    ];
  }
  if (kind === 'validate') return [{ field: 'source', label: 'List from', value: picks.source ?? '' }];
  if (kind === 'chart') return [{ field: 'type', label: 'Kind', value: picks.type ? CHART_NAMES[picks.type as keyof typeof CHART_NAMES] : '' }];
  if (kind === 'pivot') {
    return [
      { field: 'rows', label: 'Rows', value: picks.rows ?? '' },
      { field: 'field', label: 'Values', value: picks.field ?? '' },
      { field: 'fn', label: 'Work out', value: picks.fn ? FN_NAMES[picks.fn as keyof typeof FN_NAMES] : '' },
    ];
  }
  return [{ field: 'item', label: 'Entry', value: '' }];
}

/**
 * The small form a tool opens in the keyboard's place: a filter, a highlight rule, a
 * drop-down list, a chart or a pivot table. The header shows each choice as a pill; the
 * body shows the choices for one of them at a time; Apply does the work.
 */
export function Builder({ controller, builder, flash, locked = false, keyHeight = 44 }: Props) {
  const c = useTheme();
  const { kind, picks, field } = builder;
  const fields = fieldsOf(builder);
  const sheet = controller.sheet;
  const table = rangeOf(builder.range);
  // A step the app is demonstrating shows the field it is choosing on.
  const flashed = flash?.startsWith('pick:') ? (flash.split(':')[1] as BuilderField) : null;
  const shown = flashed ?? field;

  const press = (fn: () => void) => () => {
    buzz('key');
    fn();
  };

  const chip = (opts: { id: string; label: string; on?: boolean; testID?: string; onPress: () => void; wide?: number; swatch?: RuleColour }) => {
    const flashing = flash === opts.id;
    const on = opts.on || flashing;
    const swatch = opts.swatch ? RULE_FILL[opts.swatch] : null;
    return (
      <Pressable
        key={opts.id}
        testID={opts.testID ?? opts.id}
        accessibilityRole="button"
        accessibilityLabel={opts.label}
        accessibilityState={{ selected: !!opts.on }}
        disabled={locked}
        onPress={press(opts.onPress)}
        style={({ pressed }) => [
          styles.chip,
          // In a row, chips share the width in proportion to their words. In a wrapping list
          // (`wide: 0`) each takes the width of its own words, so none is cut short.
          opts.wide === 0 ? styles.ownWidth : { flex: opts.wide ?? Math.max(2, Math.min(6, opts.label.length)) },
          {
            height: keyHeight,
            backgroundColor: flashing ? c.spark : swatch ? swatch.fill : on ? c.accent : c.accentSoft,
            borderColor: flashing ? c.spark : on ? c.accentDeep : c.outline,
            borderBottomWidth: pressed || flashing ? 1 : 2.5,
            marginTop: pressed || flashing ? 1.5 : 0,
          },
        ]}
      >
        <Text numberOfLines={1} style={[styles.chipLabel, { color: flashing ? c.ink : swatch ? swatch.ink : on ? c.onAccent : c.accent }]}>
          {opts.label}
        </Text>
      </Pressable>
    );
  };

  let body;
  if (shown === 'column' || shown === 'rows' || shown === 'field') {
    const headings = headingsOf(sheet, table);
    body = (
      <View style={styles.row}>
        {headings.map((heading, i) => {
          const value = shown === 'column' ? String.fromCharCode(65 + table.start.col + i) : heading;
          return chip({ id: `pick:${shown}:${value}`, label: heading || value, on: picks[shown] === value, onPress: () => controller.choose(shown, value) });
        })}
      </View>
    );
  } else if (shown === 'op') {
    const ops: string[] = kind === 'filter' ? [FILTER_BY_TICKING, '>', '<'] : [...OPS];
    body = (
      <View style={styles.wrap}>
        {ops.map((op) =>
          chip({
            id: `pick:op:${op}`,
            label: op === FILTER_BY_TICKING ? 'Tick values' : `${op}  ${OP_WORDS[op as Op]}`,
            on: picks.op === op,
            wide: 0,
            onPress: () => controller.choose('op', op),
          }),
        )}
      </View>
    );
  } else if (shown === 'values') {
    const all = headingsOf(sheet, table).length > 0 && picks.column ? distinct(controller, builder) : [];
    body = (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
        {chip({ id: 'tick:all', label: 'All', wide: 0, onPress: () => controller.tickAll(true) })}
        {chip({ id: 'tick:none', label: 'None', wide: 0, onPress: () => controller.tickAll(false) })}
        {all.map((value) => {
          const on = builder.ticked.some((v) => v.toUpperCase() === value.toUpperCase());
          return chip({ id: `pick:values:${value}`, label: `${on ? '☑' : '☐'} ${value}`, on, wide: 0, onPress: () => controller.choose('values', value) });
        })}
      </ScrollView>
    );
  } else if (shown === 'value') {
    const words = textChoices(controller, builder);
    body =
      words.length > 0 ? (
        <View style={styles.wrap}>{words.map((word) => chip({ id: `pick:value:${word}`, label: word, on: picks.value === word, wide: 0, onPress: () => controller.choose('value', word) }))}</View>
      ) : (
        <View style={styles.pad}>
          {PAD.map((line, r) => (
            <View key={r} style={styles.row}>
              {line.map((key) => {
                const flashing = flash === key;
                return (
                  <Pressable
                    key={key}
                    testID={`pad-${key}`}
                    accessibilityRole="button"
                    accessibilityLabel={key === 'backspace' ? 'Delete' : key}
                    disabled={locked}
                    onPress={press(() => controller.builderKey(key))}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        flex: 1,
                        height: keyHeight,
                        backgroundColor: flashing ? c.spark : key === 'backspace' ? c.sunken : c.surface,
                        borderColor: flashing ? c.spark : c.outline,
                        borderBottomWidth: pressed || flashing ? 1 : 2.5,
                        marginTop: pressed || flashing ? 1.5 : 0,
                      },
                    ]}
                  >
                    <Text style={[styles.padLabel, { color: c.ink }]}>{key === 'backspace' ? '⌫' : key}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      );
  } else if (shown === 'colour') {
    body = (
      <View style={styles.row}>
        {RULE_COLOURS.map((colour) =>
          chip({ id: `pick:colour:${colour}`, label: RULE_FILL[colour].name, swatch: colour, on: picks.colour === colour, onPress: () => controller.choose('colour', colour) }),
        )}
      </View>
    );
  } else if (shown === 'source') {
    body = (
      <View style={[styles.note, { backgroundColor: c.surface, borderColor: c.outline }]}>
        <Text style={[styles.noteText, { color: c.inkSoft }]}>Tap or drag across the cells that hold the list.</Text>
        <Text testID="builder-source" style={[styles.noteValue, { color: picks.source ? c.accent : c.inkFaint }]}>
          {picks.source || 'Nothing chosen yet'}
        </Text>
      </View>
    );
  } else if (shown === 'type') {
    body = (
      <View style={styles.row}>
        {CHART_TYPES.map((type) =>
          chip({ id: `pick:type:${type}`, label: `${CHART_GLYPHS[type]} ${CHART_NAMES[type]}`, on: picks.type === type, onPress: () => controller.choose('type', type) }),
        )}
      </View>
    );
  } else if (shown === 'fn') {
    body = (
      <View style={styles.row}>
        {PIVOT_FNS.map((fn) => chip({ id: `pick:fn:${fn}`, label: FN_NAMES[fn], on: picks.fn === fn, onPress: () => controller.choose('fn', fn) }))}
      </View>
    );
  } else {
    body = (
      <View style={styles.wrap}>
        {controller.dropdownItems().map((item) => chip({ id: `pick:item:${item}`, label: item, wide: 0, onPress: () => controller.choose('item', item) }))}
      </View>
    );
  }

  const applyFlashing = flash === 'builder:apply';
  const title = kind === 'dropdown' ? `${TITLES[kind]} for ${builder.range}` : `${TITLES[kind]}: ${builder.range}`;
  const close = (
    <Pressable testID="builder-cancel" accessibilityRole="button" accessibilityLabel="Close" disabled={locked} onPress={press(() => controller.cancelBuilder())} hitSlop={8} style={styles.closeBox}>
      <Text style={[styles.close, { color: c.inkSoft }]}>✕</Text>
    </Pressable>
  );

  return (
    <View style={styles.form} testID="builder">
      {kind !== 'dropdown' ? (
        <View style={[styles.row, { height: keyHeight }]}>
          {fields.map((f) => {
            const active = f.field === shown;
            return (
              <Pressable
                key={f.field}
                testID={`field-${f.field}`}
                accessibilityRole="button"
                accessibilityLabel={`${f.label}: ${f.value || 'not chosen'}`}
                disabled={locked}
                onPress={press(() => controller.focusField(f.field))}
                style={[styles.pill, { backgroundColor: active ? c.accentSoft : c.surface, borderColor: active ? c.accent : c.line }]}
              >
                <Text numberOfLines={1} style={[styles.pillLabel, { color: active ? c.accent : c.inkSoft }]}>
                  {f.label}
                </Text>
                <Text numberOfLines={1} style={[styles.pillValue, { color: f.value ? c.ink : c.inkFaint }]}>
                  {f.value || '…'}
                </Text>
              </Pressable>
            );
          })}
          {close}
        </View>
      ) : (
        <View style={[styles.row, styles.header]}>
          <Text numberOfLines={1} style={[styles.title, { color: c.ink }]}>
            {title}
          </Text>
          {close}
        </View>
      )}
      <View style={[styles.stage, kind === 'dropdown' && styles.stageTop]}>{body}</View>
      {kind !== 'dropdown' ? (
        <View style={[styles.row, styles.footer, { height: keyHeight }]}>
          {builder.error ? (
            <Text numberOfLines={2} testID="builder-error" style={[styles.error, { color: c.bad }]}>
              {builder.error}
            </Text>
          ) : (
            <Text numberOfLines={1} style={[styles.title, { color: c.inkSoft }]}>
              {title}
            </Text>
          )}
          <Pressable
            testID="builder-apply"
            accessibilityRole="button"
            accessibilityLabel="Apply"
            disabled={locked}
            onPress={press(() => controller.applyBuilder())}
            style={({ pressed }) => [
              styles.apply,
              {
                height: keyHeight,
                backgroundColor: applyFlashing ? c.spark : c.accent,
                borderColor: applyFlashing ? c.spark : c.accentDeep,
                borderBottomWidth: pressed || applyFlashing ? 1 : 2.5,
                marginTop: pressed || applyFlashing ? 1.5 : 0,
              },
            ]}
          >
            <Text style={[styles.applyLabel, { color: applyFlashing ? c.ink : c.onAccent }]}>Apply</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** The different values down the filter's column. */
function distinct(controller: SheetController, builder: BuilderState): string[] {
  const table = rangeOf(builder.range);
  const col = lettersToCol(builder.picks.column ?? 'A');
  const out: string[] = [];
  for (let row = table.start.row + 1; row <= table.end.row; row++) {
    const text = controller.sheet.getDisplay({ col, row });
    if (!out.some((v) => v.toUpperCase() === text.toUpperCase())) out.push(text);
  }
  return out;
}

/** For a rule on words rather than numbers: the words in the range, offered as choices. */
function textChoices(controller: SheetController, builder: BuilderState): string[] {
  if (builder.kind !== 'highlight') return [];
  const area = rangeOf(builder.range);
  const out: string[] = [];
  let numbers = 0;
  for (let row = area.start.row; row <= area.end.row; row++) {
    for (let col = area.start.col; col <= area.end.col; col++) {
      const value = controller.sheet.getValue({ col, row });
      if (typeof value === 'number') numbers++;
      else if (typeof value === 'string' && value !== '' && !out.some((v) => v.toUpperCase() === value.toUpperCase())) out.push(value);
    }
  }
  return numbers > 0 ? [] : out;
}

const styles = StyleSheet.create({
  form: { flex: 1, gap: KEY_GAP },
  header: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, minHeight: 28 },
  footer: { alignItems: 'center' },
  title: { flex: 1, fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  closeBox: { alignSelf: 'stretch', justifyContent: 'center' },
  close: { fontSize: 16, fontWeight: '700', paddingHorizontal: 6 },
  pill: { flex: 1, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 8, justifyContent: 'center' },
  pillLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  pillValue: { fontSize: 13, fontWeight: '700' },
  stage: { flex: 1, minHeight: 0, justifyContent: 'center' },
  stageTop: { justifyContent: 'flex-start' },
  scroll: { flex: 1 },
  row: { flexDirection: 'row', gap: KEY_GAP },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: KEY_GAP },
  pad: { gap: KEY_GAP },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 10,
    minWidth: 48,
    userSelect: 'none',
  },
  ownWidth: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' },
  chipLabel: { fontSize: 13, fontWeight: '800', letterSpacing: 0.2 },
  padLabel: { fontSize: 20, fontWeight: '600' },
  note: { borderWidth: 1, borderRadius: radius.sm, padding: 10, gap: 4 },
  noteText: { fontSize: 13 },
  noteValue: { fontSize: 16, fontWeight: '800' },
  error: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 15 },
  apply: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, borderWidth: 1, userSelect: 'none' },
  applyLabel: { fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
});
