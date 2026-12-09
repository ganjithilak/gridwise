import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, table, task } from '../build';
import { tipsFor } from '../tips';

/** Hay shared between the cows in each paddock. */
const hay = table(['Paddock', 'Bales', 'Cows', 'Each'], [['North', 70, 6], ['River', 45, 4], ['Hill', 80, 7]]);
/** Potatoes dug this season, for the report. */
const dug = table(['Crop', 'Kg', 'Report'], [['Potatoes', 347], ['Carrots', 1182]]);
/** The dairy keeps cows that give at least 20 litres a day and are under 10 years old. */
const herd = table(['Cow', 'Litres', 'Age', 'Keep?'], [['Daisy', 24, 6], ['Clover', 26, 11], ['Rosie', 18, 4]]);
/** A feed supplier is reviewed if a delivery is over 3 days late or has more than 2 errors. */
const suppliers = table(['Supplier', 'Days late', 'Errors', 'Review?'], [['Grain Co', 1, 4], ['Hay Bros', 0, 1], ['Mill St', 5, 0]]);
/** Deliveries over 20 km or over 100 kg carry a charge of 15. */
const trips = table(['Delivery', 'Km', 'Kg', 'Charge'], [['Bay Deli', 12, 140], ['Town Grocer', 8, 60], ['Hill Market', 25, 90]]);
/** Who is helping on each market stall. */
const stalls = table(['Stall', 'Helper'], [['Fruit', 'Ana'], ['Jam', null], ['Pies', 'Lin'], ['Milk', 'Mo']], { footer: 'Helpers' });
/** Crops in the cool room this week. The plums have not been counted yet. */
const cool = table(['Crop', 'Crates'], [['Apples', 40], ['Pears', 25], ['Plums', 'Due'], ['Carrots', 30]], { footer: 'Crops' });

/** The test at the end of Sharper Formulas. Pass it without the lessons and the unit is skipped. */
export const unit5Test: Checkpoint = {
  id: 'xl.u5.test',
  title: 'Sharper Formulas: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u5.test.e1',
      skill: 'xl.round',
      sheet: hay,
      prompt: 'How many bales does each cow in North get? Round to 1 place in D2.',
      cell: 'D2',
      formula: '=ROUND(B2/C2,1)',
      uses: 'ROUND',
      hints: ['Bales divided by cows, inside ROUND.', 'ROUND , B2 / C2 , comma , 1'],
      explain: '70 ÷ 6 is 11.666…, and 1 place rounds it up to 11.7.',
      tips: tipsFor('xl.round'),
    }),
    predict({
      id: 'xl.u5.test.e2',
      skill: 'xl.round',
      sheet: dug,
      prompt: 'This formula is in C2. What will it show?',
      cell: 'C2',
      formula: '=ROUND(B2,-1)',
      options: ['350', '340', '347', '300'],
      hints: ['-1 places rounds to the nearest 10.', 'Is 347 nearer 340 or 350?', 'A 7 in the units place rounds up.'],
      explain: '347 is nearer 350 than 340, so -1 places gives 350.',
      tips: tipsFor('xl.round'),
    }),
    task({
      id: 'xl.u5.test.e3',
      skill: 'xl.and',
      sheet: herd,
      prompt: 'Keep a cow with at least 20 litres and under 10 years. Ask for Daisy in D2.',
      cell: 'D2',
      formula: '=AND(B2>=20,C2<10)',
      uses: 'AND',
      hints: ['Both tests must be true, so use AND.', 'AND , B2 >= 20 , comma , C2 < 10'],
      explain: '24 litres is at least 20, and 6 is under 10. Both are true, so AND gives TRUE.',
      tips: tipsFor('xl.and'),
    }),
    predict({
      id: 'xl.u5.test.e4',
      skill: 'xl.and',
      sheet: herd,
      prompt: 'This formula is in D3. What will it show?',
      cell: 'D3',
      formula: '=AND(B3>=20,C3<10)',
      options: ['TRUE', 'FALSE', '26', '11'],
      hints: ['Answer each test on its own.', 'Clover gives 26 litres and is 11 years old.', 'AND needs every test to be true.'],
      explain: 'Clover gives plenty of milk, but 11 is not under 10. One false test makes AND FALSE.',
      tips: tipsFor('xl.and'),
    }),
    task({
      id: 'xl.u5.test.e5',
      skill: 'xl.or',
      sheet: suppliers,
      prompt: 'Review if over 3 days late or over 2 errors. Ask for Grain Co in D2.',
      cell: 'D2',
      formula: '=OR(B2>3,C2>2)',
      uses: 'OR',
      hints: ['Either reason is enough, so use OR.', 'OR , B2 > 3 , comma , C2 > 2'],
      explain: 'Grain Co was only 1 day late, but made 4 errors. One test is true, so OR gives TRUE.',
      tips: tipsFor('xl.or'),
    }),
    task({
      id: 'xl.u5.test.e6',
      skill: 'xl.or',
      sheet: trips,
      prompt: 'Over 20 km or over 100 kg costs 15, otherwise 0. Work it out in D2.',
      cell: 'D2',
      formula: '=IF(OR(B2>20,C2>100),15,0)',
      uses: 'OR',
      hints: ['OR is the question inside IF.', 'IF , OR , B2 > 20 , comma , C2 > 100 , ) , comma , 15 , comma , 0'],
      explain: 'Only 12 km, but 140 kg. OR is TRUE, so IF shows the charge: 15.',
      tips: tipsFor('xl.or'),
    }),
    task({
      id: 'xl.u5.test.e7',
      skill: 'xl.counta',
      sheet: stalls,
      prompt: 'How many stalls have a helper? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTA(B2:B5)',
      uses: 'COUNTA',
      hints: ['The helpers are names, so they are text.', 'COUNTA , B2 : B5'],
      explain: 'Three stalls have a name beside them. The jam stall is empty.',
      tips: tipsFor('xl.counta'),
    }),
    fix({
      id: 'xl.u5.test.e8',
      skill: 'xl.counta',
      sheet: cool,
      prompt: 'B6 should count the crops in the cool room, but it shows 3. Correct it.',
      cell: 'B6',
      broken: '=COUNT(B2:B5)',
      formula: '=COUNTA(A2:A5)',
      uses: 'COUNTA',
      hints: ['Count the crop names in column A, not the crates.', 'Select B6 and type: COUNTA , A2 : A5'],
      explain: 'COUNT skipped the plums’ Due. The crop names are text, so COUNTA counts all 4.',
      tips: tipsFor('xl.counta'),
    }),
  ],
};
