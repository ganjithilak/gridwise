/** @jest-environment node */
import { a1, arityProblem, checkFormula, dateToSerial, formatDate, functionNames, isError, Sheet, type Scalar, type SheetSpec } from '../index';

/**
 * Most functions are checked against real Excel in parity.test.ts. This file covers what
 * Excel can't be the answer key for: XLOOKUP (the Excel that built the workbook is too
 * old to have it) and TODAY (Excel would give the real date, not the fixed one).
 */

const shop: SheetSpec = {
  cols: 7,
  rows: 9,
  grid: [
    ['Code', 'Product', 'Price', 'Stock', 'Score', 'Grade'],
    ['A1x', 'Pen', 1.5, 200, 0, 'F'],
    ['B2y', 'Notebook', 4.25, 35, 50, 'D'],
    ['C3z', 'Stapler', 12, 0, 60, 'C'],
    ['D4w', 'Lamp', 30, 12, 70, 'B'],
    ['E5v', 'Desk', 150, 3, 85, 'A'],
    [],
    ['B2y', 'pen', null, 35],
  ],
};

function calc(formula: string, spec: SheetSpec = shop): number | string | boolean | null {
  const sheet = Sheet.fromSpec(spec);
  sheet.setRaw(a1('G1'), formula);
  const value: Scalar = sheet.getValue(a1('G1'));
  return isError(value) ? value.code : value;
}

describe('the function library', () => {
  it('has the 24 functions of version 1, SUBTOTAL, and the -IFS family', () => {
    expect(functionNames()).toEqual(
      [
        'AND', 'AVERAGE', 'CONCAT', 'COUNT', 'COUNTA', 'COUNTIF', 'IF', 'IFERROR', 'LEFT', 'LEN', 'LOWER', 'MAX',
        'MIN', 'NOT', 'OR', 'RIGHT', 'ROUND', 'SUBTOTAL', 'SUM', 'SUMIF', 'TODAY', 'TRIM', 'UPPER', 'VLOOKUP', 'XLOOKUP',
        'AVERAGEIF', 'AVERAGEIFS', 'COUNTIFS', 'MAXIFS', 'MINIFS', 'SUMIFS', 'IFS', 'INDEX', 'MATCH',
        'DATE', 'DAY', 'EDATE', 'EOMONTH', 'MONTH', 'NETWORKDAYS', 'PROPER', 'ROUNDDOWN', 'ROUNDUP', 'WEEKDAY', 'YEAR',
        'COUNTBLANK', 'FIND', 'IFNA', 'ISBLANK', 'ISERROR', 'ISNA', 'ISNUMBER', 'ISTEXT', 'MID', 'SEARCH', 'SUBSTITUTE',
        'TEXT', 'TEXTAFTER', 'TEXTBEFORE', 'VALUE',
      ].sort(),
    );
  });

  it('says what is wrong when a function is given too few or too many inputs', () => {
    expect(arityProblem('IF', 1)).toBe('IF needs 2 to 3 inputs: IF(test, value_if_true, [value_if_false])');
    expect(arityProblem('ROUND', 1)).toBe('ROUND needs exactly 2 inputs: ROUND(number, digits)');
    expect(arityProblem('TODAY', 1)).toBe('TODAY takes nothing inside its brackets: TODAY()');
    expect(arityProblem('SUM', 3)).toBeNull();
    expect(checkFormula('=IF(B2>1)')).toMatchObject({ ok: false });
    expect(checkFormula('=TODAY()')).toMatchObject({ ok: true });
  });
});

