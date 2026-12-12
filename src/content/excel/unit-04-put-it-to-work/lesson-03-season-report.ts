import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { table, task, withCells } from '../build';
import { BASICS, FORMULAS } from '../tips';

const bold = { bold: true };
const money = { numFmt: 'currency' as const };

/** The whole season at the stall: kilograms sold and what they brought in. */
const season: SheetSpec = {
  ...table(
    ['Crop', 'Kg', 'Takings', 'Per kg'],
    [
      ['Apples', 1240, 5270],
      ['Pears', 860, 3010],
      ['Plums', 455, 2047],
      ['Carrots', 930, 1860],
    ],
    { footer: 'Total' },
  ),
  formats: { 'A1:D1': bold, A6: bold, 'C2:D6': money },
};

/** Each crop against the target set at the start of the season, with its price per kg. */
const targets = table(
  ['Crop', 'Kg', 'Target', 'Per kg', 'Plan'],
  [
    ['Apples', 1240, 1000, 4.25],
    ['Pears', 860, 900, 3.5],
    ['Plums', 455, 400, 4.5],
  ],
);
const planned = withCells({ ...targets, rows: 5 }, {
  E2: '=IF(AND(B2>=C2,D2>=4),"Keep","Review")',
  E3: '=IF(AND(B3>=C3,D3>=4),"Keep","Review")',
  E4: '=IF(AND(B4>=C4,D4>=4),"Keep","Review")',
});
/** One line per crop for the report's front page. */
const lines = table(['Crop', 'Kg', 'Target', 'Report line'], [['Apples', 1240, 1000], ['Plums', 455, 400]]);
/** The season's first and last market days. */
const dates: SheetSpec = {
  cols: 4,
  rows: 2,
  grid: [['Season', 'Opened', 'Closed', 'Days'], ['2025–26', 45901, 46094]],
  formats: { 'A1:D1': bold, 'B2:C2': { numFmt: 'date' }, D2: { numFmt: 'general' } },
};

/** The season's dates again, with the days worked out and the season's takings beside them. */
const perDay: SheetSpec = {
  cols: 6,
  rows: 2,
  grid: [['Season', 'Opened', 'Closed', 'Days', 'Takings', 'Per day'], ['2025–26', 45901, 46094, '=C2-B2', 12187]],
  formats: { 'A1:F1': bold, 'B2:C2': { numFmt: 'date' }, D2: { numFmt: 'general' }, 'E2:F2': money },
};

/**
 * Fruit: back on the farm for the end of the season. Nothing new is taught here. Every
 * step is a job for the season's report, done with what Sharper Formulas and Words and
 * Dates covered, beside the SUM and IF from earlier.
 */
