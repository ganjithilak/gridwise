import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, task, typing, withCells } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { asking } from './sheets';

const COUNTIFS = 'xl.countifs';

/** Saturday's harvest log: one row per picking, so a crop and a picker come up more than once. */
const LOG = [
  ['Apples', 'Ana', 40],
  ['Pears', 'Ben', 30],
  ['Apples', 'Ben', 60],
  ['Plums', 'Ana', 20],
  ['Apples', 'Ana', 55],
];
const log = (...asks: string[]) => asking(['Crop', 'Picker', 'Kg'], LOG, asks, 'Count');

/** This week's wholesale orders, by route and customer. */
const orders = (...asks: string[]) =>
  asking(
    ['Route', 'Customer', 'Boxes'],
    [
      ['North', 'River Cafe', 12],
      ['South', 'Bay Deli', 8],
      ['North', 'Hill Market', 15],
      ['North', 'River Cafe', 6],
      ['South', 'Town Grocer', 10],
    ],
    asks,
    'Count',
  );

/** This morning's milking, by paddock. */
const herd = (...asks: string[]) =>
  asking(
    ['Cow', 'Paddock', 'Litres'],
    [
      ['Daisy', 'North', 24],
      ['Clover', 'River', 26],
      ['Rosie', 'North', 18],
      ['Mabel', 'North', 30],
      ['Bella', 'River', 22],
    ],
    asks,
    'Count',
  );

/** Practice: the month's feed deliveries. */
const feed = (...asks: string[]) =>
  asking(
    ['Feed', 'Supplier', 'Bags'],
    [
      ['Hay', 'Grain Co', 20],
      ['Oats', 'Mill St', 12],
      ['Hay', 'Mill St', 8],
      ['Oats', 'Grain Co', 15],
      ['Hay', 'Grain Co', 25],
    ],
    asks,
    'Count',
  );

