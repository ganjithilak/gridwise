import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, task, typing, withCells } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { dated } from './sheets';

const DATE = 'xl.date';
const PARTS = 'xl.dateparts';

/** Planting dates, sent from the seed supplier's system as three separate numbers. */
const planting = dated(
  ['Crop', 'Year', 'Month', 'Day', 'Date'],
  [
    ['Leeks', 2026, 3, 2],
    ['Garlic', 2026, 2, 23],
    ['Beans', 2026, 3, 9],
    ['Peas', 2026, 13, 1],
  ],
  'E',
);

/** Saturday market sales, by date. */
const sales = dated(
  ['Date', 'Kg', 'Month'],
  [
    [46083, 40],
    [46053, 35],
    [46266, 50],
    [46127, 45],
  ],
  'A',
);

/** When each machine was bought. */
const machines = dated(
  ['Bought', 'Machine', 'Year'],
  [
    [45838, 'Tractor'],
    [45601, 'Mower'],
    [46063, 'Pump'],
  ],
  'A',
);

/** Deliveries, for the day of the month each arrived. */
const deliveries = dated(
  ['Arrived', 'Supplier', 'Day'],
  [
    [46099, 'Grain Co'],
    [46093, 'Mill St'],
    [45994, 'Bay Feed'],
  ],
  'A',
);

/** Each field's last planting, and the same day next year. */
const nextYear = dated(
  ['Planted', 'Field', 'Next'],
  [
    [46083, 'North'],
    [45838, 'River'],
  ],
  'AC',
);

/** Invoices, and the first of the month each one belongs to. */
const firsts = dated(
  ['Invoice', 'Sent', 'Month of'],
  [
    ['Inv 1', 46099],
    ['Inv 2', 46067],
    ['Inv 3', 46127],
  ],
  'BC',
);

