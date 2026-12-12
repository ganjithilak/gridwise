import type { CellInput, SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const IFS = 'xl.ifs';

/** A three-column table: who or what, a number, and the column the learner fills. */
function sheet(headings: [string, string, string], rows: [string, number][]): SheetSpec {
  const grid: CellInput[][] = [headings, ...rows];
  return { cols: 3, rows: grid.length, grid, formats: { 'A1:C1': { bold: true } } };
}

/** Bins filled this week. 20 or more earns a bonus of 100, 15 or more earns 50, the rest nothing. */
const BINS: [string, number][] = [
  ['Ana', 22],
  ['Ben', 17],
  ['Cy', 9],
  ['Lin', 15],
  ['Mo', 20],
];
const bins = sheet(['Picker', 'Bins', 'Bonus'], BINS);
const RULE = 'IFS(B2>=20,100,B2>=15,50,TRUE,0)';

/** This week's wholesale orders. 10 boxes or more ship free, 5 or more cost 5, the rest 10. */
const shipping = sheet(['Customer', 'Boxes', 'Freight'], [['River Cafe', 12], ['Bay Deli', 8], ['Mill Bakery', 3], ['Town Grocer', 10]]);
/** Quality scores for the day's bins: 3 stars from 80, 2 from 60, otherwise 1. */
const scores = sheet(['Bin', 'Score', 'Stars'], [['Bin 1', 86], ['Bin 2', 64], ['Bin 3', 41], ['Bin 4', 79]]);
/** Customers' unpaid invoices: a late fee of 50 after 30 days, 20 after 14, 5 after any delay. */
const late = sheet(['Customer', 'Days late', 'Fee'], [['Bay Deli', 18], ['Hill Market', 0], ['River Cafe', 35], ['Mill Bakery', 6]]);
/** Saturday's kg per picker. Pay is 2 a kg from 50 kg, 1.5 a kg from 30 kg, otherwise 1 a kg. */
const pay = sheet(['Picker', 'Kg', 'Pay'], [['Ana', 56], ['Ben', 34], ['Cy', 22], ['Lin', 50]]);

export const manyChoices: Lesson = {
  id: 'xl.u9.l4',
  title: 'Many Choices',
  summary: 'Choose between three or more outcomes with IFS, instead of IFs inside IFs.',
  recap: [
    'IFS takes pairs: a test, then what to show if it is true.',
    'It stops at the first true test, so put the strictest test first.',
    'End with TRUE and a value to catch everything else, or it can show #N/A.',
  ],
  newSkills: [IFS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u9.l4.e1',
      skill: IFS,
      sheet: bins,
      script: typing('C2', `=${RULE}`, {
        says: [
          'What bonus does Ana earn? Select C2.',
          'IFS checks its tests in order. The first true one wins.',
          'Test 1: are Ana’s bins at least 20? Then 100.',
          'Test 2: at least 15? Then 50.',
          'TRUE catches everyone else: 0.',
          'Enter. Ana filled 22 bins, so 100.',
        ],
      }),
      prompt: 'Your turn. Work out Ben’s bonus in C3.',
      cell: 'C3',
      formula: '=IFS(B3>=20,100,B3>=15,50,TRUE,0)',
      uses: 'IFS',
      hints: ['The same three pairs, for row 3.', 'IFS , B3 >= 20 , 100 , B3 >= 15 , 50 , TRUE , 0'],
      explain: '17 bins is not 20, but it is at least 15, so Ben earns 50.',
      tips: ['IFS takes a test, then its answer, then the next test.', 'Only the first true test counts.'],
    }),
    task({
      id: 'xl.u9.l4.e2',
      skill: IFS,
      sheet: withCells(bins, { C2: `=${RULE}`, C3: '=IFS(B3>=20,100,B3>=15,50,TRUE,0)' }),
      prompt: 'Now Cy, in C4.',
      cell: 'C4',
      formula: '=IFS(B4>=20,100,B4>=15,50,TRUE,0)',
      uses: 'IFS',
      hints: ['The same three pairs, for row 4.', 'IFS , B4 >= 20 , 100 , B4 >= 15 , 50 , TRUE , 0'],
      explain: '9 bins fails both tests, so the TRUE at the end gives 0.',
      tips: ['TRUE is always true, so it catches whatever is left.', 'Put the catch-all last.'],
    }),
    predict({
      id: 'xl.u9.l4.e3',
      skill: IFS,
      sheet: sheet(['Picker', 'Bins', 'Bonus'], BINS.slice(0, 4)),
      prompt: 'This one has no TRUE at the end. What will it show in C4?',
      cell: 'C4',
      formula: '=IFS(B4>=20,100,B4>=15,50)',
      options: ['#N/A', '0', '50', 'FALSE'],
      hints: ['Cy filled 9 bins.', 'Is either test true?', 'IFS has nothing to show when no test is true.'],
      explain: 'Neither test is true for 9 bins, and there is no catch-all, so IFS shows #N/A.',
      tips: ['Every IFS should end with a catch-all.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u9.l4.e4',
      skill: IFS,
      prompt: 'Which order of tests gives every picker the right bonus?',
      options: ['At least 20 first, then at least 15', 'At least 15 first, then at least 20', 'Either order works'],
      right: 0,
      hints: ['IFS stops at the first true test.', 'Ana has 22 bins. Which test does Ana pass first in each order?', '22 is also at least 15.'],
      explain: '22 bins passes “at least 15” too. Tested first, it would stop there and pay 50 instead of 100.',
      tips: ['Put the hardest test to pass first.', 'Check the order with a number that passes both.'],
    }),
    fix({
      id: 'xl.u9.l4.e5',
      skill: IFS,
      sheet: bins,
      prompt: 'Ana filled 22 bins, but C2 pays only 50. Correct it.',
      cell: 'C2',
      broken: '=IFS(B2>=15,50,B2>=20,100,TRUE,0)',
      formula: `=${RULE}`,
      uses: 'IFS',
      hints: ['The tests are in the wrong order.', 'Type it again, 20 first: IFS , B2 >= 20 , 100 , B2 >= 15 , 50 , TRUE , 0'],
      explain: 'With the 15 test first, IFS stopped there. With 20 first, Ana gets her 100.',
      tips: ['IFS never looks past the first true test.', FORMULAS.check],
    }),
    task({
      id: 'xl.u9.l4.e6',
      skill: IFS,
      sheet: shipping,
      prompt: 'Freight: free from 10 boxes, 5 from 5 boxes, else 10. River Cafe in C2.',
      cell: 'C2',
      formula: '=IFS(B2>=10,0,B2>=5,5,TRUE,10)',
      uses: 'IFS',
      hints: ['The biggest orders first: at least 10 ships free.', 'IFS , B2 >= 10 , 0 , B2 >= 5 , 5 , TRUE , 10'],
      explain: '12 boxes is at least 10, so the River Cafe’s order ships free.',
      tips: ['A value of 0 is an answer like any other.', 'Read each rule as a test and its value.'],
    }),
    task({
      id: 'xl.u9.l4.e7',
      skill: IFS,
      apply: true,
      sheet: scores,
      prompt: 'Stars: 3 from a score of 80, 2 from 60, else 1. Bin 1 in C2.',
      cell: 'C2',
      formula: '=IFS(B2>=80,3,B2>=60,2,TRUE,1)',
      uses: 'IFS',
      hints: ['The highest score first.', 'IFS , B2 >= 80 , 3 , B2 >= 60 , 2 , TRUE , 1'],
      explain: '86 is at least 80, so Bin 1 gets 3 stars.',
      tips: ['Three outcomes need two tests and a catch-all.', 'The top band goes first.'],
    }),
    task({
      id: 'xl.u9.l4.e8',
      skill: IFS,
      apply: true,
      sheet: late,
      prompt: 'Fee: 50 if over 30 days late, 20 if over 14, 5 if over 0, else 0. C2.',
      cell: 'C2',
      formula: '=IFS(B2>30,50,B2>14,20,B2>0,5,TRUE,0)',
      uses: 'IFS',
      hints: ['Four outcomes: three tests and a catch-all, longest delay first.', 'IFS , B2 > 30 , 50 , B2 > 14 , 20 , B2 > 0 , 5 , TRUE , 0'],
      explain: '18 days is not over 30, but it is over 14, so the Bay Deli pays 20.',
      tips: ['IFS takes as many pairs as you need.', 'Nested IFs would need four brackets. IFS needs one.'],
    }),
    task({
      id: 'xl.u9.l4.e9',
      skill: IFS,
      apply: true,
      sheet: pay,
      prompt: 'Pay: 2 a kg from 50 kg, 1.5 a kg from 30 kg, else 1 a kg. Ana in C2.',
      cell: 'C2',
      formula: '=IFS(B2>=50,B2*2,B2>=30,B2*1.5,TRUE,B2*1)',
      uses: 'IFS',
      hints: ['Each answer can be a sum: the kg times the rate.', 'IFS , B2 >= 50 , B2 * 2 , B2 >= 30 , B2 * 1.5 , TRUE , B2 * 1'],
      explain: '56 kg is at least 50, so Ana is paid 2 a kg: 112.',
      tips: ['An answer in IFS can be a calculation.', BASICS.labels],
    }),
  ],
  practice: [
    task({
      id: 'xl.u9.l4.p1',
      skill: IFS,
      sheet: bins,
      prompt: 'Bonus: 100 from 20 bins, 50 from 15, else 0. Work out Lin’s in C5.',
      cell: 'C5',
      formula: '=IFS(B5>=20,100,B5>=15,50,TRUE,0)',
      uses: 'IFS',
      hints: ['The biggest test first, then the catch-all.', 'IFS , B5 >= 20 , 100 , B5 >= 15 , 50 , TRUE , 0'],
      explain: '15 bins is exactly 15, and at least 15 includes 15: 50.',
      tips: tipsFor(IFS),
    }),
    task({
      id: 'xl.u9.l4.p2',
      skill: IFS,
      sheet: shipping,
      prompt: 'Freight: free from 10 boxes, 5 from 5 boxes, else 10. Bay Deli in C3.',
      cell: 'C3',
      formula: '=IFS(B3>=10,0,B3>=5,5,TRUE,10)',
      uses: 'IFS',
      hints: ['The biggest orders first.', 'IFS , B3 >= 10 , 0 , B3 >= 5 , 5 , TRUE , 10'],
      explain: '8 boxes is not 10, but it is at least 5, so freight is 5.',
      tips: tipsFor(IFS),
    }),
    task({
      id: 'xl.u9.l4.p3',
      skill: IFS,
      sheet: scores,
      prompt: 'Stars: 3 from a score of 80, 2 from 60, else 1. Bin 3 in C4.',
      cell: 'C4',
      formula: '=IFS(B4>=80,3,B4>=60,2,TRUE,1)',
      uses: 'IFS',
      hints: ['The highest score first.', 'IFS , B4 >= 80 , 3 , B4 >= 60 , 2 , TRUE , 1'],
      explain: '41 passes neither test, so the catch-all gives 1 star.',
      tips: tipsFor(IFS),
    }),
    task({
      id: 'xl.u9.l4.p4',
      skill: IFS,
      sheet: late,
      prompt: 'Fee: 50 if over 30 days late, 20 if over 14, 5 if over 0, else 0. C4.',
      cell: 'C4',
      formula: '=IFS(B4>30,50,B4>14,20,B4>0,5,TRUE,0)',
      uses: 'IFS',
      hints: ['Longest delay first, then the catch-all.', 'IFS , B4 > 30 , 50 , B4 > 14 , 20 , B4 > 0 , 5 , TRUE , 0'],
      explain: '35 days is over 30, so the River Cafe pays 50.',
      tips: tipsFor(IFS),
    }),
  ],
};
