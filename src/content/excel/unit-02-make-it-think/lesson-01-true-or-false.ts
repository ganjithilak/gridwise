import type { Lesson } from '@/lessons/types';

import { demo, predict, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const COMPARE = 'xl.compare';

/** Kilograms picked this week against each crop's target. */
const targets = table(
  ['Crop', 'Picked', 'Target', 'Met?'],
  [
    ['Apples', 120, 100],
    ['Pears', 80, 100],
    ['Plums', 100, 100],
    ['Carrots', 150, 120],
  ],
);

/** Crates counted in the cool room against the stock record. */
const stock = table(
  ['Produce', 'Counted', 'On record', 'Same?'],
  [
    ['Carrots', 40, 40],
    ['Potatoes', 12, 15],
    ['Tomatoes', 9, 9],
  ],
);

/** Practice on a different record: the farm's monthly fuel budget. */
const budget = table(
  ['Month', 'Spent', 'Budget', 'Over?'],
  [
    ['Jan', 420, 400],
    ['Feb', 380, 400],
    ['Mar', 400, 400],
  ],
);

/** The farm's water tanks, and the level at which each needs refilling. */
const tanks = table(
  ['Tank', 'Litres', 'Refill at', 'Refill?'],
  [
    ['House', 300, 400],
    ['Shed', 450, 400],
    ['Orchard', 800, 400],
  ],
);

/** The orchard's top temperature each day. */
const heat = table(['Day', 'Top °C', 'Hot day?'], [['Mon', 31], ['Tue', 36], ['Wed', 28]]);

/** Practice: eggs from the two hen houses, today against yesterday. */
const hens = table(
  ['Hen house', 'Today', 'Yesterday', 'Check'],
  [
    ['House A', 24, 20],
    ['House B', 18, 18],
  ],
);

export const trueOrFalse: Lesson = {
  id: 'xl.u2.l1',
  title: 'True or False',
  summary: 'Check which crops met their target: a formula that answers TRUE or FALSE.',
  recap: [
    'A comparison asks a question. The answer is TRUE or FALSE.',
    '> is more than, < is less than, = is equal, <> is not equal.',
    '>= means “at least” and <= means “at most”. Next: IF acts on the answer.',
  ],
  newSkills: [COMPARE],
  hideKeys: ['$', ',', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u2.l1.e1',
      skill: COMPARE,
      sheet: targets,
      script: typing('D2', '=B2>C2', {
        says: [
          'Did the apples meet their target? Select D2.',
          'Start with =, as always.',
          'Is the Picked cell...',
          '...greater than the Target cell?',
          'Enter. 120 is more than 100: TRUE.',
        ],
      }),
      prompt: 'Your turn. Did the pears pick more than their target? Ask in D3.',
      cell: 'D3',
      formula: '=B3>C3',
      hints: ['You are asking: is Picked greater than Target?', 'Select D3. Then = , the Picked cell, > , the Target cell.'],
      explain: '80 is not more than 100, so the answer is FALSE.',
      tips: ['A comparison gets one of two answers: TRUE or FALSE.', '> means “greater than”. < means “less than”.'],
    }),
    task({
      id: 'xl.u2.l1.e2',
      skill: COMPARE,
      sheet: targets,
      prompt: 'Plums only have to reach the target. Ask “at least” with >= in D4.',
      cell: 'D4',
      formula: '=B4>=C4',
      moreChips: ['>'],
      hints: ['Reaching the target exactly is good enough here.', 'Select D4. Then = , the Picked cell, >= , the Target cell.'],
      explain: '100 is not more than 100, but it is at least 100. So >= says TRUE.',
      tips: ['>= means “at least”. <= means “at most”.', FORMULAS.equals],
    }),
    predict({
      id: 'xl.u2.l1.e3',
      skill: COMPARE,
      sheet: targets,
      prompt: 'This formula is in D4. What will it show?',
      cell: 'D4',
      formula: '=B4>C4',
      options: ['FALSE', 'TRUE', '100', '0'],
      hints: ['Read it as a question: is B4 greater than C4?', 'Both cells hold 100.', 'Is 100 greater than 100? No, it is the same.'],
      explain: 'Equal is not greater. 100 > 100 is FALSE.',
      tips: ['The open side of > faces the bigger number.', FORMULAS.shows],
    }),
    task({
      id: 'xl.u2.l1.e4',
      skill: COMPARE,
      sheet: targets,
      prompt: 'Are the carrots below target? Ask with < in D5.',
      cell: 'D5',
      formula: '=B5<C5',
      moreChips: ['>'],
      hints: ['Below target means Picked is less than Target.', 'Select D5. Then = , the Picked cell, < , the Target cell.'],
      explain: '150 is not less than 120, so the answer is FALSE. The carrots are ahead.',
      tips: ['The sheet works out TRUE or FALSE. You do not type them.', FORMULAS.tapCell],
    }),
    task({
      id: 'xl.u2.l1.e5',
      skill: COMPARE,
      sheet: stock,
      prompt: 'A stock check. Does the count match the record? Ask in D2.',
      cell: 'D2',
      formula: '=B2=C2',
      hints: ['To ask “are these the same?”, put = between the two cells.', 'Select D2. Then = , the Counted cell, = , the On record cell.'],
      explain: 'The first = starts the formula. The second asks whether the two are equal.',
      tips: ['= between two cells asks whether they are the same.', BASICS.free],
    }),
    task({
      id: 'xl.u2.l1.e6',
      skill: COMPARE,
      sheet: stock,
      prompt: 'Find the mismatch. In D3, ask whether the two numbers differ.',
      cell: 'D3',
      formula: '=B3<>C3',
      moreChips: ['>', '<'],
      hints: ['“Differ” means “not equal to”.', 'Select D3. Then = , the Counted cell, <> , the On record cell.'],
      explain: '12 is not the same as 15, so “not equal” is TRUE. Three crates are unaccounted for.',
      tips: ['<> means “not equal to”.', FORMULAS.updates],
    }),
    task({
      id: 'xl.u2.l1.e7',
      skill: COMPARE,
      apply: true,
      sheet: tanks,
      prompt: 'A tank needs refilling when it is below its mark. Ask about the house tank.',
      cell: 'D2',
      formula: '=B2<C2',
      moreChips: ['>'],
      hints: ['Below the mark means Litres is less than Refill at.', 'Select D2. Then = , the Litres cell, < , the Refill at cell.'],
      explain: '300 litres is less than 400, so TRUE: the house tank needs refilling.',
      tips: ['Turn the question into “is this less than that?”.', 'Each row gets its own question.'],
    }),
    task({
      id: 'xl.u2.l1.e8',
      skill: COMPARE,
      apply: true,
      sheet: stock,
      prompt: 'Does the tomato count match the record? Ask in D4.',
      cell: 'D4',
      formula: '=B4=C4',
      moreChips: ['<>'],
      hints: ['“Match” means the two are equal.', 'Select D4. Then = , the Counted cell, = , the On record cell.'],
      explain: '9 crates counted, 9 on record: TRUE, they match.',
      tips: ['TRUE answers the question asked, whatever it was.', 'Read the heading: it says what is being asked.'],
    }),
    task({
      id: 'xl.u2.l1.e9',
      skill: COMPARE,
      apply: true,
      sheet: heat,
      prompt: '35 °C or more is a hot day for the fruit. Was Tuesday hot? Ask in C3.',
      cell: 'C3',
      formula: '=B3>=35',
      moreChips: ['>', '<'],
      hints: ['Compare the cell with the number 35. “Or more” means at least.', 'Select C3. Then = , the Top °C cell, >= , 35.'],
      explain: '36 is at least 35, so TRUE. A comparison can use a typed number as well as a cell.',
      tips: ['One side of a comparison can be a plain number.', '“Or more” is >=. “Or less” is <=.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u2.l1.p1',
      skill: COMPARE,
      sheet: budget,
      prompt: 'Did January’s fuel go over budget? Ask in D2.',
      cell: 'D2',
      formula: '=B2>C2',
      moreChips: ['<'],
      hints: ['Over budget means Spent is greater than Budget.', 'Select D2. Then = , the Spent cell, > , the Budget cell.'],
      explain: '420 is more than 400, so the answer is TRUE.',
      tips: tipsFor(COMPARE),
    }),
    task({
      id: 'xl.u2.l1.p2',
      skill: COMPARE,
      sheet: budget,
      prompt: 'Did March stay within budget? Ask “at most” with <= in D4.',
      cell: 'D4',
      formula: '=B4<=C4',
      moreChips: ['<'],
      hints: ['Spending exactly the budget still counts as within it.', 'Select D4. Then = , the Spent cell, <= , the Budget cell.'],
      explain: '400 is at most 400, so the answer is TRUE.',
      tips: tipsFor(COMPARE),
    }),
    task({
      id: 'xl.u2.l1.p3',
      skill: COMPARE,
      sheet: budget,
      prompt: 'Did February spend less than its budget? Ask with < in D3.',
      cell: 'D3',
      formula: '=B3<C3',
      moreChips: ['>'],
      hints: ['Less than budget means Spent is less than Budget.', 'Select D3. Then = , the Spent cell, < , the Budget cell.'],
      explain: '380 is less than 400, so the answer is TRUE.',
      tips: tipsFor(COMPARE),
    }),
    task({
      id: 'xl.u2.l1.p4',
      skill: COMPARE,
      sheet: hens,
      prompt: 'Did House A lay more eggs than yesterday? Ask in D2.',
      cell: 'D2',
      formula: '=B2>C2',
      moreChips: ['<'],
      hints: ['More than yesterday means Today is greater than Yesterday.', 'Select D2. Then = , the Today cell, > , the Yesterday cell.'],
      explain: '24 is more than 20, so the answer is TRUE.',
      tips: tipsFor(COMPARE),
    }),
    task({
      id: 'xl.u2.l1.p5',
      skill: COMPARE,
      sheet: hens,
      prompt: 'Did House B lay a different number from yesterday? Ask in D3.',
      cell: 'D3',
      formula: '=B3<>C3',
      moreChips: ['>', '<'],
      hints: ['“Different” means “not equal to”.', 'Select D3. Then = , the Today cell, <> , the Yesterday cell.'],
      explain: '18 and 18 are the same, so “not equal” is FALSE.',
      tips: tipsFor(COMPARE),
    }),
  ],
};
