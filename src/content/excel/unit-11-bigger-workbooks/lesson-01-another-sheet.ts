import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, task, typing } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { PRICES, WEEKS, workbook } from './sheets';

const REF = 'xl.sheetref';
const MATH = 'xl.sheetmath';

/** The front sheet: one line a week, with each week's picking on a sheet of its own. */
const summary = workbook('Summary', ['Week', 'Kg'], [['Week 1'], ['Week 2'], ['Week 3']], WEEKS);

/** Today's orders, priced from the Prices sheet. */
const orders = workbook('Orders', ['Crop', 'Kg', 'Takings'], [['Apples', 12], ['Pears', 8], ['Plums', 10]], [PRICES], 'C');

/** Next week, every price goes up by a dollar. */
const nextWeek = workbook('Next week', ['Crop', 'Price'], [['Apples'], ['Pears'], ['Plums']], [PRICES], 'B');

/** Questions that compare one week's sheet with another. */
const compare = workbook('Compare', ['Question', 'Answer'], [['Week 2 on 1'], ['Week 3 on 2']], WEEKS);

/** A yes-or-no check on week 1. */
const check = workbook('Check', ['Question', 'Answer'], [['Over 75?']], WEEKS);

/** One question about the price list. */
const ask = workbook('Ask', ['Question', 'Answer'], [['Plum price']], [PRICES], 'B');

