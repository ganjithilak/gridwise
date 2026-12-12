import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, task, typing } from '../build';
import { FORMULAS, tipsFor } from '../tips';

const ROUNDS = 'xl.roundupdown';
const PROPER = 'xl.proper';

const bold = { bold: true };
const table = (headings: string[], rows: (string | number)[][]): SheetSpec => ({
  cols: headings.length,
  rows: rows.length + 1,
  grid: [headings, ...rows],
  formats: { [`A1:${String.fromCharCode(64 + headings.length)}1`]: bold },
});

/** Apple orders, packed in crates that hold 10 kg each. */
const crates = table(['Order', 'Kg', 'Crates'], [['Cafe', 45], ['Shop', 120], ['Hotel', 61]]);

/** Eggs collected, packed into boxes of 6. */
const eggs = table(['From', 'Eggs', 'Full boxes'], [['North', 50], ['South', 74]]);

/** Fence posts needed. They come in bundles of 10. */
const posts = table(['Fence', 'Posts', 'Order'], [['East', 43], ['Lane', 18]]);

/** Names as the pickers typed them on the sign-up form. */
const names = table(['Typed', 'Name'], [['ana lee'], ['BEN COX'], ['cy ng']]);

/** More names, with stray spaces too. */
const messy = table(['Typed', 'Name'], [['  lin  park '], [' ana  lee']]);