describe('XLOOKUP, as Microsoft documents it', () => {
  it('finds an exact match and returns the value beside it', () => {
    expect(calc('=XLOOKUP("Lamp",B2:B6,C2:C6)')).toBe(30);
    expect(calc('=XLOOKUP("D4w",A2:A6,D2:D6)')).toBe(12);
    expect(calc('=XLOOKUP(12,C2:C6,B2:B6)')).toBe('Stapler');
  });

  it('ignores case, and can look to the left', () => {
    expect(calc('=XLOOKUP("lamp",B2:B6,C2:C6)')).toBe(30);
    expect(calc('=XLOOKUP("Pen",B2:B6,A2:A6)')).toBe('A1x');
  });

  it('is exact unless told otherwise, so a near miss is #N/A', () => {
    expect(calc('=XLOOKUP(65,E2:E6,F2:F6)')).toBe('#N/A');
    expect(calc('=XLOOKUP("Chair",B2:B6,C2:C6)')).toBe('#N/A');
  });

  it('uses the fourth input when nothing is found', () => {
    expect(calc('=XLOOKUP("Chair",B2:B6,C2:C6,"none")')).toBe('none');
    expect(calc('=XLOOKUP("Chair",B2:B6,C2:C6,0)')).toBe(0);
  });

  it('can take the next smaller or next larger value', () => {
    expect(calc('=XLOOKUP(65,E2:E6,F2:F6,"?",-1)')).toBe('C');
    expect(calc('=XLOOKUP(65,E2:E6,F2:F6,"?",1)')).toBe('B');
    expect(calc('=XLOOKUP(60,E2:E6,F2:F6,"?",-1)')).toBe('C');
    expect(calc('=XLOOKUP(-1,E2:E6,F2:F6,"?",-1)')).toBe('?');
    expect(calc('=XLOOKUP(99,E2:E6,F2:F6,"?",1)')).toBe('?');
  });

  it('only treats * and ? as wildcards in wildcard mode', () => {
    expect(calc('=XLOOKUP("St*",B2:B6,C2:C6,"none",2)')).toBe(12);
    expect(calc('=XLOOKUP("St*",B2:B6,C2:C6,"none")')).toBe('none');
  });

  it('returns the first match, or the last when searching from the bottom', () => {
    expect(calc('=XLOOKUP(35,D2:D8,B2:B8)')).toBe('Notebook');
    expect(calc('=XLOOKUP(35,D2:D8,B2:B8,"x",0,-1)')).toBe('pen');
  });

  it('works along a row as well as down a column', () => {
    expect(calc('=XLOOKUP("Price",A1:F1,A3:F3)')).toBe(4.25);
  });

  it('refuses ranges of different sizes', () => {
    expect(calc('=XLOOKUP("Pen",B2:B6,C2:C5)')).toBe('#VALUE!');
    expect(calc('=XLOOKUP("Pen",B2:C6,D2:D6)')).toBe('#VALUE!');
  });

  it('can be wrapped in IFERROR', () => {
    expect(calc('=IFERROR(XLOOKUP("Chair",B2:B6,C2:C6),"Not found")')).toBe('Not found');
  });
});

describe('TODAY and dates', () => {
  it('gives the injected date as an Excel day number, the same every time', () => {
    // The fixed date for exercises is 16 March 2026, which Excel numbers 46097.
    expect(calc('=TODAY()')).toBe(46097);
    expect(calc('=TODAY()+7')).toBe(46104);
    expect(calc('=TODAY()-TODAY()')).toBe(0);
  });

  it('numbers days the way Excel does', () => {
    expect(dateToSerial(new Date(1900, 2, 1))).toBe(61);
    expect(dateToSerial(new Date(2000, 0, 1))).toBe(36526);
    expect(dateToSerial(new Date(2026, 10, 14))).toBe(46340);
  });

  it('shows a date so the month cannot be mistaken for the day', () => {
    expect(formatDate(46097)).toBe('16 Mar 2026');
    expect(formatDate(36526)).toBe('1 Jan 2000');
    const sheet = Sheet.fromSpec({ cols: 2, rows: 2 });
    sheet.setRaw(a1('A1'), '=TODAY()');
    sheet.setRaw(a1('B1'), '=TODAY()+1');
    sheet.setRaw(a1('A2'), '=1+1');
    expect(sheet.getDisplay(a1('A1'))).toBe('16 Mar 2026');
    expect(sheet.getDisplay(a1('B1'))).toBe('17 Mar 2026');
    expect(sheet.getDisplay(a1('A2'))).toBe('2');
  });

  it('follows a different clock when one is injected', () => {
    const sheet = new Sheet(1, 1, { today: () => new Date(2026, 10, 14) });
    sheet.setRaw(a1('A1'), '=TODAY()');
    expect(sheet.getValue(a1('A1'))).toBe(46340);
  });
});