export const seasonReport: Lesson = {
  id: 'xl.u4.l3',
  title: 'Project: The Season Report',
  summary: 'Back on the farm: write up Golden Apples Farm’s season, from totals to plans.',
  recap: [
    'ROUND, AND, & and dates worked beside SUM, IF and COUNTIF in one report.',
    'Every figure is a formula, so next season the report rebuilds itself.',
    'This is the whole course at work: records in, answers out.',
  ],
  newSkills: [],
  exercises: [
    task({
      id: 'xl.u4.l3.e1',
      skill: 'xl.sum.range',
      apply: true,
      sheet: season,
      prompt: 'The season is over. Total the kilograms sold in B6.',
      cell: 'B6',
      formula: '=SUM(B2:B5)',
      hints: ['Add up the Kg column.', 'SUM , B2 : B5'],
      explain: 'The stall sold 3,485 kg over the season.',
      tips: [FORMULAS.range, FORMULAS.drag],
    }),
    task({
      id: 'xl.u4.l3.e2',
      skill: 'xl.round',
      apply: true,
      sheet: withCells(season, { B6: '=SUM(B2:B5)' }),
      prompt: 'What did a kilogram of plums sell for? Round to the cent in D4.',
      cell: 'D4',
      formula: '=ROUND(C4/B4,2)',
      uses: 'ROUND',
      hints: ['Takings divided by kilograms, inside ROUND.', 'ROUND , C4 / B4 , comma , 2'],
      explain: '$2,047 ÷ 455 kg is $4.4989…, which rounds to $4.50 a kilogram.',
      tips: ['Money is rounded to 2 decimal places.', FORMULAS.bracket],
    }),
    task({
      id: 'xl.u4.l3.e3',
      skill: 'xl.and',
      apply: true,
      sheet: targets,
      prompt: 'Keep a crop that met its target and sold for $4 a kg or more. Plan it in E2.',
      cell: 'E2',
      formula: '=IF(AND(B2>=C2,D2>=4),"Keep","Review")',
      uses: 'AND',
      hints: ['Two tests in AND, as the question in IF. "Keep", else "Review".', 'IF , AND , B2 >= C2 , comma , D2 >= 4 , ) , comma , "Keep" , comma , "Review"'],
      explain: 'Apples beat their target and sold for $4.25, so both tests are true: Keep.',
      tips: ['AND is the question. IF gives the answer.', BASICS.free],
    }),
    task({
      id: 'xl.u4.l3.e4',
      skill: 'xl.countif',
      apply: true,
      sheet: withCells(planned, { A5: 'To review' }),
      moreChips: ['"Keep"'],
      prompt: 'How many crops are down for "Review"? Count them in B5.',
      cell: 'B5',
      formula: '=COUNTIF(E2:E4,"Review")',
      uses: 'COUNTIF',
      hints: ['Count the Plan cells that say Review.', 'COUNTIF , E2 : E4 , comma , "Review"'],
      explain: 'Only the pears missed: they fell short of their target. One crop to review.',
      tips: ['COUNTIF counts the cells that match a rule.', 'A formula can count what other formulas decided.'],
    }),
    task({
      id: 'xl.u4.l3.e5',
      skill: 'xl.join',
      apply: true,
      sheet: lines,
      prompt: 'Write the apples’ report line in D2: Apples beat target by 240 kg.',
      cell: 'D2',
      formula: '=A2&" beat target by "&B2-C2&" kg"',
      hints: ['Join the crop, the words, Kg minus Target, then " kg".', '= A2 & " beat target by " & B2 - C2 & " kg"'],
      explain: 'The sum B2-C2 is worked out first, then joined into the sentence.',
      tips: ['A sum inside a join is worked out before it is joined.', 'Words you add yourself go in quote marks.'],
    }),
    task({
      id: 'xl.u4.l3.e6',
      skill: 'xl.dates',
      apply: true,
      sheet: dates,
      prompt: 'How many days did the stall trade this season? Work it out in D2.',
      cell: 'D2',
      formula: '=C2-B2',
      hints: ['The closing date minus the opening date.', '= C2 - B2'],
      explain: 'From 1 Sep to 13 Mar is 193 days. That is the season, start to finish.',
      tips: ['The later date comes first in the subtraction.', BASICS.bar],
    }),
    task({
      id: 'xl.u4.l3.e7',
      skill: 'xl.sum.range',
      apply: true,
      sheet: withCells(season, { B6: '=SUM(B2:B5)' }),
      prompt: 'The report needs the season’s takings too. Total them in C6.',
      cell: 'C6',
      formula: '=SUM(C2:C5)',
      uses: 'SUM',
      hints: ['The same as the Kg total, one column along.', 'SUM , the first Takings cell , : , the last one'],
      explain: 'The season took $12,187 across the four crops.',
      tips: ['A report’s totals row usually has one total per column.', 'Check the total looks about right before moving on.'],
    }),
    {
      id: 'xl.u4.l3.e8',
      type: 'grid-task',
      skill: 'xl.chart',
      apply: true,
      sheet: withCells(season, { B6: '=SUM(B2:B5)', C6: '=SUM(C2:C5)' }),
      tools: ['chart'],
      prompt: 'Add a chart comparing the kilograms of each crop: columns of A1:B5.',
      checks: [{ type: 'chartOf', range: 'A1:B5', chartType: 'column' }],
      hints: ['Leave the Total row out, or it dwarfs every crop.', 'Select A1:B5, tap Chart, then Column.', 'Four columns, apples the tallest.'],
      explain: 'Apples lead and plums trail. The total stays out of the chart, so the crops compare fairly.',
      tips: ['Never chart a total beside the parts it adds up.', 'A chart gives the report a picture to open with.'],
      solution: [
        { drag: 'A1:B5', say: 'Select the crops and kilograms.' },
        { tool: 'chart', say: 'Chart.' },
        { choose: { field: 'type', value: 'column' }, say: 'Column.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    task({
      id: 'xl.u4.l3.e9',
      skill: 'xl.round',
      apply: true,
      sheet: perDay,
      prompt: 'What did the stall take per trading day? Takings ÷ days, to the cent, in F2.',
      cell: 'F2',
      formula: '=ROUND(E2/D2,2)',
      uses: 'ROUND',
      hints: ['Divide the takings by the days, inside ROUND, to 2 places.', 'ROUND , E2 / D2 , comma , 2'],
      explain: '$12,187 over 193 days is $63.14 a day: the figure to beat next season.',
      tips: ['A per-day figure makes seasons of any length comparable.', 'D2 is a formula itself, and works like any number.'],
    }),
  ],
};