export const anotherSheet: Lesson = {
  id: 'xl.u11.l1',
  title: 'Another Sheet',
  summary: 'Keep each part of the work on its own sheet, and reach across with a formula.',
  recap: [
    'A workbook holds many sheets. Their tabs sit along the bottom.',
    'Mid-formula, tap a tab, then a cell: the sheet’s name goes in front of it.',
    "A name with a space goes in single quotes, like 'Week 1'!B5.",
  ],
  newSkills: [REF, MATH],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u11.l1.e1',
      skill: REF,
      sheet: summary,
      script: typing('B2', "='Week 1'!B5", {
        home: 'Summary',
        says: [
          'Each week is on its own sheet. Select B2 here.',
          'Start with =',
          'Now tap the Week 1 tab at the bottom.',
          'Tap its total, B5.',
          'Enter. Back on Summary, with week 1’s total: 80.',
        ],
      }),
      prompt: 'Your turn. Bring week 2’s total into B3.',
      cell: 'B3',
      formula: "='Week 2'!B5",
      hints: ['Start with =, then tap the Week 2 tab.', "= , the Week 2 tab , B5"],
      explain: 'B3 reads B5 on the Week 2 sheet: 85. Change that sheet and B3 follows.',
      tips: ['A tab is a sheet of its own, with its own A1.', 'Enter brings you back to the sheet you started on.'],
    }),
    task({
      id: 'xl.u11.l1.e2',
      skill: REF,
      sheet: summary,
      prompt: 'And week 3’s total, in B4.',
      cell: 'B4',
      formula: "='Week 3'!B5",
      hints: ['The Week 3 tab, then its total.', "= , the Week 3 tab , B5"],
      explain: "Week 3 picked 90. The formula reads 'Week 3'!B5.",
      tips: ['The sheet’s name comes first, then the cell.', FORMULAS.tapCell],
    }),
    choice({
      id: 'xl.u11.l1.e3',
      skill: REF,
      prompt: "Why is the name in quotes in ='Week 2'!B5?",
      options: ['The name has a space in it', 'It is text, not a number', 'It locks the cell in place', 'The sheet is hidden'],
      right: 0,
      hints: ['Prices!B2 has no quotes.', 'What does Week 2 have that Prices does not?', 'Look between Week and 2.'],
      explain: 'A sheet name with a space needs single quotes. Tapping the tab adds them for you.',
      tips: ['Short names with no spaces are easier to read in a formula.', 'Rename a tab by double-clicking it in Excel.'],
    }),
    demo({
      id: 'xl.u11.l1.e4',
      skill: MATH,
      sheet: orders,
      script: typing('C2', '=B2*Prices!B2', {
        says: [
          'Amount times price gives the takings. Select C2.',
          'Start with =',
          'Tap the amount in B2, then *.',
          'The price is on the Prices sheet. Tap its tab.',
          'Tap the apple price, B2.',
          'Enter. 12 times $4 is $48.',
        ],
      }),
      prompt: 'Your turn. Work out the pear takings in C3.',
      cell: 'C3',
      formula: '=B3*Prices!B3',
      hints: ['The amount here, times the price on the Prices sheet.', '= , B3 , * , the Prices tab , B3'],
      explain: '8 times the $6 pear price: $48.',
      tips: ['A formula can mix cells from this sheet and another.', 'Keep prices on one sheet, and every order uses them.'],
    }),
    task({
      id: 'xl.u11.l1.e5',
      skill: MATH,
      sheet: orders,
      prompt: 'And the plum takings, in C4.',
      cell: 'C4',
      formula: '=B4*Prices!B4',
      hints: ['The same on row 4.', '= , B4 , * , the Prices tab , B4'],
      explain: '10 times the $5 plum price: $50.',
      tips: ['B4 here and B4 on Prices are different cells.', 'The sheet name says which one you mean.'],
    }),
    fix({
      id: 'xl.u11.l1.e6',
      skill: MATH,
      sheet: orders,
      prompt: 'C2 shows $144: the amount times itself. Correct it.',
      cell: 'C2',
      broken: '=B2*B2',
      formula: '=B2*Prices!B2',
      hints: ['The second B2 should be on the Prices sheet.', '= , B2 , * , the Prices tab , B2'],
      explain: 'Without a sheet name, B2 means this sheet. Prices!B2 is the price: 12 times $4 is $48.',
      tips: ['A reference with no sheet name means the sheet it is on.', FORMULAS.check],
    }),
    task({
      id: 'xl.u11.l1.e7',
      skill: MATH,
      apply: true,
      sheet: nextWeek,
      prompt: 'Prices go up $1 next week. Give the new apple price in B2.',
      cell: 'B2',
      formula: '=Prices!B2+1',
      hints: ['Today’s price is on the Prices sheet. Add 1.', '= , the Prices tab , B2 , + 1'],
      explain: 'Apples are $4 today, so $5 next week. Change the Prices sheet and this follows.',
      tips: ['Work out new numbers from the old ones, not by retyping.', 'Then one change flows everywhere.'],
    }),
    task({
      id: 'xl.u11.l1.e8',
      skill: MATH,
      apply: true,
      sheet: compare,
      prompt: 'How much more did week 2 pick than week 1? Use B2.',
      cell: 'B2',
      formula: "='Week 2'!B5-'Week 1'!B5",
      hints: ['Week 2’s total take away week 1’s.', "= , the Week 2 tab , B5 , - , the Week 1 tab , B5"],
      explain: '85 take away 80: 5 more.',
      tips: ['One formula can reach several sheets.', 'Tap a tab after each sign to point at it.'],
    }),
    task({
      id: 'xl.u11.l1.e9',
      skill: REF,
      apply: true,
      sheet: check,
      prompt: 'Did week 1 pick more than 75? Show TRUE or FALSE in B2.',
      cell: 'B2',
      formula: "='Week 1'!B5>75",
      hints: ['Compare week 1’s total with 75.', "= , the Week 1 tab , B5 , > 75"],
      explain: 'Week 1 picked 80, which is more than 75: TRUE.',
      tips: ['A cell on another sheet works like any other.', 'Compare it, add it, or put it in a function.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u11.l1.p1',
      skill: REF,
      sheet: summary,
      prompt: 'Bring week 1’s total into B2.',
      cell: 'B2',
      formula: "='Week 1'!B5",
      hints: ['Start with =, then tap the Week 1 tab.', '= , the Week 1 tab , B5'],
      explain: 'Week 1 picked 80.',
      tips: tipsFor(REF),
    }),
    task({
      id: 'xl.u11.l1.p2',
      skill: REF,
      sheet: summary,
      prompt: 'Bring week 3’s total into B4.',
      cell: 'B4',
      formula: "='Week 3'!B5",
      hints: ['Start with =, then tap the Week 3 tab.', '= , the Week 3 tab , B5'],
      explain: 'Week 3 picked 90.',
      tips: tipsFor(REF),
    }),
    task({
      id: 'xl.u11.l1.p3',
      skill: REF,
      sheet: ask,
      prompt: 'What do plums cost? Bring the price from the Prices sheet into B2.',
      cell: 'B2',
      formula: '=Prices!B4',
      hints: ['Start with =, then tap the Prices tab.', '= , the Prices tab , B4'],
      explain: 'Plums are $5 on the Prices sheet.',
      tips: tipsFor(REF),
    }),
    task({
      id: 'xl.u11.l1.p4',
      skill: MATH,
      sheet: orders,
      prompt: 'Work out the apple takings in C2.',
      cell: 'C2',
      formula: '=B2*Prices!B2',
      hints: ['The amount here, times the price on the Prices sheet.', '= , B2 , * , the Prices tab , B2'],
      explain: '12 times $4: $48.',
      tips: tipsFor(MATH),
    }),
    task({
      id: 'xl.u11.l1.p5',
      skill: MATH,
      sheet: nextWeek,
      prompt: 'Prices go up $1 next week. Give the new pear price in B3.',
      cell: 'B3',
      formula: '=Prices!B3+1',
      hints: ['Today’s price, plus 1.', '= , the Prices tab , B3 , + 1'],
      explain: 'Pears are $6 today, so $7 next week.',
      tips: tipsFor(MATH),
    }),
    task({
      id: 'xl.u11.l1.p6',
      skill: MATH,
      sheet: compare,
      prompt: 'How much more did week 3 pick than week 2? Use B3.',
      cell: 'B3',
      formula: "='Week 3'!B5-'Week 2'!B5",
      hints: ['Week 3’s total take away week 2’s.', '= , the Week 3 tab , B5 , - , the Week 2 tab , B5'],
      explain: '90 take away 85: 5 more.',
      tips: tipsFor(MATH),
    }),
  ],
};
