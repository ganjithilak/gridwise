import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, table, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const TRIM = 'xl.trim';
const CASE = 'xl.case';

/** Produce names as they were typed on the stall's tablet, stray spaces and all. B counts the characters. */
const messy = withCells(table(['Typed', 'Length', 'Tidy'], [['  Apples'], ['Pears  '], ['Golden   apples']]), {
  B2: '=LEN(A2)',
  B3: '=LEN(A3)',
  B4: '=LEN(A4)',
});
/** Crate codes typed in small letters. The record keeps them in capitals. */
const lowerCodes = table(['Typed', 'Code'], [['apl-0412'], ['per-0388'], ['plm-0415']]);
/** Customers' email addresses for the order confirmations. */
const emails = table(['Typed', 'Email'], [['Orders@RiverCafe.com'], ['HILL@MARKET.COM']]);
/** Codes with both problems at once. */
const scrappy = table(['Typed', 'Code'], [[' plm-0415 '], ['apl-0419 ']]);

const bold = { bold: true };
/** The stall's price list. Somebody typed Pears into D2 with a space after it, so the lookup finds nothing. */
const prices: SheetSpec = {
  cols: 5,
  rows: 5,
  grid: [
    ['Produce', 'Price', '', 'Find', 'Price'],
    ['Carrots', 3, null, 'Pears '],
    ['Pears', 5],
    ['Plums', 4],
    ['Apples', 4],
  ],
  formats: { 'A1:E1': bold },
};

/** Practice: wholesale customers as they were typed into the order form. */
const typedCustomers = table(['Typed', 'Tidy'], [['  River Cafe'], ['Bay Deli   ']]);
/** Practice: order numbers typed in small letters. */
const typedOrders = table(['Typed', 'Order'], [['bd-031'], ['hm-207']]);