/**
 * The -IFS functions. These cases are also in the "ifs" sheet of parity-seed.json, waiting
 * for scripts/build-parity-workbook.ps1 to run them through desktop Excel. Until then the
 * answers here were checked in LibreOffice Calc, except where marked: there Calc parts
 * ways with Excel, and the answer follows the rules COUNTIF already meets in the parity
 * workbook (the -IFS functions share them).
 */
describe('COUNTIFS, SUMIFS, AVERAGEIF, AVERAGEIFS, MAXIFS and MINIFS', () => {
  const log: SheetSpec = {
    cols: 7,
    rows: 8,
    grid: [
      ['Crop', 'Picker', 'Kg', 'Day', 'Grade', 'Mixed'],
      ['Apples', 'Ana', 40, 1, 'A', 10],
      ['Pears', 'Ben', 30, 1, 'B', 'text'],
      ['Apples', 'Ben', 60, 2, 'A', null],
      ['Plums', 'Ana', 20, 2, null, '=1/0'],
      ['apples', 'Cy', 55, 3, 'B', 5],
      ['Pears', 'Ana', 35, 3, 'A', true],
      [null, 'Cy', "'25", 4, 'A', 7],
    ],
  };
  const cases: [string, number | string][] = [
    ['=COUNTIFS(A2:A8,"Apples")', 3],
    ['=COUNTIFS(A2:A8,"Apples",B2:B8,"Ana")', 1],
    ['=COUNTIFS(A2:A8,"apples",B2:B8,"Ben")', 1],
    ['=COUNTIFS(C2:C8,">30",D2:D8,"<3")', 2],
    ['=COUNTIFS(C2:C8,">=30",C2:C8,"<=55")', 4],
    ['=COUNTIFS(A2:A8,"P*",E2:E8,"A")', 1],
    // Calc gives 0; Excel's "" finds empty cells, as COUNTIF(F2:F7,"") does in the parity workbook.
    ['=COUNTIFS(A2:A8,"",B2:B8,"Cy")', 1],
    ['=COUNTIFS(A2:A8,"<>Apples",B2:B8,"Ana")', 2],
    ['=COUNTIFS(A2:A8,"Apples",B2:B7,"Ana")', '#VALUE!'],
    ['=COUNTIFS(A2:A8,"Figs",B2:B8,"Ana")', 0],
    // Calc gives 0; Excel's COUNTIF counts text that reads as the number.
    ['=COUNTIFS(C2:C8,25)', 1],
    // Calc counts TRUE as 1; in Excel > and < only look at real numbers.
    ['=COUNTIFS(F2:F8,">0")', 3],
    ['=COUNTIFS(A2:A8,A2,B2:B8,B2)', 1],
    ['=COUNTIFS(C2:C8,">"&C3)', 4],
    ['=SUMIFS(C2:C8,A2:A8,"Apples")', 155],
    ['=SUMIFS(C2:C8,A2:A8,"Apples",B2:B8,"Ana")', 40],
    ['=SUMIFS(C2:C8,C2:C8,">=30",C2:C8,"<=55")', 160],
    ['=SUMIFS(C2:C8,B2:B8,"Cy")', 55],
    ['=SUMIFS(F2:F8,B2:B8,"Ana")', '#DIV/0!'],
    ['=SUMIFS(F2:F8,B2:B8,"Ben")', 0],
    ['=SUMIFS(C2:C8,A2:A8,"Figs")', 0],
    ['=SUMIFS(C2:C7,A2:A8,"Apples")', '#VALUE!'],
    ['=SUMIFS(D2:D8,E2:E8,"A",D2:D8,">1")', 9],
    ['=AVERAGEIF(A2:A8,"Apples",C2:C8)', 155 / 3],
    ['=AVERAGEIF(C2:C8,">30")', 47.5],
    ['=AVERAGEIF(A2:A8,"Figs",C2:C8)', '#DIV/0!'],
    ['=AVERAGEIF(A2:A8,"Pears",C2)', 32.5],
    ['=AVERAGEIF(B2:B8,"Ana",F2:F8)', '#DIV/0!'],
    ['=AVERAGEIFS(C2:C8,A2:A8,"Apples",D2:D8,"<3")', 50],
    ['=AVERAGEIFS(C2:C8,A2:A8,"Figs")', '#DIV/0!'],
    ['=AVERAGEIFS(C2:C8,B2:B8,"Cy",D2:D8,4)', '#DIV/0!'],
    ['=MAXIFS(C2:C8,A2:A8,"Apples")', 60],
    ['=MAXIFS(C2:C8,A2:A8,"Pears",B2:B8,"Ana")', 35],
    ['=MINIFS(C2:C8,A2:A8,"Apples")', 40],
    ['=MINIFS(C2:C8,B2:B8,"Ana",D2:D8,">1")', 20],
    ['=MAXIFS(C2:C8,A2:A8,"Figs")', 0],
    ['=MINIFS(C2:C8,B2:B8,"Cy",D2:D8,4)', 0],
    ['=MAXIFS(C2:C8,A2:A7,"Apples")', '#VALUE!'],
  ];

  it.each(cases)('%s gives %p', (formula, expected) => {
    const sheet = Sheet.fromSpec(log);
    sheet.setRaw(a1('G1'), formula);
    const value = sheet.getValue(a1('G1'));
    const actual = isError(value) ? value.code : value;
    if (typeof expected === 'number') expect(actual as number).toBeCloseTo(expected, 9);
    else expect(actual).toBe(expected);
  });

  it('matches the cases waiting in the parity seed', () => {
    const seed = require('../../../test/fixtures/parity-seed.json') as { sheets: { name: string; cases: { f: string }[] }[] };
    const ifs = seed.sheets.find((s) => s.name === 'ifs');
    expect(ifs?.cases.map((c) => c.f)).toEqual(cases.map(([f]) => f));
  });

  it('wants each range followed by its rule', () => {
    expect(arityProblem('COUNTIFS', 3)).toBe(
      'COUNTIFS needs each range followed by its rule: COUNTIFS(range1, criteria1, [range2, criteria2], ...)',
    );
    expect(arityProblem('SUMIFS', 4)).toBe('SUMIFS needs each range followed by its rule: SUMIFS(sum_range, criteria_range1, criteria1, ...)');
    expect(arityProblem('SUMIFS', 5)).toBeNull();
    expect(checkFormula('=COUNTIFS(A2:A8,"Apples",B2:B8)')).toMatchObject({ ok: false });
  });
});

