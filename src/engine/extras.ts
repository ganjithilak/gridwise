import { isError, type Scalar } from './errors';
import { formatScalar } from './format';
import { a1, cellsInRange, inRange, lettersToCol, range as rangeOf, toA1, type CellAddr, type RangeAddr } from './refs';
import { compareValues } from './values';

/**
 * The things a sheet holds besides its cells: a filter, highlight rules, drop-down lists,
 * charts and pivot tables. Lessons describe them, the controller makes them, the grid
 * draws them and the checks read them. Everything here is plain data and pure functions.
 */

export type Op = '>' | '<' | '>=' | '<=' | '=' | '<>';

export const OPS: readonly Op[] = ['>', '<', '>=', '<=', '=', '<>'];

/** The words a learner reads for each sign. */
export const OP_WORDS: Record<Op, string> = {
  '>': 'over',
  '<': 'under',
  '>=': 'at least',
  '<=': 'at most',
  '=': 'equal to',
  '<>': 'not',
};

/**
 * The filter buttons on a table's heading row, and the one condition set through them.
 * With no `col`, the buttons are on but every row shows. `show` keeps rows whose value in
 * that column is one of the ticked values; `op` and `value` keep rows that pass a test.
 */
export interface AutoFilter {
  /** The table, heading row included ("A1:C7"). */
  table: string;
  /** The column letter the condition is on. */
  col?: string;
  /** Ticked values, as the cells show them. Compared ignoring capitals. */
  show?: string[];
  op?: Op;
  value?: string;
}

/** A highlight rule: cells in the range that pass the test get the colour. */
export interface Rule {
  range: string;
  op: Op;
  /** A number as text ("50"), or a word ("Short"). */
  value: string;
  colour: RuleColour;
}

export type RuleColour = 'red' | 'amber' | 'green';
export const RULE_COLOURS: readonly RuleColour[] = ['red', 'amber', 'green'];

/** A drop-down list on some cells. Entries not on the list are refused, as in Excel. */
export interface Validation {
  range: string;
  /** Where the list comes from: a range on the sheet ("E2:E4"), or items typed with commas. */
  source: string;
}

export type ChartType = 'column' | 'bar' | 'line' | 'pie';
export const CHART_TYPES: readonly ChartType[] = ['column', 'bar', 'line', 'pie'];

/** A chart of a block: labels down the first column, one series per column after it, headings on top. */
export interface Chart {
  type: ChartType;
  range: string;
}

export type PivotFn = 'sum' | 'count' | 'average';
export const PIVOT_FNS: readonly PivotFn[] = ['sum', 'count', 'average'];

/**
 * A pivot table: the source table, which heading goes down the rows, which heading's
 * numbers are summed (or counted, or averaged), and where the summary is written.
 */
export interface Pivot {
  table: string;
  rows: string;
  values: string;
  fn: PivotFn;
  /** The top-left cell of the summary. */
  at: string;
}

export interface SheetExtras {
  autofilter: AutoFilter | null;
  rules: Rule[];
  validations: Validation[];
  charts: Chart[];
  pivots: Pivot[];
}

export const NO_EXTRAS: SheetExtras = { autofilter: null, rules: [], validations: [], charts: [], pivots: [] };

export const cloneExtras = (x: SheetExtras): SheetExtras => ({
  autofilter: x.autofilter ? { ...x.autofilter, show: x.autofilter.show ? [...x.autofilter.show] : undefined } : null,
  rules: x.rules.map((r) => ({ ...r })),
  validations: x.validations.map((v) => ({ ...v })),
  charts: x.charts.map((c) => ({ ...c })),
  pivots: x.pivots.map((p) => ({ ...p })),
});

export const hasExtras = (x: SheetExtras): boolean =>
  x.autofilter !== null || x.rules.length > 0 || x.validations.length > 0 || x.charts.length > 0 || x.pivots.length > 0;

/** What a sheet must be able to tell these functions about its cells. */
export interface CellReader {
  getValue(addr: CellAddr): Scalar;
  getDisplay(addr: CellAddr): string;
  inBounds(addr: CellAddr): boolean;
}

/** Text compared the way Excel's = compares it: capitals and spaces at the ends aside. */
export const sameText = (a: string, b: string): boolean => a.trim().toUpperCase() === b.trim().toUpperCase();

/** A rule's or filter's value as the thing it is compared with: a number if it reads as one. */
export function valueOf(text: string): number | string {
  const trimmed = text.trim();
  const n = Number(trimmed.replace(/[$,%]/g, ''));
  return trimmed !== '' && Number.isFinite(n) ? (trimmed.endsWith('%') ? n / 100 : n) : trimmed;
}

