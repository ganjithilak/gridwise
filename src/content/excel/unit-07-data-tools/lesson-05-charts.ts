import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, table } from '../build';
import { BASICS, tipsFor } from '../tips';

const CHART = 'xl.chart';

/** The season's kilograms by crop. */
const crops = table(['Crop', 'Kg'], [['Apples', 320], ['Pears', 140], ['Plums', 90], ['Carrots', 210]]);
/** The stall's takings through one week. */
const week = table(['Day', 'Takings'], [['Mon', 420], ['Tue', 380], ['Wed', 510], ['Thu', 460], ['Fri', 640]]);
/** How this week's boxes split between the crops. */
const boxes = table(['Crop', 'Boxes'], [['Apples', 12], ['Pears', 6], ['Plums', 3], ['Tomatoes', 9]]);
/** The season's kilograms, charted, with the plums typed one digit short. */
const typo: SheetSpec = {
  ...table(['Crop', 'Kg'], [['Apples', 320], ['Pears', 140], ['Plums', 9], ['Carrots', 210]]),
  charts: [{ type: 'column', range: 'A1:B5' }],
};
/** Apples and pears sold at the market, week by week. */
const market = table(['Week', 'Apples', 'Pears'], [['Wk 1', 80, 40], ['Wk 2', 95, 55], ['Wk 3', 70, 60], ['Wk 4', 110, 45]]);
/** Practice: the pickers' kilograms today. */
const pickers = table(['Picker', 'Kg'], [['Ana', 52], ['Ben', 47], ['Cy', 61], ['Dee', 49]]);
/** Practice: the cool room's temperature through the day. */
const coolRoom = table(['Time', 'Degrees'], [['6 am', 3], ['9 am', 4], ['Noon', 6], ['3 pm', 5], ['6 pm', 4]]);

/** The farm's costs this month. */
const costs = table(['Cost', 'Amount'], [['Feed', 600], ['Fuel', 300], ['Seed', 60], ['Wages', 900]]);
/** Practice: eggs collected through the week. */
const eggs = table(['Day', 'Eggs'], [['Mon', 18], ['Tue', 22], ['Wed', 20], ['Thu', 24]]);

