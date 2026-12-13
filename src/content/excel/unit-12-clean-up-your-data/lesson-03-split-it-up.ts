import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, table, task, typing } from '../build';
import { FORMULAS, tipsFor } from '../tips';

const SPLIT = 'xl.textsplit';
const FORMAT = 'xl.textformat';

const date = { numFmt: 'date' as const };
const money = { numFmt: 'currency' as const };

/** Names from the booking site, surname first. */
const names = table(['Name', 'First', 'Last'], [['Lee, Ana'], ['Cox, Ben'], ['Ng, Cy']]);
/** Email addresses, for the website part. */
const emails = table(['Email', 'Site'], [['ana@farm.com.au'], ['ben.cox@mill.net']]);
/** Product codes: kind, number, then variety. */
const codes = table(['Code', 'Variety'], [['AP-0042-GALA'], ['PR-0107-BOSC']]);
/** Prices for the shop's signs, written as text. */
const signs = { ...table(['Item', 'Price', 'Sign'], [['Apples', 4.5], ['Pears', 6]]), formats: { 'A1:C1': { bold: true }, 'B2:B3': money } };
/** Market days, with the day's name for the noticeboard. */
const days = { ...table(['Date', 'Day'], [[46097], [46101]]), formats: { 'A1:B1': { bold: true }, 'A2:A3': date } };
/** Each picker's takings, for a line on the noticeboard. */
const takings = { ...table(['Name', 'Takings', 'Line'], [['Ana', 48], ['Ben', 52.5]]), formats: { 'A1:C1': { bold: true }, 'B2:B3': money } };

