import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, table, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const ROUND = 'xl.round';

const money = { numFmt: 'currency' as const };

/** Kilograms each picker filled per hour on Saturday. Ana's rate is already worked out, to far too many places. */
const rates = withCells(
  table(['Picker', 'Kg', 'Hrs', 'Per hour'], [['Ana', 125, 3], ['Ben', 110, 4], ['Cy', 140, 6]]),
  { D2: '=B2/C2' },
);

/** What each kilogram really sold for at the stall: takings divided by kilograms sold. */
const perKg: SheetSpec = {
  ...withCells(table(['Produce', 'Takings', 'Kg', 'Per kg'], [['Plums', 50, 12], ['Pears', 64, 15], ['Apples', 90, 20]]), {
    D2: '=ROUND(B2/C2,2)',
  }),
  formats: { 'A1:D1': { bold: true }, 'B2:B4': money, 'D2:D4': money },
};

/** The season's harvest, for the end-of-season report. */
const harvest = table(['Crop', 'Kg', 'Report'], [['Apples', 1234], ['Pears', 867], ['Plums', 452]]);

/** The market fee is shared between the stalls that traded that day. */
const fees: SheetSpec = {
  ...table(['Market', 'Fee', 'Stalls', 'Each'], [['Fri', 250, 3], ['Sat', 400, 6], ['Sun', 100, 3]]),
  formats: { 'A1:D1': { bold: true }, 'B2:B4': money, 'D2:D4': money },
};

/** Practice: litres of milk per day from each cow over a week. */
const milk = table(['Cow', 'Litres', 'Days', 'Per day'], [['Daisy', 95, 7], ['Clover', 110, 7], ['Rosie', 88, 6]]);
/** Practice: what each jar of plum jam cost to make. */
const jam: SheetSpec = {
  ...table(['Batch', 'Cost', 'Jars', 'Per jar'], [['Batch 1', 40, 12], ['Batch 2', 55, 18]]),
  formats: { 'A1:D1': { bold: true }, 'B2:B3': money, 'D2:D3': money },
};

/** Bins weighed at the packing shed, to the gram. */
const bins = table(['Bin', 'Kg'], [['Bin 1', 18.4], ['Bin 2', 19.25], ['Bin 3', 17.9], ['Bin 4', 18.6]], { footer: 'Average' });

