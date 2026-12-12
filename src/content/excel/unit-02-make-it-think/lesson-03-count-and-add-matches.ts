import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const COUNTIF = 'xl.countif';
const SUMIF = 'xl.sumif';

const bold = { bold: true };

/** Three wholesale orders by delivery route, and two questions about them, each with its own answer cell underneath. */
function orders(first: string, second: string): SheetSpec {
  return {
    cols: 2,
    rows: 6,
    grid: [['Route', 'Amount'], ['North', 120], ['South', 80], ['North', 200], [first], [second]],
    formats: { 'A1:B1': bold, 'A5:A6': bold },
  };
}

/** This week's wholesale orders, by customer. */
const sales = table(['Customer', 'Order'], [['River Cafe', 120], ['Hill Market', 80], ['Town Grocer', 200], ['Bay Deli', 50]], { footer: 'Over 100' });
/** The harvest log: one row per picking, so a crop can appear more than once. */
const fruit = table(['Crop', 'Kg'], [['Apples', 40], ['Pears', 30], ['Apples', 60], ['Plums', 20]], { footer: 'Apple kg' });
/** Practice on a different record: bags of feed given out this week. */
const pets = table(['Animal', 'Bags'], [['Hens', 2], ['Cows', 5], ['Hens', 1], ['Cows', 3]], { footer: 'Cow rows' });
const petVisits = table(['Animal', 'Bags'], [['Hens', 2], ['Cows', 5], ['Hens', 1], ['Cows', 3]], { footer: 'Cow bags' });

/** Another week's harvest log: pears were picked twice. */
const pickings: [string, number][] = [['Pears', 30], ['Apples', 45], ['Pears', 35], ['Plums', 25]];
/** The week's orders again, this time to total the big ones. */
const bigOrders = table(['Customer', 'Order'], [['River Cafe', 120], ['Hill Market', 80], ['Town Grocer', 200], ['Bay Deli', 50]], { footer: 'Over 100' });
/** Practice: litres from each cow this morning. */
const cows: [string, number][] = [['Daisy', 24], ['Bella', 36], ['Rosie', 12], ['Mabel', 30]];
/** Practice: the weather at the stall each day. */
const weather = table(['Day', 'Weather'], [['Mon', 'Sunny'], ['Tue', 'Rain'], ['Wed', 'Sunny'], ['Thu', 'Sunny']], { footer: 'Sunny days' });
const hensBags = table(['Animal', 'Bags'], [['Hens', 2], ['Cows', 5], ['Hens', 1], ['Cows', 3]], { footer: 'Hen bags' });

