import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, task, typing } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { dated } from './sheets';

const WEEKDAY = 'xl.weekday';
const WORKDAYS = 'xl.workdays';

/** Market days coming up. */
const markets = dated(
  ['Date', 'Market', 'Day'],
  [
    [46095, 'Town'],
    [46096, 'Coast'],
    [46099, 'Hall'],
  ],
  'A',
);

/** The same markets: is each one on a weekend? */
const weekends = dated(
  ['Date', 'Market', 'Weekend'],
  [
    [46095, 'Town'],
    [46099, 'Hall'],
  ],
  'A',
);

/** Who works which shift. */
const roster = dated(
  ['Shift', 'Name', 'Day'],
  [
    [46101, 'Cy'],
    [46097, 'Ben'],
  ],
  'A',
);

/** Jobs on the farm, and how many workdays each one spans. */
const jobs = dated(
  ['Start', 'End', 'Workdays'],
  [
    [46083, 46094],
    [46097, 46112],
    [46113, 46142],
  ],
  'AB',
);

/** The Easter job, with the two public holidays it crosses listed below. */
const easter: SheetSpec = {
  cols: 3,
  rows: 6,
  grid: [['Start', 'End', 'Workdays'], [46097, 46122], [], ['Holidays'], [46115], [46118]],
  formats: { 'A1:C1': { bold: true }, A4: { bold: true }, 'A2:B2': { numFmt: 'date' }, 'A5:A6': { numFmt: 'date' } },
};

