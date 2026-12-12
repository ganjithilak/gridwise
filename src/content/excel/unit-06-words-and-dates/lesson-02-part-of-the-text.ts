import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, table, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const PARTS = 'xl.leftright';
const LEN = 'xl.len';

/**
 * Batch codes stamped on the crates: three letters for the produce, a dash, then the
 * batch number. APL is apples, PER pears, PLM plums.
 */
const codes = table(['Code', 'Produce', 'Batch'], [['APL-0412'], ['PER-0388'], ['PLM-0415']]);
const split = withCells(codes, { B2: '=LEFT(A2,3)', B3: '=LEFT(A3,3)', C2: '=RIGHT(A2,4)', C3: '=RIGHT(A3,4)' });
/** Codes typed in from the cool room's clipboard. Every code should be 8 characters long. */
const typedIn = table(['Code', 'Length'], [['APL-0412'], ['PER-0388'], ['PLM-415'], ['PER-0391']]);
/** The next delivery's codes, to check before they go in the record. */
const incoming = table(['Code', 'Status'], [['APL-0420'], ['PLM-041'], ['PER-0402']]);

/** Practice: wholesale order numbers start with the customer's initials. */
const orderNos = table(['Order', 'Customer'], [['RC-118'], ['HM-207'], ['BD-031']]);
/** Practice: notes for the gate sign, which fits 20 characters. */
const notes = table(['Note', 'Characters'], [['Gate is open'], ['Mind the ducks'], ['Back at 2']]);

/** Customers' phone numbers. The first 2 digits are the area code. */
const phones = table(['Phone', 'Area'], [['07 5512 3344'], ['02 9876 1100'], ['03 6123 4567']]);
/** Short order codes: the customer's first 3 letters, then the order number. */
const shortCodes = table(['Customer', 'Order', 'Code'], [['River Cafe', 118], ['Hill Market', 207], ['Bay Deli', 31]]);
/** Practice: the farm's vehicles. The last 2 characters are the fleet number. */
const vehicles = table(['Rego', 'Fleet no.'], [['FARM-21'], ['FARM-07'], ['FARM-12']]);