export const makeADate: Lesson = {
  id: 'xl.u10.l1',
  title: 'Make a Date',
  summary: 'Build a date from its parts with DATE, and take one apart with YEAR, MONTH and DAY.',
  recap: [
    'DATE(year, month, day) puts three numbers together into a real date.',
    'YEAR, MONTH and DAY take a date apart again.',
    'A month past 12 or a day past the month’s end rolls on into the next.',
  ],
  newSkills: [DATE, PARTS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u10.l1.e1',
      skill: DATE,
      sheet: planting,
      script: typing('E2', '=DATE(B2,C2,D2)', {
        says: [
          'The supplier sent each date as three numbers. Select E2.',
          'DATE puts a year, a month and a day together.',
          'The year...',
          '...the month...',
          '...and the day.',
          'Enter. A real date: 2 Mar 2026.',
        ],
      }),
      prompt: 'Your turn. Make the planting date for the garlic in E3.',
      cell: 'E3',
      formula: '=DATE(B3,C3,D3)',
      uses: 'DATE',
      hints: ['Year, month, then day, in that order.', 'DATE , B3 , C3 , D3'],
      explain: 'Year 2026, month 2, day 23: 23 Feb 2026.',
      tips: ['DATE always takes the year first, then the month, then the day.', 'The result is a real date, so it can be sorted and subtracted.'],
    }),
    task({
      id: 'xl.u10.l1.e2',
      skill: DATE,
      sheet: withCells(planting, { E2: '=DATE(B2,C2,D2)', E3: '=DATE(B3,C3,D3)' }),
      prompt: 'And the beans, in E4.',
      cell: 'E4',
      formula: '=DATE(B4,C4,D4)',
      uses: 'DATE',
      hints: ['The same on row 4.', 'DATE , B4 , C4 , D4'],
      explain: 'Year 2026, month 3, day 9: 9 Mar 2026.',
      tips: ['Three numbers in, one date out.', FORMULAS.tapCell],
    }),
    predict({
      id: 'xl.u10.l1.e3',
      skill: DATE,
      sheet: dated(['Crop', 'Year', 'Month', 'Day', 'Date'], [['Peas', 2026, 13, 1]], 'E'),
      prompt: 'The peas say month 13. What will this formula in E2 show?',
      cell: 'E2',
      formula: '=DATE(B2,C2,D2)',
      options: ['1 Jan 2027', '#NUM!', '13 Jan 2026', '1 Dec 2026'],
      hints: ['There is no month 13 in 2026.', 'DATE does not give up. It carries on counting.', 'Month 13 is one past December.'],
      explain: 'Month 13 rolls on into the next year: 1 Jan 2027. Check the parts when a date looks odd.',
      tips: ['A month past 12 carries into the next year.', FORMULAS.shows],
    }),
    demo({
      id: 'xl.u10.l1.e4',
      skill: PARTS,
      sheet: sales,
      script: typing('C2', '=MONTH(A2)', {
        says: ['Which month was each sale in? Select C2.', 'MONTH takes the month out of a date.', 'Which date: A2.', 'Enter. March is month 3.'],
      }),
      prompt: 'Your turn. Take out the month of the sale in A3, in C3.',
      cell: 'C3',
      formula: '=MONTH(A3)',
      uses: 'MONTH',
      hints: ['MONTH of the date on row 3.', 'MONTH , A3'],
      explain: '31 Jan 2026 is in January, month 1.',
      tips: ['MONTH gives 1 for January up to 12 for December.', 'YEAR and DAY work the same way.'],
    }),
    task({
      id: 'xl.u10.l1.e5',
      skill: PARTS,
      sheet: machines,
      prompt: 'Which year was the tractor bought? Take it out in C2.',
      cell: 'C2',
      formula: '=YEAR(A2)',
      uses: 'YEAR',
      hints: ['YEAR takes the year out of a date.', 'YEAR , A2'],
      explain: 'The tractor was bought on 30 Jun 2025, so YEAR gives 2025.',
      tips: ['YEAR gives the whole year, like 2025.', 'The date itself stays as it is.'],
    }),
    fix({
      id: 'xl.u10.l1.e6',
      skill: DATE,
      sheet: planting,
      prompt: 'E2 should be 2 Mar 2026, but it shows 3 Feb. Correct it.',
      cell: 'E2',
      broken: '=DATE(B2,D2,C2)',
      formula: '=DATE(B2,C2,D2)',
      uses: 'DATE',
      hints: ['The month and the day are swapped.', 'Type it again: DATE , B2 , C2 , D2'],
      explain: 'DATE wants the month second and the day third. In that order, it is 2 Mar 2026.',
      tips: ['Year, month, day: the order never changes.', FORMULAS.check],
    }),
    task({
      id: 'xl.u10.l1.e7',
      skill: PARTS,
      apply: true,
      sheet: deliveries,
      prompt: 'Which day of the month did Grain Co’s delivery arrive? Use C2.',
      cell: 'C2',
      formula: '=DAY(A2)',
      uses: 'DAY',
      hints: ['DAY takes the day of the month out of a date.', 'DAY , A2'],
      explain: 'It arrived on 18 Mar 2026, so DAY gives 18.',
      tips: ['DAY gives a number from 1 to 31.', 'Not the day of the week: that is another function.'],
    }),
    task({
      id: 'xl.u10.l1.e8',
      skill: DATE,
      apply: true,
      sheet: nextYear,
      prompt: 'North gets planted on the same day next year. Make that date in C2.',
      cell: 'C2',
      formula: '=DATE(YEAR(A2)+1,MONTH(A2),DAY(A2))',
      uses: 'DATE',
      hints: ['Take the date apart, add 1 to the year, and put it back together.', 'DATE , YEAR , A2 , ) , + 1 , MONTH , A2 , ) , DAY , A2'],
      explain: 'Year 2026 plus 1, month 3, day 2: 2 Mar 2027.',
      tips: ['YEAR, MONTH and DAY can go inside DATE.', 'Change one part and keep the others.'],
    }),
    task({
      id: 'xl.u10.l1.e9',
      skill: DATE,
      apply: true,
      sheet: firsts,
      prompt: 'The books file each invoice by its month. Give the 1st of that month in C2.',
      cell: 'C2',
      formula: '=DATE(YEAR(B2),MONTH(B2),1)',
      uses: 'DATE',
      hints: ['Keep the year and the month, but make the day 1.', 'DATE , YEAR , B2 , ) , MONTH , B2 , ) , 1'],
      explain: 'Sent 18 Mar 2026, so it belongs to the month starting 1 Mar 2026.',
      tips: ['A part can be a plain number as well as a formula.', 'The 1st of a month is a handy label for it.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u10.l1.p1',
      skill: DATE,
      sheet: dated(['Crop', 'Year', 'Month', 'Day', 'Date'], [['Carrots', 2026, 4, 15], ['Corn', 2026, 9, 1]], 'E'),
      prompt: 'Make the planting date for the carrots in E2.',
      cell: 'E2',
      formula: '=DATE(B2,C2,D2)',
      uses: 'DATE',
      hints: ['Year, month, then day.', 'DATE , B2 , C2 , D2'],
      explain: 'Year 2026, month 4, day 15: 15 Apr 2026.',
      tips: tipsFor(DATE),
    }),
    task({
      id: 'xl.u10.l1.p2',
      skill: DATE,
      sheet: dated(['Crop', 'Year', 'Month', 'Day', 'Date'], [['Carrots', 2026, 4, 15], ['Corn', 2026, 9, 1]], 'E'),
      prompt: 'Make the planting date for the corn in E3.',
      cell: 'E3',
      formula: '=DATE(B3,C3,D3)',
      uses: 'DATE',
      hints: ['Year, month, then day.', 'DATE , B3 , C3 , D3'],
      explain: 'Year 2026, month 9, day 1: 1 Sep 2026.',
      tips: tipsFor(DATE),
    }),
    task({
      id: 'xl.u10.l1.p3',
      skill: DATE,
      sheet: nextYear,
      prompt: 'River gets planted on the same day next year. Make that date in C3.',
      cell: 'C3',
      formula: '=DATE(YEAR(A3)+1,MONTH(A3),DAY(A3))',
      uses: 'DATE',
      hints: ['Add 1 to the year, and keep the month and day.', 'DATE , YEAR , A3 , ) , + 1 , MONTH , A3 , ) , DAY , A3'],
      explain: '30 Jun 2025 becomes 30 Jun 2026.',
      tips: tipsFor(DATE),
    }),
    task({
      id: 'xl.u10.l1.p4',
      skill: PARTS,
      sheet: sales,
      prompt: 'Take out the month of the sale in A4, in C4.',
      cell: 'C4',
      formula: '=MONTH(A4)',
      uses: 'MONTH',
      hints: ['MONTH of the date on row 4.', 'MONTH , A4'],
      explain: '1 Sep 2026 is in September, month 9.',
      tips: tipsFor(PARTS),
    }),
    task({
      id: 'xl.u10.l1.p5',
      skill: PARTS,
      sheet: machines,
      prompt: 'Which year was the mower bought? Take it out in C3.',
      cell: 'C3',
      formula: '=YEAR(A3)',
      uses: 'YEAR',
      hints: ['YEAR takes the year out of a date.', 'YEAR , A3'],
      explain: 'The mower was bought on 5 Nov 2024, so YEAR gives 2024.',
      tips: tipsFor(PARTS),
    }),
    task({
      id: 'xl.u10.l1.p6',
      skill: PARTS,
      sheet: deliveries,
      prompt: 'Which day of the month did Mill St’s delivery arrive? Use C3.',
      cell: 'C3',
      formula: '=DAY(A3)',
      uses: 'DAY',
      hints: ['DAY takes the day of the month out of a date.', 'DAY , A3'],
      explain: 'It arrived on 12 Mar 2026, so DAY gives 12.',
      tips: tipsFor(PARTS),
    }),
  ],
};