export const roundItOff: Lesson = {
  id: 'xl.u5.l1',
  title: 'Round It Off',
  summary: 'Turn the pickers’ long decimals into tidy figures with ROUND.',
  recap: [
    'ROUND(number, places) rounds to the number of decimal places you choose.',
    '2 places rounds to the cent, 0 to a whole number, -1 to the nearest 10.',
    'A format only changes how a number looks. ROUND changes the value itself.',
  ],
  newSkills: [ROUND],
  hideKeys: ['$', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u5.l1.e1',
      skill: ROUND,
      sheet: rates,
      script: typing('D2', '=ROUND(B2/C2,1)', {
        replacing: '=B2/C2',
        says: [
          'Nobody needs 13 decimal places. Select D2.',
          'ROUND tidies a number. Tap ROUND.',
          'Inside it, the same sum as before: Kg...',
          '...divided by the hours. Then a comma and 1.',
          'Enter. Rounded to 1 decimal place: 41.7.',
        ],
      }),
      prompt: 'Your turn. Work out Ben’s kg per hour in D3, rounded to 1 place.',
      cell: 'D3',
      formula: '=ROUND(B3/C3,1)',
      uses: 'ROUND',
      hints: ['ROUND goes round the division. After a comma, say how many places.', 'ROUND , B3 / C3 , comma , 1'],
      explain: '110 ÷ 4 is 27.5, which already has 1 decimal place, so ROUND leaves it as it is.',
      tips: ['ROUND has two parts: the number, then how many decimal places.', 'A sum can sit inside a function, in its brackets.'],
    }),
    task({
      id: 'xl.u5.l1.e2',
      skill: ROUND,
      sheet: withCells(rates, { D2: '=ROUND(B2/C2,1)', D3: '=ROUND(B3/C3,1)' }),
      prompt: 'Now Cy, in D4. Round to 1 decimal place.',
      cell: 'D4',
      formula: '=ROUND(B4/C4,1)',
      uses: 'ROUND',
      hints: ['The same as the row above, one row down.', 'ROUND , B4 / C4 , comma , 1'],
      explain: '140 ÷ 6 is 23.333…, and 1 place rounds it to 23.3.',
      tips: ['A 5 or more in the next place rounds up. Below 5 rounds down.', FORMULAS.bracket],
    }),
    predict({
      id: 'xl.u5.l1.e3',
      skill: ROUND,
      sheet: rates,
      prompt: 'This formula is in D4. What will it show?',
      cell: 'D4',
      formula: '=ROUND(B4/C4,0)',
      options: ['23', '23.3', '24', '140'],
      hints: ['First work out 140 divided by 6.', 'It is 23.333…', '0 places means a whole number, with no decimals.'],
      explain: '140 ÷ 6 is 23.333…, and 0 places rounds it to a whole number: 23.',
      tips: ['0 decimal places rounds to a whole number.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u5.l1.e4',
      skill: ROUND,
      prompt: 'A cell holds =50/12 in currency format, so it shows $4.17. What is its value?',
      options: ['4.16666666666667', '4.17', '4'],
      right: 0,
      hints: ['Think about what a format does.', 'A format changes how a number looks, not the number.', 'Nothing has rounded the value itself.'],
      explain: 'Currency format only shows 2 places. The value is still 4.1666…, until ROUND changes it.',
      tips: ['Totals of unrounded cents can end up a cent out.', BASICS.free],
    }),
    fix({
      id: 'xl.u5.l1.e5',
      skill: ROUND,
      sheet: perKg,
      prompt: 'D3 rounds the pears to whole dollars. Correct it to round to the cent.',
      cell: 'D3',
      broken: '=ROUND(B3/C3,0)',
      formula: '=ROUND(B3/C3,2)',
      uses: 'ROUND',
      hints: ['A cent is the second decimal place.', 'Select D3 and type it again: ROUND , B3 / C3 , comma , 2'],
      explain: '64 ÷ 15 is 4.2666…, so 2 places gives $4.27. With 0 places it was $4.00.',
      tips: ['Compare the broken cell with the one above it.', FORMULAS.check],
    }),
    task({
      id: 'xl.u5.l1.e6',
      skill: ROUND,
      sheet: harvest,
      prompt: 'The season report gives kg to the nearest 10. Round the apples in C2.',
      cell: 'C2',
      formula: '=ROUND(B2,-1)',
      uses: 'ROUND',
      hints: ['Places can go below 0: -1 rounds to the nearest 10.', 'ROUND , B2 , comma , - 1'],
      explain: '1,234 to the nearest 10 is 1,230. A place of -2 would give the nearest 100.',
      tips: ['Negative places round to the left of the decimal point.', 'Round figures are easier to read in a report.'],
    }),
    task({
      id: 'xl.u5.l1.e7',
      skill: ROUND,
      sheet: fees,
      prompt: 'Share Friday’s market fee between its stalls, to the cent, in D2.',
      cell: 'D2',
      formula: '=ROUND(B2/C2,2)',
      uses: 'ROUND',
      apply: true,
      hints: ['Each stall pays the fee divided by the stalls, to 2 places.', 'ROUND , B2 / C2 , comma , 2'],
      explain: '$250 ÷ 3 is $83.333…, so each stall pays $83.33.',
      tips: ['Money is usually rounded to the cent: 2 places.', 'Round once, at the end of the sum, not each part.'],
    }),
    task({
      id: 'xl.u5.l1.e8',
      skill: ROUND,
      apply: true,
      sheet: withCells(harvest, { C2: '=ROUND(B2,-1)' }),
      prompt: 'Now the pears in C3, to the nearest 100 this time.',
      cell: 'C3',
      formula: '=ROUND(B3,-2)',
      uses: 'ROUND',
      hints: ['-1 is the nearest 10. One more step left is the nearest 100.', 'ROUND , B3 , comma , - 2'],
      explain: '867 to the nearest 100 is 900: the 6 in the tens rounds it up.',
      tips: ['-2 rounds to hundreds, -3 to thousands.', 'Look at the digit just after the place you keep.'],
    }),
    task({
      id: 'xl.u5.l1.e9',
      skill: ROUND,
      apply: true,
      sheet: bins,
      prompt: 'Average the four bins in B6, rounded to 1 decimal place.',
      cell: 'B6',
      formula: '=ROUND(AVERAGE(B2:B5),1)',
      uses: 'ROUND',
      hints: ['AVERAGE goes inside ROUND, then a comma and 1.', 'ROUND , AVERAGE , B2 : B5 , ) , comma , 1'],
      explain: 'The average is 18.5375 kg. Rounded to 1 place, the report says 18.5.',
      tips: ['Any formula can go inside ROUND, functions included.', 'Close the inner bracket before the comma.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u5.l1.p1',
      skill: ROUND,
      sheet: milk,
      prompt: 'Work out Daisy’s litres per day in D2, rounded to 1 place.',
      cell: 'D2',
      formula: '=ROUND(B2/C2,1)',
      uses: 'ROUND',
      hints: ['Litres divided by days, inside ROUND.', 'ROUND , B2 / C2 , comma , 1'],
      explain: '95 ÷ 7 is 13.571…, and 1 place rounds it up to 13.6.',
      tips: tipsFor(ROUND),
    }),
    task({
      id: 'xl.u5.l1.p2',
      skill: ROUND,
      sheet: jam,
      prompt: 'What did each jar in batch 1 cost? Round to the cent in D2.',
      cell: 'D2',
      formula: '=ROUND(B2/C2,2)',
      uses: 'ROUND',
      hints: ['Cost divided by jars, inside ROUND, to 2 places.', 'ROUND , B2 / C2 , comma , 2'],
      explain: '$40 ÷ 12 is $3.333…, so each jar cost $3.33.',
      tips: tipsFor(ROUND),
    }),
    task({
      id: 'xl.u5.l1.p3',
      skill: ROUND,
      sheet: milk,
      prompt: 'Work out Clover’s litres per day in D3, rounded to 1 place.',
      cell: 'D3',
      formula: '=ROUND(B3/C3,1)',
      uses: 'ROUND',
      hints: ['Litres divided by days, inside ROUND.', 'ROUND , B3 / C3 , comma , 1'],
      explain: '110 ÷ 7 is 15.714…, and 1 place rounds it to 15.7.',
      tips: tipsFor(ROUND),
    }),
    task({
      id: 'xl.u5.l1.p4',
      skill: ROUND,
      sheet: jam,
      prompt: 'What did each jar in batch 2 cost? Round to the cent in D3.',
      cell: 'D3',
      formula: '=ROUND(B3/C3,2)',
      uses: 'ROUND',
      hints: ['Cost divided by jars, inside ROUND, to 2 places.', 'ROUND , B3 / C3 , comma , 2'],
      explain: '$55 ÷ 18 is $3.055…, so each jar cost $3.06.',
      tips: tipsFor(ROUND),
    }),
  ],
};