export const tidyText: Lesson = {
  id: 'xl.u6.l3',
  title: 'Tidy Text',
  summary: 'Clean up what was typed on the stall’s tablet: stray spaces and the wrong capitals.',
  recap: [
    'TRIM removes spaces at either end and leaves one space between words.',
    'UPPER turns text into capitals. LOWER turns it into small letters.',
    'A stray space stops a match. Tidy the text, and the lookup works.',
  ],
  newSkills: [TRIM, CASE],
  hideKeys: ['$', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u6.l3.e1',
      skill: TRIM,
      sheet: messy,
      script: typing('C2', '=TRIM(A2)', {
        says: [
          'B2 says 8, but Apples has 6 letters. Select C2.',
          'TRIM removes spaces that do not belong.',
          'Tap the typed entry in A2.',
          'Enter. Apples, with its spaces gone.',
        ],
      }),
      prompt: 'Your turn. Tidy the pears in C3.',
      cell: 'C3',
      formula: '=TRIM(A3)',
      uses: 'TRIM',
      hints: ['TRIM needs only the cell to tidy.', 'TRIM , A3'],
      explain: 'TRIM removed the 2 spaces after Pears. They were there, just hard to see.',
      tips: ['LEN is a quick way to spot spaces you cannot see.', 'TRIM leaves the original cell as it was.'],
    }),
    predict({
      id: 'xl.u6.l3.e2',
      skill: TRIM,
      sheet: messy,
      prompt: 'This formula is in C4. What will it show?',
      cell: 'C4',
      formula: '=LEN(TRIM(A4))',
      options: ['13', '15', '6', 'Golden apples'],
      hints: ['Work from the inside out: TRIM first.', 'TRIM leaves one space between Golden and apples.', 'Then LEN counts what is left.'],
      explain: 'TRIM leaves one space between the words, so Golden apples has 13 characters.',
      tips: ['TRIM keeps single spaces between words.', 'Read a formula from the inside out.'],
    }),
    demo({
      id: 'xl.u6.l3.e3',
      skill: CASE,
      sheet: lowerCodes,
      script: typing('B2', '=UPPER(A2)', {
        says: [
          'Codes are kept in capitals. Select B2.',
          'UPPER turns text into capital letters.',
          'Tap the typed code in A2.',
          'Enter. APL-0412, as the record keeps it.',
        ],
      }),
      prompt: 'Your turn. Put the pear code into capitals in B3.',
      cell: 'B3',
      formula: '=UPPER(A3)',
      uses: 'UPPER',
      hints: ['UPPER needs only the cell.', 'UPPER , A3'],
      explain: 'UPPER changed the letters to capitals. The dash and digits stay as they are.',
      tips: ['UPPER only changes letters. Digits and signs stay the same.', FORMULAS.tapCell],
    }),
    task({
      id: 'xl.u6.l3.e4',
      skill: CASE,
      sheet: emails,
      prompt: 'Emails are kept in small letters. Use LOWER, UPPER’s opposite, in B2.',
      cell: 'B2',
      formula: '=LOWER(A2)',
      uses: 'LOWER',
      hints: ['LOWER works just like UPPER.', 'LOWER , A2'],
      explain: 'LOWER turned every capital into a small letter: orders@rivercafe.com.',
      tips: ['LOWER is the opposite of UPPER.', FORMULAS.bracket],
    }),
    fix({
      id: 'xl.u6.l3.e5',
      skill: CASE,
      sheet: scrappy,
      prompt: 'B2 tidies the spaces but not the capitals. Correct it to do both.',
      cell: 'B2',
      broken: '=TRIM(A2)',
      formula: '=UPPER(TRIM(A2))',
      uses: 'UPPER',
      hints: ['Put UPPER round the TRIM.', 'Select B2 and type: UPPER , TRIM , A2'],
      explain: 'TRIM took the spaces away, then UPPER changed the letters: PLM-0415.',
      tips: ['One function can work on the result of another.', FORMULAS.check],
    }),
    choice({
      id: 'xl.u6.l3.e6',
      skill: TRIM,
      prompt: 'A cell shows Apples, but COUNTIF for "Apples" does not count it. Why?',
      options: ['It has a space you cannot see', 'COUNTIF cares about capitals', 'COUNTIF only counts numbers'],
      right: 0,
      hints: ['COUNTIF ignores capitals, and it does count text.', 'What could be in the cell that you cannot see?', 'Try LEN on it.'],
      explain: 'A stray space makes it different text. TRIM removes it. COUNTIF itself ignores capitals.',
      tips: ['Text that looks the same may not be the same.', BASICS.free],
    }),
    fix({
      id: 'xl.u6.l3.e7',
      skill: TRIM,
      sheet: prices,
      prompt: 'E2 shows #N/A, though Pears is on the list. Correct the lookup.',
      cell: 'E2',
      broken: '=XLOOKUP(D2,A2:A5,B2:B5)',
      formula: '=XLOOKUP(TRIM(D2),A2:A5,B2:B5)',
      uses: 'TRIM',
      apply: true,
      hints: ['D2 has a space after Pears. Tidy it inside the lookup.', 'XLOOKUP , TRIM , D2 , ) , comma , A2 : A5 , comma , B2 : B5'],
      explain: 'TRIM turned "Pears " into "Pears", so XLOOKUP found it: 5.',
      tips: ['#N/A from a lookup can be a stray space, not a missing item.', 'Tidy the thing you are looking for, inside the lookup.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u6.l3.p1',
      skill: TRIM,
      sheet: typedCustomers,
      prompt: 'Tidy the first customer’s name in B2.',
      cell: 'B2',
      formula: '=TRIM(A2)',
      uses: 'TRIM',
      hints: ['TRIM removes the stray spaces.', 'TRIM , A2'],
      explain: 'TRIM removed the spaces in front, leaving River Cafe.',
      tips: tipsFor(TRIM),
    }),
    task({
      id: 'xl.u6.l3.p2',
      skill: CASE,
      sheet: typedOrders,
      prompt: 'Order numbers are kept in capitals. Put the first one right in B2.',
      cell: 'B2',
      formula: '=UPPER(A2)',
      uses: 'UPPER',
      hints: ['Which function gives capitals?', 'UPPER , A2'],
      explain: 'UPPER turned bd-031 into BD-031.',
      tips: tipsFor(CASE),
    }),
  ],
};
