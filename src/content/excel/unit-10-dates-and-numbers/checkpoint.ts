import type { SheetSpec } from '@/engine';
import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, task } from '../build';
import { tipsFor } from '../tips';
import { dated } from './sheets';

/** Seed orders from the supplier: the date comes as three numbers, then when it ships and when it is paid. */
const orders = dated(
  ['Order', 'Year', 'Month', 'Day', 'Placed', 'Pay by'],
  [
    ['Seeds', 2026, 3, 18],
    ['Bulbs', 2026, 4, 2, 46114],
  ],
  'EF',
);

/** Spray licences, renewed every 6 months, and the day of each delivery. */
const licences = dated(
  ['Licence', 'Issued', 'Renew', 'Delivered', 'Weekday'],
  [
    ['Truck', 46083, null, 46101],
    ['Burn', 46053, null, 46095],
  ],
  'BCD',
);

/** The harvest job, with a holiday in the middle. */
const harvest: SheetSpec = {
  cols: 3,
  rows: 5,
  grid: [['Start', 'End', 'Workdays'], [46097, 46122], [], ['Holiday'], [46115]],
  formats: { 'A1:C1': { bold: true }, A4: { bold: true }, 'A2:B2': { numFmt: 'date' }, A5: { numFmt: 'date' } },
};

/** Bags of compost needed per bed. Bags hold 20 litres. */
const compost: SheetSpec = {
  cols: 3,
  rows: 3,
  grid: [['Bed', 'Litres', 'Bags'], ['Herbs', 70], ['Roses', 45]],
  formats: { 'A1:C1': { bold: true } },
};

/** Supplier names as they arrived on the invoice. */
const suppliers: SheetSpec = {
  cols: 2,
  rows: 3,
  grid: [['Typed', 'Supplier'], ['GRAIN CO'], ['bay feed']],
  formats: { 'A1:B1': { bold: true } },
};

/** The test at the end of Dates and Numbers. Pass it without the lessons and the unit is skipped. */
export const unit10Test: Checkpoint = {
  id: 'xl.u10.test',
  title: 'Dates and Numbers: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u10.test.e1',
      skill: 'xl.date',
      sheet: orders,
      prompt: 'Make the date the seeds were ordered, in E2.',
      cell: 'E2',
      formula: '=DATE(B2,C2,D2)',
      uses: 'DATE',
      hints: ['Year, month, then day.', 'DATE , B2 , C2 , D2'],
      explain: 'Year 2026, month 3, day 18: 18 Mar 2026.',
      tips: tipsFor('xl.date'),
    }),
    predict({
      id: 'xl.u10.test.e2',
      skill: 'xl.dateparts',
      sheet: dated(['Date', 'Month'], [[46113]], 'A'),
      prompt: 'A2 is 1 Apr 2026. What will this formula in B2 show?',
      cell: 'B2',
      formula: '=MONTH(A2)',
      options: ['4', '1', 'Apr', '2026'],
      hints: ['MONTH gives a number.', 'January is 1.', 'Count on from January to April.'],
      explain: 'April is the 4th month, so MONTH gives 4.',
      tips: tipsFor('xl.dateparts'),
    }),
    task({
      id: 'xl.u10.test.e3',
      skill: 'xl.edate',
      sheet: licences,
      prompt: 'Licences renew every 6 months. When does the truck one renew? C2.',
      cell: 'C2',
      formula: '=EDATE(B2,6)',
      uses: 'EDATE',
      hints: ['Move the date on by 6 months.', 'EDATE , B2 , 6'],
      explain: 'Issued 2 Mar 2026, so it renews 2 Sep 2026.',
      tips: tipsFor('xl.edate'),
    }),
    fix({
      id: 'xl.u10.test.e4',
      skill: 'xl.monthend',
      sheet: orders,
      prompt: 'Bulbs are paid by the end of the month after ordering. Correct F3.',
      cell: 'F3',
      broken: '=EOMONTH(E3,0)',
      formula: '=EOMONTH(E3,1)',
      uses: 'EOMONTH',
      hints: ['0 is this month. The month after is 1.', 'EOMONTH , E3 , 1'],
      explain: 'Ordered 2 Apr 2026, so pay by the end of May: 31 May 2026.',
      tips: tipsFor('xl.monthend'),
    }),
    task({
      id: 'xl.u10.test.e5',
      skill: 'xl.weekday',
      sheet: licences,
      prompt: 'Count Monday as 1. Which day did the truck delivery come? E2.',
      cell: 'E2',
      formula: '=WEEKDAY(D2,2)',
      uses: 'WEEKDAY',
      hints: ['Add 2 so Monday is 1.', 'WEEKDAY , D2 , 2'],
      explain: '20 Mar 2026 is a Friday: day 5.',
      tips: tipsFor('xl.weekday'),
    }),
    task({
      id: 'xl.u10.test.e6',
      skill: 'xl.workdays',
      sheet: harvest,
      prompt: 'Count the harvest’s workdays, leaving out the holiday. Use C2.',
      cell: 'C2',
      formula: '=NETWORKDAYS(A2,B2,A5)',
      uses: 'NETWORKDAYS',
      hints: ['Start, end, then the holiday.', 'NETWORKDAYS , A2 , B2 , A5'],
      explain: '16 Mar to 10 Apr holds 20 weekdays. Less Good Friday, 19.',
      tips: tipsFor('xl.workdays'),
    }),
    task({
      id: 'xl.u10.test.e7',
      skill: 'xl.roundupdown',
      sheet: compost,
      prompt: 'Bags hold 20 litres. How many bags for the herb bed? Use C2.',
      cell: 'C2',
      formula: '=ROUNDUP(B2/20,0)',
      uses: 'ROUNDUP',
      hints: ['Part of a bag still needs a whole bag.', 'ROUNDUP , B2 / 20 , 0'],
      explain: '70 over 20 is 3.5, so 4 bags.',
      tips: tipsFor('xl.roundupdown'),
    }),
    task({
      id: 'xl.u10.test.e8',
      skill: 'xl.proper',
      sheet: suppliers,
      prompt: 'Tidy the supplier name in A2, in B2.',
      cell: 'B2',
      formula: '=PROPER(A2)',
      uses: 'PROPER',
      hints: ['Capital first letters, the rest small.', 'PROPER , A2'],
      explain: 'GRAIN CO becomes Grain Co.',
      tips: tipsFor('xl.proper'),
    }),
  ],
};
