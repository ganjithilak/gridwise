import type { CellInput, NumFmt, SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, task, typing, withCells } from '../build';
import { FORMULAS, tipsFor } from '../tips';

const BANDS = 'xl.bands';

const bold = { bold: true };

/**
 * A band table on the left (each band starts at the number in column A, smallest first),
 * and beside it the amounts to place in a band (column C) with room for the answer (D).
 */
function bands(table: [string, string], rows: [number, CellInput][], ask: [string, string], asks: number[], fmt?: NumFmt): SheetSpec {
  const grid: CellInput[][] = [[...table, ...ask], ...rows.map((row, i) => [...row, asks[i] ?? null])];
  return {
    cols: 4,
    rows: grid.length,
    grid,
    formats: { 'A1:D1': bold, ...(fmt ? { [`B2:B${rows.length + 1}`]: { numFmt: fmt }, [`D2:D${rows.length + 1}`]: { numFmt: fmt } } : {}) },
  };
}

/** The wholesale discount: the more kilograms in an order, the bigger the discount. */
const discount = (...asks: number[]) =>
  bands(['From kg', 'Discount'], [[0, 0], [50, 0.05], [100, 0.1], [200, 0.15]], ['Kg', 'Gets'], asks, 'percent');
/** What a delivery costs, by distance. */
const delivery = (...asks: number[]) => bands(['From km', 'Charge'], [[0, 5], [10, 8], [25, 12], [50, 20]], ['Km', 'Charge'], asks);
/** How a bin is graded from its quality score out of 100. */
const grades = (...asks: number[]) => bands(['From', 'Grade'], [[0, 'Jam'], [60, 'Good'], [80, 'Top']], ['Score', 'Grade'], asks);
/** The pickers' weekly bonus, by bins filled. */
const bonus = (...asks: number[]) => bands(['From bins', 'Bonus'], [[0, 0], [10, 20], [15, 50], [20, 100]], ['Bins', 'Bonus'], asks);