export const upDownAndProper: Lesson = {
  id: 'xl.u10.l4',
  title: 'Up, Down and Proper',
  summary: 'Round always up or always down with ROUNDUP and ROUNDDOWN, and tidy names with PROPER.',
  recap: [
    'ROUNDUP always goes up and ROUNDDOWN always goes down, whatever the digit.',
    'The second number is the places: 0 for whole numbers, -1 for tens.',
    'PROPER gives each word a capital first letter and the rest small.',
  ],
  newSkills: [ROUNDS, PROPER],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u10.l4.e1',
      skill: ROUNDS,
      sheet: crates,
      script: typing('C2', '=ROUNDUP(B2/10,0)', {
        says: [
          'A crate holds 10 kg. How many per order? Select C2.',
          'ROUNDUP always rounds up.',
          'The kilos, over 10 a crate, to 0 places.',
          'Enter. 4.5 crates means 5: half a crate is still a crate.',
        ],
      }),
      prompt: 'Your turn. How many crates for the hotel? Use C4.',
      cell: 'C4',
      formula: '=ROUNDUP(B4/10,0)',
      uses: 'ROUNDUP',
      hints: ['The kilos over 10, rounded up to 0 places.', 'ROUNDUP , B4 / 10 , 0'],
      explain: '61 kg is 6.1 crates. ROUNDUP makes it 7, so nothing is left behind.',
      tips: ['ROUND would give 6 here and leave apples out.', 'Round up when part of one still needs a whole one.'],
    }),
    task({
      id: 'xl.u10.l4.e2',
      skill: ROUNDS,
      sheet: crates,
      prompt: 'And the shop’s crates, in C3.',
      cell: 'C3',
      formula: '=ROUNDUP(B3/10,0)',
      uses: 'ROUNDUP',
      hints: ['The same on row 3.', 'ROUNDUP , B3 / 10 , 0'],
      explain: '120 kg is exactly 12 crates, so there is nothing to round.',
      tips: ['A whole number stays as it is.', FORMULAS.tapCell],
    }),
    predict({
      id: 'xl.u10.l4.e3',
      skill: ROUNDS,
      sheet: table(['Eggs', 'Full boxes'], [[50]]),
      prompt: 'Boxes hold 6 eggs. What will this formula in B2 show?',
      cell: 'B2',
      formula: '=ROUNDDOWN(A2/6,0)',
      options: ['8', '9', '8.33', '7'],
      hints: ['50 over 6 is 8.33.', 'ROUNDDOWN always drops the part.', 'Only whole boxes count.'],
      explain: '50 eggs fill 8 boxes, with 2 eggs over. ROUNDDOWN counts only the full ones.',
      tips: ['Round down when only whole ones count.', FORMULAS.shows],
    }),
    task({
      id: 'xl.u10.l4.e4',
      skill: ROUNDS,
      sheet: eggs,
      prompt: 'How many full boxes of 6 from the South shed? Use C3.',
      cell: 'C3',
      formula: '=ROUNDDOWN(B3/6,0)',
      uses: 'ROUNDDOWN',
      hints: ['The eggs over 6, rounded down to 0 places.', 'ROUNDDOWN , B3 / 6 , 0'],
      explain: '74 over 6 is 12.33, so 12 full boxes and 2 eggs over.',
      tips: ['ROUNDDOWN never goes up, even at .9.', 'It works like ROUND, with the same two parts.'],
    }),
    demo({
      id: 'xl.u10.l4.e5',
      skill: PROPER,
      sheet: names,
      script: typing('B2', '=PROPER(A2)', {
        says: [
          'The names were typed in a hurry. Select B2.',
          'PROPER gives every word a capital first letter.',
          'Tidy the name in A2.',
          'Enter. ana lee becomes Ana Lee.',
        ],
      }),
      prompt: 'Your turn. Tidy the name in A3, in B3.',
      cell: 'B3',
      formula: '=PROPER(A3)',
      uses: 'PROPER',
      hints: ['PROPER of the name on row 3.', 'PROPER , A3'],
      explain: 'BEN COX becomes Ben Cox: capitals first, the rest small.',
      tips: ['PROPER fixes all capitals as well as none.', 'UPPER and LOWER change every letter.'],
    }),
    task({
      id: 'xl.u10.l4.e6',
      skill: PROPER,
      sheet: names,
      prompt: 'And the last name, in B4.',
      cell: 'B4',
      formula: '=PROPER(A4)',
      uses: 'PROPER',
      hints: ['The same on row 4.', 'PROPER , A4'],
      explain: 'cy ng becomes Cy Ng.',
      tips: ['Each word gets its own capital.', 'Short names like Ng get one too.'],
    }),
    fix({
      id: 'xl.u10.l4.e7',
      skill: PROPER,
      sheet: names,
      prompt: 'B2 should read Ana Lee, but it shows ANA LEE. Correct it.',
      cell: 'B2',
      broken: '=UPPER(A2)',
      formula: '=PROPER(A2)',
      uses: 'PROPER',
      hints: ['UPPER makes every letter a capital.', 'PROPER , A2'],
      explain: 'PROPER capitalises only the first letter of each word: Ana Lee.',
      tips: ['Names want PROPER, codes often want UPPER.', FORMULAS.check],
    }),
    task({
      id: 'xl.u10.l4.e8',
      skill: ROUNDS,
      apply: true,
      sheet: posts,
      prompt: 'Posts come in bundles of 10. Round the East fence up to tens in C2.',
      cell: 'C2',
      formula: '=ROUNDUP(B2,-1)',
      uses: 'ROUNDUP',
      hints: ['-1 places means tens.', 'ROUNDUP , B2 , - 1'],
      explain: '43 posts rounded up to the next ten is 50: five bundles.',
      tips: ['A minus number of places rounds to tens, hundreds and so on.', '-1 is tens, -2 is hundreds.'],
    }),
    task({
      id: 'xl.u10.l4.e9',
      skill: PROPER,
      apply: true,
      sheet: messy,
      prompt: 'These have stray spaces too. Tidy A2 fully in B2.',
      cell: 'B2',
      formula: '=PROPER(TRIM(A2))',
      uses: 'PROPER',
      hints: ['TRIM the spaces, then PROPER the result.', 'PROPER , TRIM , A2'],
      explain: 'TRIM leaves lin park, and PROPER makes it Lin Park.',
      tips: ['One function can tidy another’s result.', 'TRIM inside, PROPER outside.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u10.l4.p1',
      skill: ROUNDS,
      sheet: crates,
      prompt: 'A crate holds 10 kg. How many crates for the cafe? Use C2.',
      cell: 'C2',
      formula: '=ROUNDUP(B2/10,0)',
      uses: 'ROUNDUP',
      hints: ['The kilos over 10, rounded up.', 'ROUNDUP , B2 / 10 , 0'],
      explain: '45 kg is 4.5 crates, so 5.',
      tips: tipsFor(ROUNDS),
    }),
    task({
      id: 'xl.u10.l4.p2',
      skill: ROUNDS,
      sheet: eggs,
      prompt: 'How many full boxes of 6 from the North shed? Use C2.',
      cell: 'C2',
      formula: '=ROUNDDOWN(B2/6,0)',
      uses: 'ROUNDDOWN',
      hints: ['The eggs over 6, rounded down.', 'ROUNDDOWN , B2 / 6 , 0'],
      explain: '50 over 6 is 8.33, so 8 full boxes.',
      tips: tipsFor(ROUNDS),
    }),
    task({
      id: 'xl.u10.l4.p3',
      skill: ROUNDS,
      sheet: posts,
      prompt: 'Round the Lane fence’s posts up to tens in C3.',
      cell: 'C3',
      formula: '=ROUNDUP(B3,-1)',
      uses: 'ROUNDUP',
      hints: ['-1 places means tens.', 'ROUNDUP , B3 , - 1'],
      explain: '18 posts rounded up to tens is 20: two bundles.',
      tips: tipsFor(ROUNDS),
    }),
    task({
      id: 'xl.u10.l4.p4',
      skill: PROPER,
      sheet: names,
      prompt: 'Tidy the name in A2, in B2.',
      cell: 'B2',
      formula: '=PROPER(A2)',
      uses: 'PROPER',
      hints: ['PROPER of the name on row 2.', 'PROPER , A2'],
      explain: 'ana lee becomes Ana Lee.',
      tips: tipsFor(PROPER),
    }),
    task({
      id: 'xl.u10.l4.p5',
      skill: PROPER,
      sheet: names,
      prompt: 'Tidy the name in A3, in B3.',
      cell: 'B3',
      formula: '=PROPER(A3)',
      uses: 'PROPER',
      hints: ['PROPER of the name on row 3.', 'PROPER , A3'],
      explain: 'BEN COX becomes Ben Cox.',
      tips: tipsFor(PROPER),
    }),
    task({
      id: 'xl.u10.l4.p6',
      skill: PROPER,
      sheet: messy,
      prompt: 'Tidy the spaces and capitals of A3, in B3.',
      cell: 'B3',
      formula: '=PROPER(TRIM(A3))',
      uses: 'PROPER',
      hints: ['TRIM inside, PROPER outside.', 'PROPER , TRIM , A3'],
      explain: 'TRIM leaves ana lee, and PROPER makes it Ana Lee.',
      tips: tipsFor(PROPER),
    }),
  ],
};
