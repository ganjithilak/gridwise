import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const FILTER = 'xl.filter';
const SUBTOTAL = 'xl.subtotal';

/** The stall's sales log for three days: what was sold, and how much. */
const log = table(
  ['Day', 'Produce', 'Kg'],
  [
    ['Mon', 'Apples', 40],
    ['Mon', 'Pears', 12],
    ['Tue', 'Apples', 35],
    ['Tue', 'Carrots', 50],
    ['Wed', 'Pears', 18],
  ],
);
/** Two days of the log with boxes as well, totalled with SUM, and the filter showing apples only. */
const logTotal: SheetSpec = {
  ...table(
    ['Day', 'Produce', 'Kg', 'Boxes'],
    [
      ['Mon', 'Apples', 40, 8],
      ['Mon', 'Pears', 12, 2],
      ['Tue', 'Carrots', 50, 10],
      ['Tue', 'Apples', 35, 7],
    ],
    { footer: 'Total', cells: { C6: '=SUM(C2:C5)', D6: '=SUM(D2:D5)' } },
  ),
  table: 'A1:D5',
  autofilter: { table: 'A1:D5', col: 'B', show: ['Apples'] },
};
/** The pickers' bins, filtered to Ana's, with the total still to come. */
const bins: SheetSpec = {
  ...table(
    ['Picker', 'Crop', 'Kg'],
    [
      ['Ana', 'Apples', 22],
      ['Ben', 'Pears', 18],
      ['Cy', 'Apples', 24],
      ['Ana', 'Pears', 19],
    ],
    { footer: 'Total' },
  ),
  table: 'A1:C5',
  autofilter: { table: 'A1:C5', col: 'A', show: ['Ana'] },
};
/** Yesterday's filter is still on the log. */
const leftOn: SheetSpec = { ...log, table: 'A1:C6', autofilter: { table: 'A1:C6', col: 'B', show: ['Pears'] } };
/** This week's wholesale orders and the route each goes out on. */
const orders = table(
  ['Customer', 'Route', 'Boxes'],
  [
    ['River Cafe', 'River', 6],
    ['Hill Market', 'Hill', 14],
    ['Town Grocer', 'River', 9],
    ['Bay Deli', 'Hill', 4],
    ['Mill Bakery', 'Hill', 7],
  ],
);

/** Practice: the cool room's crates. */
const crates = table(
  ['Crate', 'Crop', 'Kg'],
  [
    ['C1', 'Pears', 15],
    ['C2', 'Apples', 20],
    ['C3', 'Pears', 14],
    ['C4', 'Plums', 9],
    ['C5', 'Apples', 18],
  ],
);
/** Practice: the deliveries, filtered to the Hill route, with the boxes to be totalled. */
const hillRun: SheetSpec = {
  ...table(['Customer', 'Route', 'Boxes'], [['Hill Market', 'Hill', 14], ['River Cafe', 'River', 6], ['Town Grocer', 'River', 9], ['Bay Deli', 'Hill', 4]], { footer: 'Total' }),
  table: 'A1:C5',
  autofilter: { table: 'A1:C5', col: 'B', show: ['Hill'] },
};

/** Orders waiting to be picked up from the shed, with a total row still to fill. */
const pickup: SheetSpec = {
  ...table(
    ['Customer', 'Crop', 'Kg'],
    [
      ['River Cafe', 'Apples', 30],
      ['Bay Deli', 'Pears', 12],
      ['Hill Market', 'Apples', 25],
      ['Town Grocer', 'Plums', 8],
    ],
    { footer: 'Total' },
  ),
  table: 'A1:C5',
};
/** Practice: the cool room's crates with a pears filter left on. */
const cratesLeftOn: SheetSpec = { ...crates, table: 'A1:C6', autofilter: { table: 'A1:C6', col: 'B', show: ['Pears'] } };
/** Practice: the deliveries, filtered to the River route. */
const riverRun: SheetSpec = { ...hillRun, autofilter: { table: 'A1:C5', col: 'B', show: ['River'] } };
/** Practice: four crates, filtered to apples, with a total to fill. */
const appleCrates: SheetSpec = {
  ...table(['Crate', 'Crop', 'Kg'], [['C1', 'Pears', 15], ['C2', 'Apples', 20], ['C3', 'Pears', 14], ['C5', 'Apples', 18]], { footer: 'Total' }),
  table: 'A1:C5',
  autofilter: { table: 'A1:C5', col: 'B', show: ['Apples'] },
};