export const countAndAddMatches: Lesson = {
  id: 'xl.u2.l3',
  title: 'Count and Add What Matches',
  summary: 'Count and total the orders for one route or one crop with COUNTIF and SUMIF.',
  recap: [
    'COUNTIF counts the cells that match: where to look, what for.',
    'SUMIF adds the numbers on matching rows: it has a third part.',
    'A rule like ">100" goes in quote marks. Capitals make no difference.',
  ],
  newSkills: [COUNTIF, SUMIF],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u2.l3.e1',
      skill: COUNTIF,
      sheet: orders('North orders', 'South orders'),
      script: typing('B5', '=COUNTIF(A2:A4,"North")', {
        says: [
          'How many orders are for the North route? Select B5.',
          'COUNTIF counts only the cells that match.',
          'Where to look: from the first Route...',
          '...to the last. Then a comma.',
          'What to look for.',
          'Enter. Two orders are on the North route.',
        ],
      }),
      prompt: 'Your turn. Count the South route’s orders in B6.',
      cell: 'B6',
      formula: '=COUNTIF(A2:A4,"South")',
      uses: 'COUNTIF',
      hints: ['Where to look, then what to look for.', 'COUNTIF , the Route cells , comma , "South"'],
      explain: 'Only one Route cell says South, so COUNTIF gives 1.',
      tips: ['COUNTIF needs two things: where to look, and what to look for.', BASICS.labels],
    }),
    task({
      id: 'xl.u2.l3.e2',
      skill: COUNTIF,
      sheet: sales,
      prompt: 'How many orders are over 100? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTIF(B2:B5,">100")',
      uses: 'COUNTIF',
      moreChips: ['"<100"'],
      hints: ['The rule goes in as one ready-made piece, quote marks and all.', 'COUNTIF , the Order cells , comma , ">100"'],
      explain: 'Two of the four orders are over 100: the River Cafe’s and the Town Grocer’s.',
      tips: ['A rule like ">100" goes inside quote marks, sign first.', FORMULAS.range],
    }),
    demo({
      id: 'xl.u2.l3.e3',
      skill: SUMIF,
      sheet: orders('North total', 'South total'),
      script: typing('B5', '=SUMIF(A2:A4,"North",B2:B4)', {
        says: [
          'What do the North orders come to? Select B5.',
          'SUMIF adds up only the rows that match.',
          'Where to look: from the first Route...',
          '...to the last. Then a comma.',
          'What to look for, and another comma.',
          'Then what to add up: from the first Amount...',
          '...to the last.',
          'Enter. The North orders come to 320.',
        ],
      }),
      prompt: 'Your turn. Add up the South route’s orders in B6.',
      cell: 'B6',
      formula: '=SUMIF(A2:A4,"South",B2:B4)',
      uses: 'SUMIF',
      hints: ['Three parts: where to look, what for, and what to add up.', 'SUMIF , the Routes , comma , "South" , comma , the Amounts'],
      explain: 'Only one order is on the South route, so the total is its 80.',
      tips: ['SUMIF needs a third thing: which numbers to add up.', 'COUNTIF counts rows. SUMIF adds up their numbers.'],
    }),
    task({
      id: 'xl.u2.l3.e4',
      skill: SUMIF,
      sheet: fruit,
      prompt: 'The harvest log. Add up the kilograms of apples in B6.',
      cell: 'B6',
      formula: '=SUMIF(A2:A5,"Apples",B2:B5)',
      uses: 'SUMIF',
      apply: true,
      hints: ['Look in the Crop column, add from the Kg column.', 'SUMIF , the Crops , comma , "Apples" , comma , the Kg cells'],
      explain: 'Apples were picked twice, 40 and 60 kg: 100 in all.',
      tips: ['The cells to look in and the cells to add must be the same length.', FORMULAS.bracket],
    }),
    predict({
      id: 'xl.u2.l3.e5',
      skill: COUNTIF,
      sheet: table(['Crop', 'Kg', 'Result'], [['Apples', 40], ['Pears', 30], ['Apples', 60], ['Plums', 20]]),
      prompt: 'This formula is in C2. What will it show?',
      cell: 'C2',
      formula: '=COUNTIF(A2:A5,"apples")',
      options: ['2', '100', '0', '4'],
      hints: ['COUNTIF counts cells. It does not add anything up.', 'Capital letters make no difference when matching text.', 'How many of the Crop cells say Apples?'],
      explain: 'Two cells say Apples. Capitals make no difference, and COUNTIF counts rather than adds.',
      tips: ['Matching text ignores capitals: north finds North.', FORMULAS.shows],
    }),
    fix({
      id: 'xl.u2.l3.e6',
      skill: COUNTIF,
      sheet: sales,
      prompt: 'B6 should count orders over 100, but it counts those under. Correct it.',
      cell: 'B6',
      broken: '=COUNTIF(B2:B5,"<100")',
      formula: '=COUNTIF(B2:B5,">100")',
      uses: 'COUNTIF',
      moreChips: ['"<100"'],
      hints: ['Read the rule in the formula bar. Which way does its sign point?', 'Select B6 and type the formula again with ">100". Typing replaces it.'],
      explain: 'The sign was the wrong way round. Over 100 is ">100".',
      tips: ['The open side of > faces the bigger number.', FORMULAS.check],
    }),
    task({
      id: 'xl.u2.l3.e7',
      skill: COUNTIF,
      apply: true,
      sheet: table(['Crop', 'Kg'], pickings, { footer: 'Pear picks' }),
      prompt: 'Another week’s harvest log. How many pickings were pears? Use B6.',
      cell: 'B6',
      formula: '=COUNTIF(A2:A5,"Pears")',
      uses: 'COUNTIF',
      moreChips: ['SUMIF'],
      hints: ['Count the Crop cells that say Pears.', 'COUNTIF , the Crop cells , comma , "Pears"'],
      explain: 'Pears appear twice in the log, so COUNTIF gives 2.',
      tips: ['“How many” with a condition is COUNTIF.', 'Text to match goes in quote marks.'],
    }),
    task({
      id: 'xl.u2.l3.e8',
      skill: SUMIF,
      apply: true,
      sheet: table(['Crop', 'Kg'], pickings, { footer: 'Pear kg' }),
      prompt: 'Now add up the kilograms of pears picked, in B6.',
      cell: 'B6',
      formula: '=SUMIF(A2:A5,"Pears",B2:B5)',
      uses: 'SUMIF',
      moreChips: ['COUNTIF'],
      hints: ['Look in the Crop column, add from the Kg column.', 'SUMIF , the Crops , comma , "Pears" , comma , the Kg cells'],
      explain: 'The two pear pickings were 30 and 35 kg: 65 in all.',
      tips: ['“How much” with a condition is SUMIF.', 'Look in one column, add from another.'],
    }),
    task({
      id: 'xl.u2.l3.e9',
      skill: SUMIF,
      apply: true,
      sheet: bigOrders,
      prompt: 'What do the orders over 100 come to? Total them in B6.',
      cell: 'B6',
      formula: '=SUMIF(B2:B5,">100")',
      uses: 'SUMIF',
      hints: ['The rule is about the orders themselves, so look and add in one column.', 'SUMIF , the Order cells , comma , ">100"'],
      explain: 'When the cells to check are the ones to add, SUMIF needs only two parts: 320.',
      tips: ['Leave out the third part to add the very cells you checked.', 'A rule with a sign works in SUMIF as in COUNTIF.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u2.l3.p1',
      skill: COUNTIF,
      sheet: pets,
      prompt: 'How many rows are for the cows? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTIF(A2:A5,"Cows")',
      uses: 'COUNTIF',
      hints: ['Where to look, then what to look for.', 'COUNTIF , the Animal cells , comma , "Cows"'],
      explain: 'Two of the four Animal cells say Cows.',
      tips: tipsFor(COUNTIF),
    }),
    task({
      id: 'xl.u2.l3.p2',
      skill: SUMIF,
      sheet: petVisits,
      prompt: 'Add up the bags of feed the cows had, in B6.',
      cell: 'B6',
      formula: '=SUMIF(A2:A5,"Cows",B2:B5)',
      uses: 'SUMIF',
      hints: ['Three parts: where to look, what for, and what to add up.', 'SUMIF , the Animals , comma , "Cows" , comma , the Bags'],
      explain: 'The two Cows rows have 5 and 3 bags: 8 in all.',
      tips: tipsFor(SUMIF),
    }),
    task({
      id: 'xl.u2.l3.p3',
      skill: COUNTIF,
      sheet: table(['Cow', 'Litres'], cows, { footer: 'Over 25' }),
      prompt: 'How many cows gave over 25 litres? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTIF(B2:B5,">25")',
      uses: 'COUNTIF',
      hints: ['The rule goes in quote marks, sign first.', 'COUNTIF , the Litres cells , comma , ">25"'],
      explain: 'Bella and Mabel gave over 25 litres, so COUNTIF gives 2.',
      tips: tipsFor(COUNTIF),
    }),
    task({
      id: 'xl.u2.l3.p4',
      skill: COUNTIF,
      sheet: weather,
      prompt: 'How many days were sunny? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTIF(B2:B5,"Sunny")',
      uses: 'COUNTIF',
      hints: ['Where to look, then what to look for.', 'COUNTIF , the Weather cells , comma , "Sunny"'],
      explain: 'Three of the four days say Sunny.',
      tips: tipsFor(COUNTIF),
    }),
    task({
      id: 'xl.u2.l3.p5',
      skill: SUMIF,
      sheet: hensBags,
      prompt: 'Add up the bags of feed the hens had, in B6.',
      cell: 'B6',
      formula: '=SUMIF(A2:A5,"Hens",B2:B5)',
      uses: 'SUMIF',
      hints: ['Three parts: where to look, what for, and what to add up.', 'SUMIF , the Animals , comma , "Hens" , comma , the Bags'],
      explain: 'The two Hens rows have 2 and 1 bags: 3 in all.',
      tips: tipsFor(SUMIF),
    }),
    task({
      id: 'xl.u2.l3.p6',
      skill: SUMIF,
      sheet: table(['Cow', 'Litres'], cows, { footer: 'Litres' }),
      prompt: 'Add up the milk from cows that gave over 25 litres, in B6.',
      cell: 'B6',
      formula: '=SUMIF(B2:B5,">25")',
      uses: 'SUMIF',
      hints: ['Check and add the same cells, so two parts are enough.', 'SUMIF , the Litres cells , comma , ">25"'],
      explain: 'Bella’s 36 and Mabel’s 30: 66 litres.',
      tips: tipsFor(SUMIF),
    }),
  ],
};
