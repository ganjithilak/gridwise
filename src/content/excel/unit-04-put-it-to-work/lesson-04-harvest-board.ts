import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { table, task } from '../build';
import { BASICS, FORMULAS } from '../tips';

/** The season's picking log: one line per picking, as it was written up each evening. */
const log: SheetSpec = {
  ...table(
    ['Picker', 'Crop', 'Kg'],
    [
      ['Ana', 'Apples', 120],
      ['Ben', 'Pears', 85],
      ['Ana', 'Pears', 55],
      ['Cy', 'Apples', 140],
      ['Ben', 'Plums', 90],
    ],
  ),
  cols: 6,
  table: 'A1:C6',
};
/** The log, filtered to the pears for the board, with the total still to come. */
const pearsOnly: SheetSpec = {
  ...table(['Picker', 'Crop', 'Kg'], [['Ben', 'Pears', 85], ['Ana', 'Apples', 120], ['Cy', 'Apples', 140], ['Ana', 'Pears', 55]], { footer: 'Total' }),
  table: 'A1:C5',
  autofilter: { table: 'A1:C5', col: 'B', show: ['Pears'] },
};
/** Each crop's season against its target. */
const season = table(['Crop', 'Kg', 'Target'], [['Apples', 260, 200], ['Pears', 140, 180], ['Plums', 90, 80], ['Carrots', 210, 200]]);
/** What is left of each crop, and what will become of it. */
const leftovers = table(['Crop', 'Status', 'Options'], [['Apples', null, 'Sold'], ['Pears', null, 'Stored'], ['Plums', null, 'Jam'], ['Carrots']]);
/** Each crop's season against its target, with a column for the verdict. */
const verdicts = table(['Crop', 'Kg', 'Target', 'Result'], [['Apples', 260, 200], ['Pears', 140, 180], ['Plums', 90, 80], ['Carrots', 210, 200]]);
/** The last four market weeks. */
const weeks = table(['Week', 'Takings'], [['Wk 1', 980], ['Wk 2', 1140], ['Wk 3', 870], ['Wk 4', 1260]]);

/**
 * Fruit: the end-of-season board in the packing shed, built with every data tool from
 * Data Tools. Nothing new is taught; each step is a job the board needs done.
 */
