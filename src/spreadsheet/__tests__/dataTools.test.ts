/** @jest-environment node */
import { a1, type SheetSpec } from '@/engine';
import { checkController } from '@/lessons/checks';
import type { Check } from '@/lessons/types';

import { SheetController } from '../controller';

/** The stall's sales log: a few days of produce and kilograms. */
const log: SheetSpec = {
  cols: 3,
  rows: 7,
  grid: [
    ['Day', 'Produce', 'Kg'],
    ['Mon', 'Apples', 40],
    ['Mon', 'Pears', 12],
    ['Tue', 'Apples', 35],
    ['Tue', 'Carrots', 50],
    ['Wed', 'Pears', 18],
  ],
  formats: { 'A1:C1': { bold: true } },
};

const make = (spec: SheetSpec = log, select = 'A1') => new SheetController(spec, select);
const value = (c: SheetController, cell: string) => c.sheet.getValue(a1(cell));
const hidden = (c: SheetController) => [...c.sheet.hiddenRows()].sort();
const check = (c: SheetController, ...checks: Check[]) => checkController(checks, c);

describe('the filter', () => {
  it('opens on the table around the cell with every value ticked, and shows only the ticked ones once applied', () => {
    const c = make(log, 'B2');
    c.openTool('filter');
    const builder = c.getState().builder!;
    expect(builder.kind).toBe('filter');
    expect(builder.range).toBe('A1:C6');
    expect(builder.picks.column).toBe('B');
    expect(builder.ticked).toEqual(['Apples', 'Pears', 'Carrots']);
    // Turning the filter on puts the buttons on the headings straight away.
    expect(c.sheet.getExtras().autofilter).toEqual({ table: 'A1:C6' });

    c.choose('values', 'Pears');
    c.choose('values', 'Carrots');
    expect(c.applyBuilder()).toBe(true);
    expect(c.getState().builder).toBeNull();
    // Rows are 0-based inside the engine: rows 3 (Pears), 5 (Carrots) and 6 (Pears) are hidden.
    expect(hidden(c)).toEqual([2, 4, 5]);
    expect(c.sheet.getExtras().autofilter).toEqual({ table: 'A1:C6', col: 'B', show: ['Apples'] });
    expect(check(c, { type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Apples'] } })).toEqual({ status: 'pass' });
  });

  it('filters on a condition too, and the check accepts any filter that shows the same rows', () => {
    const c = make(log, 'C2');
    c.openTool('filter');
    c.choose('op', '>');
    expect(c.applyBuilder()).toBe(false);
    expect(c.getState().builder?.error).toMatch(/number/);
    c.builderKey('3');
    c.builderKey('0');
    expect(c.applyBuilder()).toBe(true);
    expect(hidden(c)).toEqual([2, 5]);
    // The lesson asked for ">= 35"; "> 30" leaves the same rows showing, so it passes.
    expect(check(c, { type: 'filtered', filter: { table: 'A1:C6', col: 'C', op: '>=', value: '35' } })).toEqual({ status: 'pass' });
  });

  it('says which row is wrong, and knows the difference between no filter and the wrong one', () => {
    const wanted: Check = { type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Pears'] } };
    const c = make(log, 'B2');
    expect(check(c, wanted)).toMatchObject({ status: 'fail', code: 'no-filter' });
    c.openTool('filter');
    c.choose('values', 'Apples');
    c.applyBuilder();
    expect(check(c, wanted)).toMatchObject({ status: 'fail', code: 'wrong-filter', message: expect.stringContaining('Row 5 (Tue) is still showing') });
  });

  it('can be cleared, which Undo takes back, and SUBTOTAL leaves hidden rows out', () => {
    const c = make({ ...log, cells: { C7: '=SUBTOTAL(9,C2:C6)' } }, 'B2');
    expect(value(c, 'C7')).toBe(155);
    c.openTool('filter');
    c.choose('values', 'Apples');
    c.choose('values', 'Carrots');
    c.applyBuilder();
    expect(value(c, 'C7')).toBe(30);
    c.clearFilter();
    expect(hidden(c)).toEqual([]);
    expect(value(c, 'C7')).toBe(155);
    expect(check(c, { type: 'filtered', filter: { table: 'A1:C6' } })).toEqual({ status: 'pass' });
    expect(c.undo()).toBe(true);
    expect(hidden(c)).toEqual([1, 3, 4]);
    expect(check(c, { type: 'filtered', filter: { table: 'A1:C6' } })).toMatchObject({ status: 'fail', code: 'wrong-filter' });
  });

  it('is kept when the exercise is saved and restored', () => {
    const c = make(log, 'B2');
    c.openTool('filter');
    c.choose('values', 'Apples');
    c.applyBuilder();
    const saved = JSON.parse(JSON.stringify(c.capture()));
    const again = make(log, 'A1');
    again.restore(saved);
    expect(hidden(again)).toEqual([1, 3]);
  });
});

describe('highlight rules', () => {
  it('colours the cells that fit the rule, and the check wants exactly those cells', () => {
    const c = make(log, 'C2');
    c.selectRange('C2:C6');
    c.openTool('highlight');
    expect(c.getState().builder).toMatchObject({ kind: 'highlight', range: 'C2:C6', field: 'op' });
    c.choose('op', '>');
    c.builderKey('3');
    c.builderKey('0');
    c.choose('colour', 'green');
    expect(c.applyBuilder()).toBe(true);
    expect(c.sheet.getExtras().rules).toEqual([{ range: 'C2:C6', op: '>', value: '30', colour: 'green' }]);
    expect(check(c, { type: 'highlights', range: 'C2:C6', op: '>', value: '30', colour: 'green' })).toEqual({ status: 'pass' });
    expect(check(c, { type: 'highlights', range: 'C2:C6', op: '>', value: '30', colour: 'red' })).toMatchObject({ status: 'fail', code: 'wrong-rule', message: expect.stringContaining('green') });
    expect(check(c, { type: 'highlights', range: 'C2:C6', op: '<', value: '30' })).toMatchObject({ status: 'fail', code: 'wrong-rule' });
  });

  it('catches a rule that took the total row in as well, and leaves a text heading alone as Excel does', () => {
    const c = make({ ...log, cells: { C7: '=SUM(C2:C6)' } }, 'C1');
    c.selectRange('C1:C7');
    c.openTool('highlight');
    c.choose('op', '>');
    c.builderKey('3');
    c.builderKey('0');
    c.applyBuilder();
    expect(check(c, { type: 'highlights', range: 'C2:C6', op: '>', value: '30' })).toMatchObject({ status: 'fail', message: expect.stringContaining('C7 is coloured too') });
    // "Kg" is text, so a rule about numbers never colours it.
    expect(check(c, { type: 'highlights', range: 'C2:C7', op: '>', value: '30' })).toEqual({ status: 'pass' });
  });

  it('offers the words in the range when the rule is about text', () => {
    const c = make(log, 'B2');
    c.selectRange('B2:B6');
    c.openTool('highlight');
    c.choose('op', '=');
    c.choose('value', 'Pears');
    c.choose('colour', 'amber');
    c.applyBuilder();
    expect(check(c, { type: 'highlights', range: 'B2:B6', op: '=', value: 'pears' })).toEqual({ status: 'pass' });
    expect(check(make(log), { type: 'highlights', range: 'B2:B6', op: '=', value: 'Pears' })).toMatchObject({ status: 'fail', code: 'no-rule' });
  });
});

describe('drop-down lists', () => {
  const sheet: SheetSpec = {
    cols: 4,
    rows: 5,
    grid: [['Bin', 'Grade', null, 'Grades'], ['Bin 1', null, null, 'Top'], ['Bin 2', null, null, 'Good'], ['Bin 3', null, null, 'Jam']],
  };

  it('is made by selecting the cells and tapping the cells that hold the entries', () => {
    const c = make(sheet, 'B2');
    c.selectRange('B2:B4');
    c.openTool('validate');
    expect(c.getState().builder).toMatchObject({ kind: 'validate', field: 'source' });
    // While the source is being chosen, a drag on the sheet chooses it instead of moving the selection.
    c.drag(a1('D2'), a1('D4'));
    expect(c.getState().builder?.picks.source).toBe('D2:D4');
    expect(c.applyBuilder()).toBe(true);
    expect(c.sheet.getExtras().validations).toEqual([{ range: 'B2:B4', source: 'D2:D4' }]);
    expect(check(c, { type: 'listOffers', range: 'B2:B4', items: ['Top', 'Good', 'Jam'] })).toEqual({ status: 'pass' });
    expect(check(c, { type: 'listOffers', range: 'B2:B5', items: ['Top', 'Good', 'Jam'] })).toMatchObject({ status: 'fail', code: 'no-list', message: expect.stringContaining('B5 has no list') });
    expect(check(c, { type: 'listOffers', range: 'B2:B4', items: ['Top', 'Good'] })).toMatchObject({ status: 'fail', code: 'wrong-list' });
  });

  it('opens on a second tap, writes the entry chosen, and refuses anything not on the list', () => {
    const c = make({ ...sheet, validations: [{ range: 'B2:B4', source: 'D2:D4' }] }, 'A1');
    c.tapCell(a1('B2'));
    c.tapCell(a1('B2'));
    expect(c.getState().builder).toMatchObject({ kind: 'dropdown', range: 'B2' });
    expect(c.dropdownItems()).toEqual(['Top', 'Good', 'Jam']);
    c.choose('item', 'Good');
    expect(value(c, 'B2')).toBe('Good');
    expect(c.getState().builder).toBeNull();

    c.tapCell(a1('B3'));
    c.pressChip('Rotten');
    c.pressKey('enter');
    expect(c.getState().editing?.error).toMatch(/isn't on this cell's list/);
    expect(value(c, 'B3')).toBeNull();
    while (c.getState().editing?.text) c.pressKey('backspace');
    c.pressChip('jam');
    c.pressKey('enter');
    expect(value(c, 'B3')).toBe('jam');
  });
});

describe('charts', () => {
  it('is drawn from the selected block, and another on the same block replaces it', () => {
    const c = make(log, 'A1');
    c.selectRange('B1:C3');
    c.openTool('chart');
    c.choose('type', 'bar');
    expect(c.applyBuilder()).toBe(true);
    expect(c.sheet.getExtras().charts).toEqual([{ type: 'bar', range: 'B1:C3' }]);
    expect(check(c, { type: 'chartOf', range: 'B1:C3', chartType: 'bar' })).toEqual({ status: 'pass' });
    expect(check(c, { type: 'chartOf', range: 'B1:C3', chartType: 'pie' })).toMatchObject({ status: 'fail', code: 'wrong-chart', message: expect.stringContaining('bar chart') });
    expect(check(c, { type: 'chartOf', range: 'B1:C6' })).toMatchObject({ status: 'fail', code: 'wrong-chart', message: expect.stringContaining('drawn from B1:C3') });
    c.selectRange('B1:C3');
    c.openTool('chart');
    c.choose('type', 'pie');
    c.applyBuilder();
    expect(c.sheet.getExtras().charts).toEqual([{ type: 'pie', range: 'B1:C3' }]);
  });

  it('needs labels and numbers: one column or one row is not enough', () => {
    const c = make(log, 'C2');
    c.selectRange('C2:C6');
    c.openTool('chart');
    expect(c.applyBuilder()).toBe(false);
    expect(c.getState().builder?.error).toMatch(/two columns/);
    expect(check(c, { type: 'chartOf', range: 'B1:C6' })).toMatchObject({ status: 'fail', code: 'no-chart' });
  });
});

describe('pivot tables', () => {
  it('writes a summary beside the table: one line per value, then a grand total', () => {
    const c = make({ ...log, cols: 6 }, 'A2');
    c.openTool('pivot');
    expect(c.getState().builder).toMatchObject({ kind: 'pivot', range: 'A1:C6', picks: { rows: 'Day', field: 'Kg', fn: 'sum' } });
    c.choose('rows', 'Produce');
    expect(c.applyBuilder()).toBe(true);
    expect(c.sheet.getExtras().pivots).toEqual([{ table: 'A1:C6', rows: 'Produce', values: 'Kg', fn: 'sum', at: 'E1' }]);
    expect(value(c, 'E1')).toBe('Produce');
    expect(value(c, 'F1')).toBe('Sum of Kg');
    expect([value(c, 'E2'), value(c, 'F2')]).toEqual(['Apples', 75]);
    expect([value(c, 'E3'), value(c, 'F3')]).toEqual(['Carrots', 50]);
    expect([value(c, 'E4'), value(c, 'F4')]).toEqual(['Pears', 30]);
    expect([value(c, 'E5'), value(c, 'F5')]).toEqual(['Grand Total', 155]);
    expect(c.sheet.getFormat(a1('E1')).bold).toBe(true);
    expect(c.sheet.getFormat(a1('E5')).bold).toBe(true);
    expect(check(c, { type: 'pivotOf', rows: 'Produce', values: 'Kg' })).toEqual({ status: 'pass' });
    expect(check(c, { type: 'pivotOf', rows: 'Day', values: 'Kg' })).toMatchObject({ status: 'fail', code: 'wrong-pivot', message: expect.stringContaining('one line per Day') });
    expect(check(c, { type: 'pivotOf', rows: 'Produce', values: 'Kg', fn: 'average' })).toMatchObject({ status: 'fail', code: 'wrong-pivot', message: expect.stringContaining('average') });
  });

  it('goes stale when the table changes, until Refresh', () => {
    const c = make({ ...log, cols: 6 }, 'A2');
    c.openTool('pivot');
    c.choose('rows', 'Produce');
    c.applyBuilder();
    c.tapCell(a1('C2'));
    c.pressChip('60');
    c.pressKey('enter');
    expect(value(c, 'F2')).toBe(75);
    const wanted: Check = { type: 'pivotOf', rows: 'Produce', values: 'Kg' };
    expect(check(c, wanted)).toMatchObject({ status: 'fail', code: 'stale-pivot' });
    c.refreshPivots();
    expect(value(c, 'F2')).toBe(95);
    expect(value(c, 'F5')).toBe(175);
    expect(check(c, wanted)).toEqual({ status: 'pass' });
    expect(c.actions()).toContain('refresh');
  });

  it('can count and average as well as add up', () => {
    const c = make({ ...log, cols: 6 }, 'A2');
    c.openTool('pivot');
    c.choose('rows', 'Produce');
    c.choose('fn', 'count');
    c.applyBuilder();
    expect(value(c, 'F1')).toBe('Count of Kg');
    expect([value(c, 'F2'), value(c, 'F3'), value(c, 'F4'), value(c, 'F5')]).toEqual([2, 1, 2, 5]);
    c.undo();
    expect(c.sheet.getExtras().pivots).toEqual([]);
    expect(value(c, 'E1')).toBeNull();
  });
});
