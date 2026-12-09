import type { SheetSpec } from '@/engine';
import { LIMITS, type Checkpoint } from '@/lessons/types';

import { table, task } from '../build';
import { tipsFor } from '../tips';

const bold = { bold: true };

/** The cool room's crates. */
const crates: SheetSpec = {
  ...table(['Crate', 'Crop', 'Kg'], [['C1', 'Pears', 15], ['C2', 'Apples', 20], ['C3', 'Pears', 14], ['C4', 'Plums', 9], ['C5', 'Apples', 18]]),
  table: 'A1:C6',
};
/** This week's orders. */
const orders: SheetSpec = {
  ...table(['Customer', 'Produce', 'Boxes'], [['River Cafe', 'Apples', 6], ['Hill Market', 'Pears', 14], ['Bay Deli', 'Apples', 4], ['Mill Bakery', 'Plums', 10]]),
  table: 'A1:C5',
};
/** The pickers' bins, filtered to Ben's, with the total to come. */
const bins: SheetSpec = {
  ...table(['Picker', 'Crop', 'Kg'], [['Ben', 'Pears', 18], ['Ana', 'Apples', 22], ['Ana', 'Pears', 19], ['Ben', 'Apples', 24]], { footer: 'Total' }),
  table: 'A1:C5',
  autofilter: { table: 'A1:C5', col: 'A', show: ['Ben'] },
};
/** The stall's stock. */
const stock = table(['Produce', 'Boxes'], [['Apples', 12], ['Pears', 4], ['Plums', 2], ['Tomatoes', 7], ['Carrots', 5]]);
/** The grading sheet. */
const grading = table(['Bin', 'Grade', 'Grades'], [['Bin 1', null, 'Top'], ['Bin 2', null, 'Good'], ['Bin 3', null, 'Jam'], ['Bin 4']]);
/** The harvest log, with room for a pivot table. */
const harvest: SheetSpec = {
  ...table(['Day', 'Crop', 'Kg'], [['Mon', 'Apples', 40], ['Mon', 'Pears', 12], ['Tue', 'Apples', 35], ['Tue', 'Carrots', 50], ['Wed', 'Pears', 18]]),
  cols: 6,
  table: 'A1:C6',
};
/** The harvest log with its pivot table, after Tuesday's carrots were corrected to 55 kg. */
const stale: SheetSpec = {
  ...harvest,
  grid: [
    ['Day', 'Crop', 'Kg', null, 'Crop', 'Sum of Kg'],
    ['Mon', 'Apples', 40, null, 'Apples', 75],
    ['Mon', 'Pears', 12, null, 'Carrots', 50],
    ['Tue', 'Apples', 35, null, 'Pears', 30],
    ['Tue', 'Carrots', 55, null, 'Grand Total', 155],
    ['Wed', 'Pears', 18],
  ],
  formats: { 'A1:C1': bold, 'E1:F1': bold, 'E5:F5': bold },
  pivots: [{ table: 'A1:C6', rows: 'Crop', values: 'Kg', fn: 'sum', at: 'E1' }],
};
/** The stall's takings through the week. */
const week = table(['Day', 'Takings'], [['Mon', 420], ['Tue', 380], ['Wed', 510], ['Thu', 460], ['Fri', 640]]);