export const weekdays: Lesson = {
  id: 'xl.u10.l3',
  title: 'Weekdays',
  summary: 'Tell which day of the week a date falls on, and count the workdays between two dates.',
  recap: [
    'WEEKDAY gives the day of the week as a number. Add 2 to start on Monday.',
    'NETWORKDAYS counts Monday to Friday between two dates, both ends included.',
    'Give NETWORKDAYS a list of holidays and it leaves those out too.',
  ],
  newSkills: [WEEKDAY, WORKDAYS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u10.l3.e1',
      skill: WEEKDAY,
      sheet: markets,
      script: typing('C2', '=WEEKDAY(A2)', {
        says: [
          'Which day of the week is each market? Select C2.',
          'WEEKDAY numbers the days of the week.',
          'Which date: A2.',
          'Enter. 7 means Saturday: the week starts on Sunday as 1.',
        ],
      }),
      prompt: 'Your turn. Which day is the Coast market? Use C3.',
      cell: 'C3',
      formula: '=WEEKDAY(A3)',
      uses: 'WEEKDAY',
      hints: ['WEEKDAY of the date on row 3.', 'WEEKDAY , A3'],
      explain: '15 Mar 2026 is a Sunday, day 1.',
      tips: ['Sunday is 1 and Saturday is 7, unless you say otherwise.', 'The date stays as it is.'],
    }),
    task({
      id: 'xl.u10.l3.e2',
      skill: WEEKDAY,
      sheet: markets,
      prompt: 'And the Hall market, in C4.',
      cell: 'C4',
      formula: '=WEEKDAY(A4)',
      uses: 'WEEKDAY',
      hints: ['The same on row 4.', 'WEEKDAY , A4'],
      explain: '18 Mar 2026 is a Wednesday, day 4 when Sunday is 1.',
      tips: ['Count from Sunday: Sun 1, Mon 2, Tue 3, Wed 4.', FORMULAS.tapCell],
    }),
    predict({
      id: 'xl.u10.l3.e3',
      skill: WEEKDAY,
      sheet: dated(['Date', 'Day'], [[46097]], 'A'),
      prompt: '16 Mar 2026 is a Monday. What will this formula in B2 show?',
      cell: 'B2',
      formula: '=WEEKDAY(A2,2)',
      options: ['1', '2', '0', '7'],
      hints: ['The 2 changes where the week starts.', 'With 2, the week starts on Monday.', 'The first day of the week is 1.'],
      explain: 'With 2, Monday is 1 and Sunday is 7. That suits a working week.',
      tips: ['WEEKDAY(date, 2) counts Monday as 1.', FORMULAS.shows],
    }),
    task({
      id: 'xl.u10.l3.e4',
      skill: WEEKDAY,
      sheet: roster,
      prompt: 'Count Monday as 1. Which day is Cy’s shift? Use C2.',
      cell: 'C2',
      formula: '=WEEKDAY(A2,2)',
      uses: 'WEEKDAY',
      hints: ['Add 2 after the date so Monday is 1.', 'WEEKDAY , A2 , 2'],
      explain: '20 Mar 2026 is a Friday: day 5 of the working week.',
      tips: ['Mon 1 up to Fri 5, then Sat 6 and Sun 7.', 'The 2 goes after the date.'],
    }),
    demo({
      id: 'xl.u10.l3.e5',
      skill: WORKDAYS,
      sheet: jobs,
      script: typing('C2', '=NETWORKDAYS(A2,B2)', {
        says: [
          'How many workdays does each job take? Select C2.',
          'NETWORKDAYS counts Monday to Friday only.',
          'From the start...',
          '...to the end, both days included.',
          'Enter. Two full weeks: 10 workdays.',
        ],
      }),
      prompt: 'Your turn. Count the workdays for the second job in C3.',
      cell: 'C3',
      formula: '=NETWORKDAYS(A3,B3)',
      uses: 'NETWORKDAYS',
      hints: ['The start date, then the end date.', 'NETWORKDAYS , A3 , B3'],
      explain: '16 Mar to 31 Mar 2026 holds 12 weekdays.',
      tips: ['Weekends are skipped for you.', 'Both the first and last day count.'],
    }),
    task({
      id: 'xl.u10.l3.e6',
      skill: WORKDAYS,
      sheet: easter,
      prompt: 'The Easter job skips the holidays below. Count its workdays in C2.',
      cell: 'C2',
      formula: '=NETWORKDAYS(A2,B2,A5:A6)',
      uses: 'NETWORKDAYS',
      hints: ['Add the holiday dates as a third part.', 'NETWORKDAYS , A2 , B2 , A5:A6'],
      explain: 'Four weeks is 20 weekdays. Leave out Good Friday and Easter Monday: 18.',
      tips: ['Holidays go in as a range of dates.', 'Keep the list on the sheet so it is easy to update.'],
    }),
    fix({
      id: 'xl.u10.l3.e7',
      skill: WORKDAYS,
      sheet: jobs,
      prompt: 'C2 shows -10 workdays. Correct it.',
      cell: 'C2',
      broken: '=NETWORKDAYS(B2,A2)',
      formula: '=NETWORKDAYS(A2,B2)',
      uses: 'NETWORKDAYS',
      hints: ['The dates are the wrong way round.', 'NETWORKDAYS , A2 , B2'],
      explain: 'Counting backwards gives a minus number. Start first, then end: 10.',
      tips: ['A minus count means the dates are swapped.', FORMULAS.check],
    }),
    task({
      id: 'xl.u10.l3.e8',
      skill: WEEKDAY,
      apply: true,
      sheet: weekends,
      prompt: 'Is the Town market on a weekend? Show TRUE or FALSE in C2.',
      cell: 'C2',
      formula: '=WEEKDAY(A2,2)>5',
      uses: 'WEEKDAY',
      hints: ['With Monday as 1, Saturday and Sunday are 6 and 7.', 'WEEKDAY , A2 , 2 , ) , > 5'],
      explain: '14 Mar 2026 is a Saturday, day 6, so the answer is TRUE.',
      tips: ['A comparison gives TRUE or FALSE.', 'More than 5 means Saturday or Sunday.'],
    }),
    task({
      id: 'xl.u10.l3.e9',
      skill: WORKDAYS,
      apply: true,
      sheet: jobs,
      prompt: 'Count the workdays for the April job in C4.',
      cell: 'C4',
      formula: '=NETWORKDAYS(A4,B4)',
      uses: 'NETWORKDAYS',
      hints: ['The start date, then the end date.', 'NETWORKDAYS , A4 , B4'],
      explain: '1 Apr to 30 Apr 2026 holds 22 weekdays.',
      tips: ['Months differ in workdays, from 20 to 23.', 'That is why a plan counts them, not just days.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u10.l3.p1',
      skill: WEEKDAY,
      sheet: markets,
      prompt: 'Which day is the Town market? Use C2.',
      cell: 'C2',
      formula: '=WEEKDAY(A2)',
      uses: 'WEEKDAY',
      hints: ['WEEKDAY of the date on row 2.', 'WEEKDAY , A2'],
      explain: '14 Mar 2026 is a Saturday, day 7.',
      tips: tipsFor(WEEKDAY),
    }),
    task({
      id: 'xl.u10.l3.p2',
      skill: WEEKDAY,
      sheet: roster,
      prompt: 'Count Monday as 1. Which day is Ben’s shift? Use C3.',
      cell: 'C3',
      formula: '=WEEKDAY(A3,2)',
      uses: 'WEEKDAY',
      hints: ['Add 2 after the date.', 'WEEKDAY , A3 , 2'],
      explain: '16 Mar 2026 is a Monday: day 1.',
      tips: tipsFor(WEEKDAY),
    }),
    task({
      id: 'xl.u10.l3.p3',
      skill: WEEKDAY,
      sheet: weekends,
      prompt: 'Is the Hall market on a weekend? Show TRUE or FALSE in C3.',
      cell: 'C3',
      formula: '=WEEKDAY(A3,2)>5',
      uses: 'WEEKDAY',
      hints: ['Saturday and Sunday are more than 5.', 'WEEKDAY , A3 , 2 , ) , > 5'],
      explain: '18 Mar 2026 is a Wednesday, day 3, so FALSE.',
      tips: tipsFor(WEEKDAY),
    }),
    task({
      id: 'xl.u10.l3.p4',
      skill: WORKDAYS,
      sheet: jobs,
      prompt: 'Count the workdays for the first job in C2.',
      cell: 'C2',
      formula: '=NETWORKDAYS(A2,B2)',
      uses: 'NETWORKDAYS',
      hints: ['The start date, then the end date.', 'NETWORKDAYS , A2 , B2'],
      explain: '2 Mar to 13 Mar 2026: two full weeks, 10 workdays.',
      tips: tipsFor(WORKDAYS),
    }),
    task({
      id: 'xl.u10.l3.p5',
      skill: WORKDAYS,
      sheet: jobs,
      prompt: 'Count the workdays for the second job in C3.',
      cell: 'C3',
      formula: '=NETWORKDAYS(A3,B3)',
      uses: 'NETWORKDAYS',
      hints: ['The start date, then the end date.', 'NETWORKDAYS , A3 , B3'],
      explain: '16 Mar to 31 Mar 2026 holds 12 weekdays.',
      tips: tipsFor(WORKDAYS),
    }),
    task({
      id: 'xl.u10.l3.p6',
      skill: WORKDAYS,
      sheet: easter,
      prompt: 'Count the Easter job’s workdays, leaving out the holidays. C2.',
      cell: 'C2',
      formula: '=NETWORKDAYS(A2,B2,A5:A6)',
      uses: 'NETWORKDAYS',
      hints: ['Holidays go in third.', 'NETWORKDAYS , A2 , B2 , A5:A6'],
      explain: '20 weekdays less 2 holidays: 18.',
      tips: tipsFor(WORKDAYS),
    }),
  ],
};
