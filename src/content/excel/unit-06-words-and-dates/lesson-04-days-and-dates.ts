import type { CellInput, SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, predict, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const DATES = 'xl.dates';
const TODAY = 'xl.today';

const bold = { bold: true };
const date = { numFmt: 'date' as const };
const plain = { numFmt: 'general' as const };

/**
 * A table whose date columns are shown as dates and whose answer column shows a plain
 * number of days. Dates are day numbers, as in Excel: 46097 is 16 Mar 2026, which is
 * the "today" that every exercise sees.
 */
function dated(headings: string[], rows: CellInput[][], dateCols: string, plainCol?: string): SheetSpec {
  const last = String.fromCharCode(64 + headings.length);
  const end = rows.length + 1;
  const [from, to] = dateCols.split(':');
  return {
    cols: headings.length,
    rows: end,
    grid: [headings, ...rows],
    formats: {
      [`A1:${last}1`]: bold,
      [`${from}2:${to ?? from}${end}`]: date,
      ...(plainCol ? { [`${plainCol}2:${plainCol}${end}`]: plain } : {}),
    },
  };
}

/** How long each crop took from planting to picking, last season. Names kept short so the dates fit a small phone. */
const growing = dated(
  ['Crop', 'Planted', 'Picked', 'Days'],
  [
    ['Leeks', 45936, 46034],
    ['Carrots', 45964, 46048],
    ['Garlic', 45915, 46027],
  ],
  'B:C',
  'D',
);
/** Fruit going into the cool room, and the date it has to be sold by. */
const coolRoom = dated(['Crop', 'Stored', 'Sell by'], [['Apples', 46083], ['Pears', 46090]], 'B:C');
/** When each wholesale order is due to be delivered. */
const due = dated(['Customer', 'Due', 'Days to go'], [['River Cafe', 46101], ['Hill Market', 46112], ['Bay Deli', 46114]], 'B', 'C');
/** When each field was last watered. */
const watered = dated(['Field', 'Watered', 'Days since'], [['North', 46093], ['River', 46090], ['Hill', 46080]], 'B', 'C');

/** Practice: cheese from the dairy is ready 21 days after it is made. */
const cheese = dated(['Batch', 'Made', 'Ready'], [['Batch 1', 46082], ['Batch 2', 46091]], 'B:C');
/** Practice: feed orders and the day each will arrive. */
const feed = dated(['Order', 'Arrives', 'Days to go'], [['Hay', 46106], ['Grain', 46101]], 'B', 'C');

/** A field needs water again once more than 7 days have passed. */
const waterNow = dated(['Field', 'Watered', 'Water now?'], [['North', 46093], ['Hill', 46080]], 'B');
/** Practice: the fencing job, start to finish. */
const fencing = dated(['Job', 'Start', 'Finish', 'Days'], [['Fence', 46080, 46094], ['Shed', 46070, 46091]], 'B:C', 'D');
/** Practice: when each cow last saw the vet. */
const vet = dated(['Cow', 'Vet visit', 'Days since'], [['Bella', 46067], ['Daisy', 46085]], 'B', 'C');

export const daysAndDates: Lesson = {
  id: 'xl.u6.l4',
  title: 'Days and Dates',
  summary: 'Count the days a crop took, set sell-by dates, and count down with TODAY.',
  recap: [
    'A date is stored as a number of days, so one date can be taken from another.',
    'Add a number of days to a date to get a later date.',
    'TODAY() is the date it is now, so a countdown updates itself each day.',
  ],
  newSkills: [DATES, TODAY],
  hideKeys: ['$', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u6.l4.e1',
      skill: DATES,
      sheet: growing,
      script: typing('D2', '=C2-B2', {
        says: [
          'How long did each crop take? Select D2.',
          'Each date is a count of days. Start with =.',
          'So take the day it was picked...',
          '...minus the day it was planted.',
          'Enter. The leeks took 98 days.',
        ],
      }),
      prompt: 'Your turn. How many days did the carrots take? Work it out in D3.',
      cell: 'D3',
      formula: '=C3-B3',
      hints: ['The later date minus the earlier one.', '= C3 - B3'],
      explain: 'From 3 Nov to 26 Jan is 84 days. The sheet counted them for you.',
      tips: ['Take the earlier date from the later one.', 'Month lengths and leap years are taken care of.'],
    }),
    task({
      id: 'xl.u6.l4.e2',
      skill: DATES,
      sheet: growing,
      prompt: 'And the garlic? Work out its days in D4.',
      cell: 'D4',
      formula: '=C4-B4',
      hints: ['Picked minus planted, on row 4.', '= C4 - B4'],
      explain: 'The garlic took 112 days, the longest of the three.',
      tips: ['The result is a number of days, not a date.', FORMULAS.tapCell],
    }),
    task({
      id: 'xl.u6.l4.e3',
      skill: DATES,
      sheet: coolRoom,
      prompt: 'Apples keep 30 days in the cool room. Work out their sell-by date in C2.',
      cell: 'C2',
      formula: '=B2+30',
      hints: ['A date plus a number of days is a later date.', '= B2 + 30'],
      explain: '2 Mar plus 30 days is 1 Apr 2026. The sheet runs over into the next month for you.',
      tips: ['Adding days moves a date forward.', 'C is set to show dates, so the answer reads as one.'],
    }),
    choice({
      id: 'xl.u6.l4.e4',
      skill: DATES,
      prompt: 'Why can one date be taken away from another in a spreadsheet?',
      options: ['Each date is stored as a number of days', 'The sheet reads the month names', 'Only dates in the same year can'],
      right: 0,
      hints: ['Think about what is behind the date you see.', 'A date is shown in date format.', 'Formats change the look, never the value.'],
      explain: 'Each date is a day number: 16 Mar 2026 is day 46097. Day numbers can be added and subtracted.',
      tips: ['A date format shows a day number as a date.', BASICS.free],
    }),
    demo({
      id: 'xl.u6.l4.e5',
      skill: TODAY,
      sheet: due,
      script: typing('C2', '=B2-TODAY()', {
        says: [
          'How many days until each delivery? Select C2.',
          'Start with =.',
          'The due date...',
          '...minus TODAY, the date it is now.',
          'Enter. Today here is 16 Mar 2026: 4 days.',
        ],
      }),
      prompt: 'Your turn. How many days until Hill Market’s delivery? Use C3.',
      cell: 'C3',
      formula: '=B3-TODAY()',
      uses: 'TODAY',
      hints: ['The due date, minus TODAY.', '= B3 - TODAY'],
      explain: 'From 16 Mar to 31 Mar is 15 days. Tomorrow the same formula will show 14.',
      tips: ['TODAY has nothing inside its brackets.', 'In these lessons, today is always 16 Mar 2026.'],
    }),
    predict({
      id: 'xl.u6.l4.e6',
      skill: TODAY,
      sheet: due,
      prompt: 'This formula is in C4. What will it show?',
      cell: 'C4',
      formula: '=B4-TODAY()',
      options: ['17', '2 Apr 2026', '16', '#VALUE!'],
      hints: ['Today in the lesson is 16 Mar 2026.', 'Count from 16 Mar to 2 Apr.', 'March has 31 days.'],
      explain: '15 days to the end of March, then 2 more: 17 days to go.',
      tips: ['C is set to show plain numbers, not dates.', FORMULAS.shows],
    }),
    task({
      id: 'xl.u6.l4.e7',
      skill: TODAY,
      sheet: watered,
      prompt: 'How many days since the North field was watered? Work it out in C2.',
      cell: 'C2',
      formula: '=TODAY()-B2',
      uses: 'TODAY',
      apply: true,
      hints: ['Days since: the date now, minus the date it was watered.', 'TODAY , ) , - , B2'],
      explain: '12 Mar to 16 Mar is 4 days. Open the sheet tomorrow and it will say 5.',
      tips: ['Days since: TODAY comes first. Days to go: it comes last.', 'In Excel, set a days column to General so it shows a number.'],
    }),
    task({
      id: 'xl.u6.l4.e8',
      skill: DATES,
      apply: true,
      sheet: coolRoom,
      prompt: 'Pears keep only 21 days. Work out their sell-by date in C3.',
      cell: 'C3',
      formula: '=B3+21',
      hints: ['The stored date plus the days they keep.', '= B3 + 21'],
      explain: 'Stored on 9 Mar, so they must be sold by 30 Mar 2026.',
      tips: ['Different produce, different keeping times.', 'A sell-by date is a stored date plus days.'],
    }),
    task({
      id: 'xl.u6.l4.e9',
      skill: TODAY,
      apply: true,
      sheet: waterNow,
      prompt: 'Water a field once over 7 days have passed. Show "Yes" or "No" for Hill.',
      cell: 'C3',
      formula: '=IF(TODAY()-B3>7,"Yes","No")',
      uses: 'TODAY',
      hints: ['The days since watering, inside IF’s question.', 'IF , TODAY ( ) - B3 > 7 , comma , "Yes" , comma , "No"'],
      explain: 'Hill was watered 17 days ago, so Yes. Tomorrow the count goes up by itself.',
      tips: ['TODAY() can sit inside IF like any other value.', 'A sheet with TODAY() is fresh every morning.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u6.l4.p1',
      skill: DATES,
      sheet: cheese,
      prompt: 'Cheese is ready 21 days after it is made. When is batch 1 ready? Use C2.',
      cell: 'C2',
      formula: '=B2+21',
      hints: ['The day it was made, plus 21.', '= B2 + 21'],
      explain: '1 Mar plus 21 days is 22 Mar 2026.',
      tips: tipsFor(DATES),
    }),
    task({
      id: 'xl.u6.l4.p2',
      skill: TODAY,
      sheet: feed,
      prompt: 'How many days until the hay arrives? Work it out in C2.',
      cell: 'C2',
      formula: '=B2-TODAY()',
      uses: 'TODAY',
      hints: ['The arrival date, minus TODAY.', '= B2 - TODAY'],
      explain: 'The hay arrives on 25 Mar: 9 days from 16 Mar.',
      tips: tipsFor(TODAY),
    }),
    task({
      id: 'xl.u6.l4.p3',
      skill: DATES,
      sheet: cheese,
      prompt: 'When is batch 2 of the cheese ready? 21 days after it is made. Use C3.',
      cell: 'C3',
      formula: '=B3+21',
      hints: ['The date it was made, plus 21 days.', '= B3 + 21'],
      explain: 'Made on 10 Mar, so it is ready on 31 Mar 2026.',
      tips: tipsFor(DATES),
    }),
    task({
      id: 'xl.u6.l4.p4',
      skill: DATES,
      sheet: fencing,
      prompt: 'How many days did the fencing take? Work it out in D2.',
      cell: 'D2',
      formula: '=C2-B2',
      hints: ['The later date take away the earlier one.', '= C2 - B2'],
      explain: 'From 27 Feb to 13 Mar: 14 days.',
      tips: tipsFor(DATES),
    }),
    task({
      id: 'xl.u6.l4.p5',
      skill: TODAY,
      sheet: feed,
      prompt: 'How many days until the grain arrives? Work it out in C3.',
      cell: 'C3',
      formula: '=B3-TODAY()',
      uses: 'TODAY',
      hints: ['The arrival date take away today.', '= B3 - TODAY ( )'],
      explain: 'The grain arrives on 20 Mar: 4 days to go.',
      tips: tipsFor(TODAY),
    }),
    task({
      id: 'xl.u6.l4.p6',
      skill: TODAY,
      sheet: vet,
      prompt: 'How many days since Bella saw the vet? Work it out in C2.',
      cell: 'C2',
      formula: '=TODAY()-B2',
      uses: 'TODAY',
      hints: ['Today take away the date of the visit.', '= TODAY ( ) - B2'],
      explain: 'Bella’s visit was 30 days ago.',
      tips: tipsFor(TODAY),
    }),
  ],
};
