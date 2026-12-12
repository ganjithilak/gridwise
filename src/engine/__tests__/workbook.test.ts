/** @jest-environment node */
import { a1, checkFormula, parseBody, printNode, scanRefs, sheetPrefix, shiftFormula, Sheet, tokenize, type SheetSpec } from '../index';

// A workbook: a Summary sheet in front, with two weeks of takings behind it.
const week = (name: string, kg: number[]): SheetSpec & { name: string } => ({
  name,
  cols: 2,
  rows: kg.length + 2,
  grid: [['Crop', 'Kg'], ...kg.map((n, i) => [`Crop ${i + 1}`, n]), ['Total', `=SUM(B2:B${kg.length + 1})`]],
});
const book: SheetSpec = {
  name: 'Summary',
  cols: 3,
  rows: 4,
  grid: [['Week', 'Kg'], ['One'], ['Two'], ['Both']],
  tabs: [week('Week1', [10, 20, 30]), week('Week 2', [5, 15, 25]), { name: 'Prices', cols: 2, rows: 3, grid: [['Crop', 'Price'], ['Apples', 4], ['Pears', 6]] }],
};

const value = (sheet: Sheet, cell: string, formula: string) => {
  sheet.setRaw(a1(cell), formula);
  return sheet.getValue(a1(cell));
};

describe('formulas that reach another sheet', () => {
  it('reads one cell from another sheet', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'B2', '=Week1!B5')).toBe(60);
  });

  it('reads a sheet whose name needs quotes', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'B3', "='Week 2'!B5")).toBe(45);
  });

  it('ignores the case of the sheet name', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'B2', '=week1!b5')).toBe(60);
  });

  it('adds up a range on another sheet', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'B2', '=SUM(Week1!B2:B4)')).toBe(60);
  });

  it('mixes cells of several sheets', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'B4', "=Week1!B5+'Week 2'!B5")).toBe(105);
  });

  it('looks up in a table on another sheet', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'C2', '=VLOOKUP("Pears",Prices!A2:B3,2,FALSE)')).toBe(6);
  });

  it('matches and adds on another sheet with SUMIF, AVERAGEIF and SUMIFS', () => {
    const s = Sheet.fromSpec(book);
    expect(value(s, 'C2', '=SUMIF(Week1!B2:B4,">15",Week1!B2:B4)')).toBe(50);
    expect(value(s, 'C2', '=SUMIF(Prices!A2:A3,"Pears",Prices!B2:B3)')).toBe(6);
    expect(value(s, 'C2', '=AVERAGEIF(Week1!B2:B4,">15")')).toBe(25);
    expect(value(s, 'C2', '=SUMIFS(Week1!B2:B4,Week1!A2:A4,"Crop 2")')).toBe(20);
  });

  it('gives #REF! for a sheet that is not there', () => {
    const s = Sheet.fromSpec(book);
    const v = value(s, 'B2', '=Week9!B5');
    expect(v).toMatchObject({ code: '#REF!' });
    expect(value(s, 'B2', '=SUM(Week9!B2:B4)')).toMatchObject({ code: '#REF!' });
  });

  it('updates when a cell on the other sheet changes', () => {
    const s = Sheet.fromSpec(book);
    value(s, 'B2', '=Week1!B5');
    const week1 = s.tab('Week1') as Sheet;
    week1.setRaw(a1('B2'), '100');
    expect(s.getValue(a1('B2'))).toBe(150);
  });

  it('stops a loop that runs through two sheets', () => {
    const s = Sheet.fromSpec(book);
    const week1 = s.tab('Week1') as Sheet;
    week1.setRaw(a1('B2'), '=Summary!B2');
    expect(value(s, 'B2', '=Week1!B5')).toMatchObject({ code: '#REF!' });
  });

  it('keeps the workbook together in a copy, and leaves the original alone', () => {
    const s = Sheet.fromSpec(book);
    value(s, 'B2', '=Week1!B5');
    const copy = s.clone();
    (copy.tab('Week1') as Sheet).setRaw(a1('B2'), '0');
    expect(copy.getValue(a1('B2'))).toBe(50);
    expect(s.getValue(a1('B2'))).toBe(60);
    expect(copy.tabs().map((t) => t.name)).toEqual(['Summary', 'Week1', 'Week 2', 'Prices']);
  });

  it('lists the tabs in order', () => {
    expect(Sheet.fromSpec(book).tabs().map((t) => t.name)).toEqual(['Summary', 'Week1', 'Week 2', 'Prices']);
    expect(Sheet.fromSpec({ cols: 1, rows: 1 }).tabs().map((t) => t.name)).toEqual(['Sheet1']);
  });
});

describe('writing sheet names', () => {
  it('tokenises a plain and a quoted sheet name', () => {
    expect(tokenize("Week1!B2+'Week 2'!B2:B4").map((t) => `${t.type}:${t.text}`)).toEqual([
      'sheet:Week1!',
      'ref:B2',
      'op:+',
      "sheet:'Week 2'!",
      'ref:B2',
      'colon::',
      'ref:B4',
    ]);
  });

  it('prints sheet names the same way whatever their case', () => {
    expect(printNode(parseBody('sum(week1!b2:b4)'))).toBe('SUM(WEEK1!B2:B4)');
    expect(printNode(parseBody("'week 2'!b5"))).toBe("'WEEK 2'!B5");
  });

  it('quotes names that need it', () => {
    expect(sheetPrefix('Prices')).toBe('Prices!');
    expect(sheetPrefix('Week 2')).toBe("'Week 2'!");
    expect(sheetPrefix('2026')).toBe("'2026'!");
    expect(sheetPrefix('AB1')).toBe("'AB1'!");
    expect(sheetPrefix("Ana's")).toBe("'Ana''s'!");
  });

  it('finds the sheet in front of a reference', () => {
    const spans = scanRefs("=Week1!B2+'Week 2'!C3:C4+D5");
    expect(spans.map((s) => [s.text, s.sheet ?? null])).toEqual([
      ['B2', 'Week1'],
      ['C3:C4', 'Week 2'],
      ['D5', null],
    ]);
  });

  it('moves references on other sheets when a formula is filled', () => {
    expect(shiftFormula('=Week1!B2*2', 0, 1)).toBe('=Week1!B3*2');
  });

  it('explains a sheet name with nothing after it', () => {
    const check = checkFormula('=Week1!+1');
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.message).toContain('Week1!B2');
  });

  it('explains a quoted name without its closing quote', () => {
    const check = checkFormula("='Week 2!B2");
    expect(check.ok).toBe(false);
  });
});
