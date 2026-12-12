import type { CellInput, SheetSpec } from '@/engine';
import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, task } from '../build';
import { tipsFor } from '../tips';
import { asking } from './sheets';

const bold = { bold: true };

/** The seed shed: packets of each seed, and the shelf each sits on. */
const SEEDS: CellInput[][] = [
  ['Carrot', 40, 'A3'],
  ['Pea', 12, 'B1'],
  ['Bean', 15, 'A1'],
  ['Corn', 8, 'C2'],
];
const seeds = (find: CellInput[], answer: string, ask = 'Find') => asking(['Seed', 'Packets', 'Shelf'], SEEDS, find, answer, ask);

/** The hire charge for the trailer, by days hired, and a job to price. */
const hire: SheetSpec = {
  cols: 4,
  rows: 5,
  grid: [
    ['From days', 'Per day', 'Days', 'Rate'],
    [1, 90, 4],
    [3, 75],
    [7, 60],
    [14, 50],
  ],
  formats: { 'A1:D1': bold },
};

/** Litres from each cow this morning: a cow giving 25 or more is marked 2, 15 or more 1, the rest 0. */
const milk: SheetSpec = {
  cols: 3,
  rows: 5,
  grid: [['Cow', 'Litres', 'Mark'], ['Daisy', 24], ['Clover', 26], ['Rosie', 12], ['Mabel', 30]],
  formats: { 'A1:C1': bold },
};

/** The test at the end of Find Anything. Pass it without the lessons and the unit is skipped. */
export const unit9Test: Checkpoint = {
  id: 'xl.u9.test',
  title: 'Find Anything: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u9.test.e1',
      skill: 'xl.match',
      sheet: seeds(['Corn'], 'At'),
      prompt: 'Where is corn on the seed list? Use E2.',
      cell: 'E2',
      formula: '=MATCH(D2,A2:A5,0)',
      uses: 'MATCH',
      hints: ['What to find, where to look, then 0.', 'MATCH , D2 , seeds , 0'],
      explain: 'Corn is 4th on the list.',
      tips: tipsFor('xl.match'),
    }),
    task({
      id: 'xl.u9.test.e2',
      skill: 'xl.index',
      sheet: seeds([2], 'Seed', 'No.'),
      prompt: 'Which seed is 2nd on the list? Fetch it in E2.',
      cell: 'E2',
      formula: '=INDEX(A2:A5,D2)',
      uses: 'INDEX',
      hints: ['Which list, then which place.', 'INDEX , seeds , D2'],
      explain: 'The 2nd seed down is Pea.',
      tips: tipsFor('xl.index'),
    }),
    task({
      id: 'xl.u9.test.e3',
      skill: 'xl.indexmatch',
      sheet: seeds(['Bean'], 'Shelf'),
      prompt: 'Which shelf are the beans on? Look it up in E2.',
      cell: 'E2',
      formula: '=INDEX(C2:C5,MATCH(D2,A2:A5,0))',
      uses: 'INDEX',
      hints: ['INDEX the shelves, with MATCH finding D2 in the seeds.', 'INDEX , shelves , MATCH , D2 , seeds , 0'],
      explain: 'Beans are 3rd on the list, and the 3rd shelf is A1.',
      tips: tipsFor('xl.indexmatch'),
    }),
    fix({
      id: 'xl.u9.test.e4',
      skill: 'xl.indexmatch',
      sheet: seeds(['Carrot'], 'Packets'),
      prompt: 'E2 should show the packets of carrot, but shows its shelf. Correct it.',
      cell: 'E2',
      broken: '=INDEX(C2:C5,MATCH(D2,A2:A5,0))',
      formula: '=INDEX(B2:B5,MATCH(D2,A2:A5,0))',
      uses: 'INDEX',
      hints: ['The MATCH is right. INDEX fetches from the wrong column.', 'INDEX , packets , MATCH , D2 , seeds , 0'],
      explain: 'Fetching from the packets gives the carrot’s 40.',
      tips: tipsFor('xl.indexmatch'),
    }),
    task({
      id: 'xl.u9.test.e5',
      skill: 'xl.bands',
      sheet: hire,
      prompt: 'The trailer is hired for 4 days. Find the daily rate in D2.',
      cell: 'D2',
      formula: '=VLOOKUP(C2,A2:B5,2,TRUE)',
      uses: 'VLOOKUP',
      hints: ['A near match in the band table.', 'VLOOKUP , C2 , band table , 2 , TRUE'],
      explain: '4 days is past 3 but short of 7, so it is 75 a day.',
      tips: tipsFor('xl.bands'),
    }),
    predict({
      id: 'xl.u9.test.e6',
      skill: 'xl.bands',
      sheet: { ...hire, grid: [...hire.grid!.slice(0, 1), [1, 90, 10], ...hire.grid!.slice(2)] },
      prompt: 'This formula is in D2. What will it show?',
      cell: 'D2',
      formula: '=XLOOKUP(C2,A2:A5,B2:B5,0,-1)',
      options: ['60', '50', '75', '0'],
      hints: ['-1 means exact, or else the next smaller.', 'Which start is the next smaller than 10?', 'The band that starts at 7.'],
      explain: '10 days falls in the band that starts at 7, so it is 60 a day.',
      tips: tipsFor('xl.bands'),
    }),
    task({
      id: 'xl.u9.test.e7',
      skill: 'xl.ifs',
      sheet: milk,
      prompt: 'Mark: 2 from 25 litres, 1 from 15 litres, else 0. Daisy in C2.',
      cell: 'C2',
      formula: '=IFS(B2>=25,2,B2>=15,1,TRUE,0)',
      uses: 'IFS',
      hints: ['The biggest test first, then a catch-all.', 'IFS , B2 >= 25 , 2 , B2 >= 15 , 1 , TRUE , 0'],
      explain: '24 litres is not 25, but it is at least 15, so Daisy gets 1.',
      tips: tipsFor('xl.ifs'),
    }),
    predict({
      id: 'xl.u9.test.e8',
      skill: 'xl.ifs',
      sheet: milk,
      prompt: 'This formula is in C4. What will it show?',
      cell: 'C4',
      formula: '=IFS(B4>=25,2,B4>=15,1)',
      options: ['#N/A', '0', '1', 'FALSE'],
      hints: ['Rosie gave 12 litres.', 'Is either test true?', 'There is no catch-all.'],
      explain: '12 litres passes neither test and there is no TRUE at the end, so #N/A.',
      tips: tipsFor('xl.ifs'),
    }),
  ],
};
