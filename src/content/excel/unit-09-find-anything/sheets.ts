import type { CellInput, SheetSpec } from '@/engine';

import { asking } from '../unit-08-totals-that-match/sheets';

export { asking };

const money = { numFmt: 'currency' as const };

/** The stall's price list: price per kg and kg in stock. */
export const STALL: CellInput[][] = [
  ['Apples', 4.5, 120],
  ['Pears', 3.75, 80],
  ['Plums', 6, 45],
  ['Tomatoes', 5.25, 200],
  ['Carrots', 2.5, 150],
];

/** The price list with something to find beside it: column D names it, column E answers. */
export function stall(find: CellInput[], answer = 'At', ask = 'Find'): SheetSpec {
  const sheet = asking(['Produce', 'Price', 'Stock'], STALL, find, answer, ask);
  return { ...sheet, formats: { ...sheet.formats, 'B2:B6': money } };
}

/** Today's picking queue: who goes out in what order, their orchard row and their bins so far. */
export const ROSTER: CellInput[][] = [
  ['Ana', 12, 8],
  ['Ben', 7, 11],
  ['Cy', 3, 6],
  ['Lin', 9, 10],
  ['Mo', 5, 7],
];
export const roster = (find: CellInput[], answer = 'At', ask = 'Find') => asking(['Picker', 'Row', 'Bins'], ROSTER, find, answer, ask);

/** The wholesale customers, with each one's route and usual order. */
export const CUSTOMERS: CellInput[][] = [
  ['River Cafe', 'North', 12],
  ['Bay Deli', 'South', 8],
  ['Hill Market', 'North', 15],
  ['Town Grocer', 'South', 10],
  ['Mill Bakery', 'East', 6],
];
export const customers = (find: CellInput[], answer = 'At', ask = 'Find') => asking(['Customer', 'Route', 'Boxes'], CUSTOMERS, find, answer, ask);