export const splitItUp: Lesson = {
  id: 'xl.u12.l3',
  title: 'Split It Up',
  summary: 'Split text at a marker with TEXTBEFORE and TEXTAFTER, and write numbers and dates as text with TEXT.',
  recap: [
    'TEXTBEFORE and TEXTAFTER split text at a marker, such as a comma or an @.',
    'Ask for -1 to split at the last marker instead of the first.',
    'TEXT writes a number or date in a format: "$0.00", "dddd" or "d mmm".',
  ],
  newSkills: [SPLIT, FORMAT],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u12.l3.e1',
      skill: SPLIT,
      sheet: names,
      script: typing('B2', '=TEXTAFTER(A2,", ")', {
        says: [
          'The booking site puts the surname first. Select B2.',
          'TEXTAFTER takes what comes after a marker.',
          'The text: A2.',
          'The marker: a comma and a space.',
          'Enter. Ana, the first name.',
        ],
      }),
      prompt: 'Your turn. Take the surname, before the comma, into C2.',
      cell: 'C2',
      formula: '=TEXTBEFORE(A2,",")',
      uses: 'TEXTBEFORE',
      hints: ['TEXTBEFORE takes what comes before the marker.', 'TEXTBEFORE , A2 , ","'],
      explain: 'Everything before the comma: Lee.',
      tips: ['TEXTBEFORE keeps the left side, TEXTAFTER the right.', 'The marker itself is left out.'],
    }),
    task({
      id: 'xl.u12.l3.e2',
      skill: SPLIT,
      sheet: names,
      prompt: 'Take the first name out of A3, into B3.',
      cell: 'B3',
      formula: '=TEXTAFTER(A3,", ")',
      uses: 'TEXTAFTER',
      hints: ['What comes after the comma and space.', 'TEXTAFTER , A3 , ", "'],
      explain: 'Cox, Ben gives Ben.',
      tips: ['Include the space in the marker, or it stays on the front.', FORMULAS.tapCell],
    }),
    task({
      id: 'xl.u12.l3.e3',
      skill: SPLIT,
      sheet: emails,
      prompt: 'Take the website, after the @, out of A2. Use B2.',
      cell: 'B2',
      formula: '=TEXTAFTER(A2,"@")',
      uses: 'TEXTAFTER',
      hints: ['What comes after the @.', 'TEXTAFTER , A2 , "@"'],
      explain: 'farm.com.au. No FIND, no counting.',
      tips: ['TEXTAFTER does in one step what MID and FIND do in two.', 'It is new in Excel 365.'],
    }),
    demo({
      id: 'xl.u12.l3.e4',
      skill: FORMAT,
      sheet: signs,
      script: typing('C2', '=TEXT(B2,"$0.00")', {
        says: [
          'The shop signs need prices as text. Select C2.',
          'TEXT writes a number in the format you give.',
          'The number: B2.',
          'Dollars, with two places.',
          'Enter. $4.50, ready for a sign.',
        ],
      }),
      prompt: 'Your turn. Write the pear price for a sign, in C3.',
      cell: 'C3',
      formula: '=TEXT(B3,"$0.00")',
      uses: 'TEXT',
      hints: ['TEXT, the number, then the format.', 'TEXT , B3 , "$0.00"'],
      explain: 'The number 6 becomes the text $6.00.',
      tips: ['0 is a digit that always shows, even when it is 0.', 'The result is text, so it can join other words.'],
    }),
    task({
      id: 'xl.u12.l3.e5',
      skill: FORMAT,
      sheet: days,
      prompt: 'Write the day of the week for the date in A2, in B2.',
      cell: 'B2',
      formula: '=TEXT(A2,"dddd")',
      uses: 'TEXT',
      hints: ['"dddd" is the day’s full name.', 'TEXT , A2 , "dddd"'],
      explain: '16 Mar 2026 is a Monday.',
      tips: ['"ddd" gives Mon, "dddd" gives Monday.', '"mmm" gives Mar, "mmmm" gives March.'],
    }),
    predict({
      id: 'xl.u12.l3.e6',
      skill: FORMAT,
      sheet: { ...table(['Date', 'Month'], [[46097]]), formats: { 'A1:B1': { bold: true }, A2: date } },
      prompt: 'A2 is 16 Mar 2026. What will this formula in B2 show?',
      cell: 'B2',
      formula: '=TEXT(A2,"mmm")',
      options: ['Mar', '3', 'March', '03'],
      hints: ['m is for month.', 'Three m’s give a short name.', 'Four would give the full name.'],
      explain: '"mmm" is the month’s short name: Mar.',
      tips: ['"m" gives 3, "mm" gives 03.', FORMULAS.shows],
    }),
    fix({
      id: 'xl.u12.l3.e7',
      skill: SPLIT,
      sheet: names,
      prompt: 'B2 should show the first name, Ana, but it shows Lee. Correct it.',
      cell: 'B2',
      broken: '=TEXTBEFORE(A2,", ")',
      formula: '=TEXTAFTER(A2,", ")',
      uses: 'TEXTAFTER',
      hints: ['The first name comes after the comma here.', 'TEXTAFTER , A2 , ", "'],
      explain: 'Surname first means the first name is after the comma: Ana.',
      tips: ['Check which side of the marker you want.', FORMULAS.check],
    }),
    task({
      id: 'xl.u12.l3.e8',
      skill: FORMAT,
      apply: true,
      sheet: takings,
      prompt: 'Write "Ana sold $48.00" for the noticeboard, in C2.',
      cell: 'C2',
      formula: '=A2&" sold "&TEXT(B2,"$0.00")',
      uses: 'TEXT',
      hints: ['Join the name, " sold " and the takings as text.', 'A2 & " sold " & TEXT , B2 , "$0.00"'],
      explain: 'Without TEXT, the takings would join as 48. With it: Ana sold $48.00.',
      tips: ['& joins plain numbers with no format.', 'TEXT keeps the dollar sign and the cents.'],
    }),
    task({
      id: 'xl.u12.l3.e9',
      skill: SPLIT,
      apply: true,
      sheet: codes,
      prompt: 'The variety is after the last dash. Take it out of A2, in B2.',
      cell: 'B2',
      formula: '=TEXTAFTER(A2,"-",-1)',
      uses: 'TEXTAFTER',
      hints: ['-1 counts the dashes from the end.', 'TEXTAFTER , A2 , "-" , - 1'],
      explain: 'After the last dash: GALA.',
      tips: ['2 would split at the second dash, -1 at the last.', 'Handy when the middle part varies in length.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u12.l3.p1',
      skill: SPLIT,
      sheet: names,
      prompt: 'Take the surname, before the comma, out of A3. Use C3.',
      cell: 'C3',
      formula: '=TEXTBEFORE(A3,",")',
      uses: 'TEXTBEFORE',
      hints: ['What comes before the comma.', 'TEXTBEFORE , A3 , ","'],
      explain: 'Cox, Ben gives Cox.',
      tips: tipsFor(SPLIT),
    }),
    task({
      id: 'xl.u12.l3.p2',
      skill: SPLIT,
      sheet: emails,
      prompt: 'Take the website, after the @, out of A3. Use B3.',
      cell: 'B3',
      formula: '=TEXTAFTER(A3,"@")',
      uses: 'TEXTAFTER',
      hints: ['What comes after the @.', 'TEXTAFTER , A3 , "@"'],
      explain: 'mill.net.',
      tips: tipsFor(SPLIT),
    }),
    task({
      id: 'xl.u12.l3.p3',
      skill: SPLIT,
      sheet: codes,
      prompt: 'Take the variety, after the last dash, out of A3. Use B3.',
      cell: 'B3',
      formula: '=TEXTAFTER(A3,"-",-1)',
      uses: 'TEXTAFTER',
      hints: ['-1 splits at the last dash.', 'TEXTAFTER , A3 , "-" , - 1'],
      explain: 'BOSC.',
      tips: tipsFor(SPLIT),
    }),
    task({
      id: 'xl.u12.l3.p4',
      skill: FORMAT,
      sheet: signs,
      prompt: 'Write the apple price for a sign, in C2.',
      cell: 'C2',
      formula: '=TEXT(B2,"$0.00")',
      uses: 'TEXT',
      hints: ['TEXT, the number, then the format.', 'TEXT , B2 , "$0.00"'],
      explain: '$4.50.',
      tips: tipsFor(FORMAT),
    }),
    task({
      id: 'xl.u12.l3.p5',
      skill: FORMAT,
      sheet: days,
      prompt: 'Write the day of the week for the date in A3, in B3.',
      cell: 'B3',
      formula: '=TEXT(A3,"dddd")',
      uses: 'TEXT',
      hints: ['"dddd" is the day’s full name.', 'TEXT , A3 , "dddd"'],
      explain: '20 Mar 2026 is a Friday.',
      tips: tipsFor(FORMAT),
    }),
    task({
      id: 'xl.u12.l3.p6',
      skill: FORMAT,
      sheet: takings,
      prompt: 'Write "Ben sold $52.50" for the noticeboard, in C3.',
      cell: 'C3',
      formula: '=A3&" sold "&TEXT(B3,"$0.00")',
      uses: 'TEXT',
      hints: ['Join the name, " sold " and the takings as text.', 'A3 & " sold " & TEXT , B3 , "$0.00"'],
      explain: 'Ben sold $52.50.',
      tips: tipsFor(FORMAT),
    }),
  ],
};
