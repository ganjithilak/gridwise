import type { CellInput, SheetSpec } from '@/engine';

const bold = { bold: true };
const date = { numFmt: 'date' as const };

/**
 * A small table with its date columns shown as dates. `dates` names them by letter ("BD").
 * Dates are day numbers, as in Excel: 46097 is 16 Mar 2026, the "today" of every exercise.
 */
export function dated(headings: string[], rows: CellInput[][], dates: string, extra: Record<string, CellInput> = {}): SheetSpec {
  const last = String.fromCharCode(64 + headings.length);
  const end = rows.length + 1;
  const formats: NonNullable<SheetSpec['formats']> = { [`A1:${last}1`]: bold };
  for (const col of dates) formats[`${col}2:${col}${end}`] = date;
  return { cols: headings.length, rows: end, grid: [headings, ...rows], formats, ...(Object.keys(extra).length ? { cells: extra } : {}) };
}
