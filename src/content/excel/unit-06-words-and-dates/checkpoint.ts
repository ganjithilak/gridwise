import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, table, task } from '../build';
import { tipsFor } from '../tips';

const bold = { bold: true };

/** The dairy's staff list, first and last names apart. */
const staff = table(['First', 'Last', 'Name'], [['Mo', 'Ali'], ['Lin', 'Park']]);
/** New crate codes for the stall. */
const codes = table(['Code', 'Produce'], [['PER-0510'], ['APL-0511']]);
/** A code typed with one digit too many. */
const long = table(['Code', 'Length'], [['APL-04121'], ['PLM-0430']]);
/** A customer typed into the order form with spaces round it. */
const typed = table(['Typed', 'Tidy'], [['  Hill Market '], ['Town Grocer  ']]);
/** Order numbers typed in small letters. */
const orders = table(['Typed', 'Order'], [['tg-552'], ['rc-119']]);
/** Hay paddocks: sown and cut. */
const hay = {
  cols: 4,
  rows: 3,
  grid: [['Paddock', 'Sown', 'Cut', 'Days'], ['North', 45992, 46076], ['Hill', 46000, 46087]],
  formats: { 'A1:D1': bold, 'B2:C3': { numFmt: 'date' as const }, 'D2:D3': { numFmt: 'general' as const } },
};
/** The farm's bills and when each must be paid. */
const bills = {
  cols: 3,
  rows: 3,
  grid: [['Bill', 'Due', 'Days to go'], ['Feed', 46112], ['Fuel', 46104]],
  formats: { 'A1:C1': bold, 'B2:B3': { numFmt: 'date' as const }, 'C2:C3': { numFmt: 'general' as const } },
};
/** The pie kitchen's helpers, full names to be made. */
const helpers = table(['First', 'Last', 'Full name'], [['Lin', 'Park'], ['Mo', 'Ali']]);

/** The test at the end of Words and Dates. Pass it without the lessons and the unit is skipped. */
export const unit6Test: Checkpoint = {
  id: 'xl.u6.test',
  title: 'Words and Dates: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u6.test.e1',
      skill: 'xl.join',
      sheet: staff,
      prompt: 'Join Mo’s first and last name, with a space between, in C2.',
      cell: 'C2',
      formula: '=A2&" "&B2',
      moreChips: ['"-"'],
      hints: ['First name, a space in quotes, last name, joined with &.', '= A2 & " " & B2'],
      explain: 'The space in quotes sits between the names: Mo Ali.',
      tips: tipsFor('xl.join'),
    }),
    task({
      id: 'xl.u6.test.e2',
      skill: 'xl.leftright',
      sheet: codes,
      prompt: 'The first 3 letters of a code name the produce. Take them out in B2.',
      cell: 'B2',
      formula: '=LEFT(A2,3)',
      uses: 'LEFT',
      moreChips: ['RIGHT'],
      hints: ['They are at the start of the code.', 'LEFT , A2 , comma , 3'],
      explain: 'LEFT took the first 3 characters of PER-0510: PER.',
      tips: tipsFor('xl.leftright'),
    }),
    predict({
      id: 'xl.u6.test.e3',
      skill: 'xl.len',
      sheet: long,
      prompt: 'This formula is in B2. What will it show?',
      cell: 'B2',
      formula: '=LEN(A2)',
      options: ['9', '8', '3', 'APL-04121'],
      hints: ['Count every character, the dash too.', '3 letters and a dash, then the digits.', 'How many digits are there?'],
      explain: 'APL-04121 has 9 characters, one more than a good code. LEN shows the slip.',
      tips: tipsFor('xl.len'),
    }),
    task({
      id: 'xl.u6.test.e4',
      skill: 'xl.trim',
      sheet: typed,
      prompt: 'Tidy the first customer’s name in B2.',
      cell: 'B2',
      formula: '=TRIM(A2)',
      uses: 'TRIM',
      moreChips: ['UPPER'],
      hints: ['Which function removes stray spaces?', 'TRIM , A2'],
      explain: 'TRIM removed the spaces on either side, leaving Hill Market.',
      tips: tipsFor('xl.trim'),
    }),
    task({
      id: 'xl.u6.test.e5',
      skill: 'xl.case',
      sheet: orders,
      prompt: 'Order numbers are kept in capitals. Put the first one right in B2.',
      cell: 'B2',
      formula: '=UPPER(A2)',
      uses: 'UPPER',
      moreChips: ['LOWER'],
      hints: ['Which function gives capital letters?', 'UPPER , A2'],
      explain: 'UPPER turned tg-552 into TG-552.',
      tips: tipsFor('xl.case'),
    }),
    task({
      id: 'xl.u6.test.e6',
      skill: 'xl.dates',
      sheet: hay,
      prompt: 'How many days from sowing to cutting in the North paddock? Use D2.',
      cell: 'D2',
      formula: '=C2-B2',
      hints: ['The later date minus the earlier one.', '= C2 - B2'],
      explain: 'Cut minus sown: 84 days of growing.',
      tips: tipsFor('xl.dates'),
    }),
    task({
      id: 'xl.u6.test.e7',
      skill: 'xl.today',
      sheet: bills,
      prompt: 'How many days until the feed bill is due? Work it out in C2.',
      cell: 'C2',
      formula: '=B2-TODAY()',
      uses: 'TODAY',
      hints: ['The due date, minus the date now.', '= B2 - TODAY'],
      explain: 'From 16 Mar to 31 Mar is 15 days.',
      tips: tipsFor('xl.today'),
    }),
    fix({
      id: 'xl.u6.test.e8',
      skill: 'xl.join',
      sheet: helpers,
      prompt: 'C2 shows LinPark. Correct it so there is a space between the names.',
      cell: 'C2',
      broken: '=CONCAT(A2,B2)',
      formula: '=CONCAT(A2," ",B2)',
      uses: 'CONCAT',
      hints: ['Add a space as a piece in the middle.', 'CONCAT , A2 , comma , " " , comma , B2'],
      explain: 'The space in quotes is joined between the names: Lin Park.',
      tips: tipsFor('xl.join'),
    }),
  ],
};
