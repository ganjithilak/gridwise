import type { CellInput, SheetSpec } from '@/engine';

const bold = { bold: true };
const money = { numFmt: 'currency' as const };
type Tab = SheetSpec & { name: string };

/** One week's picking on its own sheet: apples, pears and plums, with a total row unless `bare`. */
function week(name: string, kg: [number, number, number], bare = false): Tab {
  const grid: CellInput[][] = [['Crop', 'Kg'], ['Apples', kg[0]], ['Pears', kg[1]], ['Plums', kg[2]]];
  if (!bare) grid.push(['Total', '=SUM(B2:B4)']);
  return { name, cols: 2, rows: grid.length, grid, formats: { 'A1:B1': bold, ...(bare ? {} : { A5: bold }) } };
}

// Totals: 80, 85 and 90. Apples 120 over the three weeks, pears 75, plums 60.
const KG: [number, number, number][] = [
  [40, 25, 15],
  [35, 30, 20],
  [45, 20, 25],
];

/** The three weeks, each with its total in B5. */
export const WEEKS: Tab[] = KG.map((kg, i) => week(`Week ${i + 1}`, kg));
/** The three weeks with no total row, for adding up yourself. */
export const BARE_WEEKS: Tab[] = KG.map((kg, i) => week(`Week ${i + 1}`, kg, true));

/** The price list, on its own sheet. */
export const PRICES: Tab = {
  name: 'Prices',
  cols: 2,
  rows: 4,
  grid: [['Crop', 'Price'], ['Apples', 4], ['Pears', 6], ['Plums', 5]],
  formats: { 'A1:B1': bold, 'B2:B4': money },
};

/** The market log: what sold each day, one line a sale. */
export const SALES: Tab = {
  name: 'Sales',
  cols: 3,
  rows: 5,
  grid: [['Day', 'Crop', 'Kg'], ['Mon', 'Apples', 12], ['Mon', 'Pears', 8], ['Tue', 'Apples', 15], ['Tue', 'Plums', 10]],
  formats: { 'A1:C1': bold },
};

/**
 * The sheet the exercise happens on, first in the workbook, with `tabs` behind it.
 * `money` names columns shown as dollars ("C").
 */
export function workbook(name: string, headings: string[], rows: CellInput[][], tabs: Tab[], money_ = ''): SheetSpec {
  const last = String.fromCharCode(64 + headings.length);
  const end = rows.length + 1;
  const formats: NonNullable<SheetSpec['formats']> = { [`A1:${last}1`]: bold };
  for (const col of money_) formats[`${col}2:${col}${end}`] = money;
  return { name, cols: headings.length, rows: end, grid: [headings, ...rows], formats, tabs };
}