/**
 * MATCH, INDEX and IFS. Like the -IFS functions, these cases wait in the "find" sheet of
 * parity-seed.json for a run through desktop Excel, and were checked in LibreOffice Calc
 * meanwhile. Calc answers a block given to MATCH with its own error code; Excel's is #N/A.
 */
describe('MATCH, INDEX and IFS', () => {
  const list: SheetSpec = {
    cols: 7,
    rows: 8,
    grid: [
      ['Code', 'Produce', 'Price', 'Kg', 'Band', 'Rate'],
      ['APL', 'Apples', 4.5, 120, 0, 0],
      ['PER', 'Pears', 3.75, 80, 50, 0.05],
      ['PLM', 'Plums', 6, 45, 100, 0.1],
      ['TOM', 'Tomatoes', 5.25, 200, 200, 0.15],
      ['CAR', 'Carrots', 2.5, 150, 500, 0.2],
      [],
      ['Pears', 90, 3],
    ],
  };
  const cases: [string, number | string][] = [
    ['=MATCH("Pears",B2:B6,0)', 2],
    ['=MATCH("pears",B2:B6,0)', 2],
    ['=MATCH("Figs",B2:B6,0)', '#N/A'],
    ['=MATCH("P*",B2:B6,0)', 2],
    ['=MATCH(120,E2:E6,1)', 3],
    ['=MATCH(120,E2:E6)', 3],
    ['=MATCH(100,E2:E6,1)', 3],
    ['=MATCH(-1,E2:E6,1)', '#N/A'],
    ['=MATCH(900,E2:E6,1)', 5],
    ['=MATCH("Price",A1:F1,0)', 3],
    ['=MATCH("Apples",A2:B6,0)', '#N/A'],
    ['=MATCH(A8,B2:B6,0)', 2],
    ['=INDEX(C2:C6,3)', 6],
    ['=INDEX(A2:F6,2,3)', 3.75],
    ['=INDEX(A1:F1,3)', 'Price'],
    ['=INDEX(C2:C6,6)', '#REF!'],
    ['=INDEX(A2:F6,1,7)', '#REF!'],
    ['=INDEX(C2:C6,MATCH("Plums",B2:B6,0))', 6],
    ['=INDEX(A2:A6,MATCH("Tomatoes",B2:B6,0))', 'TOM'],
    ['=INDEX(C2:C6,MATCH("Figs",B2:B6,0))', '#N/A'],
    ['=INDEX(F2:F6,MATCH(B8,E2:E6,1))', 0.05],
    ['=INDEX(A2:F6,MATCH("Carrots",B2:B6,0),MATCH("Kg",A1:F1,0))', 150],
    ['=IFS(D2>100,"Big",D2>50,"Mid",TRUE,"Small")', 'Big'],
    ['=IFS(D3>100,"Big",D3>50,"Mid",TRUE,"Small")', 'Mid'],
    ['=IFS(D4>100,"Big",D4>50,"Mid",TRUE,"Small")', 'Small'],
    ['=IFS(D4>100,"Big",D4>50,"Mid")', '#N/A'],
    ['=IFS(C8,"yes",TRUE,"no")', 'yes'],
    ['=IFS(B2,"yes",TRUE,"no")', '#VALUE!'],
    ['=IFS(D5>=200,D5*C5,TRUE,0)', 1050],
  ];

  it.each(cases)('%s gives %p', (formula, expected) => {
    const sheet = Sheet.fromSpec(list);
    sheet.setRaw(a1('G1'), formula);
    const value = sheet.getValue(a1('G1'));
    const actual = isError(value) ? value.code : value;
    if (typeof expected === 'number') expect(actual as number).toBeCloseTo(expected, 9);
    else expect(actual).toBe(expected);
  });

  it('matches the cases waiting in the parity seed', () => {
    const seed = require('../../../test/fixtures/parity-seed.json') as { sheets: { name: string; cases: { f: string }[] }[] };
    expect(seed.sheets.find((s) => s.name === 'find')?.cases.map((c) => c.f)).toEqual(cases.map(([f]) => f));
  });

  it('wants each IFS test followed by its value', () => {
    expect(arityProblem('IFS', 3)).toBe('IFS needs each test followed by its value: IFS(test1, value_if_true1, [test2, value_if_true2], ...)');
  });
});

