import type { CellInput, SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';
import { asking, FEED, HERD, ORDERS } from './sheets';

const BETWEEN = 'xl.between';
const RULE_CELL = 'xl.rulecell';

const bold = { bold: true };
const date = { numFmt: 'date' as const };

/** The week's bins, weighed at the packing shed. */
const WEIGHED: CellInput[][] = [
  ['Ana', 'Mon', 28],
  ['Ben', 'Mon', 35],
  ['Cy', 'Tue', 42],
  ['Ana', 'Tue', 50],
  ['Ben', 'Wed', 61],
];
const weighed = (...asks: string[]) => asking(['Picker', 'Day', 'Kg'], WEIGHED, asks, 'Answer');

/** The same bins beside a target that can change: the rule lives in C2, not in the formula. */
function beside(headings: string[], extra: CellInput[]): SheetSpec {
  const last = String.fromCharCode(64 + headings.length);
  return {
    cols: headings.length,
    rows: 6,
    grid: [headings, ...WEIGHED.map(([picker, , kg], i) => [picker, kg, ...(i === 0 ? extra : [])])],
    formats: { [`A1:${last}1`]: bold },
  };
}
const target = beside(['Picker', 'Kg', 'Target', 'Count', 'Total'], [40]);
const named = beside(['Picker', 'Kg', 'Who', 'Total'], ['Ana']);

/** The bins again, with the edges of a band to the side: From in C2 and D2, To in C3 and D3. */
const band: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [
    ['Picker', 'Kg', 'Band', null],
    ...WEIGHED.map(([picker, , kg], i) => [picker, kg, ...([['From', 30], ['To', 50], ['Count']][i] ?? [])]),
  ],
  formats: { 'A1:C1': bold, 'C2:C4': bold },
};

/** The orchard's pickings by date, and the dates of a pay period to total them between. */
const period: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [
    ['Date', 'Kg', 'Period', null],
    [46083, 40, 'From', 46085],
    [46087, 35, 'To', 46094],
    [46090, 50, 'Total'],
    [46094, 45],
    [46096, 30],
  ],
  formats: { 'A1:C1': bold, 'C2:C4': bold, 'A2:A6': date, 'D2:D3': date },
};

/** Practice: the milking against a target in C2. */
const milking: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [['Cow', 'Litres', 'Target', 'Count'], ...HERD.map(([cow, , litres], i) => [cow, litres, ...(i === 0 ? [25] : [])])],
  formats: { 'A1:D1': bold },
};
/** Practice: feed by the supplier named in C2. */
const bySupplier: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [['Supplier', 'Bags', 'Who', 'Total'], ...FEED.map(([, supplier, bags], i) => [supplier, bags, ...(i === 0 ? ['Mill St'] : [])])],
  formats: { 'A1:D1': bold },
};
/** Practice: orders bigger than the number in C2. */
const bigger: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [['Customer', 'Boxes', 'Over', 'Count'], ...ORDERS.map(([, customer, boxes], i) => [customer, boxes, ...(i === 0 ? [9] : [])])],
  formats: { 'A1:D1': bold },
};

