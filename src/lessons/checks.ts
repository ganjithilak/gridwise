import {
  a1,
  cellsInRange,
  colourOf,
  computePivot,
  explainError,
  formatScalar,
  hiddenRows,
  inRange,
  inputToRaw,
  isError,
  listItems,
  parseLiteral,
  passes,
  pivotCells,
  range as rangeOf,
  rangeToA1,
  sameCell,
  sameRange,
  sameText,
  shiftFormula,
  toA1,
  validationAt,
  type AutoFilter,
  type CellAddr,
  type ChartType,
  type Op,
  type PivotFn,
  type RangeAddr,
  type RuleColour,
  type Scalar,
  type Sheet,
} from '@/engine';
import type { SheetController } from '@/spreadsheet/controller';
import { comboText } from '@/spreadsheet/shortcuts';

import { diagnose, type MistakeCode } from './mistakes';
import { astOf, canonical, hasNumberLiteral, usesFunction } from './normalize';
import type { Check } from './types';

export type CheckOutcome =
  | { status: 'pass' }
  /** Right answer, but not the way this exercise is teaching. Retry on the spot; not a miss. */
  | { status: 'soft'; code: MistakeCode; message: string }
  | { status: 'fail'; code: MistakeCode; message: string };

/** What a check can see besides the cells: what is selected and which shortcuts were pressed. */
export interface CheckView {
  range: RangeAddr;
  /** What has been done this turn: "combo:copy", "undo". */
  actions: readonly string[];
}

const PASS: CheckOutcome = { status: 'pass' };
const fail = (code: MistakeCode, message: string): CheckOutcome => ({ status: 'fail', code, message });

/**
 * Whether two results are the same. Text is compared as Excel's = compares it (capitals
 * and stray spaces aside), unless `exactText`: when the task is to shape text (tidy it,
 * change its capitals, join or cut it), the capitals and spaces are the point.
 */
export function valuesEqual(a: Scalar, b: Scalar, exactText = false): boolean {
  if (isError(a) || isError(b)) return isError(a) && isError(b) && a.code === b.code;
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return exactText ? a === b : a.trim().toUpperCase() === b.trim().toUpperCase();
  }
  return a === b;
}