/**
 * Dates, rounding up and down, and PROPER. These cases wait in the "dates" sheet of
 * parity-seed.json for a run through desktop Excel, and were checked in LibreOffice Calc
 * meanwhile. Calc reads DATE(26,3,1) as 2026; Excel adds 1900 to any year below 1900.
 */
describe('DATE, YEAR, MONTH, DAY, EDATE, EOMONTH, WEEKDAY, NETWORKDAYS, ROUNDUP, ROUNDDOWN and PROPER', () => {
  const days: SheetSpec = {
    cols: 7,
    rows: 6,
    grid: [
      ['Date', 'Num', 'Text', 'Holiday'],
      [46097, 2.341, 'golden apples farm', 46101],
      [46053, -2.341, "o'neil's 2nd STALL", 46115],
      [45351, 1.1, 'ana-lee'],
      [46112, 0.5, 'mIXED cAse'],
      [46102, 1234.5],
    ],
  };
  const cases: [string, number | string][] = [
    ['=DATE(2026,3,16)', 46097],
    ['=DATE(2026,13,1)', 46388],
    ['=DATE(2026,3,0)', 46081],
    ['=DATE(2026,2,30)', 46083],
    ['=DATE(26,3,1)', 9557],
    ['=DATE(2026,-1,1)', 45962],
    ['=YEAR(A2)', 2026],
    ['=MONTH(A2)', 3],
    ['=DAY(A2)', 16],
    ['=MONTH(A3)', 1],
    ['=DAY(A4)', 29],
    ['=YEAR(B2)', 1900],
    ['=EDATE(A2,1)', 46128],
    ['=EDATE(A3,1)', 46081],
    ['=EDATE(A4,12)', 45716],
    ['=EDATE(A2,-3)', 46007],
    ['=EDATE(A2,1.9)', 46128],
    ['=EOMONTH(A2,0)', 46112],
    ['=EOMONTH(A2,1)', 46142],
    ['=EOMONTH(A3,-1)', 46022],
    ['=EOMONTH(A4,0)', 45351],
    ['=WEEKDAY(A2)', 2],
    ['=WEEKDAY(A2,2)', 1],
    ['=WEEKDAY(A2,3)', 0],
    ['=WEEKDAY(A6)', 7],
    ['=WEEKDAY(A6,2)', 6],
    ['=WEEKDAY(A2,9)', '#NUM!'],
    ['=NETWORKDAYS(A2,A5)', 12],
    ['=NETWORKDAYS(A2,A5,D2:D3)', 11],
    ['=NETWORKDAYS(A5,A2)', -12],
    ['=NETWORKDAYS(A2,A2)', 1],
    ['=NETWORKDAYS(A6,A6)', 0],
    ['=ROUNDUP(B2,1)', 2.4],
    ['=ROUNDUP(B3,1)', -2.4],
    ['=ROUNDDOWN(B2,2)', 2.34],
    ['=ROUNDDOWN(B3,1)', -2.3],
    ['=ROUNDUP(B4,1)', 1.1],
    ['=ROUNDUP(B6,-2)', 1300],
    ['=ROUNDDOWN(B6,-1)', 1230],
    ['=ROUNDUP(B5,0)', 1],
    ['=ROUNDUP(2.3*100,0)', 230],
    ['=PROPER(C2)', 'Golden Apples Farm'],
    ['=PROPER(C3)', "O'Neil'S 2Nd Stall"],
    ['=PROPER(C4)', 'Ana-Lee'],
    ['=PROPER(C5)', 'Mixed Case'],
  ];

  it.each(cases)('%s gives %p', (formula, expected) => {
    const sheet = Sheet.fromSpec(days);
    sheet.setRaw(a1('G1'), formula);
    const value = sheet.getValue(a1('G1'));
    const actual = isError(value) ? value.code : value;
    if (typeof expected === 'number') expect(actual as number).toBeCloseTo(expected, 9);
    else expect(actual).toBe(expected);
  });

  it('matches the cases waiting in the parity seed', () => {
    const seed = require('../../../test/fixtures/parity-seed.json') as { sheets: { name: string; cases: { f: string }[] }[] };
    expect(seed.sheets.find((s) => s.name === 'dates')?.cases.map((c) => c.f)).toEqual(cases.map(([f]) => f));
  });

  it('shows what DATE makes as a date, like TODAY', () => {
    const sheet = Sheet.fromSpec({ cols: 1, rows: 1 });
    sheet.setRaw(a1('A1'), '=DATE(2026,3,16)');
    expect(sheet.getDisplay(a1('A1'))).toBe('16 Mar 2026');
  });
});