export const harvestBoard: Lesson = {
  id: 'xl.u4.l4',
  title: 'Project: The Harvest Board',
  summary: 'Build the packing shed’s season board: filter, highlight, summarise and chart.',
  recap: [
    'Filter, SUBTOTAL, Highlight, a pivot table and charts all worked on one log.',
    'Each tool answers its own question: which rows, what stands out, how much.',
  ],
  newSkills: [],
  exercises: [
    {
      id: 'xl.u4.l4.e1',
      type: 'grid-task',
      skill: 'xl.filter',
      sheet: log,
      tools: ['filter'],
      apply: true,
      prompt: 'The board shows one crop at a time. Filter the log to the Pears.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Pears'] } }],
      hints: ['Filter by the Crop column.', 'Select a Crop cell, tap Filter, then leave only Pears ticked.', 'Two lines should show: Ben 85 and Ana 55.'],
      explain: 'The board shows the pears alone. The rest of the log is waiting underneath.',
      tips: ['A filter is the quickest way to answer “which rows…?”', BASICS.headings],
      solution: [
        { tap: 'B2', say: 'Select a Crop cell.' },
        { tool: 'filter', say: 'Filter.' },
        { choose: { field: 'values', value: 'Apples' }, say: 'Untick Apples...' },
        { choose: { field: 'values', value: 'Plums' }, say: '...and Plums.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    task({
      id: 'xl.u4.l4.e2',
      skill: 'xl.subtotal',
      sheet: pearsOnly,
      apply: true,
      prompt: 'Total the pears in C6, so the total follows whatever the board is filtered to.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['A total that follows the filter is SUBTOTAL, not SUM.', 'SUBTOTAL, 9, a comma, then the Kg range.'],
      explain: '140 kg of pears. Filter the board to another crop and the total follows.',
      tips: [FORMULAS.range, 'Give SUBTOTAL the whole range. It skips the hidden rows itself.'],
      drag: true,
    }),
    {
      id: 'xl.u4.l4.e3',
      type: 'grid-task',
      skill: 'xl.highlight',
      sheet: season,
      tools: ['highlight'],
      apply: true,
      prompt: 'Make the big crops stand out: colour kilograms of 200 or more green.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '>=', value: '200', colour: 'green' }],
      hints: ['200 itself counts.', 'Select B2:B5, tap Highlight, then >= 200 in green.', 'Apples and Carrots should turn green.'],
      explain: 'Apples and carrots passed 200 kg, so they are green on the board.',
      tips: ['> is more than. >= is more than or equal to.', BASICS.free],
      solution: [
        { drag: 'B2:B5', say: 'Select the kilograms.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '>=' }, say: '200 or more.' },
        { key: '2' },
        { key: '0' },
        { key: '0' },
        { choose: { field: 'colour', value: 'green' }, say: 'Green.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u4.l4.e4',
      type: 'grid-task',
      skill: 'xl.pivot',
      sheet: log,
      tools: ['pivot'],
      apply: true,
      prompt: 'Who brought in the most? Total the kg for each picker in a pivot table.',
      checks: [{ type: 'pivotOf', rows: 'Picker', values: 'Kg' }],
      hints: ['One line per picker.', 'Select a cell in the log, tap Pivot, then Picker and Kg.', 'Ana 175, Ben 175, Cy 140.'],
      explain: 'Ana and Ben tie on 175 kg, and the grand total is the whole season: 490 kg.',
      tips: ['A pivot table puts its lines in A to Z order.', BASICS.labels],
      solution: [
        { tap: 'A2', say: 'Select a cell in the log.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Picker' }, say: 'One line per picker.' },
        { choose: { field: 'field', value: 'Kg' }, say: 'Adding up the kg.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u4.l4.e5',
      type: 'grid-task',
      skill: 'xl.chart',
      sheet: season,
      tools: ['chart'],
      apply: true,
      prompt: 'Chart each crop’s kilograms against its target: a column chart of A1:C5.',
      checks: [{ type: 'chartOf', range: 'A1:C5', chartType: 'column' }],
      hints: ['Two columns of numbers make two series.', 'Select A1:C5, tap Chart, then Column.', 'Each crop should show a Kg column beside a Target column.'],
      explain: 'Kg beside Target for every crop: the pears’ shortfall shows at a glance.',
      tips: ['Each column of numbers becomes its own series in the chart.', BASICS.bar],
      solution: [
        { drag: 'A1:C5', say: 'Select crops, kilograms and targets.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'column' }, say: 'Column.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u4.l4.e6',
      type: 'grid-task',
      skill: 'xl.dropdown',
      sheet: leftovers,
      tools: ['validate'],
      apply: true,
      prompt: 'Give B2:B5 a list of the options in C2:C4, then mark the Plums as Jam.',
      checks: [
        { type: 'listOffers', range: 'B2:B5', items: ['Sold', 'Stored', 'Jam'] },
        { type: 'cellValue', cell: 'B4', equals: 'Jam' },
      ],
      hints: ['First the list, then use it.', 'Select B2:B5, tap List, drag C2:C4, Apply. Then open B4’s list.', 'B4 should show Jam, and every Status cell should offer the three options.'],
      explain: 'The board takes only Sold, Stored or Jam now, and the plums are marked for the jam kitchen.',
      tips: ['Make the list once. Every cell in the range gets it.', BASICS.hint],
      solution: [
        { drag: 'B2:B5', say: 'Select the Status cells.' },
        { tool: 'validate', say: 'List.' },
        { drag: 'C2:C4', say: 'The options are in C2:C4.' },
        { apply: true, say: 'Apply.' },
        { tap: 'B4', say: 'Select B4...' },
        { tap: 'B4', say: '...and open its list.' },
        { choose: { field: 'item', value: 'Jam' }, say: 'Jam.' },
      ],
    },
    {
      id: 'xl.u4.l4.e7',
      type: 'grid-task',
      skill: 'xl.chart',
      sheet: weeks,
      tools: ['chart'],
      apply: true,
      prompt: 'Finish the board with the last four market weeks as a line chart.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'line' }],
      hints: ['Weeks in order: change over time.', 'Select A1:B5, tap Chart, then Line.', 'The line should end on the best week, 1260.'],
      explain: 'The season ends on its best week. The board is done.',
      tips: ['A line chart is for things measured over time.', BASICS.back],
      solution: [
        { drag: 'A1:B5', say: 'Select the weeks and takings.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    task({
      id: 'xl.u4.l4.e8',
      skill: 'xl.if',
      apply: true,
      sheet: verdicts,
      prompt: 'The board says whether each crop met its target. Label the pears in D3.',
      cell: 'D3',
      formula: '=IF(B3>=C3,"Met","Short")',
      uses: 'IF',
      hints: ['IF: is the Kg at least the Target? Then "Met" or "Short".', 'IF , B3 >= C3 , comma , "Met" , comma , "Short"'],
      explain: 'Pears reached 140 kg against a 180 kg target: Short, the one crop that fell behind.',
      tips: ['A one-word verdict reads better on a board than two numbers.', 'The board mixes formulas and data tools freely.'],
    }),
    {
      id: 'xl.u4.l4.e9',
      type: 'grid-task',
      skill: 'xl.sort',
      apply: true,
      sheet: weeks,
      tools: ['sortAsc', 'sortDesc'],
      prompt: 'Rank the market weeks on the board, best takings first.',
      checks: [{ type: 'rangeSorted', range: 'B2:B5', descending: true }],
      hints: ['Sort by Takings, biggest first.', 'Select any takings figure, then tap Z→A.', 'Week 4, with 1,260, should be on top.'],
      explain: 'Week 4 was the best and week 3 the quietest. The board is finished.',
      tips: ['Ranking is just a sort, biggest first.', 'Each week keeps its own takings when the rows move.'],
      solution: [
        { tap: 'B2', say: 'Select a takings figure.' },
        { tool: 'sortDesc', say: 'Z→A puts the best week first.' },
      ],
    },
  ],
};
