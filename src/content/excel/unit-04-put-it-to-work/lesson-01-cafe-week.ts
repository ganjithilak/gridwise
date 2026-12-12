import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { table, task, typing, withCells } from '../build';
import { FORMULAS } from '../tips';

const bold = { bold: true };

const days: [string, number, number][] = [
  ['Mon', 120, 80],
  ['Tue', 95, 60],
  ['Wed', 140, 90],
  ['Thu', 110, 70],
  ['Fri', 160, 100],
];

/** The cafe's week: what came in and what went out each day. */
const week = table(['Day', 'Sales', 'Costs', 'Profit'], days, { footer: 'Total' });
const weekStarted = withCells(week, { D2: '=B2-C2' });
const weekFilled = withCells(week, { D2: '=B2-C2', D3: '=B3-C3', D4: '=B4-C4', D5: '=B5-C5', D6: '=B6-C6' });

/** Just the Sales, with a labelled cell beside them for one answer. Kept to six rows so the keys fit under it. */
const sales = (label: string): SheetSpec => ({
  cols: 4,
  rows: 6,
  grid: [['Day', 'Sales', '', label], ...days.map(([day, amount]) => [day, amount])],
  formats: { 'A1:D1': bold },
});

/** The landlord takes a share of each day's sales. The share is written once, in E2. */
const rent: SheetSpec = {
  cols: 5,
  rows: 6,
  grid: [['Day', 'Sales', 'Rent', '', 'Rate'], ['Mon', 120, null, null, 0.1], ['Tue', 95], ['Wed', 140], ['Thu', 110], ['Fri', 160]],
  formats: { 'A1:E1': bold, E2: { numFmt: 'percent' } },
};

/** Each day's sales, with room to label it. */
const labelled = table(['Day', 'Sales', 'Verdict'], days.map(([day, amount]) => [day, amount]));

/**
 * Fruit: a week of a cafe's books, start to finish. Nothing new is taught here. Every
 * step is a real job done with what the "First formulas" unit covered.
 */