export const inWhichBand: Lesson = {
  id: 'xl.u9.l3',
  title: 'In Which Band?',
  summary: 'Look up discounts, charges and grades in band tables with a near match.',
  recap: [
    'A band table lists where each band starts, smallest first.',
    'A near match finds the band a number falls in: VLOOKUP with TRUE.',
    'XLOOKUP does it with -1 at the end, and MATCH with 1.',
  ],
  newSkills: [BANDS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u9.l3.e1',
      skill: BANDS,
      sheet: discount(120, 60),
      script: typing('D2', '=VLOOKUP(C2,A2:B5,2,TRUE)', {
        says: [
          'What discount does 120 kg get? Select D2.',
          'VLOOKUP, as before...',
          '...to find the 120 in C2...',
          '...in the band table...',
          '...to B5. Column 2 is the discount.',
          'TRUE: find the band it falls in.',
          'Enter. 120 kg is in the 100 band: 10%.',
        ],
      }),
      prompt: 'Your turn. What discount does a 60 kg order get? Use D3.',
      cell: 'D3',
      formula: '=VLOOKUP(C3,A2:B5,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['The same lookup, for C3, still ending in TRUE.', 'VLOOKUP , C3 , band table , 2 , TRUE'],
      explain: '60 is past 50 but short of 100, so it falls in the 50 band: 5%.',
      tips: ['TRUE asks for the band, not an exact match.', 'A number lands in the last band that starts at or below it.'],
    }),
    task({
      id: 'xl.u9.l3.e2',
      skill: BANDS,
      sheet: withCells(discount(120, 60, 250), { D2: '=VLOOKUP(C2,A2:B5,2,TRUE)', D3: '=VLOOKUP(C3,A2:B5,2,TRUE)' }),
      prompt: 'And a 250 kg order, past the last band? Use D4.',
      cell: 'D4',
      formula: '=VLOOKUP(C4,A2:B5,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['The same lookup, for C4.', 'VLOOKUP , C4 , band table , 2 , TRUE'],
      explain: 'The last band starts at 200 and has no end, so 250 kg gets 15%.',
      tips: ['The last band takes everything above where it starts.', 'Nothing needs an upper limit.'],
    }),
    predict({
      id: 'xl.u9.l3.e3',
      skill: BANDS,
      sheet: delivery(30),
      prompt: 'A delivery is 30 km. What will this formula in D2 show?',
      cell: 'D2',
      formula: '=VLOOKUP(C2,A2:B5,2,TRUE)',
      options: ['12', '20', '8', '#N/A'],
      hints: ['Which band does 30 km fall in?', 'It is past 25, but not yet 50.', 'Read the charge for that band.'],
      explain: '30 km is in the band that starts at 25, so the charge is 12.',
      tips: ['Find the last start that is not over the number.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u9.l3.e4',
      skill: BANDS,
      prompt: 'Why must a band table go from smallest to biggest?',
      options: ['A near match expects the starts in order', 'Excel sorts the table first anyway', 'It only matters for text'],
      right: 0,
      hints: ['How does a near match decide where to stop?', 'It takes the last start that is not over the number.', 'That only works if the starts climb.'],
      explain: 'A near match assumes the starts climb. Out of order, it can stop in the wrong band without an error.',
      tips: ['Sort a band table by its first column.', 'A wrong band shows no error, so check it.'],
    }),
    fix({
      id: 'xl.u9.l3.e5',
      skill: BANDS,
      sheet: discount(120),
      prompt: 'D2 shows #N/A: there is no band starting at exactly 120. Correct it.',
      cell: 'D2',
      broken: '=VLOOKUP(C2,A2:B5,2,FALSE)',
      formula: '=VLOOKUP(C2,A2:B5,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['FALSE wants an exact match. A band needs a near one.', 'Type it again ending in TRUE.'],
      explain: 'FALSE looked for exactly 120 and found nothing. TRUE finds its band: 10%.',
      tips: ['FALSE for exact matches, TRUE for bands.', FORMULAS.check],
    }),
    task({
      id: 'xl.u9.l3.e6',
      skill: BANDS,
      sheet: delivery(18),
      prompt: 'XLOOKUP can find bands too: -1 at the end. Charge 18 km in D2.',
      cell: 'D2',
      formula: '=XLOOKUP(C2,A2:A5,B2:B5,0,-1)',
      uses: 'XLOOKUP',
      hints: ['Find C2 in the starts, return the charge, 0 if not found, then -1.', 'XLOOKUP , C2 , starts , charges , 0 , -1'],
      explain: '-1 means “exact, or else the next smaller”: 18 km falls in the 10 band, so 8.',
      tips: ['XLOOKUP’s 4th part is what to show if nothing is found.', 'Its 5th part says how to match.'],
    }),
    task({
      id: 'xl.u9.l3.e7',
      skill: BANDS,
      apply: true,
      sheet: grades(72),
      prompt: 'Bin 7 scored 72 for quality. Find its grade in D2.',
      cell: 'D2',
      formula: '=VLOOKUP(C2,A2:B4,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['A near match in the grade table.', 'VLOOKUP , C2 , grade table , 2 , TRUE'],
      explain: '72 is past 60 but short of 80, so the bin is Good.',
      tips: ['A band table can return words as well as numbers.', 'Each grade starts at its own score.'],
    }),
    task({
      id: 'xl.u9.l3.e8',
      skill: BANDS,
      apply: true,
      sheet: bonus(17),
      prompt: 'Ana filled 17 bins. Find the bonus with INDEX and MATCH, in D2.',
      cell: 'D2',
      formula: '=INDEX(B2:B5,MATCH(C2,A2:A5,1))',
      uses: 'INDEX',
      hints: ['MATCH with 1 finds the band. INDEX fetches its bonus.', 'INDEX , bonuses , MATCH , C2 , starts , 1'],
      explain: 'MATCH with 1 finds the band starting at 15. Its bonus is 50.',
      tips: ['MATCH with 1 is a near match, like TRUE.', 'MATCH with 0 is exact.'],
    }),
    task({
      id: 'xl.u9.l3.e9',
      skill: BANDS,
      apply: true,
      sheet: delivery(52),
      prompt: 'The Mill Bakery is 52 km away. Find the delivery charge in D2.',
      cell: 'D2',
      formula: '=XLOOKUP(C2,A2:A5,B2:B5,0,-1)',
      uses: 'XLOOKUP',
      hints: ['XLOOKUP with -1 at the end.', 'XLOOKUP , C2 , starts , charges , 0 , -1'],
      explain: '52 km is past the last start, 50, so the charge is 20.',
      tips: ['Any of the three lookups can find a band.', 'Use the one you find easiest to read.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u9.l3.p1',
      skill: BANDS,
      sheet: discount(75),
      prompt: 'What discount does a 75 kg order get? Use D2.',
      cell: 'D2',
      formula: '=VLOOKUP(C2,A2:B5,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['A near match in the band table.', 'VLOOKUP , C2 , band table , 2 , TRUE'],
      explain: '75 kg falls in the band that starts at 50: 5%.',
      tips: tipsFor(BANDS),
    }),
    task({
      id: 'xl.u9.l3.p2',
      skill: BANDS,
      sheet: grades(85),
      prompt: 'A bin scored 85. Find its grade in D2.',
      cell: 'D2',
      formula: '=VLOOKUP(C2,A2:B4,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['A near match in the grade table.', 'VLOOKUP , C2 , grade table , 2 , TRUE'],
      explain: '85 is past 80, so the bin is Top.',
      tips: tipsFor(BANDS),
    }),
    task({
      id: 'xl.u9.l3.p3',
      skill: BANDS,
      sheet: bonus(12),
      prompt: 'Ben filled 12 bins. Find the bonus with INDEX and MATCH, in D2.',
      cell: 'D2',
      formula: '=INDEX(B2:B5,MATCH(C2,A2:A5,1))',
      uses: 'INDEX',
      hints: ['MATCH with 1 finds the band. INDEX fetches its bonus.', 'INDEX , bonuses , MATCH , C2 , starts , 1'],
      explain: '12 bins is in the band starting at 10, so the bonus is 20.',
      tips: tipsFor(BANDS),
    }),
    task({
      id: 'xl.u9.l3.p4',
      skill: BANDS,
      sheet: delivery(9),
      prompt: 'A delivery is 9 km. Find the charge with XLOOKUP in D2.',
      cell: 'D2',
      formula: '=XLOOKUP(C2,A2:A5,B2:B5,0,-1)',
      uses: 'XLOOKUP',
      hints: ['XLOOKUP with -1 at the end.', 'XLOOKUP , C2 , starts , charges , 0 , -1'],
      explain: '9 km is short of 10, so it is in the first band: 5.',
      tips: tipsFor(BANDS),
    }),
  ],
};