export const rulesFromTheSheet: Lesson = {
  id: 'xl.u8.l4',
  title: 'Rules From the Sheet',
  summary: 'Count between two numbers, and take a rule’s number from a cell.',
  recap: [
    'Between is two rules on one column: ">=" the bottom and "<=" the top.',
    '">"&C2 joins a sign to a cell, so the rule follows whatever C2 holds.',
    'Change the cell and every answer that uses it updates at once.',
  ],
  newSkills: [BETWEEN, RULE_CELL],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u8.l4.e1',
      skill: BETWEEN,
      sheet: weighed('30 to 50', 'Kg 30-50'),
      script: typing('E2', '=COUNTIFS(C2:C6,">=30",C2:C6,"<=50")', {
        says: [
          'How many bins weighed 30 to 50 kg? Select E2.',
          'Between is two rules, so COUNTIFS.',
          'The first rule looks at the Kg...',
          '...to C6.',
          '>=30: at least 30.',
          'The second rule looks at the same Kg...',
          '...to C6.',
          '<=50: at most 50.',
          'Enter. Three bins are in the band.',
        ],
      }),
      prompt: 'Your turn. Total the kg of the bins from 30 to 50 kg, in E3.',
      cell: 'E3',
      formula: '=SUMIFS(C2:C6,C2:C6,">=30",C2:C6,"<=50")',
      uses: 'SUMIFS',
      hints: ['SUMIFS, adding the Kg, with the same two rules.', 'SUMIFS , Kg , Kg , ">=30" , Kg , "<=50"'],
      explain: '35, 42 and 50 kg are in the band: 127 kg. The 50 counts, because <= includes it.',
      tips: ['A column can carry two rules: a bottom and a top.', '>= means “at least”. <= means “at most”.'],
    }),
    predict({
      id: 'xl.u8.l4.e2',
      skill: BETWEEN,
      sheet: asking(['Picker', 'Day', 'Kg'], WEIGHED.slice(0, 4), ['Band'], 'Answer'),
      prompt: 'This formula is in E2. What will it show?',
      cell: 'E2',
      formula: '=COUNTIFS(C2:C5,">35",C2:C5,"<50")',
      options: ['1', '2', '3', '0'],
      hints: ['Look closely at the signs: no = in either.', 'Is 35 over 35? Is 50 under 50?', 'Only bins strictly between count.'],
      explain: 'Without = the edges are left out: 35 is not over 35, 50 is not under 50. Only the 42 counts.',
      tips: ['> leaves its own number out. >= takes it in.', FORMULAS.shows],
    }),
    task({
      id: 'xl.u8.l4.e3',
      skill: BETWEEN,
      sheet: weighed('40 to 60'),
      prompt: 'How many bins weighed from 40 to 60 kg? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(C2:C6,">=40",C2:C6,"<=60")',
      uses: 'COUNTIFS',
      hints: ['Two rules on the Kg: at least 40, at most 60.', 'COUNTIFS , Kg , ">=40" , Kg , "<=60"'],
      explain: '42 and 50 kg are in the band. 61 is just over the top, so the count is 2.',
      tips: ['“From 40 to 60” takes in both 40 and 60.', 'Both rules look at the same column.'],
    }),
    demo({
      id: 'xl.u8.l4.e4',
      skill: RULE_CELL,
      sheet: target,
      script: typing('D2', '=COUNTIF(B2:B6,">"&C2)', {
        says: [
          'How many bins beat the target in C2? Select D2.',
          'COUNTIF, as before.',
          'Where to look: the Kg...',
          '...to B6.',
          'A sign in quotes, then & to join it...',
          '...to the number in C2.',
          'Enter. Three bins beat 40 kg.',
        ],
      }),
      prompt: 'Your turn. Total the kg of the bins over the target, in E2.',
      cell: 'E2',
      formula: '=SUMIF(B2:B6,">"&C2)',
      uses: 'SUMIF',
      hints: ['SUMIF, with the same joined rule.', 'SUMIF , Kg , ">" & C2'],
      explain: '42, 50 and 61 kg beat the target: 153 kg.',
      tips: ['& joins a sign and a cell into one rule.', 'The sign goes in quotes. The cell does not.'],
    }),
    {
      id: 'xl.u8.l4.e5',
      type: 'grid-task',
      skill: RULE_CELL,
      sheet: withCells(target, { D2: '=COUNTIF(B2:B6,">"&C2)', E2: '=SUMIF(B2:B6,">"&C2)' }),
      prompt: 'The target is going up. Change C2 to 50 and watch D2 and E2.',
      checks: [{ type: 'cellValue', cell: 'C2', equals: 50 }],
      hints: ['Select C2 and type the new target.', 'Type 50, then Enter.', 'C2 should show 50. D2 and E2 follow it.'],
      explain: 'Only 61 kg beats 50, so the count fell to 1 and the total to 61. Neither formula changed.',
      tips: [BASICS.tapTwice, 'A rule from a cell follows the cell.'],
      solution: [
        { tap: 'C2', say: 'Select C2.' },
        { key: '5', say: 'Type 50.' },
        { key: '0' },
        { key: 'enter', say: 'Enter. The answers follow.' },
      ],
    },
    choice({
      id: 'xl.u8.l4.e6',
      skill: RULE_CELL,
      prompt: 'Which rule counts the bins over the number in C2?',
      options: ['">"&C2', '">C2"', '>C2'],
      right: 0,
      hints: ['What does C2 mean inside quote marks?', 'In quotes, C2 is just two letters.', 'The sign is in quotes, and & joins the cell.'],
      explain: 'Inside quotes, C2 is only text. ">"&C2 joins the sign to the number C2 holds.',
      tips: ['Anything in quote marks is taken as it is written.', 'A rule must still go in as text.'],
    }),
    fix({
      id: 'xl.u8.l4.e7',
      skill: RULE_CELL,
      sheet: target,
      prompt: 'D2 shows 0, though three bins beat the target. Correct it.',
      cell: 'D2',
      broken: '=COUNTIF(B2:B6,">C2")',
      formula: '=COUNTIF(B2:B6,">"&C2)',
      uses: 'COUNTIF',
      hints: ['The rule looks for kg over the word C2.', 'Type it again: COUNTIF , Kg , ">" & C2'],
      explain: 'With C2 inside the quotes, nothing could match. Joined with &, the rule reads ">40": 3 bins.',
      tips: ['A count of 0 is worth a second look.', FORMULAS.check],
    }),
    task({
      id: 'xl.u8.l4.e8',
      skill: RULE_CELL,
      apply: true,
      sheet: named,
      prompt: 'Total the kg of whoever C2 names. Put it in D2.',
      cell: 'D2',
      formula: '=SUMIF(A2:A6,C2,B2:B6)',
      uses: 'SUMIF',
      hints: ['To match a cell exactly, the rule can be the cell itself.', 'SUMIF , pickers , C2 , Kg'],
      explain: 'C2 says Ana, whose bins weighed 28 and 50 kg: 78. Type Ben in C2 and it totals his.',
      tips: ['No sign needed: a cell on its own means “equal to it”.', 'One cell can steer a whole report.'],
    }),
    task({
      id: 'xl.u8.l4.e9',
      skill: BETWEEN,
      apply: true,
      sheet: band,
      prompt: 'Count the bins from D2 to D3 kg, in D4.',
      cell: 'D4',
      formula: '=COUNTIFS(B2:B6,">="&D2,B2:B6,"<="&D3)',
      uses: 'COUNTIFS',
      hints: ['At least the From cell, at most the To cell, each joined with &.', 'COUNTIFS , Kg , ">=" & D2 , Kg , "<=" & D3'],
      explain: '35, 42 and 50 kg fall from 30 to 50: 3. Change the band and the count follows.',
      tips: ['Both edges of a band can live in cells.', 'Join each sign to its own cell.'],
    }),
    task({
      id: 'xl.u8.l4.e10',
      skill: BETWEEN,
      apply: true,
      sheet: period,
      prompt: 'Pay period. Total the kg picked from D2 to D3, in D4.',
      cell: 'D4',
      formula: '=SUMIFS(B2:B6,A2:A6,">="&D2,A2:A6,"<="&D3)',
      uses: 'SUMIFS',
      hints: ['Add the Kg, where the date is at least D2 and at most D3.', 'SUMIFS , Kg , dates , ">=" & D2 , dates , "<=" & D3'],
      explain: '6, 9 and 13 Mar fall in the period: 35, 50 and 45 kg make 130.',
      tips: ['A date is a number of days, so it works in a rule.', 'Keep the dates in cells, not typed into the formula.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u8.l4.p1',
      skill: BETWEEN,
      sheet: asking(['Cow', 'Paddock', 'Litres'], HERD, ['20 to 25'], 'Count'),
      prompt: 'How many cows gave from 20 to 25 litres? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(C2:C6,">=20",C2:C6,"<=25")',
      uses: 'COUNTIFS',
      hints: ['Two rules on the litres: at least 20, at most 25.', 'COUNTIFS , litres , ">=20" , litres , "<=25"'],
      explain: 'Daisy’s 24 and Bella’s 22 are in the band, so the count is 2.',
      tips: tipsFor(BETWEEN),
    }),
    task({
      id: 'xl.u8.l4.p2',
      skill: BETWEEN,
      sheet: asking(['Feed', 'Supplier', 'Bags'], FEED, ['10 to 20'], 'Bags'),
      prompt: 'Total the deliveries of 10 to 20 bags, in E2.',
      cell: 'E2',
      formula: '=SUMIFS(C2:C6,C2:C6,">=10",C2:C6,"<=20")',
      uses: 'SUMIFS',
      hints: ['Add the bags, with two rules on the bags.', 'SUMIFS , bags , bags , ">=10" , bags , "<=20"'],
      explain: '20, 12 and 15 bags are in the band: 47. The 8 and the 25 are outside it.',
      tips: tipsFor(BETWEEN),
    }),
    task({
      id: 'xl.u8.l4.p3',
      skill: BETWEEN,
      sheet: asking(['Route', 'Customer', 'Boxes'], ORDERS, ['8 to 12'], 'Count'),
      prompt: 'How many orders were from 8 to 12 boxes? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(C2:C6,">=8",C2:C6,"<=12")',
      uses: 'COUNTIFS',
      hints: ['Two rules on the boxes: at least 8, at most 12.', 'COUNTIFS , boxes , ">=8" , boxes , "<=12"'],
      explain: '12, 8 and 10 boxes are in the band, so the count is 3.',
      tips: tipsFor(BETWEEN),
    }),
    task({
      id: 'xl.u8.l4.p4',
      skill: RULE_CELL,
      sheet: milking,
      prompt: 'How many cows gave more than the target in C2? Count them in D2.',
      cell: 'D2',
      formula: '=COUNTIF(B2:B6,">"&C2)',
      uses: 'COUNTIF',
      hints: ['The sign in quotes, joined to C2 with &.', 'COUNTIF , litres , ">" & C2'],
      explain: 'Clover’s 26 and Mabel’s 30 beat 25 litres, so the count is 2.',
      tips: tipsFor(RULE_CELL),
    }),
    task({
      id: 'xl.u8.l4.p5',
      skill: RULE_CELL,
      sheet: bySupplier,
      prompt: 'Total the bags from the supplier C2 names, in D2.',
      cell: 'D2',
      formula: '=SUMIF(A2:A6,C2,B2:B6)',
      uses: 'SUMIF',
      hints: ['The rule can be C2 itself.', 'SUMIF , suppliers , C2 , bags'],
      explain: 'C2 says Mill St, which brought 12 and 8 bags: 20.',
      tips: tipsFor(RULE_CELL),
    }),
    task({
      id: 'xl.u8.l4.p6',
      skill: RULE_CELL,
      sheet: bigger,
      prompt: 'How many orders were over the number in C2? Count them in D2.',
      cell: 'D2',
      formula: '=COUNTIF(B2:B6,">"&C2)',
      uses: 'COUNTIF',
      hints: ['The sign in quotes, joined to C2 with &.', 'COUNTIF , boxes , ">" & C2'],
      explain: '12, 15 and 10 boxes are over 9, so the count is 3.',
      tips: tipsFor(RULE_CELL),
    }),
  ],
};
