/** @jest-environment node */
import { a1, type SheetSpec } from '@/engine';
import { typing } from '@/content/excel/build';
import { applyScript } from '@/lessons/script';

import { SheetController, type KeyId } from '../controller';

const book: SheetSpec = {
  name: 'Summary',
  cols: 3,
  rows: 3,
  grid: [['Week', 'Kg'], ['One'], ['Two']],
  tabs: [
    { name: 'Week1', cols: 2, rows: 3, grid: [['Crop', 'Kg'], ['Apples', 40], ['Pears', 20]] },
    { name: 'Week 2', cols: 2, rows: 3, grid: [['Crop', 'Kg'], ['Apples', 30], ['Pears', 25]] },
  ],
};

const keys = (c: SheetController, ...ks: KeyId[]) => ks.forEach((k) => c.pressKey(k));
const text = (c: SheetController) => c.getState().editing?.text;
const tab = (c: SheetController, name: string) => c.showTab(c.tabNames().indexOf(name));

describe('sheet tabs', () => {
  it('lists the tabs, the exercise sheet first', () => {
    expect(new SheetController(book).tabNames()).toEqual(['Summary', 'Week1', 'Week 2']);
  });

  it('shows another sheet, and back', () => {
    const c = new SheetController(book, 'B2');
    tab(c, 'Week1');
    expect(c.sheet.name).toBe('Week1');
    expect(c.getState().selection).toEqual(a1('A1'));
    tab(c, 'Summary');
    expect(c.sheet.name).toBe('Summary');
  });

  it('points at a cell on another sheet mid-formula, then goes back on Enter', () => {
    const c = new SheetController(book, 'B2');
    keys(c, '=');
    tab(c, 'Week1');
    c.tapCell(a1('B2'));
    expect(text(c)).toBe('=Week1!B2');
    c.tapCell(a1('B3'));
    expect(text(c)).toBe('=Week1!B3');
    keys(c, '+');
    tab(c, 'Week 2');
    c.tapCell(a1('B3'));
    expect(text(c)).toBe("=Week1!B3+'Week 2'!B3");
    keys(c, 'enter');
    expect(c.sheet.name).toBe('Summary');
    expect(c.main.getRaw(a1('B2'))).toBe("=Week1!B3+'Week 2'!B3");
    expect(c.main.getValue(a1('B2'))).toBe(20 + 25);
    expect(c.tabNames().map((n) => c.main.tab(n)?.getRaw(a1('B2')))).toEqual(["=Week1!B3+'Week 2'!B3", '40', '30']);
  });

  it('drags a range on another sheet, and types one with the colon key', () => {
    const c = new SheetController(book, 'B2');
    c.pressChip('SUM');
    tab(c, 'Week 2');
    c.drag(a1('B2'), a1('B3'));
    expect(text(c)).toBe("=SUM('Week 2'!B2:B3");
    keys(c, ',');
    tab(c, 'Week1');
    c.tapCell(a1('B2'));
    keys(c, ':');
    c.tapCell(a1('B3'));
    expect(text(c)).toBe("=SUM('Week 2'!B2:B3,Week1!B2:B3");
    keys(c, 'enter');
    expect(c.main.getValue(a1('B2'))).toBe(115);
  });

  it('takes a reference on another sheet out with one backspace', () => {
    const c = new SheetController(book, 'B2');
    keys(c, '=', '1', '+');
    tab(c, 'Week 2');
    c.tapCell(a1('B3'));
    keys(c, 'backspace');
    expect(text(c)).toBe('=1+');
  });

  it('finishes a value before showing another sheet', () => {
    const c = new SheetController(book, 'B2');
    keys(c, '5');
    tab(c, 'Week1');
    expect(c.main.getRaw(a1('B2'))).toBe('5');
    expect(c.getState().editing).toBeNull();
    expect(c.sheet.name).toBe('Week1');
  });

  it('can type on another sheet, and Undo puts it back', () => {
    const c = new SheetController(book, 'B2');
    tab(c, 'Week1');
    c.tapCell(a1('B2'));
    keys(c, '9', 'enter');
    expect(c.sheet.getRaw(a1('B2'))).toBe('9');
    tab(c, 'Summary');
    c.undo();
    expect(c.sheet.name).toBe('Week1');
    expect(c.sheet.getRaw(a1('B2'))).toBe('40');
  });

  it('keeps changes on other sheets through capture and restore', () => {
    const c = new SheetController(book, 'B2');
    tab(c, 'Week1');
    c.tapCell(a1('B2'));
    keys(c, '9', 'enter');
    const saved = c.capture();
    expect(saved.tabs).toEqual({ Week1: { B2: '9' } });
    const again = new SheetController(book, 'B2');
    again.restore(saved);
    expect(again.main.tab('Week1')?.getRaw(a1('B2'))).toBe('9');
    expect(again.sheet.name).toBe('Summary');
  });

  it('cancels back to the sheet being typed in', () => {
    const c = new SheetController(book, 'B2');
    keys(c, '=');
    tab(c, 'Week1');
    c.cancel();
    expect(c.sheet.name).toBe('Summary');
  });

  it('plays a worked solution that taps tabs', () => {
    const c = new SheetController(book, 'A1');
    applyScript(c, typing('B2', "=SUM(Week1!B2:B3)+'Week 2'!B2+B3", { home: 'Summary' }));
    expect(c.main.getRaw(a1('B2'))).toBe("=SUM(Week1!B2:B3)+'Week 2'!B2+B3");
    expect(c.sheet.name).toBe('Summary');
  });

  it('writes tab taps into a worked solution', () => {
    const steps = typing('B2', "=Week1!B2+'Week 2'!B2");
    expect(steps.filter((s) => 'sheet' in s).map((s) => ('sheet' in s ? s.sheet : ''))).toEqual(['Week1', 'Week 2']);
  });
});