export const charts: Lesson = {
  id: 'xl.u7.l5',
  title: 'Charts',
  summary: 'Turn the season’s numbers into a picture: columns, bars, a line and a pie.',
  recap: [
    'Select the labels and the numbers together, then Chart.',
    'Column and bar compare amounts. Line shows change over time. Pie shows shares.',
    'A chart is drawn from its cells: change a number and the chart redraws.',
  ],
  newSkills: [CHART],
  hideKeys: ['=', '+', '-', '*', '/', '(', ')', ':', ',', '$', 'SUM'],
  exercises: [
    {
      id: 'xl.u7.l5.e1',
      type: 'demo',
      skill: CHART,
      sheet: crops,
      tools: ['chart'],
      script: [
        { drag: 'A1:B5', say: 'Numbers are hard to compare. Select labels and numbers.' },
        { tool: 'chart', say: 'Chart draws them.' },
        { choose: { field: 'type', value: 'column' }, say: 'A column chart: one column per crop.' },
        { apply: true, say: 'Apply. The chart sits under the table.' },
      ],
      prompt: 'Your turn. Draw the same cells as a bar chart.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'bar' }],
      hints: ['Select the same cells, headings included.', 'Select A1:B5, tap Chart, then Bar.', 'The bars run across instead of up.'],
      explain: 'A bar chart is a column chart on its side. Long labels read more easily beside bars.',
      tips: ['Include the headings: they become the chart’s title and legend.', BASICS.headings],
      solution: [
        { drag: 'A1:B5', say: 'Select the labels and numbers.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'bar' }, say: 'Bar.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e2',
      type: 'grid-task',
      skill: CHART,
      sheet: week,
      tools: ['chart'],
      prompt: 'Show how the takings moved through the week: a line chart of A1:B6.',
      checks: [{ type: 'chartOf', range: 'A1:B6', chartType: 'line' }],
      hints: ['A line is for change over time.', 'Select A1:B6, tap Chart, then Line.', 'The line should climb to Friday’s 640.'],
      explain: 'A line joins the days in order, so the dip on Tuesday and the climb to Friday stand out.',
      tips: ['A line chart is for things measured over time.', BASICS.free],
      solution: [
        { drag: 'A1:B6', say: 'Select the days and takings.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e3',
      type: 'grid-task',
      skill: CHART,
      sheet: boxes,
      tools: ['chart'],
      prompt: 'Show each crop’s share of this week’s boxes as a pie chart.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'pie' }],
      hints: ['A pie shows how a total is shared out.', 'Select A1:B5, tap Chart, then Pie.', 'Apples should be the biggest slice.'],
      explain: 'The pie shares 30 boxes out: apples take 12 of them, the biggest slice.',
      tips: ['A pie chart is for shares of one total.', BASICS.labels],
      solution: [
        { drag: 'A1:B5', say: 'Select the crops and boxes.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'pie' }, say: 'Pie.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e4',
      type: 'grid-task',
      skill: CHART,
      sheet: typo,
      prompt: 'The plums were 90 kg, not 9. Fix B4 and watch the chart redraw.',
      checks: [{ type: 'cellValue', cell: 'B4', equals: 90 }],
      hints: ['Select B4 and type the right number.', 'Type 90, then Enter.', 'The Plums column should rise.'],
      explain: 'A chart is drawn from its cells. Fix the cell and the chart follows at once.',
      tips: ['A chart never holds numbers of its own. It reads the cells.', BASICS.tapTwice],
      solution: [
        { tap: 'B4', say: 'Select B4.' },
        { key: '9', say: 'Type 90.' },
        { key: '0' },
        { key: 'enter', say: 'Enter. The column rises.' },
      ],
    },
    choice({
      id: 'xl.u7.l5.e5',
      skill: CHART,
      sheet: { ...week, rows: 4, grid: week.grid!.slice(0, 4) },
      prompt: 'Takings for each day of a week. Which chart shows the trend best?',
      options: ['Line', 'Pie', 'Bar'],
      right: 0,
      hints: ['The days come in order.', 'A pie is for shares of a total.', 'Change over time is a line.'],
      explain: 'The days follow each other, so a line shows the rise and fall. A pie would only show each day’s share.',
      tips: ['Match the chart to the question: compare, trend or share.', BASICS.hint],
    }),
    {
      id: 'xl.u7.l5.e6',
      type: 'grid-task',
      skill: CHART,
      sheet: crops,
      tools: ['chart'],
      prompt: 'Chart only the three fruit crops, Apples to Plums, as columns.',
      checks: [{ type: 'chartOf', range: 'A1:B4', chartType: 'column' }],
      hints: ['The chart draws exactly the cells you select.', 'Select A1:B4, headings included, then Chart and Column.', 'Three columns: no carrots.'],
      explain: 'The selection decides what is charted. Carrots were left out of it, so they are left out of the chart.',
      tips: ['The chart draws exactly the cells you selected.', BASICS.back],
      solution: [
        { drag: 'A1:B4', say: 'Select the three fruit crops.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'column' }, say: 'Column.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e7',
      type: 'grid-task',
      skill: CHART,
      sheet: market,
      tools: ['chart'],
      prompt: 'Compare apples and pears week by week: a column chart of A1:C5.',
      checks: [{ type: 'chartOf', range: 'A1:C5', chartType: 'column' }],
      hints: ['Two columns of numbers make two sets of columns.', 'Select A1:C5, tap Chart, then Column.', 'Each week should show an apples column and a pears column.'],
      explain: 'Two number columns give two series, one colour each, side by side for every week.',
      tips: ['Each column of numbers becomes its own series in the chart.', BASICS.bar],
      solution: [
        { drag: 'A1:C5', say: 'Select all three columns.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'column' }, say: 'Column.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e8',
      type: 'grid-task',
      skill: CHART,
      apply: true,
      sheet: market,
      tools: ['chart'],
      prompt: 'Now show how apples and pears rose and fell over the 4 weeks.',
      checks: [{ type: 'chartOf', range: 'A1:C5', chartType: 'line' }],
      hints: ['Rising and falling over time is a line chart.', 'Select A1:C5, tap Chart, then Line.', 'Two lines should appear, one for each fruit.'],
      explain: 'Two lines side by side: apples jump about, pears climb steadily until week 4.',
      tips: ['Over time, a line chart. Comparing amounts, columns.', 'Each column of numbers becomes its own line.'],
      solution: [
        { drag: 'A1:C5', say: 'Select the weeks and both fruits.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.e9',
      type: 'grid-task',
      skill: CHART,
      apply: true,
      sheet: costs,
      tools: ['chart'],
      prompt: 'Show what share of this month’s costs each item takes.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'pie' }],
      hints: ['Shares of a whole: a pie chart.', 'Select A1:B5, tap Chart, then Pie.', 'Wages should be the biggest slice.'],
      explain: 'Wages and feed take most of the pie. Seed is only a sliver.',
      tips: ['A pie works when the parts make up one whole.', 'Keep a pie to a few slices so it stays readable.'],
      solution: [
        { drag: 'A1:B5', say: 'Select the costs and amounts.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'pie' }, say: 'Pie.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
  practice: [
    {
      id: 'xl.u7.l5.p1',
      type: 'grid-task',
      skill: CHART,
      sheet: pickers,
      tools: ['chart'],
      prompt: 'Compare the pickers’ kilograms in a column chart of A1:B5.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'column' }],
      hints: ['Select the names and the kilograms together.', 'Select A1:B5, tap Chart, then Column.', 'Cy’s column should be the tallest.'],
      explain: 'One column per picker makes the comparison plain: Cy brought in the most.',
      tips: tipsFor(CHART),
      solution: [
        { drag: 'A1:B5', say: 'Select the pickers and kilograms.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'column' }, say: 'Column.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.p2',
      type: 'grid-task',
      skill: CHART,
      sheet: coolRoom,
      tools: ['chart'],
      prompt: 'Show the cool room’s temperature through the day as a line chart.',
      checks: [{ type: 'chartOf', range: 'A1:B6', chartType: 'line' }],
      hints: ['Readings through the day are change over time.', 'Select A1:B6, tap Chart, then Line.', 'The line should peak at noon.'],
      explain: 'The line shows the room warming to 6 degrees at noon and cooling again.',
      tips: ['A line chart is for things measured over time.', 'Include the headings: they become the chart’s title and legend.'],
      solution: [
        { drag: 'A1:B6', say: 'Select the times and degrees.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.p3',
      type: 'grid-task',
      skill: CHART,
      sheet: pickers,
      tools: ['chart'],
      prompt: 'Compare the pickers’ kilograms in a bar chart of A1:B5.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'bar' }],
      hints: ['Select the names and the kilograms.', 'Select A1:B5, tap Chart, then Bar.', 'Four bars, one for each picker.'],
      explain: 'Cy’s bar is the longest: 61 kg.',
      tips: tipsFor(CHART),
      solution: [
        { drag: 'A1:B5', say: 'Select the pickers and kilograms.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'bar' }, say: 'Bar.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l5.p4',
      type: 'grid-task',
      skill: CHART,
      sheet: eggs,
      tools: ['chart'],
      prompt: 'Show how the eggs changed through the week as a line chart.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'line' }],
      hints: ['Change over time is a line chart.', 'Select A1:B5, tap Chart, then Line.', 'One line, from Monday to Thursday.'],
      explain: 'The line climbs from 18 to 24, with a dip on Wednesday.',
      tips: tipsFor(CHART),
      solution: [
        { drag: 'A1:B5', say: 'Select the days and eggs.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'line' }, say: 'Line.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
};