export const cafeWeek: Lesson = {
  id: 'xl.u4.l1',
  title: 'Project: The Cafe Week',
  summary: 'Away from the farm: do a cafe’s books for a week, from profit to rent.',
  recap: [
    'One formula, filled down, worked out the whole Profit column.',
    'SUM, AVERAGE and MAX each answered a question about the week.',
    'The same skills run the farm’s books, a cafe’s, or your own.',
  ],
  newSkills: [],
  exercises: [
    task({
      id: 'xl.u4.l1.e1',
      skill: 'xl.formula.arithmetic',
      apply: true,
      sheet: week,
      prompt: 'A friend’s cafe needs its books done. Work out Monday’s profit in D2.',
      cell: 'D2',
      formula: '=B2-C2',
      hints: ['Profit is what is left of the sales after the costs.', '= , the Sales cell, - , the Costs cell'],
      explain: 'Sales minus Costs: 120 - 80 leaves a Profit of 40.',
      tips: [FORMULAS.equals, FORMULAS.tapCell],
    }),
    {
      id: 'xl.u4.l1.e2',
      type: 'grid-task',
      skill: 'xl.fill',
      apply: true,
      sheet: weekStarted,
      tools: ['fill'],
      prompt: 'Now the rest of the week. Fill the Profit formula down to Friday.',
      checks: [{ type: 'filledResults', range: 'D2:D6', reference: '=B2-C2' }],
      hints: ['Select the cell with the formula first.', 'Drag the small square on the corner of D2 down to D6.', 'D3 should end up as =B3-C3.'],
      explain: 'Five days of profit from one formula. Each copy uses its own row.',
      tips: ['The small square on the corner of a cell is the fill handle.', 'Filling copies a formula and moves its references with it.'],
      solution: [
        { tap: 'D2', say: 'Select D2, the formula to copy.' },
        { fill: 'D2:D6', say: 'Drag its corner down to D6.' },
      ],
    },
    task({
      id: 'xl.u4.l1.e3',
      skill: 'xl.sum.range',
      apply: true,
      sheet: weekFilled,
      prompt: 'How much did the cafe make this week? Total the profit in D7.',
      cell: 'D7',
      formula: '=SUM(D2:D6)',
      uses: 'SUM',
      hints: ['One function adds up a whole range.', 'SUM , the first Profit cell , : , the last Profit cell'],
      explain: 'SUM adds the five days: 40, 35, 50, 40 and 60 make 225.',
      tips: [FORMULAS.range, FORMULAS.bracket],
    }),
    task({
      id: 'xl.u4.l1.e4',
      skill: 'xl.average',
      apply: true,
      sheet: sales('Average'),
      prompt: 'What does a typical day bring in? Put the average sales in D2.',
      cell: 'D2',
      formula: '=AVERAGE(B2:B6)',
      uses: 'AVERAGE',
      hints: ['There is a function that shares a total over the days.', 'AVERAGE , the first Sales cell , : , the last Sales cell'],
      explain: 'The five days add to 625. Shared over 5 days, that is 125 a day.',
      tips: [FORMULAS.fn, FORMULAS.shows],
    }),
    task({
      id: 'xl.u4.l1.e5',
      skill: 'xl.minmax',
      apply: true,
      sheet: sales('Best'),
      prompt: 'How much did the best day take? Find the biggest sales figure in D2.',
      cell: 'D2',
      formula: '=MAX(B2:B6)',
      uses: 'MAX',
      hints: ['One function finds the biggest number in a range.', 'MAX , the first Sales cell , : , the last Sales cell'],
      explain: 'MAX looks through the week and finds 160, on Friday.',
      tips: [FORMULAS.check, FORMULAS.updates],
    }),
    {
      id: 'xl.u4.l1.e6',
      type: 'grid-task',
      skill: 'xl.absolute',
      apply: true,
      sheet: rent,
      tools: ['fill'],
      prompt: 'Rent is sales times the rate in E2. Write C2, then fill down to Friday.',
      checks: [{ type: 'filledResults', range: 'C2:C6', reference: '=B2*$E$2' }],
      hints: ['Every day uses the same rate, so that reference needs locking.', 'In C2: = , B2 , * , E2 , $ . Then drag the corner down to C6.', '=B2*$E$2'],
      explain: 'Every day multiplies by the one rate in E2, because the $ keeps it there.',
      tips: ['$ locks a reference, so a fill cannot move it.', 'Tap a cell, then $, to lock it. A1 becomes $A$1.'],
      solution: [...typing('C2', '=B2*$E$2'), { fill: 'C2:C6', say: 'Now drag the corner of C2 down to C6.' }],
    },
    task({
      id: 'xl.u4.l1.e7',
      skill: 'xl.minmax',
      apply: true,
      sheet: sales('Slowest'),
      prompt: 'And the slowest day? Find the smallest sales figure in D2.',
      cell: 'D2',
      formula: '=MIN(B2:B6)',
      uses: 'MIN',
      moreChips: ['MAX'],
      hints: ['The slowest day took the least.', 'MIN , the first Sales cell , : , the last Sales cell'],
      explain: 'MIN finds 95, on Tuesday: 65 less than the best day.',
      tips: ['The gap between best and worst shows how steady trade is.', 'MIN and MAX are a pair: ask both.'],
    }),
    task({
      id: 'xl.u4.l1.e8',
      skill: 'xl.if',
      apply: true,
      sheet: labelled,
      prompt: 'A good day takes 120 or more. Label Monday "Good" or "Quiet" in C2.',
      cell: 'C2',
      formula: '=IF(B2>=120,"Good","Quiet")',
      uses: 'IF',
      hints: ['IF: is the sales figure at least 120? Then the two labels.', 'IF , B2 >= 120 , comma , "Good" , comma , "Quiet"'],
      explain: 'Monday took exactly 120, which is at least 120: Good.',
      tips: ['A label makes a column of numbers quick to read.', 'Choose >= when the mark itself counts.'],
    }),
    task({
      id: 'xl.u4.l1.e9',
      skill: 'xl.countif',
      apply: true,
      sheet: sales('Good days'),
      prompt: 'How many days took 120 or more? Count them in D2.',
      cell: 'D2',
      formula: '=COUNTIF(B2:B6,">=120")',
      uses: 'COUNTIF',
      hints: ['Count only the sales that meet the rule.', 'COUNTIF , the Sales cells , comma , ">=120"'],
      explain: 'Monday, Wednesday and Friday reached 120: 3 good days out of 5.',
      tips: ['A count with a rule is COUNTIF.', 'The rule goes in quote marks, sign first.'],
    }),
  ],
};
