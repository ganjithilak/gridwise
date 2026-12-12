import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, table } from '../build';
import { BASICS, tipsFor } from '../tips';

const PIVOT = 'xl.pivot';

const bold = { bold: true };

/** A table with two spare columns on its right, where the pivot table goes. */
const withRoom = (sheet: SheetSpec): SheetSpec => ({ ...sheet, cols: 6, table: `A1:C${sheet.rows}` });

/** The week's harvest log: one line per picking. */
const harvest = withRoom(
  table(
    ['Day', 'Crop', 'Kg'],
    [
      ['Mon', 'Apples', 40],
      ['Mon', 'Pears', 12],
      ['Tue', 'Apples', 35],
      ['Tue', 'Carrots', 50],
      ['Wed', 'Pears', 18],
    ],
  ),
);
/** The pickers' bins: one line per bin weighed. */
const binsWeighed = withRoom(
  table(
    ['Picker', 'Bin', 'Kg'],
    [
      ['Ana', 'Bin 1', 20],
      ['Ben', 'Bin 2', 18],
      ['Ana', 'Bin 3', 22],
      ['Cy', 'Bin 4', 19],
      ['Ben', 'Bin 5', 21],
    ],
  ),
);
/**
 * The harvest log with its pivot table already made, and then Monday's apples re-weighed:
 * 60 kg, not 40. The summary beside it still says 75 for apples, because pivot tables
 * wait to be refreshed.
 */
const stale: SheetSpec = {
  ...harvest,
  grid: [
    ['Day', 'Crop', 'Kg', null, 'Crop', 'Sum of Kg'],
    ['Mon', 'Apples', 60, null, 'Apples', 75],
    ['Mon', 'Pears', 12, null, 'Carrots', 50],
    ['Tue', 'Apples', 35, null, 'Pears', 30],
    ['Tue', 'Carrots', 50, null, 'Grand Total', 155],
    ['Wed', 'Pears', 18],
  ],
  formats: { 'A1:C1': bold, 'E1:F1': bold, 'E5:F5': bold },
  pivots: [{ table: 'A1:C6', rows: 'Crop', values: 'Kg', fn: 'sum', at: 'E1' }],
};
/** This week's wholesale orders: one line per order. */
const orders = withRoom(
  table(
    ['Customer', 'Produce', 'Boxes'],
    [
      ['River Cafe', 'Apples', 6],
      ['Hill Market', 'Pears', 14],
      ['River Cafe', 'Pears', 3],
      ['Bay Deli', 'Apples', 4],
      ['Hill Market', 'Plums', 7],
    ],
  ),
);
/**
 * The orders with their pivot table made, and then Bay Deli's order raised from 4 boxes
 * to 10. The summary beside it still says 4, until it is refreshed.
 */
const staleOrders: SheetSpec = {
  ...orders,
  grid: [
    ['Customer', 'Produce', 'Boxes', null, 'Customer', 'Sum of Boxes'],
    ['River Cafe', 'Apples', 6, null, 'Bay Deli', 4],
    ['Hill Market', 'Pears', 14, null, 'Hill Market', 21],
    ['River Cafe', 'Pears', 3, null, 'River Cafe', 9],
    ['Bay Deli', 'Apples', 10, null, 'Grand Total', 34],
    ['Hill Market', 'Plums', 7],
  ],
  formats: { 'A1:C1': bold, 'E1:F1': bold, 'E5:F5': bold },
  pivots: [{ table: 'A1:C6', rows: 'Customer', values: 'Boxes', fn: 'sum', at: 'E1' }],
};
/** Practice: the stall's takings by day and by crop. */
const takings = withRoom(
  table(
    ['Day', 'Crop', 'Takings'],
    [
      ['Sat', 'Apples', 180],
      ['Sat', 'Pears', 95],
      ['Sun', 'Apples', 160],
      ['Sun', 'Plums', 70],
    ],
  ),
);
/** Practice: who delivered each order. */
const runs = withRoom(
  table(
    ['Driver', 'Order', 'Km'],
    [
      ['Ana', 'Order 1', 12],
      ['Ben', 'Order 2', 21],
      ['Ana', 'Order 3', 8],
      ['Ana', 'Order 4', 18],
      ['Ben', 'Order 5', 9],
    ],
  ),
);