/**
 * Cleaning text up, and checking what a cell holds. These cases wait in the "clean" sheet of
 * parity-seed.json for a run through desktop Excel, and were checked in LibreOffice Calc
 * meanwhile, except TEXTBEFORE and TEXTAFTER, which Calc 24.2 lacks (these follow Microsoft's
 * documentation). Two differ from Calc on purpose: Excel's FIND("",text) gives the start
 * position, 1, and Calc reads IFNA saved without its _xlfn prefix as unknown.
 */
describe('SUBSTITUTE, FIND, SEARCH, MID, TEXTBEFORE, TEXTAFTER, VALUE, TEXT, the IS functions, IFNA and COUNTBLANK', () => {
  const words: SheetSpec = {
    cols: 7,
    rows: 7,
    grid: [
      ['Text', 'Num'],
      ['Ana Lee', 1234.567],
      ['lee, ana', 0.256],
      ['ANA@farm.com.au', 46097],
      ["'1,200", -5.5],
      ['Apples - Gala - 2kg'],
    ],
  };
  const cases: [string, number | string | boolean][] = [
    ['=SUBSTITUTE(A2," ","-")', 'Ana-Lee'],
    ['=SUBSTITUTE(A6," - ","/")', 'Apples/Gala/2kg'],
    ['=SUBSTITUTE(A6,"-","+",2)', 'Apples - Gala + 2kg'],
    ['=SUBSTITUTE(A6,"x","y")', 'Apples - Gala - 2kg'],
    ['=SUBSTITUTE(A2,"","y")', 'Ana Lee'],
    ['=SUBSTITUTE(A2,"a","o")', 'Ano Lee'],
    ['=FIND(" ",A2)', 4],
    ['=FIND("a",A2)', 3],
    ['=FIND("A",A2,2)', '#VALUE!'],
    ['=FIND("@",A4)', 4],
    ['=FIND("z",A2)', '#VALUE!'],
    ['=FIND("",A2)', 1],
    ['=FIND("e",A2,0)', '#VALUE!'],
    ['=SEARCH("a",A2,2)', 3],
    ['=SEARCH("LEE",A2)', 5],
    ['=SEARCH("g?la",A6)', 10],
    ['=SEARCH("*kg",A6)', 1],
    ['=MID(A2,5,3)', 'Lee'],
    ['=MID(A2,5,10)', 'Lee'],
    ['=MID(A2,20,2)', ''],
    ['=MID(A2,0,2)', '#VALUE!'],
    ['=MID(A4,FIND("@",A4)+1,4)', 'farm'],
    ['=TEXTBEFORE(A4,"@")', 'ANA'],
    ['=TEXTAFTER(A4,"@")', 'farm.com.au'],
    ['=TEXTAFTER(A4,".",-1)', 'au'],
    ['=TEXTBEFORE(A6," - ",2)', 'Apples - Gala'],
    ['=TEXTAFTER(A2,",")', '#N/A'],
    ['=TEXTAFTER(A3,", ")', 'ana'],
    ['=TEXTBEFORE(A2,"x",1,0,0,"none")', 'none'],
    ['=TEXTAFTER(A4,"FARM",1,1)', '.com.au'],
    ['=VALUE(A5)', 1200],
    ['=VALUE("15%")', 0.15],
    ['=VALUE("$4.50")', 4.5],
    ['=VALUE(A2)', '#VALUE!'],
    ['=VALUE(B3)', 0.256],
    ['=TEXT(B2,"0.00")', '1234.57'],
    ['=TEXT(B2,"#,##0")', '1,235'],
    ['=TEXT(B2,"$#,##0.00")', '$1,234.57'],
    ['=TEXT(B3,"0%")', '26%'],
    ['=TEXT(B3,"0.0%")', '25.6%'],
    ['=TEXT(B4,"d mmm yyyy")', '16 Mar 2026'],
    ['=TEXT(B4,"dddd")', 'Monday'],
    ['=TEXT(B4,"dd/mm/yy")', '16/03/26'],
    ['=TEXT(B4,"mmmm")', 'March'],
    ['=TEXT(B5,"0.0")', '-5.5'],
    ['=TEXT(B3,"#.##")', '.26'],
    ['=TEXT(7,"000")', '007'],
    ['=ISBLANK(A7)', true],
    ['=ISBLANK(A2)', false],
    ['=ISNUMBER(B2)', true],
    ['=ISNUMBER(A5)', false],
    ['=ISTEXT(A5)', true],
    ['=ISTEXT(B2)', false],
    ['=ISERROR(1/0)', true],
    ['=ISERROR(B2)', false],
    ['=ISNA(MATCH("x",A2:A3,0))', true],
    ['=ISNA(1/0)', false],
    ['=IFNA(MATCH("x",A2:A3,0),"none")', 'none'],
    ['=IFNA(1/0,"none")', '#DIV/0!'],
    ['=COUNTBLANK(A2:A7)', 1],
    ['=COUNTBLANK(B2:C7)', 8],
  ];

  it.each(cases)('%s gives %p', (formula, expected) => {
    const sheet = Sheet.fromSpec(words);
    sheet.setRaw(a1('G1'), formula);
    const value = sheet.getValue(a1('G1'));
    const actual = isError(value) ? value.code : value;
    if (typeof expected === 'number') expect(actual as number).toBeCloseTo(expected, 9);
    else expect(actual).toBe(expected);
  });

  it('matches the cases waiting in the parity seed', () => {
    const seed = require('../../../test/fixtures/parity-seed.json') as { sheets: { name: string; cases: { f: string }[] }[] };
    expect(seed.sheets.find((s) => s.name === 'clean')?.cases.map((c) => c.f)).toEqual(cases.map(([f]) => f));
  });
});
