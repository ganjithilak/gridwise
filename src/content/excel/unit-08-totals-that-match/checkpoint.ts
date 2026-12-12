import type { CellInput, SheetSpec } from '@/engine';
import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, task } from '../build';
import { tipsFor } from '../tips';
import { asking } from './sheets';

const bold = { bold: true };

/** The farmers’ market weekend: boxes sold on each stall run. */
const MARKET: CellInput[][] = [
  ['Fri', 'Apples', 14],
  ['Sat', 'Pears', 9],
  ['Sat', 'Apples', 22],
  ['Fri', 'Plums', 6],
  ['Sat', 'Apples', 18],
];
const market = (answer: string, ...asks: string[]) => asking(['Day', 'Produce', 'Boxes'], MARKET, asks, answer);

/** The market's boxes against a goal in C2. */
const goal: SheetSpec = {
  cols: 4,
  rows: 6,
  grid: [['Produce', 'Boxes', 'Goal', 'Count'], ...MARKET.map(([, produce, boxes], i) => [produce, boxes, ...(i === 0 ? [15] : [])])],
  formats: { 'A1:D1': bold },
};

/** The test at the end of Totals That Match. Pass it without the lessons and the unit is skipped. */
export const unit8Test: Checkpoint = {
  id: 'xl.u8.test',
  title: 'Totals That Match: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u8.test.e1',
      skill: 'xl.countifs',
      sheet: market('Count', 'Sat apples'),
      prompt: 'How many Saturday runs sold apples? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"Sat",B2:B6,"Apples")',
      uses: 'COUNTIFS',
      hints: ['A day rule and a produce rule.', 'COUNTIFS , days , "Sat" , produce , "Apples"'],
      explain: 'Apples sold on two Saturday runs, 22 and 18 boxes.',
      tips: tipsFor('xl.countifs'),
    }),
    task({
      id: 'xl.u8.test.e2',
      skill: 'xl.sumifs',
      sheet: market('Boxes', 'Sat apples'),
      prompt: 'How many boxes of apples sold on Saturday? Total them in E2.',
      cell: 'E2',
      formula: '=SUMIFS(C2:C6,A2:A6,"Sat",B2:B6,"Apples")',
      uses: 'SUMIFS',
      hints: ['The boxes first, then a day rule and a produce rule.', 'SUMIFS , boxes , days , "Sat" , produce , "Apples"'],
      explain: '22 and 18 boxes: 40. Friday’s 14 stays out.',
      tips: tipsFor('xl.sumifs'),
    }),
    fix({
      id: 'xl.u8.test.e3',
      skill: 'xl.sumifs',
      sheet: market('Boxes', 'Fri'),
      prompt: 'E2 should total Friday’s boxes, but it fails. Correct it.',
      cell: 'E2',
      broken: '=SUMIFS(A2:A6,"Fri",C2:C6)',
      formula: '=SUMIFS(C2:C6,A2:A6,"Fri")',
      uses: 'SUMIFS',
      hints: ['Which range should come first in SUMIFS?', 'Type it again: SUMIFS , boxes , days , "Fri"'],
      explain: 'The boxes go first in SUMIFS. Friday sold 14 and 6: 20 boxes.',
      tips: tipsFor('xl.sumifs'),
    }),
    task({
      id: 'xl.u8.test.e4',
      skill: 'xl.averageif',
      sheet: market('Average', 'Apples'),
      prompt: 'How many boxes does an apple run sell on average? Use E2.',
      cell: 'E2',
      formula: '=AVERAGEIF(B2:B6,"Apples",C2:C6)',
      uses: 'AVERAGEIF',
      hints: ['Where to look, what for, then what to average.', 'AVERAGEIF , produce , "Apples" , boxes'],
      explain: '14, 22 and 18 boxes average 18.',
      tips: tipsFor('xl.averageif'),
    }),
    task({
      id: 'xl.u8.test.e5',
      skill: 'xl.averageifs',
      sheet: market('Average', 'Sat apples'),
      prompt: 'And a Saturday apple run, on average? Use E2.',
      cell: 'E2',
      formula: '=AVERAGEIFS(C2:C6,A2:A6,"Sat",B2:B6,"Apples")',
      uses: 'AVERAGEIFS',
      hints: ['The boxes first, then a day rule and a produce rule.', 'AVERAGEIFS , boxes , days , "Sat" , produce , "Apples"'],
      explain: '22 and 18 boxes average 20.',
      tips: tipsFor('xl.averageifs'),
    }),
    predict({
      id: 'xl.u8.test.e6',
      skill: 'xl.between',
      sheet: asking(['Day', 'Produce', 'Boxes'], MARKET.slice(0, 4), ['Band'], 'Count'),
      prompt: 'This formula is in E2. What will it show?',
      cell: 'E2',
      formula: '=COUNTIFS(C2:C5,">=9",C2:C5,"<=14")',
      options: ['2', '1', '3', '0'],
      hints: ['At least 9, and at most 14.', 'Do 9 and 14 count?', 'With = in both signs, the edges are in.'],
      explain: '14 and 9 are in the band, edges included. 22 and 6 are outside it.',
      tips: tipsFor('xl.between'),
    }),
    task({
      id: 'xl.u8.test.e7',
      skill: 'xl.rulecell',
      sheet: goal,
      prompt: 'How many runs beat the goal in C2? Count them in D2.',
      cell: 'D2',
      formula: '=COUNTIF(B2:B6,">"&C2)',
      uses: 'COUNTIF',
      hints: ['The sign in quotes, joined to C2 with &.', 'COUNTIF , boxes , ">" & C2'],
      explain: '22 and 18 boxes beat the goal of 15, so the count is 2.',
      tips: tipsFor('xl.rulecell'),
    }),
    task({
      id: 'xl.u8.test.e8',
      skill: 'xl.maxifs',
      sheet: market('Boxes', 'Best Sat'),
      prompt: 'What was Saturday’s biggest run, in boxes? Find it in E2.',
      cell: 'E2',
      formula: '=MAXIFS(C2:C6,A2:A6,"Sat")',
      uses: 'MAXIFS',
      hints: ['The boxes first, then the day rule.', 'MAXIFS , boxes , days , "Sat"'],
      explain: 'Saturday sold 9, 22 and 18 boxes. The biggest run was 22.',
      tips: tipsFor('xl.maxifs'),
    }),
  ],
};
