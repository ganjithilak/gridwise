import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';

import {
  a1,
  alignFor,
  colourOf,
  colToLetters,
  fitNumber,
  lettersToCol,
  range as rangeOf,
  validationAt,
  isError,
  isFormulaText,
  parseRange,
  sameCell,
  sameRange,
  scanRefs,
  singleCell,
  toA1,
  type CellAddr,
  type CellAlign,
  type RangeAddr,
} from '@/engine';
import { MOTION_MS, useTheme } from '@/theme';
import { clearSheet, reportSheet } from '@/world/transition/stage';

import { RULE_FILL } from './Builder';
import { Cell } from './Cell';
import { fillArea, type SheetController, type SheetViewState } from './controller';
import { columnAt, COL_HEADER_H, layoutSheet, ROW_HEADER_W, rowAt, type SheetLayout } from './layout';
import { SelectionOverlay, type Rect } from './SelectionOverlay';

interface Props {
  controller: SheetController;
  state: SheetViewState;
  /** Taps are ignored, e.g. while the app is demonstrating. */
  locked?: boolean;
  /** The corner of the selection can be dragged to fill. Off unless the task is about filling. */
  fillHandle?: boolean;
  /** Demo: where the app is about to tap ("B2"), or the block it is about to drag over ("B2:B6"). */
  ghostCell?: string | null;
  /** A correct answer: this cell pops and the cells its formula uses flash. Change `nonce` to replay. */
  celebrate?: { cell: string; nonce: number } | null;
}

/** How far a finger must travel before a touch counts as a drag and not a wobbly tap. */
const DRAG_SLOP = 8;
/** The touchable square around the fill handle. The handle itself is much smaller. */
const HANDLE_REACH = 36;

/**
 * The spreadsheet. It fills the space it is given: columns as wide as what they hold, rows
 * up to a comfortable 44 pt, and past the data the empty rows and columns a real sheet has
 * (see layout.ts). The column and row headings of whatever is selected are lit, as in Excel.
 */