/**
 * Whether a cell's value passes a test, the way Excel's filters and highlight rules judge
 * it: numbers against a number (an empty cell counts as 0), words against a word ignoring
 * capitals. Text never passes a number test, and errors never pass anything.
 */
export function passes(cell: Scalar, op: Op, value: string): boolean {
  if (isError(cell)) return false;
  const wanted = valueOf(value);
  if (typeof wanted === 'number') {
    if (typeof cell === 'string' || typeof cell === 'boolean') return false;
    const n = cell === null ? 0 : cell;
    const d = compareValues(n, wanted);
    return op === '>' ? d > 0 : op === '<' ? d < 0 : op === '>=' ? d >= 0 : op === '<=' ? d <= 0 : op === '=' ? d === 0 : d !== 0;
  }
  const text = cell === null ? '' : typeof cell === 'string' ? cell : formatScalar(cell);
  const same = sameText(text, wanted);
  if (op === '=') return same;
  if (op === '<>') return !same;
  const d = compareValues(text.toUpperCase(), wanted.toUpperCase());
  return op === '>' ? d > 0 : op === '<' ? d < 0 : op === '>=' ? d >= 0 : d <= 0;
}

/** The rows of the table that a filter hides. Empty when the filter has no condition. */
export function hiddenRows(filter: AutoFilter | null, sheet: CellReader): Set<number> {
  const hidden = new Set<number>();
  if (!filter || !filter.col) return hidden;
  const table = rangeOf(filter.table);
  const col = lettersToCol(filter.col);
  for (let row = table.start.row + 1; row <= table.end.row; row++) {
    const addr = { col, row };
    if (!sheet.inBounds(addr)) continue;
    let shown: boolean;
    if (filter.show) {
      const text = sheet.getDisplay(addr);
      shown = filter.show.some((v) => sameText(v, text));
    } else if (filter.op && filter.value !== undefined) {
      shown = passes(sheet.getValue(addr), filter.op, filter.value);
    } else {
      shown = true;
    }
    if (!shown) hidden.add(row);
  }
  return hidden;
}

/** The different values down one column of a table, in the order they first appear, as the cells show them. */
export function distinctValues(sheet: CellReader, table: RangeAddr, col: number): string[] {
  const out: string[] = [];
  for (let row = table.start.row + 1; row <= table.end.row; row++) {
    const addr = { col, row };
    if (!sheet.inBounds(addr)) continue;
    const text = sheet.getDisplay(addr);
    if (!out.some((v) => sameText(v, text))) out.push(text);
  }
  return out;
}

/** The colour a cell gets from the rules, if any. The last rule that applies wins, as the top rule does in Excel. */
export function colourOf(rules: readonly Rule[], sheet: CellReader, addr: CellAddr): RuleColour | null {
  let colour: RuleColour | null = null;
  for (const rule of rules) {
    if (inRange(addr, rangeOf(rule.range)) && passes(sheet.getValue(addr), rule.op, rule.value)) colour = rule.colour;
  }
  return colour;
}

/** Every cell the rules colour, as "B3". */
export function highlighted(rules: readonly Rule[], sheet: CellReader): Set<string> {
  const out = new Set<string>();
  for (const rule of rules) {
    for (const addr of cellsInRange(rangeOf(rule.range))) {
      if (sheet.inBounds(addr) && colourOf(rules, sheet, addr)) out.add(toA1(addr));
    }
  }
  return out;
}