export const filterTheTable: Lesson = {
  id: 'xl.u7.l1',
  title: 'Filter the Table',
  summary: 'Show only the rows you need from the stall’s sales log, and total what shows.',
  recap: [
    'Filter hides the rows that don’t match. They are still there, just out of sight.',
    'Tick the values to show, or set a condition such as greater than 30.',
    'SUBTOTAL(9, range) adds up only the rows a filter leaves showing.',
  ],
  newSkills: [FILTER, SUBTOTAL],
  hideKeys: ['$', '*', '/', '+', '-'],
  exercises: [
    {
      id: 'xl.u7.l1.e1',
      type: 'demo',
      skill: FILTER,
      sheet: { ...log, table: 'A1:C6' },
      tools: ['filter'],
      script: [
        { tap: 'B2', say: 'Three days of sales. Which days sold apples?' },
        { tool: 'filter', say: 'Filter puts a button on every heading.' },
        { choose: { field: 'values', value: 'Pears' }, say: 'Untick what you don’t want to see: Pears...' },
        { choose: { field: 'values', value: 'Carrots' }, say: '...and Carrots. Only Apples stays ticked.' },
        { apply: true, say: 'Apply. The other rows are hidden, not deleted.' },
      ],
      prompt: 'Your turn. Show only the Pears rows.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Pears'] } }],
      hints: ['Open the filter on the Produce column again.', 'Tick Pears, and untick Apples.', 'Two rows should show: Mon 12 and Wed 18.'],
      explain: 'A filter shows the rows that match what is ticked. The rest wait, hidden, until you change it.',
      tips: ['Row numbers jump where a filter hides rows.', BASICS.headings],
      solution: [
        { tap: 'B4', say: 'Select a cell in the Produce column.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'values', value: 'Apples' }, say: 'Untick Apples.' },
        { choose: { field: 'values', value: 'Pears' }, say: 'Tick Pears.' },
        { apply: true, say: 'Apply. Only the pears show.' },
      ],
    },
    {
      id: 'xl.u7.l1.e2',
      type: 'grid-task',
      skill: FILTER,
      sheet: { ...log, table: 'A1:C6' },
      tools: ['filter'],
      prompt: 'Show only Tuesday’s sales.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'A', show: ['Tue'] } }],
      hints: ['This time the filter goes on the Day column.', 'Select a Day cell, open Filter, then leave only Tue ticked.', 'Two rows should show: Apples 35 and Carrots 50.'],
      explain: 'The filter opened on the column of the selected cell: Day, this time.',
      tips: ['The filter works on the column of the cell you select.', BASICS.free],
      solution: [
        { tap: 'A2', say: 'Select a Day cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'values', value: 'Mon' }, say: 'Untick Mon...' },
        { choose: { field: 'values', value: 'Wed' }, say: '...and Wed.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l1.e3',
      type: 'grid-task',
      skill: FILTER,
      sheet: { ...log, table: 'A1:C6' },
      tools: ['filter'],
      prompt: 'Show only the sales of more than 30 kg.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'C', op: '>', value: '30' } }],
      hints: ['Numbers can be filtered with a condition instead of ticking.', 'Open Filter on the Kg column, tap >, then type 30.', 'Three rows should show: 40, 35 and 50.'],
      explain: 'A condition filters numbers: greater than 30 keeps 40, 35 and 50, whatever the other values are.',
      tips: ['> means greater than. < means less than.', 'A condition keeps working when the numbers change.'],
      solution: [
        { tap: 'C2', say: 'Select a Kg cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'op', value: '>' }, say: 'Greater than...' },
        { key: '3', say: '...30.' },
        { key: '0' },
        { apply: true, say: 'Apply. Three rows are left.' },
      ],
    },
    demo({
      id: 'xl.u7.l1.e4',
      skill: SUBTOTAL,
      sheet: logTotal,
      script: [
        { tap: 'C6', say: 'Only apples show, but the Kg total says 137.' },
        { say: 'SUM adds every row, hidden ones too.' },
        { chip: 'SUBTOTAL', say: 'SUBTOTAL adds only the rows on show.' },
        { key: '9', say: '9 means add up. Then the range.' },
        { key: ',' },
        { drag: 'C2:C5', say: 'The whole range, hidden rows and all.' },
        { key: 'enter', say: 'Enter. 75 kg of apples.' },
      ],
      prompt: 'Your turn. Do the same for the Boxes total in D6.',
      cell: 'D6',
      formula: '=SUBTOTAL(9,D2:D5)',
      uses: 'SUBTOTAL',
      hints: ['Select D6 and type the new formula over the SUM.', 'SUBTOTAL, then 9, a comma, then the Boxes range.'],
      explain: 'SUBTOTAL(9, …) adds up what the filter leaves showing: 15 boxes of apples.',
      tips: ['9 is SUBTOTAL’s code for adding up. 1 is for the average.', FORMULAS.shows],
      says: ['Select D6. Typing replaces the SUM.', 'SUBTOTAL.', '9 means add up.', 'Then the range.', 'Enter. 15 boxes of apples.'],
      drag: true,
    }),
    task({
      id: 'xl.u7.l1.e5',
      skill: SUBTOTAL,
      sheet: bins,
      prompt: 'Ana’s bins are showing. Total the kg in C6 so the total follows the filter.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['A total that follows the filter needs SUBTOTAL, not SUM.', 'SUBTOTAL, 9, a comma, then the whole Kg range.'],
      explain: 'Ana’s two bins add up to 41. Change the filter and the total follows.',
      tips: [FORMULAS.range, 'Give SUBTOTAL the whole range. It skips the hidden rows itself.'],
      drag: true,
    }),
    {
      id: 'xl.u7.l1.e6',
      type: 'grid-task',
      skill: FILTER,
      sheet: leftOn,
      tools: ['clearFilter'],
      prompt: 'Yesterday’s filter is still on. Clear it so every row shows again.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6' } }],
      hints: ['One button takes the condition off the filter.', 'Tap Clear filter.', 'All five rows should be back.'],
      explain: 'Clear filter brings every row back. The buttons stay on the headings for next time.',
      tips: ['Jumping row numbers mean a filter is hiding rows.', BASICS.hint],
      solution: [{ tool: 'clearFilter', say: 'Clear filter. Every row is back.' }],
    },
    choice({
      id: 'xl.u7.l1.e7',
      skill: FILTER,
      sheet: { ...log, rows: 4, grid: log.grid!.slice(0, 4) },
      prompt: 'A filter hides the Pears row. What happens to its numbers?',
      options: ['They are still there, out of sight', 'They are deleted from the sheet', 'They move to the bottom of the table'],
      right: 0,
      hints: ['Think about what Clear filter did.', 'Clearing the filter brought the rows back unchanged.', 'Hidden is not deleted.'],
      explain: 'A filter only hides rows. Clear it and they are back, numbers and all.',
      tips: ['A filter changes what you see, never what is stored.', BASICS.back],
    }),
    {
      id: 'xl.u7.l1.e8',
      type: 'grid-task',
      skill: FILTER,
      sheet: { ...orders, table: 'A1:C6' },
      tools: ['filter'],
      prompt: 'The van is doing the Hill route. Show only the Hill orders.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Hill'] } }],
      hints: ['Filter by the Route column.', 'Select a Route cell, open Filter, then leave only Hill ticked.', 'Three orders should show: Hill Market, Bay Deli and Mill Bakery.'],
      explain: 'The driver sees only the Hill orders. The River orders are waiting, hidden, for tomorrow.',
      tips: ['A filter is the quickest way to answer “which rows…?”', BASICS.labels],
      solution: [
        { tap: 'B2', say: 'Select a Route cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'values', value: 'River' }, say: 'Untick River.' },
        { apply: true, say: 'Apply. The Hill orders only.' },
      ],
    },
    {
      id: 'xl.u7.l1.e9',
      type: 'grid-task',
      skill: SUBTOTAL,
      apply: true,
      sheet: pickup,
      tools: ['filter'],
      chips: ['SUBTOTAL'],
      prompt: 'Show only the apple orders, then total their kg in C6 with SUBTOTAL.',
      checks: [
        { type: 'filtered', filter: { table: 'A1:C5', col: 'B', show: ['Apples'] } },
        { type: 'outcome', cell: 'C6', reference: '=SUBTOTAL(9,C2:C5)' },
        { type: 'formulaUses', cell: 'C6', fn: 'SUBTOTAL' },
      ],
      hints: ['Two jobs: the filter on Crop, then the total.', 'Filter Crop to Apples. Then C6: SUBTOTAL, 9, comma, C2 : C5.', 'C6 should be =SUBTOTAL(9,C2:C5), showing 55.'],
      explain: 'Two apple orders, 55 kg to load. Switch the filter to pears and the total becomes 12.',
      tips: ['Filter first, then a total that follows the filter.', 'Together, a filter and SUBTOTAL answer “how much of…?”'],
      solution: [
        { tap: 'B2', say: 'Select a Crop cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'values', value: 'Pears' }, say: 'Untick Pears...' },
        { choose: { field: 'values', value: 'Plums' }, say: '...and Plums.' },
        { apply: true, say: 'Apply. Only apples show.' },
        ...typing('C6', '=SUBTOTAL(9,C2:C5)', { drag: true }),
      ],
    },
  ],
  practice: [
    {
      id: 'xl.u7.l1.p1',
      type: 'grid-task',
      skill: FILTER,
      sheet: { ...crates, table: 'A1:C6' },
      tools: ['filter'],
      prompt: 'Show only the crates of pears.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Pears'] } }],
      hints: ['Filter by the Crop column.', 'Select a Crop cell, open Filter, then leave only Pears ticked.', 'Two crates should show: C1 and C3.'],
      explain: 'Only the pears show. The other crates are hidden until the filter changes.',
      tips: tipsFor(FILTER),
      solution: [
        { tap: 'B2', say: 'Select a Crop cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'values', value: 'Apples' }, say: 'Untick Apples...' },
        { choose: { field: 'values', value: 'Plums' }, say: '...and Plums.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    task({
      id: 'xl.u7.l1.p2',
      skill: SUBTOTAL,
      sheet: hillRun,
      prompt: 'Hill is showing. Total its boxes in C6 so the total follows the filter.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['SUBTOTAL totals what the filter shows.', 'SUBTOTAL, 9, a comma, then the Boxes range.'],
      explain: '18 boxes go out on the Hill route. SUBTOTAL left the River orders out.',
      tips: tipsFor(SUBTOTAL),
      drag: true,
    }),
    {
      id: 'xl.u7.l1.p3',
      type: 'grid-task',
      skill: FILTER,
      sheet: { ...crates, table: 'A1:C6' },
      tools: ['filter'],
      prompt: 'Show only the crates over 15 kg.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'C', op: '>', value: '15' } }],
      hints: ['Filter the Kg column with a condition.', 'Open Filter on the Kg column, tap >, then type 15.', 'Two crates should show: 20 and 18.'],
      explain: 'Greater than 15 keeps the 20 kg and 18 kg crates.',
      tips: tipsFor(FILTER),
      solution: [
        { tap: 'C2', say: 'Select a Kg cell.' },
        { tool: 'filter', say: 'Open the filter.' },
        { choose: { field: 'op', value: '>' }, say: 'Greater than...' },
        { key: '1', say: '...15.' },
        { key: '5' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l1.p4',
      type: 'grid-task',
      skill: FILTER,
      sheet: cratesLeftOn,
      tools: ['clearFilter'],
      prompt: 'A pears filter is still on. Clear it so every crate shows.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6' } }],
      hints: ['One button takes the condition off.', 'Tap Clear filter.', 'All five crates should be back.'],
      explain: 'Every crate is back in view.',
      tips: tipsFor(FILTER),
      solution: [{ tool: 'clearFilter', say: 'Clear filter.' }],
    },
    task({
      id: 'xl.u7.l1.p5',
      skill: SUBTOTAL,
      sheet: riverRun,
      prompt: 'River is showing. Total its boxes in C6 so the total follows the filter.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['SUBTOTAL totals what the filter shows.', 'SUBTOTAL, 9, a comma, then the Boxes range.'],
      explain: '15 boxes go out on the River route.',
      tips: tipsFor(SUBTOTAL),
      drag: true,
    }),
    task({
      id: 'xl.u7.l1.p6',
      skill: SUBTOTAL,
      sheet: appleCrates,
      prompt: 'Apples are showing. Total their kg in C6 so the total follows the filter.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['A total that follows the filter needs SUBTOTAL.', 'SUBTOTAL, 9, a comma, then the whole Kg range.'],
      explain: 'The two apple crates hold 38 kg.',
      tips: tipsFor(SUBTOTAL),
      drag: true,
    }),
  ],
};