export function Grid({ controller, state, locked = false, fillHandle = false, ghostCell, celebrate }: Props) {
  const c = useTheme();
  const { sheet } = controller;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  /** Where the fill handle is being dragged to, for the dashed preview. */
  const [fillTo, setFillTo] = useState<CellAddr | null>(null);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) => (prev && prev.w === width && prev.h === height ? prev : { w: width, h: height }));
  }, []);

  const onCellPress = useCallback(
    (col: number, row: number) => controller.tapCell({ col, row }),
    [controller],
  );

  const pop = useState(() => new Animated.Value(0))[0];
  const flash = useState(() => new Animated.Value(0))[0];
  const ghost = useState(() => new Animated.Value(0))[0];
  const ants = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!celebrate) return;
    pop.setValue(0);
    flash.setValue(1);
    Animated.parallel([
      Animated.timing(pop, { toValue: 1, duration: MOTION_MS + 60, easing: Easing.out(Easing.back(2.5)), useNativeDriver: true }),
      Animated.timing(flash, { toValue: 0, duration: 300, delay: 120, useNativeDriver: true }),
    ]).start();
  }, [celebrate, pop, flash]);

  useEffect(() => {
    if (!ghostCell) return;
    ghost.setValue(0);
    Animated.timing(ghost, { toValue: 1, duration: MOTION_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [ghostCell, ghost]);

  // What has been copied keeps a dashed outline that gently pulses until it is dropped.
  const copied = state.clipboard !== null;
  useEffect(() => {
    if (!copied) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ants, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(ants, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [copied, ants]);

  const editing = state.editing;
  const editingFormula = editing !== null && isFormulaText(editing.text);
  // Each reference keeps the colour it has in the formula bar, but only the ones on the
  // sheet on screen are outlined here.
  const away = state.tab !== state.home;
  const shownName = sheet.name.toUpperCase();
  const homeName = (controller.tabNames()[state.home] ?? '').toUpperCase();
  const refs = useMemo(
    () =>
      (editingFormula && editing ? scanRefs(editing.text) : [])
        .map((ref, i) => ({ ref, i }))
        .filter(({ ref }) => (ref.sheet?.toUpperCase() ?? homeName) === shownName),
    [editingFormula, editing, homeName, shownName],
  );

  // ---- turning a finger position into a cell ---------------------------------------------
  const sheetView = useRef<ComponentRef<typeof View>>(null);
  const live = useRef({
    originX: 0,
    originY: 0,
    layout: null as SheetLayout | null,
    /** The sheet rows on screen, top to bottom: every row, unless a filter hides some. */
    shownRows: [] as number[],
    startX: 0,
    startY: 0,
    /** The cell a drag began on, once it has become a drag. */
    from: null as CellAddr | null,
    last: null as CellAddr | null,
    left: false,
    onHandle: false,
  });

  const cellAt = (pageX: number, pageY: number): CellAddr => {
    const g = live.current;
    if (!g.layout) return { col: 0, row: 0 };
    const shown = g.shownRows;
    const visual = Math.min(shown.length - 1, rowAt(g.layout, pageY - g.originY - COL_HEADER_H));
    return {
      col: Math.min(sheet.cols - 1, columnAt(g.layout, pageX - g.originX - ROW_HEADER_W)),
      row: shown[Math.max(0, visual)] ?? 0,
    };
  };

  // Every touch is noted as it lands, without taking it away from the cell under it.
  const noteTouch = (e: GestureResponderEvent): boolean => {
    const g = live.current;
    g.startX = e.nativeEvent.pageX;
    g.startY = e.nativeEvent.pageY;
    g.from = null;
    g.onHandle = false;
    sheetView.current?.measureInWindow((x, y) => {
      g.originX = x;
      g.originY = y;
    });
    return false;
  };

  // Once the finger has travelled, the touch is a drag and the grid takes it over.
  const becomesDrag = (e: GestureResponderEvent): boolean => {
    const g = live.current;
    if (locked || g.onHandle) return false;
    return Math.abs(e.nativeEvent.pageX - g.startX) > DRAG_SLOP || Math.abs(e.nativeEvent.pageY - g.startY) > DRAG_SLOP;
  };

  const dragStart = () => {
    const g = live.current;
    g.from = cellAt(g.startX, g.startY);
    g.last = g.from;
    g.left = false;
  };

  const dragMove = (e: GestureResponderEvent) => {
    const g = live.current;
    if (!g.from) return;
    const to = cellAt(e.nativeEvent.pageX, e.nativeEvent.pageY);
    if (g.last && sameCell(to, g.last)) return;
    g.last = to;
    g.left = true;
    controller.drag(g.from, to);
  };

  const dragEnd = () => {
    const g = live.current;
    // A drag that never left its first cell was a tap with an unsteady finger.
    if (g.from && !g.left) controller.tapCell(g.from);
    g.from = null;
  };

  const handleMove = (e: GestureResponderEvent) => {
    const to = cellAt(e.nativeEvent.pageX, e.nativeEvent.pageY);
    setFillTo((prev) => (prev && sameCell(prev, to) ? prev : to));
  };

  const handleEnd = () => {
    live.current.onHandle = false;
    if (fillTo) controller.fillTo(fillTo);
    setFillTo(null);
  };

  // Rows a filter hides are left out, as Excel leaves them out; the row numbers skip.
  const extras = sheet.getExtras();
  const hidden = sheet.hiddenRows();
  const shownRows: number[] = [];
  for (let row = 0; row < sheet.rows; row++) if (!hidden.has(row)) shownRows.push(row);
  const visualOf = new Map(shownRows.map((row, i) => [row, i]));
  const filterTable = extras.autofilter ? rangeOf(extras.autofilter.table) : null;
  const filteredCol = extras.autofilter?.col ? lettersToCol(extras.autofilter.col) : -1;

  // Columns are sized by what they show (as entered, not as being typed), so they don't
  // jump about with every key press.
  const columns: string[][] = [];
  const clippable: boolean[] = [];
  for (let col = 0; col < sheet.cols; col++) {
    const texts: string[] = [];
    let words = true;
    for (let row = 0; row < sheet.rows; row++) {
      texts.push(sheet.getDisplay({ col, row }));
      // The heading row aside, a column holding any number keeps its room: a number cut
      // short would show as ####.
      if (row > 0 && typeof sheet.getValue({ col, row }) === 'number') words = false;
    }
    columns.push(texts);
    clippable.push(words);
  }
  const layout = size ? layoutSheet(size.w, size.h, columns, shownRows.length, clippable) : null;
  useEffect(() => {
    live.current.layout = layout;
    live.current.shownRows = shownRows;
  });

  // Where this sheet sits on screen, for the lesson transition to land the sky's grid on it.
  const [owner] = useState(() => ({}));
  const landingKey = layout ? `${size?.w}x${size?.h}:${layout.rowH}:${layout.colW.map((w) => w.toFixed(1)).join(',')}` : '';
  useEffect(() => {
    if (!layout) return;
    const view = sheetView.current;
    const { colX, colW, rowH } = layout;
    view?.measureInWindow((x, y, w, h) => {
      if (w > 0 && h > 0) reportSheet(owner, { x, y, w, h, colX, colW, rowH });
    });
  }, [landingKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearSheet(owner), [owner]);

  if (!size || !layout) return <View style={styles.fill} onLayout={onLayout} />;

  const { colX, colW: widths, rowH, fontSize } = layout;
  const maxChars = (col: number) => Math.max(3, Math.floor((widths[col] - 12) / (fontSize * 0.58)));

  // On a filtered sheet a block's rows are the ones on screen between its first and last.
  const firstShown = (row: number): number => {
    for (let r = row; r < sheet.rows; r++) if (visualOf.has(r)) return visualOf.get(r)!;
    return shownRows.length;
  };
  const lastShown = (row: number): number => {
    for (let r = row; r >= 0; r--) if (visualOf.has(r)) return visualOf.get(r)!;
    return -1;
  };
  const rectOf = (r: RangeAddr): Rect => {
    const top = firstShown(r.start.row);
    const bottom = lastShown(r.end.row);
    return {
      left: ROW_HEADER_W + colX[r.start.col],
      top: COL_HEADER_H + top * rowH,
      width: colX[r.end.col] + widths[r.end.col] - colX[r.start.col],
      height: Math.max(0, bottom - top + 1) * rowH,
    };
  };

  const { selection, range } = state;
  const several = !sameRange(range, singleCell(selection));
  const celebrateRefs =
    celebrate && sheet.isFormula(a1(celebrate.cell)) ? scanRefs(sheet.getRaw(a1(celebrate.cell))).filter((ref) => !ref.sheet) : [];
  const ghostRange = ghostCell ? parseRange(ghostCell) : null;
  const ghostIsBlock = ghostRange !== null && !sameCell(ghostRange.start, ghostRange.end);
  const canFill = fillHandle && !locked && !editing;
  const fillPreview = fillTo ? fillArea(range, fillTo) : null;
  const corner = rectOf(range);

  const rows = [];
  for (const row of shownRows) {
    const cells = [];
    for (let col = 0; col < sheet.cols; col++) {
      const addr = { col, row };
      const here = editing !== null && !away && selection.col === col && selection.row === row;
      const value = sheet.getValue(addr);
      const format = sheet.getFormat(addr);
      let text: string;
      let align: CellAlign;
      if (here && editing) {
        text = editing.text;
        align = 'left';
      } else if (typeof value === 'number') {
        text = fitNumber(value, format.numFmt ?? 'general', maxChars(col));
        align = 'right';
      } else {
        text = sheet.getDisplay(addr);
        align = alignFor(value);
      }
      const colour = extras.rules.length > 0 ? colourOf(extras.rules, sheet, addr) : null;
      // A heading of a filtered table carries the filter button; the filtered column's is lit.
      let badge: { glyph: string; colour: string; label: string } | null = null;
      if (filterTable && row === filterTable.start.row && col >= filterTable.start.col && col <= filterTable.end.col) {
        const on = col === filteredCol;
        badge = { glyph: on ? '▼' : '▾', colour: on ? c.accent : c.inkFaint, label: on ? 'filtered' : 'filter button' };
      } else if (!editing && sameCell(addr, selection) && validationAt(extras.validations, addr)) {
        // The active cell with a list shows the arrow, as in Excel.
        badge = { glyph: '▾', colour: c.accent, label: 'has a list: tap again to choose' };
      }
      cells.push(
        <Cell
          key={col}
          col={col}
          row={row}
          label={toA1(addr)}
          text={text}
          align={align}
          bold={!!format.bold}
          isError={!here && isError(value)}
          width={widths[col]}
          height={rowH}
          fontSize={fontSize}
          disabled={locked}
          onPress={onCellPress}
          fill={colour ? RULE_FILL[colour].fill : undefined}
          tint={colour ? RULE_FILL[colour].ink : undefined}
          badge={badge}
        />,
      );
    }
    for (let col = sheet.cols; col < widths.length; col++) cells.push(<EmptyCell key={col} width={widths[col]} height={rowH} line={c.line} />);
    const activeRow = row >= range.start.row && row <= range.end.row;
    // Excel numbers the rows of a filtered table in blue, so a filter is never missed.
    const filteredRow = filteredCol >= 0 && filterTable !== null && row > filterTable.start.row && row <= filterTable.end.row;
    rows.push(
      <View key={row} style={styles.row}>
        <View
          style={[
            styles.rowHeader,
            { height: rowH, backgroundColor: activeRow ? c.accentSoft : c.sunken, borderColor: c.line },
            activeRow && { borderRightWidth: 2, borderRightColor: c.accent },
          ]}
        >
          <Text style={[styles.headerText, { color: activeRow || filteredRow ? c.accent : c.inkSoft }]}>{row + 1}</Text>
        </View>
        {cells}
      </View>,
    );
  }
  // The sheet carries on below the data: quieter, and not part of the exercise.
  for (let row = sheet.rows; row < sheet.rows + layout.rows - shownRows.length; row++) {
    rows.push(
      <View key={row} style={styles.row} pointerEvents="none">
        <View style={[styles.rowHeader, { height: rowH, backgroundColor: c.sunken, borderColor: c.line }]}>
          <Text style={[styles.headerText, { color: c.inkFaint }]}>{row + 1}</Text>
        </View>
        {widths.map((w, col) => (
          <EmptyCell key={col} width={w} height={rowH} line={c.line} />
        ))}
      </View>,
    );
  }

  return (
    <View style={styles.fill} onLayout={onLayout}>
      <View
        ref={sheetView}
        testID="grid"
        style={[styles.sheet, { width: size.w, height: size.h }]}
        onStartShouldSetResponderCapture={noteTouch}
        onMoveShouldSetResponderCapture={becomesDrag}
        onResponderGrant={dragStart}
        onResponderMove={dragMove}
        onResponderRelease={dragEnd}
        onResponderTerminate={dragEnd}
        onResponderTerminationRequest={() => false}
      >
        <View style={styles.row}>
          <View style={[styles.corner, { backgroundColor: c.sunken, borderColor: c.line }]} />
          {widths.map((width, col) => {
            const active = col >= range.start.col && col <= range.end.col;
            const empty = col >= sheet.cols;
            return (
              <View
                key={col}
                style={[
                  styles.colHeader,
                  { width, backgroundColor: active ? c.accentSoft : c.sunken, borderColor: c.line },
                  active && { borderBottomWidth: 2, borderBottomColor: c.accent },
                ]}
              >
                <Text style={[styles.headerText, { color: active ? c.accent : empty ? c.inkFaint : c.inkSoft }]}>{colToLetters(col)}</Text>
              </View>
            );
          })}
        </View>
        {rows}

        {refs.map(({ ref, i }) => {
          const colour = c.refs[i % c.refs.length];
          return <SelectionOverlay key={`${ref.start}-${ref.text}`} rect={rectOf(ref.range)} color={colour} fill={`${colour}22`} dashed />;
        })}

        {state.clipboard ? (
          <Animated.View
            pointerEvents="none"
            testID="copied-outline"
            style={[
              styles.overlay,
              rectOf(state.clipboard.range),
              {
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: c.ink,
                opacity: ants.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
              },
            ]}
          />
        ) : null}

        {several && !away ? (
          // The whole block is tinted; the active cell inside it keeps its own outline.
          <SelectionOverlay rect={rectOf(range)} color={c.accent} fill={`${c.accent}1F`} handle={!editing} handleEdge={c.surface} bigHandle={canFill} />
        ) : null}
        {away ? null : (
          <SelectionOverlay
            rect={rectOf(singleCell(selection))}
            color={c.accent}
            handle={!editing && !several}
            handleEdge={c.surface}
            bigHandle={canFill}
          />
        )}

        {fillPreview ? <SelectionOverlay rect={rectOf(fillPreview)} color={c.accent} dashed /> : null}

        {canFill ? (
          <View
            testID="fill-handle"
            accessibilityRole="adjustable"
            accessibilityLabel="Fill handle. Drag it to copy this cell down or across."
            style={[
              styles.reach,
              // Kept inside the grid: at its right or bottom edge, half the reach would be
              // clipped off and the visible handle could not be grabbed.
              {
                left: Math.min(corner.left + corner.width - HANDLE_REACH / 2, size.w - HANDLE_REACH),
                top: Math.min(corner.top + corner.height - HANDLE_REACH / 2, size.h - HANDLE_REACH),
              },
            ]}
            onStartShouldSetResponder={() => {
              live.current.onHandle = true;
              return true;
            }}
            onResponderMove={handleMove}
            onResponderRelease={handleEnd}
            onResponderTerminate={handleEnd}
            onResponderTerminationRequest={() => false}
          />
        ) : null}

        {celebrate
          ? celebrateRefs.map((ref, i) => (
              <Animated.View
                key={`flash-${ref.start}`}
                pointerEvents="none"
                style={[
                  styles.overlay,
                  rectOf(ref.range),
                  { backgroundColor: c.refs[i % c.refs.length], opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] }) },
                ]}
              />
            ))
          : null}
        {celebrate ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.overlay,
              rectOf(singleCell(a1(celebrate.cell))),
              {
                borderWidth: 3,
                borderRadius: 4,
                borderColor: c.spark,
                transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [1.35, 1] }) }],
              },
            ]}
          />
        ) : null}

        {ghostRange && ghostIsBlock ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.overlay,
              rectOf(ghostRange),
              { borderWidth: 2, borderStyle: 'dashed', borderColor: c.spark, backgroundColor: `${c.spark}22`, opacity: ghost },
            ]}
          />
        ) : null}
        {ghostRange ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ghost,
              {
                // For a block, the finger is shown where the drag ends.
                left: rectOf(singleCell(ghostRange.end)).left + widths[ghostRange.end.col] / 2 - 15,
                top: rectOf(singleCell(ghostRange.end)).top + rowH / 2 - 15,
                backgroundColor: `${c.spark}55`,
                borderColor: c.spark,
                opacity: ghost,
                transform: [{ scale: ghost.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }],
              },
            ]}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignSelf: 'stretch' },
  sheet: { overflow: 'hidden' },
  row: { flexDirection: 'row' },
  corner: {
    width: ROW_HEADER_W,
    height: COL_HEADER_H,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  colHeader: {
    height: COL_HEADER_H,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowHeader: {
    width: ROW_HEADER_W,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerText: { fontSize: 12, fontWeight: '700', userSelect: 'none' },
  empty: { borderRightWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, opacity: 0.55 },
  overlay: { position: 'absolute' },
  reach: { position: 'absolute', width: HANDLE_REACH, height: HANDLE_REACH },
  ghost: { position: 'absolute', width: 30, height: 30, borderRadius: 15, borderWidth: 2 },
});

/** A cell past the end of the exercise's data: gridlines only, as in an empty part of a real sheet. */
function EmptyCell({ width, height, line }: { width: number; height: number; line: string }) {
  return <View style={[styles.empty, { width, height, borderColor: line }]} />;
}
