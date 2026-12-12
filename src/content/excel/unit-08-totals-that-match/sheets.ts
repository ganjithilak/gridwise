import type { CellInput, SheetSpec } from '@/engine';

const bold = { bold: true };

/**
 * A record of up to five rows with room beside it for questions: column D names each
 * question, column E holds its answer. The learner reads the question on the sheet, the
 * way a real report is laid out, and the record stays whole above the keyboard.
 */
export function asking(headings: [string, string, string], rows: CellInput[][], asks: CellInput[], answer = 'Answer', ask = 'Ask'): SheetSpec {
  const grid: CellInput[][] = [[...headings, ask, answer]];
  rows.forEach((row, i) => grid.push([...row, asks[i] ?? null]));
  return {
    cols: 5,
    rows: grid.length,
    grid,
    formats: { 'A1:E1': bold, [`D2:D${asks.length + 1}`]: bold },
  };
}

/** Saturday's harvest log: one row per picking, so a crop and a picker come up more than once. */
export const HARVEST: CellInput[][] = [
  ['Apples', 'Ana', 40],
  ['Pears', 'Ben', 30],
  ['Apples', 'Ben', 60],
  ['Plums', 'Ana', 20],
  ['Apples', 'Ana', 55],
];

/** This week's wholesale orders, by route and customer. */
export const ORDERS: CellInput[][] = [
  ['North', 'River Cafe', 12],
  ['South', 'Bay Deli', 8],
  ['North', 'Hill Market', 15],
  ['North', 'River Cafe', 6],
  ['South', 'Town Grocer', 10],
];

/** This morning's milking, by paddock. */
export const HERD: CellInput[][] = [
  ['Daisy', 'North', 24],
  ['Clover', 'River', 26],
  ['Rosie', 'North', 18],
  ['Mabel', 'North', 30],
  ['Bella', 'River', 22],
];

/** The month's feed deliveries, in bags. */
export const FEED: CellInput[][] = [
  ['Hay', 'Grain Co', 20],
  ['Oats', 'Mill St', 12],
  ['Hay', 'Mill St', 8],
  ['Oats', 'Grain Co', 15],
  ['Hay', 'Grain Co', 25],
];

/** The stall's takings over the weekend, one row per sale. */
export const TAKINGS: CellInput[][] = [
  ['Sat', 'Apples', 120],
  ['Sat', 'Pears', 80],
  ['Sun', 'Apples', 95],
  ['Sat', 'Apples', 60],
  ['Sun', 'Plums', 40],
];