export const partOfTheText: Lesson = {
  id: 'xl.u6.l2',
  title: 'Part of the Text',
  summary: 'Read the crate codes: take characters from either end, and count them with LEN.',
  recap: [
    'LEFT takes characters from the start of text, RIGHT from the end.',
    'LEN counts the characters, spaces and dashes included.',
    'Codes that follow a pattern can be split up and checked with these.',
  ],
  newSkills: [PARTS, LEN],
  hideKeys: ['$', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u6.l2.e1',
      skill: PARTS,
      sheet: codes,
      script: typing('B2', '=LEFT(A2,3)', {
        says: [
          'The first 3 letters name the produce. Select B2.',
          'LEFT takes characters from the start.',
          'From the code in A2. Then a comma and 3.',
          'Enter. The first 3 characters: APL.',
        ],
      }),
      prompt: 'Your turn. Take the produce part of the pear code, in B3.',
      cell: 'B3',
      formula: '=LEFT(A3,3)',
      uses: 'LEFT',
      hints: ['LEFT, the code, then how many characters.', 'LEFT , A3 , comma , 3'],
      explain: 'LEFT took the first 3 characters of PER-0388: PER.',
      tips: ['LEFT has two parts: the text, then how many characters.', 'A character is any letter, digit, space or sign.'],
    }),
    demo({
      id: 'xl.u6.l2.e2',
      skill: PARTS,
      sheet: withCells(codes, { B2: '=LEFT(A2,3)', B3: '=LEFT(A3,3)' }),
      script: typing('C2', '=RIGHT(A2,4)', {
        says: [
          'The last 4 digits are the batch. Select C2.',
          'RIGHT takes characters from the end.',
          'From the same code. A comma, then 4.',
          'Enter. The last 4 characters: 0412.',
        ],
      }),
      prompt: 'Your turn. Take the batch number of the pear code, in C3.',
      cell: 'C3',
      formula: '=RIGHT(A3,4)',
      uses: 'RIGHT',
      hints: ['RIGHT, the code, then how many characters.', 'RIGHT , A3 , comma , 4'],
      explain: 'RIGHT took the last 4 characters of PER-0388: 0388.',
      tips: ['RIGHT counts back from the last character.', 'The 0 at the front stays, because the result is text.'],
    }),
    task({
      id: 'xl.u6.l2.e3',
      skill: PARTS,
      sheet: split,
      prompt: 'Now the plum code. Take its produce part in B4.',
      cell: 'B4',
      formula: '=LEFT(A4,3)',
      uses: 'LEFT',
      hints: ['The produce part is at the start of the code.', 'LEFT , A4 , comma , 3'],
      explain: 'The first 3 characters of PLM-0415 are PLM.',
      tips: ['Start or end? That decides LEFT or RIGHT.', FORMULAS.bracket],
    }),
    demo({
      id: 'xl.u6.l2.e4',
      skill: LEN,
      sheet: typedIn,
      script: typing('B2', '=LEN(A2)', {
        says: [
          'A good code has 8 characters. Select B2.',
          'LEN counts the characters in a cell.',
          'Tap the code in A2.',
          'Enter. 8, with the dash counted too.',
        ],
      }),
      prompt: 'Your turn. Count the characters of the pear code in B3.',
      cell: 'B3',
      formula: '=LEN(A3)',
      uses: 'LEN',
      hints: ['LEN needs only one thing: the cell to count.', 'LEN , A3'],
      explain: 'PER-0388 has 8 characters: 3 letters, a dash and 4 digits.',
      tips: ['LEN counts spaces too, even ones you cannot see.', 'LEN is short for length.'],
    }),
    predict({
      id: 'xl.u6.l2.e5',
      skill: LEN,
      sheet: typedIn,
      prompt: 'This formula is in B4. What will it show?',
      cell: 'B4',
      formula: '=LEN(A4)',
      options: ['7', '8', '3', 'PLM-415'],
      hints: ['Count every character in PLM-415.', 'Three letters, a dash, then the digits.', 'How many digits are there?'],
      explain: 'PLM-415 has only 7 characters: a digit is missing. LEN caught the typing slip.',
      tips: ['A length that is out of pattern points to a typing slip.', FORMULAS.shows],
    }),
    fix({
      id: 'xl.u6.l2.e6',
      skill: PARTS,
      sheet: withCells(split, { B3: '=LEFT(A3,2)' }),
      prompt: 'B3 shows PE, but produce codes have 3 letters. Correct it.',
      cell: 'B3',
      broken: '=LEFT(A3,2)',
      formula: '=LEFT(A3,3)',
      uses: 'LEFT',
      hints: ['Compare it with the formula in B2.', 'Select B3 and type: LEFT , A3 , comma , 3'],
      explain: 'LEFT was taking 2 characters. With 3 it gives PER, as the code intends.',
      tips: ['The number in LEFT is how many characters, not where to stop.', FORMULAS.check],
    }),
    task({
      id: 'xl.u6.l2.e7',
      skill: LEN,
      sheet: incoming,
      prompt: 'Show "OK" if a code has 8 characters, else "Check". Do the plums in B3.',
      cell: 'B3',
      formula: '=IF(LEN(A3)=8,"OK","Check")',
      uses: 'LEN',
      apply: true,
      hints: ['The question inside IF: is the length of the code 8?', 'IF , LEN , A3 , ) , = 8 , comma , "OK" , comma , "Check"'],
      explain: 'PLM-041 has 7 characters, so IF shows Check. A slip is caught before it is filed.',
      tips: ['A function can be part of the question in IF.', BASICS.free],
    }),
    task({
      id: 'xl.u6.l2.e8',
      skill: PARTS,
      apply: true,
      sheet: phones,
      prompt: 'The first 2 digits of a phone number are its area code. Take it in B2.',
      cell: 'B2',
      formula: '=LEFT(A2,2)',
      uses: 'LEFT',
      moreChips: ['RIGHT', 'LEN'],
      hints: ['The area code is at the start of the number.', 'LEFT , A2 , comma , 2'],
      explain: '07 is the area code. As text, the 0 at the front is kept.',
      tips: ['LEFT works on any text that follows a pattern.', 'Spaces in a phone number count as characters.'],
    }),
    task({
      id: 'xl.u6.l2.e9',
      skill: PARTS,
      apply: true,
      sheet: shortCodes,
      prompt: 'A short code is the customer’s first 3 letters, then the order. Do C2.',
      cell: 'C2',
      formula: '=LEFT(A2,3)&B2',
      uses: 'LEFT',
      hints: ['LEFT for the letters, then & the order number.', 'LEFT , A2 , comma , 3 , ) , & , B2'],
      explain: 'LEFT gives Riv, and & joins on 118: Riv118.',
      tips: ['LEFT’s result can be joined on like any text.', 'Build the pieces first, then join them.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u6.l2.p1',
      skill: PARTS,
      sheet: orderNos,
      prompt: 'Each order number starts with 2 initials. Take them out in B2.',
      cell: 'B2',
      formula: '=LEFT(A2,2)',
      uses: 'LEFT',
      hints: ['The initials are at the start.', 'LEFT , A2 , comma , 2'],
      explain: 'The first 2 characters of RC-118 are RC: the River Cafe.',
      tips: tipsFor(PARTS),
    }),
    task({
      id: 'xl.u6.l2.p2',
      skill: LEN,
      sheet: notes,
      prompt: 'The gate sign fits 20 characters. Count the first note in B2.',
      cell: 'B2',
      formula: '=LEN(A2)',
      uses: 'LEN',
      hints: ['LEN counts characters.', 'LEN , A2'],
      explain: 'Gate is open has 12 characters, spaces included, so it fits.',
      tips: tipsFor(LEN),
    }),
    task({
      id: 'xl.u6.l2.p3',
      skill: PARTS,
      sheet: orderNos,
      prompt: 'The last 3 characters are the order’s number. Take them out in B2.',
      cell: 'B2',
      formula: '=RIGHT(A2,3)',
      uses: 'RIGHT',
      hints: ['The number is at the end, so use RIGHT.', 'RIGHT , A2 , comma , 3'],
      explain: 'RIGHT takes the last 3 characters: 118.',
      tips: tipsFor(PARTS),
    }),
    task({
      id: 'xl.u6.l2.p4',
      skill: PARTS,
      sheet: vehicles,
      prompt: 'Take the fleet number, the last 2 characters, out of the rego in B2.',
      cell: 'B2',
      formula: '=RIGHT(A2,2)',
      uses: 'RIGHT',
      hints: ['The fleet number is at the end.', 'RIGHT , A2 , comma , 2'],
      explain: 'RIGHT takes the last 2 characters: 21.',
      tips: tipsFor(PARTS),
    }),
    task({
      id: 'xl.u6.l2.p5',
      skill: LEN,
      sheet: notes,
      prompt: 'Count the characters of the second note in B3.',
      cell: 'B3',
      formula: '=LEN(A3)',
      uses: 'LEN',
      hints: ['LEN needs only the cell to count.', 'LEN , A3'],
      explain: 'Mind the ducks has 14 characters, spaces included.',
      tips: tipsFor(LEN),
    }),
    task({
      id: 'xl.u6.l2.p6',
      skill: LEN,
      sheet: notes,
      prompt: 'Show "Fits" if the third note is 20 characters or fewer, else "Long".',
      cell: 'B4',
      formula: '=IF(LEN(A4)<=20,"Fits","Long")',
      uses: 'LEN',
      hints: ['The question inside IF: is the length at most 20?', 'IF , LEN , A4 , ) , <= 20 , comma , "Fits" , comma , "Long"'],
      explain: 'Back at 2 has 9 characters, so it fits the sign.',
      tips: tipsFor(LEN),
    }),
  ],
};