const TEXT_SHAPERS = /\b(TRIM|UPPER|LOWER|LEFT|RIGHT|CONCAT)\s*\(/i;

/** The reference formula builds or reshapes text: with &, or a text function. */
export const shapesText = (reference: string): boolean =>
  TEXT_SHAPERS.test(reference) || reference.replace(/"[^"]*"/g, '').includes('&');

/**
 * The same sheet with every typed-in piece of text made longer, with extra spaces and
 * other capitals, so a formula that shapes text has to work on text it has not seen.
 */
export function withOtherText(sheet: Sheet, targets: CellAddr | readonly CellAddr[], seed: number): Sheet {
  const skip = Array.isArray(targets) ? (targets as readonly CellAddr[]) : [targets as CellAddr];
  const copy = withOtherNumbers(sheet, targets, seed);
  sheet.filled().forEach((addr, i) => {
    if (skip.some((target) => sameCell(addr, target)) || sheet.isFormula(addr)) return;
    const value = sheet.getValue(addr);
    if (typeof value !== 'string' || value === '') return;
    copy.setRaw(addr, seed === 1 ? `${value}  Mx${i}` : ` q${i}  ${value}`);
  });
  return copy;
}

/**
 * The same sheet with every typed-in number swapped for a different one. A formula that
 * really uses the cells still agrees with the reference; one with the answer or a data
 * value typed into it does not.
 */
export function withOtherNumbers(sheet: Sheet, targets: CellAddr | readonly CellAddr[], seed: number): Sheet {
  const skip = Array.isArray(targets) ? (targets as readonly CellAddr[]) : [targets as CellAddr];
  const copy = sheet.clone();
  sheet.filled().forEach((addr, i) => {
    if (skip.some((target) => sameCell(addr, target)) || sheet.isFormula(addr)) return;
    const value = sheet.getValue(addr);
    if (typeof value !== 'number') return;
    copy.setRaw(addr, String(value * (seed + 2) + (i + 1) * (2 * seed + 3)));
  });
  return copy;
}

const HIDDEN_DATASETS = [1, 2];
const LOOKS_LIKE_FORMULA = /^\s*(?:[A-Za-z]+\s*\(|\$?[A-Za-z]{1,3}\$?\d+\s*[-+*/:^]|\d+(?:\.\d+)?\s*[-+*/^])/;

function checkOutcome(sheet: Sheet, cellName: string, reference: string): CheckOutcome {
  const cell = a1(cellName);
  const raw = sheet.getRaw(cell);
  if (raw.trim() === '') return fail('empty', `${cellName} is still empty. That's where the answer goes.`);

  const expected = sheet.preview(cell, reference);
  const actual = sheet.getValue(cell);
  const exact = shapesText(reference);

  if (!sheet.isFormula(cell)) {
    if (LOOKS_LIKE_FORMULA.test(raw)) {
      return fail('missing-equals', 'A formula has to start with =. Without it, what you typed is just text.');
    }
    if (valuesEqual(actual, expected)) {
      return fail(
        'typed-value',
        'Right answer, but typed in. Use a formula so it updates when the numbers change.',
      );
    }
    return fail('not-a-formula', `${cellName} needs a formula. Start with =.`);
  }

  if (!valuesEqual(actual, expected, exact)) {
    const specific = diagnose(raw, reference, sheet);
    if (specific) return { status: 'fail', ...specific };
    if (exact && typeof actual === 'string' && typeof expected === 'string') {
      const squash = (text: string) => text.replace(/ /g, '');
      if (squash(actual) === squash(expected)) return fail('wrong-value', `${cellName} shows “${actual}”. The letters are right: check the spaces.`);
      if (actual.toUpperCase() === expected.toUpperCase()) return fail('wrong-value', `${cellName} shows “${actual}”. The letters are right: check the capitals.`);
    }
    if (isError(actual)) return fail('error-value', `${cellName} shows ${actual.code}. ${explainError(actual)}`);
    return fail(
      'wrong-value',
      `${cellName} shows ${formatScalar(actual, sheet.getFormat(cell).numFmt)}, which isn't right yet. Check which cells your formula uses.`,
    );
  }

  for (const seed of HIDDEN_DATASETS) {
    const other = exact ? withOtherText(sheet, cell, seed) : withOtherNumbers(sheet, cell, seed);
    if (valuesEqual(other.getValue(cell), other.preview(cell, reference), exact)) continue;
    const specific = diagnose(raw, reference, sheet);
    if (specific) return { status: 'fail', ...specific };
    const ast = astOf(raw);
    const why =
      ast && hasNumberLiteral(ast)
        ? 'A number is typed into your formula: tap its cell instead.'
        : 'Check which cells your formula uses.';
    return fail('not-general', `Works for these numbers only. ${why}`);
  }
  return PASS;
}

/** The sheets to compare on: the one on screen, then the hidden ones with other numbers. */
const datasets = (sheet: Sheet, targets: readonly CellAddr[]): Sheet[] => [
  sheet,
  ...HIDDEN_DATASETS.map((seed) => withOtherNumbers(sheet, targets, seed)),
];

/** The learner has filled a formula over a block. Every cell must match the reference filled the same way. */
function checkFilled(sheet: Sheet, rangeText: string, reference: string): CheckOutcome {
  const area = rangeOf(rangeText);
  const cells = cellsInRange(area);
  const first = cells[0];
  const blank = cells.find((cell) => sheet.getRaw(cell).trim() === '');
  if (blank) {
    if (sameCell(blank, first)) return fail('empty', `${toA1(first)} is still empty. That's where the first formula goes.`);
    return fail(
      'not-filled',
      `${toA1(blank)} is still empty. Drag the corner of ${toA1(first)} to fill as far as ${toA1(cells[cells.length - 1])}.`,
    );
  }
  const head = checkOutcome(sheet, toA1(first), reference);
  if (head.status !== 'pass') return head;

  for (const data of datasets(sheet, cells)) {
    for (const cell of cells) {
      const wanted = shiftFormula(reference, cell.col - first.col, cell.row - first.row);
      if (!sheet.isFormula(cell)) {
        return fail('typed-value', `${toA1(cell)} has a typed-in value. Fill the formula into it instead.`);
      }
      if (valuesEqual(data.getValue(cell), data.preview(cell, wanted))) continue;
      const specific = diagnose(sheet.getRaw(cell), wanted, sheet);
      if (specific) return { status: 'fail', ...specific };
      return fail('wrong-value', `${toA1(cell)} isn't right yet. Check what its formula points at.`);
    }
  }
  return PASS;
}

/**
 * Whether a formula keeps working when it is filled, which is the only thing that
 * matters about `$`. The fill happens on a copy; the learner's sheet is not touched.
 */
function checkFills(sheet: Sheet, cellName: string, overText: string, reference: string): CheckOutcome {
  const head = checkOutcome(sheet, cellName, reference);
  if (head.status !== 'pass') return head;
  const first = a1(cellName);
  const mine = sheet.getRaw(first);
  const cells = cellsInRange(rangeOf(overText));
  for (const data of datasets(sheet, cells)) {
    const trial = data.clone();
    for (const cell of cells) trial.setRaw(cell, shiftFormula(mine, cell.col - first.col, cell.row - first.row));
    for (const cell of cells) {
      const wanted = shiftFormula(reference, cell.col - first.col, cell.row - first.row);
      if (valuesEqual(trial.getValue(cell), data.preview(cell, wanted))) continue;
      const sameApartFromDollars = canonical(mine) === canonical(reference);
      if (sameApartFromDollars) {
        return fail(
          'needs-absolute',
          `It works in ${cellName}, but filled into ${toA1(cell)} it points at the wrong cell. Lock the one that must not move with $.`,
        );
      }
      return fail('wrong-value', `It works in ${cellName} but not when it is filled into ${toA1(cell)}.`);
    }
  }
  return PASS;
}

const RANK = (v: Scalar): number =>
  v === null || v === '' ? 9 : typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : typeof v === 'boolean' ? 2 : 3;

function inOrder(a: Scalar, b: Scalar, descending: boolean): boolean {
  // Empty cells belong at the bottom whichever way the sort runs.
  if (RANK(a) === 9 || RANK(b) === 9) return RANK(b) === 9;
  if (RANK(a) !== RANK(b)) return descending ? RANK(a) > RANK(b) : RANK(a) < RANK(b);
  const x = typeof a === 'string' ? a.toUpperCase() : (a as number | boolean);
  const y = typeof b === 'string' ? b.toUpperCase() : (b as number | boolean);
  return descending ? x >= y : x <= y;
}

function describeFormat(bold: boolean | undefined, numFmt: string | undefined): string {
  const parts: string[] = [];
  if (bold !== undefined) parts.push(bold ? 'bold' : 'not bold');
  if (numFmt === 'currency') parts.push('shown as money');
  else if (numFmt === 'percent') parts.push('shown as a percentage');
  else if (numFmt === 'general') parts.push('shown as a plain number');
  return parts.join(' and ');
}

function runOne(check: Check, sheet: Sheet, view: CheckView | undefined): CheckOutcome {
  switch (check.type) {
    case 'outcome':
      return checkOutcome(sheet, check.cell, check.reference);
    case 'cellValue': {
      const actual = sheet.getValue(a1(check.cell));
      const wanted = parseLiteral(inputToRaw(check.equals)).value;
      if (valuesEqual(actual, wanted)) return PASS;
      if (sheet.getRaw(a1(check.cell)).trim() === '' && wanted !== null) return fail('empty', `${check.cell} is still empty.`);
      const shows = actual === null ? 'is empty' : `shows ${formatScalar(actual)}`;
      return fail('wrong-value', `${check.cell} ${shows}, which isn't right yet.`);
    }
    case 'cellIsFormula':
      return sheet.isFormula(a1(check.cell)) ? PASS : fail('not-a-formula', `${check.cell} needs a formula. Start with =.`);
    case 'formulaUses': {
      const ast = astOf(sheet.getRaw(a1(check.cell)));
      if (ast && usesFunction(ast, check.fn)) return PASS;
      return {
        status: 'soft',
        code: 'function-not-used',
        message: `Right answer. Now do it with ${check.fn.toUpperCase()}.`,
      };
    }
    case 'filledResults':
      return checkFilled(sheet, check.range, check.reference);
    case 'fillsCorrectly':
      return checkFills(sheet, check.cell, check.over, check.reference);
    case 'selectionEquals': {
      const wanted = rangeOf(check.range);
      if (view && sameRange(view.range, wanted)) return PASS;
      const have = view ? rangeToA1(view.range) : 'nothing';
      // When the task is to find one cell, naming it would hand over the answer after one
      // wrong tap. Say how near the pick was instead; the hints are there for more.
      if (view && sameCell(wanted.start, wanted.end) && sameCell(view.range.start, view.range.end)) {
        const near =
          view.range.start.col === wanted.start.col
            ? 'Right column, wrong row.'
            : view.range.start.row === wanted.start.row
              ? 'Right row, wrong column.'
              : 'That is not the one. Check the row and the column.';
        return fail('wrong-selection', `${have} is selected. ${near}`);
      }
      return fail('wrong-selection', `${have} is selected. This one needs ${rangeToA1(wanted)}.`);
    }
    case 'cellFormat': {
      const wrong = cellsInRange(rangeOf(check.range)).find((cell) => {
        const format = sheet.getFormat(cell);
        if (check.bold !== undefined && !!format.bold !== check.bold) return true;
        return check.numFmt !== undefined && (format.numFmt ?? 'general') !== check.numFmt;
      });
      if (!wrong) return PASS;
      return fail('wrong-format', `${toA1(wrong)} should be ${describeFormat(check.bold, check.numFmt)}.`);
    }
    case 'rangeSorted': {
      const cells = cellsInRange(rangeOf(check.range));
      for (let i = 1; i < cells.length; i++) {
        if (inOrder(sheet.getValue(cells[i - 1]), sheet.getValue(cells[i]), !!check.descending)) continue;
        const way = check.descending ? 'largest first' : 'smallest first';
        return fail('not-sorted', `${rangeToA1(rangeOf(check.range))} isn't in order yet (${way}).`);
      }
      return PASS;
    }
    case 'usedShortcut':
      if (view?.actions.includes(`combo:${check.id}`)) return PASS;
      return fail('shortcut-not-used', `Use the keys this time: ${comboText(check.id)}.`);
    case 'undid':
      if (view?.actions.includes('undo')) return PASS;
      return fail('not-undone', 'Nothing has been undone yet. Make the change first, then take it back with Undo.');
    case 'filtered':
      return checkFiltered(sheet, check.filter);
    case 'highlights':
      return checkHighlights(sheet, check.range, check.op, check.value, check.colour);
    case 'listOffers':
      return checkList(sheet, check.range, check.items);
    case 'chartOf':
      return checkChart(sheet, check.range, check.chartType);
    case 'pivotOf':
      return checkPivot(sheet, check.rows, check.values, check.fn ?? 'sum');
  }
}

// ---- the data tools: filter, highlight rules, lists, charts, pivot tables ------------

/** "row 4 (Pears)": a row named by its number and by what its first cell says. */
function rowName(sheet: Sheet, table: RangeAddr, row: number): string {
  const label = sheet.getDisplay({ col: table.start.col, row });
  return label ? `Row ${row + 1} (${label})` : `Row ${row + 1}`;
}

/** The rows on show must be exactly the ones the wanted filter shows. */
function checkFiltered(sheet: Sheet, wanted: AutoFilter): CheckOutcome {
  const table = rangeOf(wanted.table);
  const should = hiddenRows(wanted, sheet);
  const have = sheet.hiddenRows();
  if (should.size === 0 && have.size > 0) {
    return fail('wrong-filter', `${have.size === 1 ? 'One row is' : `${have.size} rows are`} still hidden. Clear the filter so every row shows again.`);
  }
  if (should.size > 0 && have.size === 0) {
    return fail('no-filter', 'Every row is still showing. Use the Filter button to show only the rows asked for.');
  }
  for (let row = table.start.row + 1; row <= table.end.row; row++) {
    if (should.has(row) === have.has(row)) continue;
    const name = rowName(sheet, table, row);
    return fail('wrong-filter', have.has(row) ? `${name} is hidden, but it should show. Check what the filter lets through.` : `${name} is still showing. Check what the filter lets through.`);
  }
  return PASS;
}

const COLOUR_NAME: Record<RuleColour, string> = { red: 'red', amber: 'amber', green: 'green' };

/** The coloured cells must be exactly the ones the wanted rule colours, in the wanted colour. */
function checkHighlights(sheet: Sheet, rangeText: string, op: Op, value: string, colour?: RuleColour): CheckOutcome {
  const { rules } = sheet.getExtras();
  const area = rangeOf(rangeText);
  if (rules.length === 0) return fail('no-rule', `Nothing is highlighted yet. Select ${rangeToA1(area)}, then use Highlight.`);
  const show = (addr: CellAddr) => formatScalar(sheet.getValue(addr), sheet.getFormat(addr).numFmt);
  for (const addr of cellsInRange(area)) {
    const want = passes(sheet.getValue(addr), op, value);
    const got = colourOf(rules, sheet, addr);
    if (want && !got) return fail('wrong-rule', `${toA1(addr)} shows ${show(addr)} and should be coloured. Check the sign and the value in your rule.`);
    if (!want && got) {
      const covering = rules.filter((rule) => inRange(addr, rangeOf(rule.range))).length;
      const fix = covering > 1 ? 'Undo the rule that coloured it, then make a new one.' : 'Check the sign and the value.';
      return fail('wrong-rule', `${toA1(addr)} is coloured, but ${show(addr)} doesn't fit the rule. ${fix}`);
    }
    if (want && colour && got !== colour) return fail('wrong-rule', `${toA1(addr)} is ${COLOUR_NAME[got!]}. This one asks for ${COLOUR_NAME[colour]}.`);
  }
  // A heading or a total caught by a rule that was meant for the numbers between them:
  // the same columns above or below a column of cells, the same rows beside a row of cells.
  const tall = area.end.row > area.start.row || area.end.col === area.start.col;
  const wide = area.end.col > area.start.col || area.end.row === area.start.row;
  for (let row = 0; row < sheet.rows; row++) {
    for (let col = 0; col < sheet.cols; col++) {
      const addr = { col, row };
      if (inRange(addr, area)) continue;
      const sameCols = col >= area.start.col && col <= area.end.col;
      const sameRows = row >= area.start.row && row <= area.end.row;
      if (!((tall && sameCols) || (wide && sameRows))) continue;
      if (colourOf(rules, sheet, addr)) return fail('wrong-rule', `${toA1(addr)} is coloured too. The rule should cover only ${rangeToA1(area)}.`);
    }
  }
  return PASS;
}

const sameItems = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((item, i) => sameText(item, b[i]));

/** Every cell of the range has a list, and the list offers exactly the wanted entries. */
function checkList(sheet: Sheet, rangeText: string, items: readonly string[]): CheckOutcome {
  const { validations } = sheet.getExtras();
  const area = rangeOf(rangeText);
  const cells = cellsInRange(area);
  if (validations.length === 0) return fail('no-list', `${rangeToA1(area)} has no drop-down list yet. Select those cells, then use Drop-down list.`);
  for (const addr of cells) {
    const list = validationAt(validations, addr);
    if (!list) return fail('no-list', `${toA1(addr)} has no list. The list should cover all of ${rangeToA1(area)}.`);
    const offers = listItems(list, sheet);
    if (offers.length === 0) return fail('wrong-list', `The list on ${toA1(addr)} is empty. Point it at the cells that hold the entries.`);
    if (!sameItems(offers, items)) return fail('wrong-list', `The list on ${toA1(addr)} offers ${offers.join(', ')}. It should offer ${items.join(', ')}.`);
  }
  return PASS;
}

const CHART_NAME: Record<ChartType, string> = { column: 'column', bar: 'bar', line: 'line', pie: 'pie' };

/** A chart drawn from exactly the wanted cells, of the wanted kind. */
function checkChart(sheet: Sheet, rangeText: string, type?: ChartType): CheckOutcome {
  const { charts } = sheet.getExtras();
  const wanted = rangeOf(rangeText);
  if (charts.length === 0) return fail('no-chart', 'No chart yet. Select the labels and their numbers, then press Chart.');
  const match = charts.find((chart) => sameRange(rangeOf(chart.range), wanted));
  if (!match) {
    const last = charts[charts.length - 1];
    return fail('wrong-chart', `The chart is drawn from ${last.range}. This one should be drawn from ${rangeToA1(wanted)}.`);
  }
  if (type && match.type !== type) return fail('wrong-chart', `That is a ${CHART_NAME[match.type]} chart. This one asks for a ${CHART_NAME[type]} chart.`);
  return PASS;
}

const FN_NAME: Record<PivotFn, string> = { sum: 'total', count: 'count', average: 'average' };

/** A pivot table grouped and summarised as wanted, and showing what the table holds right now. */
function checkPivot(sheet: Sheet, rows: string, values: string, fn: PivotFn): CheckOutcome {
  const { pivots } = sheet.getExtras();
  if (pivots.length === 0) return fail('no-pivot', 'No pivot table yet. Tap a cell in the table, then press Pivot.');
  const match = pivots.find((p) => sameText(p.rows, rows) && sameText(p.values, values) && p.fn === fn);
  if (!match) {
    const p = pivots[pivots.length - 1];
    if (!sameText(p.rows, rows)) return fail('wrong-pivot', `The pivot table has one line per ${p.rows}. This one needs one line per ${rows}.`);
    if (!sameText(p.values, values)) return fail('wrong-pivot', `It summarises ${p.values}. This one is about ${values}.`);
    return fail('wrong-pivot', `It works out the ${FN_NAME[p.fn]}. This one needs the ${FN_NAME[fn]}.`);
  }
  const result = computePivot(match, sheet);
  if (!result) return fail('wrong-pivot', 'The pivot table points at headings the table no longer has.');
  for (const [key, text] of Object.entries(pivotCells(match, result))) {
    const addr = a1(key);
    if (!sheet.inBounds(addr)) continue;
    if (valuesEqual(sheet.getValue(addr), parseLiteral(text).value)) continue;
    return fail('stale-pivot', 'The pivot table is out of date: the table changed after it was made. Press Refresh.');
  }
  return PASS;
}

/**
 * Runs an exercise's checks against the learner's sheet. A real mistake wins over a
 * "right answer, wrong way" result, and the first real mistake is the one reported.
 */
export function runChecks(checks: Check[], sheet: Sheet, view?: CheckView): CheckOutcome {
  let soft: CheckOutcome | null = null;
  for (const check of checks) {
    const outcome = runOne(check, sheet, view);
    if (outcome.status === 'fail') return outcome;
    if (outcome.status === 'soft' && !soft) soft = outcome;
  }
  return soft ?? PASS;
}

/** Runs the checks against everything a controller holds: cells, selection and shortcuts pressed. */
export function checkController(checks: Check[], controller: SheetController): CheckOutcome {
  return runChecks(checks, controller.sheet, {
    range: controller.getState().range,
    actions: controller.actions(),
  });
}