export const twoRulesAtOnce: Lesson = {
  id: 'xl.u8.l1',
  title: 'Two Rules at Once',
  summary: 'Count the rows that match a crop and a picker together with COUNTIFS.',
  recap: [
    'COUNTIFS counts the rows that match every rule you give it.',
    'Each rule comes as a pair: the range to look in, then what to look for.',
    'Every range must be the same size, or COUNTIFS shows #VALUE!.',
  ],
  newSkills: [COUNTIFS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u8.l1.e1',
      skill: COUNTIFS,
      sheet: log('Ana apples', 'Ben apples'),
      script: typing('E2', '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ana")', {
        says: [
          'How many apple pickings were Ana’s? Select E2.',
          'COUNTIF takes one rule. COUNTIFS takes several.',
          'The first rule. Where to look: the crops...',
          '...from A2 to A6.',
          'What to look for: Apples.',
          'The second rule. Where to look: the pickers...',
          '...from B2 to B6.',
          'What to look for: Ana.',
          'Enter. Ana picked apples twice.',
        ],
      }),
      prompt: 'Your turn. How many apple pickings were Ben’s? Count them in E3.',
      cell: 'E3',
      formula: '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ben")',
      uses: 'COUNTIFS',
      hints: ['The same two rules, with Ben in place of Ana.', 'COUNTIFS , crops , "Apples" , pickers , "Ben"'],
      explain: 'Ben has two pickings, but only one of them is apples, so the count is 1.',
      tips: ['COUNTIFS counts a row only when every rule matches.', 'A rule is a pair: where to look, then what for.'],
    }),
    task({
      id: 'xl.u8.l1.e2',
      skill: COUNTIFS,
      sheet: withCells(log('Ana apples', 'Ben apples', 'Big apples'), { E2: '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ana")', E3: '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ben")' }),
      prompt: 'How many apple pickings were over 50 kg? Count them in E4.',
      cell: 'E4',
      formula: '=COUNTIFS(A2:A6,"Apples",C2:C6,">50")',
      uses: 'COUNTIFS',
      hints: ['One rule on the crops, one on the kilograms.', 'COUNTIFS , crops , "Apples" , Kg cells , ">50"'],
      explain: 'Three apple pickings, and two of them, 60 and 55 kg, are over 50.',
      tips: ['A rule can be a word or a sign and a number, like ">10".', 'The rules can look in different columns.'],
    }),
    predict({
      id: 'xl.u8.l1.e3',
      skill: COUNTIFS,
      sheet: asking(['Crop', 'Picker', 'Kg'], LOG.slice(0, 4), ['Ben plums'], 'Count'),
      prompt: 'This formula is in E2. What will it show?',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"Plums",B2:B6,"Ben")',
      options: ['0', '1', '2', '#N/A'],
      hints: ['Find the plums first.', 'Whose are they?', 'A row counts only if both rules match it.'],
      explain: 'The only plums were Ana’s. No row is both plums and Ben, so COUNTIFS gives 0, not an error.',
      tips: ['Nothing matching is a count of 0.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u8.l1.e4',
      skill: COUNTIFS,
      prompt: '=COUNTIFS(A2:A6,"Apples",B2:B5,"Ana") shows #VALUE!. Why?',
      options: ['The two ranges are different sizes', 'Ana never picked apples', 'COUNTIFS can only take one rule'],
      right: 0,
      hints: ['Compare the two ranges.', 'Count the cells in each.', 'A2:A6 is five cells. B2:B5 is four.'],
      explain: 'COUNTIFS lines the ranges up row by row, so every range must be the same size.',
      tips: ['Every range in COUNTIFS starts and stops on the same rows.', 'An error value starts with #.'],
    }),
    fix({
      id: 'xl.u8.l1.e5',
      skill: COUNTIFS,
      sheet: log('Ana apples'),
      prompt: 'E2 should count Ana’s apple pickings, but it counts everyone’s. Correct it.',
      cell: 'E2',
      broken: '=COUNTIFS(A2:A6,"Apples")',
      formula: '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ana")',
      uses: 'COUNTIFS',
      hints: ['It has the crop rule, but nothing about the picker.', 'Type it again with a second pair: pickers , "Ana"'],
      explain: 'With one rule it counted all three apple pickings. The picker rule brings it down to Ana’s 2.',
      tips: ['With one rule, COUNTIFS works just like COUNTIF.', FORMULAS.check],
    }),
    task({
      id: 'xl.u8.l1.e6',
      skill: COUNTIFS,
      sheet: orders('Big North'),
      prompt: 'How many North orders were over 10 boxes? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"North",C2:C6,">10")',
      uses: 'COUNTIFS',
      hints: ['One rule on the routes, one on the boxes.', 'COUNTIFS , routes , "North" , boxes , ">10"'],
      explain: 'Three orders went North, and two of them, 12 and 15 boxes, were over 10.',
      tips: ['Read the question for its rules: each one is a pair.', 'Text to match goes in quote marks.'],
    }),
    task({
      id: 'xl.u8.l1.e7',
      skill: COUNTIFS,
      apply: true,
      sheet: withCells(orders('Big North', 'Cafe North'), { E2: '=COUNTIFS(A2:A6,"North",C2:C6,">10")' }),
      prompt: 'How many times did the River Cafe order on the North route? Use E3.',
      cell: 'E3',
      formula: '=COUNTIFS(A2:A6,"North",B2:B6,"River Cafe")',
      uses: 'COUNTIFS',
      hints: ['A rule on the routes and a rule on the customers.', 'COUNTIFS , routes , "North" , customers , "River Cafe"'],
      explain: 'The River Cafe ordered twice, both times on the North route.',
      tips: ['The order of the rules makes no difference to the count.', 'Capitals make no difference when matching text.'],
    }),
    task({
      id: 'xl.u8.l1.e8',
      skill: COUNTIFS,
      apply: true,
      sheet: herd('Good North'),
      prompt: 'How many cows in the North paddock gave over 20 litres? Use E2.',
      cell: 'E2',
      formula: '=COUNTIFS(B2:B6,"North",C2:C6,">20")',
      uses: 'COUNTIFS',
      hints: ['One rule on the paddocks, one on the litres.', 'COUNTIFS , paddocks , "North" , litres , ">20"'],
      explain: 'Three cows are in North. Daisy and Mabel gave over 20 litres. Rosie gave 18.',
      tips: ['Count with two rules: each must hold on the same row.', 'Look in the column the rule is about.'],
    }),
    task({
      id: 'xl.u8.l1.e9',
      skill: COUNTIFS,
      apply: true,
      sheet: log('Ana big'),
      prompt: 'Three rules: Ana, apples, over 45 kg. How many pickings? Use E2.',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"Apples",B2:B6,"Ana",C2:C6,">45")',
      uses: 'COUNTIFS',
      hints: ['Three pairs, one for each rule.', 'COUNTIFS , crops , "Apples" , pickers , "Ana" , Kg , ">45"'],
      explain: 'Ana picked apples twice, 40 and 55 kg. Only the 55 is over 45, so the count is 1.',
      tips: ['COUNTIFS takes as many rules as the question needs.', 'Add the rules one pair at a time.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u8.l1.p1',
      skill: COUNTIFS,
      sheet: feed('Grain hay'),
      prompt: 'How many hay deliveries came from Grain Co? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"Hay",B2:B6,"Grain Co")',
      uses: 'COUNTIFS',
      hints: ['One rule on the feed, one on the supplier.', 'COUNTIFS , feed , "Hay" , suppliers , "Grain Co"'],
      explain: 'Three hay deliveries came, and two of them were from Grain Co.',
      tips: tipsFor(COUNTIFS),
    }),
    task({
      id: 'xl.u8.l1.p2',
      skill: COUNTIFS,
      sheet: feed('Big oats'),
      prompt: 'How many oat deliveries were over 10 bags? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(A2:A6,"Oats",C2:C6,">10")',
      uses: 'COUNTIFS',
      hints: ['One rule on the feed, one on the bags.', 'COUNTIFS , feed , "Oats" , bags , ">10"'],
      explain: 'Both oat deliveries, 12 and 15 bags, were over 10.',
      tips: tipsFor(COUNTIFS),
    }),
    task({
      id: 'xl.u8.l1.p3',
      skill: COUNTIFS,
      sheet: feed('Big Grain'),
      prompt: 'How many Grain Co deliveries were over 18 bags? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTIFS(B2:B6,"Grain Co",C2:C6,">18")',
      uses: 'COUNTIFS',
      hints: ['One rule on the supplier, one on the bags.', 'COUNTIFS , suppliers , "Grain Co" , bags , ">18"'],
      explain: 'Grain Co delivered 20, 15 and 25 bags. Two of those are over 18.',
      tips: tipsFor(COUNTIFS),
    }),
    task({
      id: 'xl.u8.l1.p4',
      skill: COUNTIFS,
      sheet: herd('Good River'),
      prompt: 'How many cows in the River paddock gave over 25 litres? Use E2.',
      cell: 'E2',
      formula: '=COUNTIFS(B2:B6,"River",C2:C6,">25")',
      uses: 'COUNTIFS',
      hints: ['One rule on the paddocks, one on the litres.', 'COUNTIFS , paddocks , "River" , litres , ">25"'],
      explain: 'Clover and Bella are in River. Only Clover, with 26 litres, gave over 25.',
      tips: tipsFor(COUNTIFS),
    }),
  ],
};