export const pivotTables: Lesson = {
  id: 'xl.u7.l4',
  title: 'Pivot Tables',
  summary: 'Turn the harvest log into a summary: kilograms per crop, bins per picker.',
  recap: [
    'A pivot table summarises a table: one line per value, with a grand total.',
    'Choose a heading for the lines, one to work out, and sum, count or average.',
    'A pivot table does not update by itself. Press Refresh after the table changes.',
  ],
  newSkills: [PIVOT],
  hideKeys: ['=', '+', '-', '*', '/', '(', ')', ':', ',', '$', 'SUM'],
  exercises: [
    {
      id: 'xl.u7.l4.e1',
      type: 'demo',
      skill: PIVOT,
      sheet: harvest,
      tools: ['pivot'],
      script: [
        { tap: 'A2', say: 'The week’s harvest. How many kg of each crop?' },
        { tool: 'pivot', say: 'A pivot table summarises the table.' },
        { choose: { field: 'rows', value: 'Crop' }, say: 'One line per crop...' },
        { choose: { field: 'field', value: 'Kg' }, say: '...adding up the kg.' },
        { apply: true, say: 'Apply. The summary appears beside the table.' },
      ],
      prompt: 'Your turn. Make a pivot table with one line per Day instead.',
      checks: [{ type: 'pivotOf', rows: 'Day', values: 'Kg' }],
      hints: ['Start from a cell in the table, as before.', 'Tap Pivot, then Day for the lines and Kg for the values.', 'Mon 52, Tue 85, Wed 18, and a total of 155.'],
      explain: 'Same table, different lines: by day instead of by crop. The grand total is 155 either way.',
      tips: ['A pivot table never changes the table it summarises.', BASICS.headings],
      solution: [
        { tap: 'A3', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Day' }, say: 'One line per day.' },
        { choose: { field: 'field', value: 'Kg' }, say: 'Adding up the kg.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e2',
      type: 'grid-task',
      skill: PIVOT,
      sheet: binsWeighed,
      tools: ['pivot'],
      prompt: 'How many bins did each picker fill? Count the Bin entries per Picker.',
      checks: [{ type: 'pivotOf', rows: 'Picker', values: 'Bin', fn: 'count' }],
      hints: ['A pivot table can count as well as add up.', 'Picker for the lines, Bin for the values, then Count.', 'Ana 2, Ben 2, Cy 1.'],
      explain: 'Count gives how many lines each picker has: two bins each for Ana and Ben, one for Cy.',
      tips: ['Sum adds the numbers up. Count says how many there are.', BASICS.labels],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Picker' }, say: 'One line per picker.' },
        { choose: { field: 'field', value: 'Bin' }, say: 'Counting the bins.' },
        { choose: { field: 'fn', value: 'count' }, say: 'Count.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e3',
      type: 'grid-task',
      skill: PIVOT,
      sheet: binsWeighed,
      tools: ['pivot'],
      prompt: 'What does an average bin weigh for each picker? Average the Kg per Picker.',
      checks: [{ type: 'pivotOf', rows: 'Picker', values: 'Kg', fn: 'average' }],
      hints: ['Choose Average instead of Sum.', 'Picker for the lines, Kg for the values, then Average.', 'Ana 21, Ben 19.5, Cy 19.'],
      explain: 'Average divides each picker’s kilograms by their number of bins: Ana’s two bins average 21 kg.',
      tips: ['Average works out the mean of the numbers on each line.', BASICS.free],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Picker' }, say: 'One line per picker.' },
        { choose: { field: 'field', value: 'Kg' }, say: 'The kg...' },
        { choose: { field: 'fn', value: 'average' }, say: '...averaged.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e4',
      type: 'grid-task',
      skill: PIVOT,
      sheet: stale,
      tools: ['refresh'],
      prompt: 'Monday’s apples were re-weighed: 60 kg. The summary still says 75. Refresh it.',
      checks: [{ type: 'pivotOf', rows: 'Crop', values: 'Kg' }],
      hints: ['A pivot table waits to be told the table has changed.', 'Tap Refresh.', 'Apples should read 95, and the total 175.'],
      explain: 'Unlike a formula, a pivot table does not follow its table. Refresh brings it up to date.',
      tips: ['After any change to the table, refresh the pivot table.', BASICS.bar],
      solution: [{ tool: 'refresh', say: 'Refresh. Apples are now 95.' }],
    },
    choice({
      id: 'xl.u7.l4.e5',
      skill: PIVOT,
      sheet: { ...stale, rows: 4, grid: stale.grid!.slice(0, 4), pivots: undefined, formats: { 'A1:C1': bold, 'E1:F1': bold } },
      prompt: 'A number in the table changes. What does the pivot table do?',
      options: ['Nothing, until you refresh it', 'It updates on its own, like a formula', 'It clears itself'],
      right: 0,
      hints: ['Think about what happened with Monday’s apples.', 'The summary stayed at 75 until Refresh.', 'It waits.'],
      explain: 'A pivot table is a snapshot of the table. Refresh takes a new one.',
      tips: ['A formula updates itself. A pivot table waits for Refresh.', BASICS.hint],
    }),
    {
      id: 'xl.u7.l4.e6',
      type: 'grid-task',
      skill: PIVOT,
      sheet: orders,
      tools: ['pivot'],
      prompt: 'This week’s orders. Total the boxes for each customer in a pivot table.',
      checks: [{ type: 'pivotOf', rows: 'Customer', values: 'Boxes' }],
      hints: ['One line per customer.', 'Customer for the lines, Boxes for the values, Sum.', 'Bay Deli 4, Hill Market 21, River Cafe 9.'],
      explain: 'Each customer’s orders are added into one line, ready for the invoices.',
      tips: ['A pivot table puts its lines in A to Z order.', BASICS.back],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Customer' }, say: 'One line per customer.' },
        { choose: { field: 'field', value: 'Boxes' }, say: 'Adding up the boxes.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e7',
      type: 'grid-task',
      skill: PIVOT,
      apply: true,
      sheet: orders,
      tools: ['pivot'],
      prompt: 'The packing shed asks how many boxes of each produce to pack.',
      checks: [{ type: 'pivotOf', rows: 'Produce', values: 'Boxes' }],
      hints: ['One line per produce, adding up the boxes.', 'Produce for the lines, Boxes for the values, Sum.', 'Apples 10, Pears 17, Plums 7.'],
      explain: 'The same orders, summed by produce instead of customer: a packing list in one step.',
      tips: ['Ask the question first, then choose the heading for the lines.', 'One table can answer many questions.'],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Produce' }, say: 'One line per produce.' },
        { choose: { field: 'field', value: 'Boxes' }, say: 'Adding up the boxes.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e8',
      type: 'grid-task',
      skill: PIVOT,
      apply: true,
      sheet: harvest,
      tools: ['pivot'],
      prompt: 'How many pickings were there each day? Count the Crop entries per Day.',
      checks: [{ type: 'pivotOf', rows: 'Day', values: 'Crop', fn: 'count' }],
      hints: ['Count, not Sum: how many lines per day.', 'Day for the lines, Crop for the values, then Count.', 'Mon 2, Tue 2, Wed 1.'],
      explain: 'Count works on words too: it counts the lines, whatever they hold.',
      tips: ['Count can count a column of words.', 'The grand total is the number of lines in the table.'],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Day' }, say: 'One line per day.' },
        { choose: { field: 'field', value: 'Crop' }, say: 'Counting the crops.' },
        { choose: { field: 'fn', value: 'count' }, say: 'Count.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.e9',
      type: 'grid-task',
      skill: PIVOT,
      apply: true,
      sheet: staleOrders,
      tools: ['refresh'],
      prompt: 'Bay Deli raised its order to 10 boxes, but the summary says 4. Fix it.',
      checks: [{ type: 'pivotOf', rows: 'Customer', values: 'Boxes' }],
      hints: ['The table is right. The summary is out of date.', 'Tap Refresh.', 'Bay Deli should read 10, and the total 40.'],
      explain: 'Refresh took a new snapshot: Bay Deli 10, and 40 boxes in all.',
      tips: ['When a summary looks wrong, check it is up to date.', 'Refresh after every change you make to the table.'],
      solution: [{ tool: 'refresh', say: 'Refresh. Bay Deli is now 10.' }],
    },
  ],
  practice: [
    {
      id: 'xl.u7.l4.p1',
      type: 'grid-task',
      skill: PIVOT,
      sheet: takings,
      tools: ['pivot'],
      prompt: 'Total the takings for each crop in a pivot table.',
      checks: [{ type: 'pivotOf', rows: 'Crop', values: 'Takings' }],
      hints: ['One line per crop.', 'Crop for the lines, Takings for the values, Sum.', 'Apples 340, Pears 95, Plums 70.'],
      explain: 'Both days’ apples are added into one line: 340.',
      tips: tipsFor(PIVOT),
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Crop' }, say: 'One line per crop.' },
        { choose: { field: 'field', value: 'Takings' }, say: 'Adding up the takings.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.p2',
      type: 'grid-task',
      skill: PIVOT,
      sheet: runs,
      tools: ['pivot'],
      prompt: 'How many orders did each driver deliver? Count the Order entries per Driver.',
      checks: [{ type: 'pivotOf', rows: 'Driver', values: 'Order', fn: 'count' }],
      hints: ['Count, not Sum.', 'Driver for the lines, Order for the values, then Count.', 'Ana 3, Ben 2.'],
      explain: 'Count gives the number of orders on each driver’s lines.',
      tips: ['Sum adds the numbers up. Count says how many there are.', 'A pivot table puts its lines in A to Z order.'],
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Driver' }, say: 'One line per driver.' },
        { choose: { field: 'field', value: 'Order' }, say: 'Counting the orders.' },
        { choose: { field: 'fn', value: 'count' }, say: 'Count.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.p3',
      type: 'grid-task',
      skill: PIVOT,
      sheet: takings,
      tools: ['pivot'],
      prompt: 'Total the takings for each day in a pivot table.',
      checks: [{ type: 'pivotOf', rows: 'Day', values: 'Takings' }],
      hints: ['One line per day.', 'Day for the lines, Takings for the values, Sum.', 'Sat 275, Sun 230.'],
      explain: 'Saturday took 275 and Sunday 230.',
      tips: tipsFor(PIVOT),
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Day' }, say: 'One line per day.' },
        { choose: { field: 'field', value: 'Takings' }, say: 'Adding up the takings.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l4.p4',
      type: 'grid-task',
      skill: PIVOT,
      sheet: runs,
      tools: ['pivot'],
      prompt: 'How far did each driver go? Total the Km per Driver.',
      checks: [{ type: 'pivotOf', rows: 'Driver', values: 'Km' }],
      hints: ['One line per driver, adding up the km.', 'Driver for the lines, Km for the values, Sum.', 'Ana 38, Ben 30.'],
      explain: 'Ana drove 38 km and Ben 30.',
      tips: tipsFor(PIVOT),
      solution: [
        { tap: 'A2', say: 'Select a cell in the table.' },
        { tool: 'pivot', say: 'Pivot.' },
        { choose: { field: 'rows', value: 'Driver' }, say: 'One line per driver.' },
        { choose: { field: 'field', value: 'Km' }, say: 'Adding up the km.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
};