/** The entries a drop-down list offers: the cells of its source range, or the items typed. */
export function listItems(validation: Validation, sheet: CellReader): string[] {
  const source = validation.source.trim();
  if (/^\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?$/i.test(source)) {
    return cellsInRange(rangeOf(source.replace(/\$/g, '').toUpperCase()))
      .filter((addr) => sheet.inBounds(addr))
      .map((addr) => sheet.getDisplay(addr))
      .filter((text) => text !== '');
  }
  return source
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

/** The drop-down list on a cell, if one covers it. */
export function validationAt(validations: readonly Validation[], addr: CellAddr): Validation | null {
  for (const v of validations) if (inRange(addr, rangeOf(v.range))) return v;
  return null;
}

/** Whether `raw` may go into a cell with this list: empty always may, otherwise it has to be on the list. */
export function allowed(validation: Validation, sheet: CellReader, raw: string): boolean {
  if (raw.trim() === '') return true;
  return listItems(validation, sheet).some((item) => sameText(item, raw));
}

export interface PivotRow {
  label: string;
  value: number;
}

export interface PivotResult {
  /** The heading over the labels: the row field's name. */
  rowsHeading: string;
  /** "Sum of Kg", as Excel names it. */
  valuesHeading: string;
  rows: PivotRow[];
  total: number;
}

const FN_WORD: Record<PivotFn, string> = { sum: 'Sum', count: 'Count', average: 'Average' };

/** Which column of the table a heading names, or -1. */
export function headingCol(sheet: CellReader, table: RangeAddr, heading: string): number {
  for (let col = table.start.col; col <= table.end.col; col++) {
    if (sameText(sheet.getDisplay({ col, row: table.start.row }), heading)) return col;
  }
  return -1;
}

/** The headings along a table's first row. */
export function headingsOf(sheet: CellReader, table: RangeAddr): string[] {
  const out: string[] = [];
  for (let col = table.start.col; col <= table.end.col; col++) out.push(sheet.getDisplay({ col, row: table.start.row }));
  return out;
}

/**
 * Works out a pivot table from the table as it is now: one line per different value of
 * the row field, A to Z, with the value field summed, counted or averaged, and a grand
 * total. Null if a heading can't be found.
 */
export function computePivot(pivot: Pivot, sheet: CellReader): PivotResult | null {
  const table = rangeOf(pivot.table);
  const rowCol = headingCol(sheet, table, pivot.rows);
  const valCol = headingCol(sheet, table, pivot.values);
  if (rowCol < 0 || valCol < 0) return null;
  const groups = new Map<string, { label: string; numbers: number[]; count: number }>();
  for (let row = table.start.row + 1; row <= table.end.row; row++) {
    const label = sheet.getDisplay({ col: rowCol, row });
    if (label === '') continue;
    const key = label.toUpperCase();
    const group = groups.get(key) ?? { label, numbers: [], count: 0 };
    const v = sheet.getValue({ col: valCol, row });
    if (typeof v === 'number') group.numbers.push(v);
    if (v !== null && v !== '') group.count++;
    groups.set(key, group);
  }
  const summarise = (numbers: number[], count: number): number => {
    if (pivot.fn === 'count') return count;
    const sum = numbers.reduce((a, b) => a + b, 0);
    if (pivot.fn === 'sum') return sum;
    return numbers.length === 0 ? 0 : sum / numbers.length;
  };
  const rows = [...groups.values()]
    .sort((a, b) => (a.label.toUpperCase() < b.label.toUpperCase() ? -1 : a.label.toUpperCase() > b.label.toUpperCase() ? 1 : 0))
    .map((g) => ({ label: g.label, value: summarise(g.numbers, g.count) }));
  const all = [...groups.values()];
  const total = summarise(
    all.flatMap((g) => g.numbers),
    all.reduce((n, g) => n + g.count, 0),
  );
  return { rowsHeading: pivot.rows, valuesHeading: `${FN_WORD[pivot.fn]} of ${pivot.values}`, rows, total };
}

/** The cells a pivot's summary occupies, from its top-left corner: headings, one row per group, the total. */
export function pivotArea(pivot: Pivot, result: PivotResult): RangeAddr {
  const start = a1(pivot.at);
  return { start, end: { col: start.col + 1, row: start.row + result.rows.length + 1 } };
}

/** The summary as cell text, keyed by address, ready to be written into the sheet. */
export function pivotCells(pivot: Pivot, result: PivotResult): Record<string, string> {
  const start = a1(pivot.at);
  const out: Record<string, string> = {};
  const put = (dCol: number, dRow: number, text: string) => {
    out[toA1({ col: start.col + dCol, row: start.row + dRow })] = text;
  };
  put(0, 0, result.rowsHeading);
  put(1, 0, result.valuesHeading);
  result.rows.forEach((row, i) => {
    put(0, i + 1, row.label);
    put(1, i + 1, String(row.value));
  });
  put(0, result.rows.length + 1, 'Grand Total');
  put(1, result.rows.length + 1, String(result.total));
  return out;
}

/** The values a chart draws: labels down the first column, one series per column after it. */
export interface ChartData {
  title: string;
  labels: string[];
  series: { name: string; values: number[] }[];
}

export function chartData(chart: Chart, sheet: CellReader): ChartData {
  const area = rangeOf(chart.range);
  const labels: string[] = [];
  const series: { name: string; values: number[] }[] = [];
  for (let col = area.start.col + 1; col <= area.end.col; col++) {
    series.push({ name: sheet.getDisplay({ col, row: area.start.row }), values: [] });
  }
  for (let row = area.start.row + 1; row <= area.end.row; row++) {
    labels.push(sheet.getDisplay({ col: area.start.col, row }));
    series.forEach((s, i) => {
      const v = sheet.getValue({ col: area.start.col + 1 + i, row });
      s.values.push(typeof v === 'number' ? v : 0);
    });
  }
  // One series takes its heading as the title, as Excel does.
  const title = series.length === 1 ? series[0].name : sheet.getDisplay(area.start) || 'Chart';
  return { title, labels, series };
}