/** The test at the end of Data Tools. Pass it without the lessons and the unit is skipped. */
export const unit7Test: Checkpoint = {
  id: 'xl.u7.test',
  title: 'Data Tools: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    {
      id: 'xl.u7.test.e1',
      type: 'grid-task',
      skill: 'xl.filter',
      sheet: crates,
      tools: ['filter', 'highlight', 'chart'],
      prompt: 'Show only the crates of apples.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C6', col: 'B', show: ['Apples'] } }],
      hints: ['Filter by the Crop column.', 'Select a Crop cell, tap Filter, then leave only Apples ticked.', 'Two crates should show: C2 and C5.'],
      explain: 'Only the apples show. The other crates are hidden until the filter changes.',
      tips: tipsFor('xl.filter'),
      solution: [
        { tap: 'B2', say: 'Select a Crop cell.' },
        { tool: 'filter', say: 'Filter.' },
        { choose: { field: 'values', value: 'Pears' }, say: 'Untick Pears...' },
        { choose: { field: 'values', value: 'Plums' }, say: '...and Plums.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.test.e2',
      type: 'grid-task',
      skill: 'xl.filter',
      sheet: orders,
      tools: ['filter', 'pivot', 'highlight'],
      prompt: 'Show only the orders of 10 boxes or more.',
      checks: [{ type: 'filtered', filter: { table: 'A1:C5', col: 'C', op: '>=', value: '10' } }],
      hints: ['A condition on the Boxes column.', 'Select a Boxes cell, tap Filter, then >= and 10.', 'Hill Market and Mill Bakery should show.'],
      explain: 'The condition keeps 14 and 10, and hides 6 and 4.',
      tips: ['>= means 10 counts as well.', 'A condition keeps working when the numbers change.'],
      solution: [
        { tap: 'C2', say: 'Select a Boxes cell.' },
        { tool: 'filter', say: 'Filter.' },
        { choose: { field: 'op', value: '>=' }, say: '10 or more.' },
        { key: '1' },
        { key: '0' },
        { apply: true, say: 'Apply.' },
      ],
    },
    task({
      id: 'xl.u7.test.e3',
      skill: 'xl.subtotal',
      sheet: bins,
      prompt: 'Ben’s bins are showing. Total the kg in C6 so the total follows the filter.',
      cell: 'C6',
      formula: '=SUBTOTAL(9,C2:C5)',
      uses: 'SUBTOTAL',
      hints: ['SUBTOTAL totals what the filter shows.', 'SUBTOTAL, 9, a comma, then the Kg range.'],
      explain: 'Ben’s two bins come to 42. SUBTOTAL left Ana’s out.',
      tips: tipsFor('xl.subtotal'),
      drag: true,
    }),
    {
      id: 'xl.u7.test.e4',
      type: 'grid-task',
      skill: 'xl.highlight',
      sheet: stock,
      tools: ['highlight', 'filter', 'chart'],
      prompt: 'Colour the stock under 5 boxes red.',
      checks: [{ type: 'highlights', range: 'B2:B6', op: '<', value: '5', colour: 'red' }],
      hints: ['Under 5 means less than 5.', 'Select B2:B6, tap Highlight, then < 5 in red.', 'Pears and Plums should turn red.'],
      explain: 'Pears and plums are under 5 boxes, so they are red.',
      tips: tipsFor('xl.highlight'),
      solution: [
        { drag: 'B2:B6', say: 'Select the boxes.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '<' }, say: 'Less than 5.' },
        { key: '5' },
        { choose: { field: 'colour', value: 'red' }, say: 'Red.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.test.e5',
      type: 'grid-task',
      skill: 'xl.dropdown',
      sheet: grading,
      tools: ['validate', 'highlight', 'chart'],
      prompt: 'Give the Grade cells, B2:B5, a list of the grades in C2:C4.',
      checks: [{ type: 'listOffers', range: 'B2:B5', items: ['Top', 'Good', 'Jam'] }],
      hints: ['Select the cells that get the list first.', 'Select B2:B5, tap List, then drag across C2:C4.', 'Each Grade cell should offer Top, Good and Jam.'],
      explain: 'Every Grade cell now takes only Top, Good or Jam.',
      tips: tipsFor('xl.dropdown'),
      solution: [
        { drag: 'B2:B5', say: 'Select the Grade cells.' },
        { tool: 'validate', say: 'List.' },
        { drag: 'C2:C4', say: 'The grades are in C2:C4.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.test.e6',
      type: 'grid-task',
      skill: 'xl.pivot',
      sheet: harvest,
      tools: ['pivot', 'filter', 'chart'],
      prompt: 'Total the kg for each crop in a pivot table.',
      checks: [{ type: 'pivotOf', rows: 'Crop', values: 'Kg' }],
      hints: ['One line per crop.', 'Select a cell in the table, tap Pivot, then Crop and Kg.', 'Apples 75, Carrots 50, Pears 30.'],
      explain: 'The pivot table adds each crop’s pickings into one line.',
      tips: tipsFor('xl.pivot'),
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Crop' }, say: 'One line per crop.' },
        { choose: { field: 'field', value: 'Kg' }, say: 'Adding up the kg.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.test.e7',
      type: 'grid-task',
      skill: 'xl.pivot',
      sheet: stale,
      tools: ['refresh', 'pivot', 'filter'],
      prompt: 'Tuesday’s carrots were corrected to 55 kg. Bring the pivot table up to date.',
      checks: [{ type: 'pivotOf', rows: 'Crop', values: 'Kg' }],
      hints: ['A pivot table waits to be told the table has changed.', 'Tap Refresh.', 'Carrots should read 55, and the total 160.'],
      explain: 'Refresh worked the summary out again from the table as it is now.',
      tips: ['A pivot table does not update by itself. Press Refresh.', 'A formula updates itself. A pivot table waits for Refresh.'],
      solution: [{ tool: 'refresh', say: 'Refresh.' }],
    },
    {
      id: 'xl.u7.test.e8',
      type: 'grid-task',
      skill: 'xl.chart',
      sheet: week,
      tools: ['chart', 'pivot', 'highlight'],
      prompt: 'Show how the takings moved through the week in a line chart.',
      checks: [{ type: 'chartOf', range: 'A1:B6', chartType: 'line' }],
      hints: ['Change over time is a line.', 'Select A1:B6, tap Chart, then Line.', 'The line should climb to Friday’s 640.'],
      explain: 'A line joins the days in order and shows the week’s rise and fall.',
      tips: tipsFor('xl.chart'),
      solution: [
        { drag: 'A1:B6', say: 'Select the days and takings.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
};
