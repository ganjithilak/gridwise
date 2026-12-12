import type { Lesson } from '@/lessons/types';

import { choice, demo, predict, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const AND = 'xl.and';
const OR = 'xl.or';

/** Apples are top grade when a bin weighs at least 18 kg and has no bruised fruit. */
const bins = table(['Bin', 'Kg', 'Bruises', 'Top grade?'], [['Bin 1', 20, 0], ['Bin 2', 22, 3], ['Bin 3', 16, 0], ['Bin 4', 19, 0]]);
/** Wholesale delivery is free for 50 kg or more, or for 10 boxes or more. */
const orders = table(
  ['Order', 'Kg', 'Boxes', 'Free delivery?'],
  [['River Cafe', 60, 8], ['Hill Market', 30, 12], ['Town Grocer', 20, 4], ['Bay Deli', 55, 11]],
);
/** A picker earns a bonus of 20 for at least 500 kg in the week, over at least 5 days. */
const bonus = table(['Picker', 'Kg', 'Days', 'Bonus'], [['Ana', 520, 5], ['Ben', 610, 4], ['Cy', 480, 6]]);
/** Which van each delivery needs. */
const vans = table(['Order', 'Kg', 'Boxes', 'Van'], [['Town Grocer', 70, 6], ['River Cafe', 40, 8], ['Bay Deli', 30, 14]]);

/** Practice: the orchard is sprayed only when there is little rain and little wind. */
const spray = table(['Block', 'Rain mm', 'Wind', 'Spray?'], [['North', 2, 15], ['River', 8, 10], ['Hill', 3, 25]]);
/** Practice: regular or large customers get a discount. */
const loyal = table(['Customer', 'Orders', 'Kg', 'Discount?'], [['Hill Market', 6, 150], ['Bay Deli', 3, 40], ['River Cafe', 12, 80]]);

/** The cattle move to a paddock with at least 10 cm of grass and a full trough. */
const paddocks = table(['Paddock', 'Grass cm', 'Trough', 'Move in?'], [['North', 12, 'Full'], ['River', 15, 'Empty'], ['Hill', 8, 'Full']]);
/** The roadside stall shuts in heavy rain or strong wind. */
const weather = table(['Day', 'Rain mm', 'Wind', 'Stall'], [['Sat', 2, 55], ['Sun', 0, 15], ['Mon', 14, 10]]);

export const bothOrEither: Lesson = {
  id: 'xl.u5.l2',
  title: 'Both or Either',
  summary: 'Grade the apples and plan deliveries: test two things at once with AND and OR.',
  recap: [
    'AND is TRUE only when every test inside it is TRUE.',
    'OR is TRUE when at least one of its tests is TRUE.',
    'Put AND or OR inside IF to decide with more than one test.',
  ],
  newSkills: [AND, OR],
  hideKeys: ['$', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u5.l2.e1',
      skill: AND,
      sheet: bins,
      script: typing('D2', '=AND(B2>=18,C2=0)', {
        says: [
          'Top grade needs two things. Select D2.',
          'AND is TRUE only if every test is TRUE.',
          'First test: is Kg at least 18? Then a comma.',
          'Second test: does it have 0 bruises?',
          'Enter. Both tests are true, so: TRUE.',
        ],
      }),
      prompt: 'Your turn. Is bin 2 top grade? Ask in D3.',
      cell: 'D3',
      formula: '=AND(B3>=18,C3=0)',
      uses: 'AND',
      hints: ['Two tests inside AND, with a comma between them.', 'AND , B3 >= 18 , comma , C3 = 0'],
      explain: 'Bin 2 is heavy enough, but it has 3 bruises. One test is false, so AND gives FALSE.',
      tips: ['A comma separates each test inside AND.', 'Each test inside AND is a comparison, as in True or False.'],
    }),
    task({
      id: 'xl.u5.l2.e2',
      skill: AND,
      sheet: bins,
      prompt: 'Is bin 4 top grade? Ask in D5.',
      cell: 'D5',
      formula: '=AND(B5>=18,C5=0)',
      uses: 'AND',
      hints: ['The same two tests, for row 5.', 'AND , B5 >= 18 , comma , C5 = 0'],
      explain: '19 kg is at least 18, and it has 0 bruises. Both are true, so AND gives TRUE.',
      tips: ['AND can hold more than two tests if you need them.', FORMULAS.bracket],
    }),
    demo({
      id: 'xl.u5.l2.e3',
      skill: OR,
      sheet: orders,
      script: typing('D2', '=OR(B2>=50,C2>=10)', {
        says: [
          'Free delivery has two ways in. Select D2.',
          'OR is TRUE if any one test is TRUE.',
          'First: is it at least 50 kg? Then a comma.',
          'Or: is it at least 10 boxes?',
          'Enter. 60 kg is enough on its own: TRUE.',
        ],
      }),
      prompt: 'Your turn. Does Hill Market get free delivery? Ask in D3.',
      cell: 'D3',
      formula: '=OR(B3>=50,C3>=10)',
      uses: 'OR',
      hints: ['Two tests inside OR, with a comma between them.', 'OR , B3 >= 50 , comma , C3 >= 10'],
      explain: 'Only 30 kg, but 12 boxes. One test is true, and that is all OR needs.',
      tips: ['OR needs just one of its tests to be TRUE.', 'Read OR out loud: this, or that.'],
    }),
    predict({
      id: 'xl.u5.l2.e4',
      skill: OR,
      sheet: orders,
      prompt: 'This formula is in D4. What will it show?',
      cell: 'D4',
      formula: '=OR(B4>=50,C4>=10)',
      options: ['TRUE', 'FALSE', '20', '4'],
      hints: ['Answer each test on its own first.', 'Is 20 at least 50? Is 4 at least 10?', 'OR is FALSE only when every test is false.'],
      explain: '20 kg and 4 boxes both fall short. Neither test is true, so OR gives FALSE.',
      tips: ['OR is FALSE only when all of its tests are false.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u5.l2.e5',
      skill: OR,
      prompt: 'Two tests: one is TRUE and one is FALSE. Which function gives TRUE?',
      options: ['OR', 'AND', 'Both of them'],
      right: 0,
      hints: ['AND needs every test to be true.', 'OR needs only one.', 'Here only one test is true.'],
      explain: 'OR needs just one true test. AND needs all of them, so AND gives FALSE here.',
      tips: ['AND: all of them. OR: at least one.', BASICS.free],
    }),
    task({
      id: 'xl.u5.l2.e6',
      skill: AND,
      sheet: bonus,
      prompt: 'A bonus of 20 needs 500 kg and 5 days, otherwise 0. Work out Ben’s in D3.',
      cell: 'D3',
      formula: '=IF(AND(B3>=500,C3>=5),20,0)',
      uses: 'AND',
      hints: ['AND is the question inside IF. Then the two answers.', 'IF , AND , B3 >= 500 , comma , C3 >= 5 , ) , comma , 20 , comma , 0'],
      explain: 'Ben picked 610 kg but in 4 days. AND is FALSE, so IF shows the second answer: 0.',
      tips: ['IF needs a question. AND or OR can be that question.', 'Each function has its own brackets. Close AND before the comma.'],
    }),
    task({
      id: 'xl.u5.l2.e7',
      skill: OR,
      sheet: vans,
      prompt: 'Over 50 kg or over 10 boxes needs the "Big" van, else "Small". Use D2.',
      cell: 'D2',
      formula: '=IF(OR(B2>50,C2>10),"Big","Small")',
      uses: 'OR',
      apply: true,
      hints: ['OR is the question inside IF, then the two vans.', 'IF , OR , B2 > 50 , comma , C2 > 10 , ) , comma , "Big" , comma , "Small"'],
      explain: '70 kg is over 50, so OR is TRUE and IF shows Big.',
      tips: ['Text answers go in quote marks, as with any IF.', 'Read your formula through once before pressing Enter.'],
    }),
    task({
      id: 'xl.u5.l2.e8',
      skill: AND,
      apply: true,
      sheet: paddocks,
      prompt: 'Cattle need 10 cm of grass or more and a "Full" trough. Ask for North in D2.',
      cell: 'D2',
      formula: '=AND(B2>=10,C2="Full")',
      uses: 'AND',
      hints: ['Two tests, both needed: the grass, and the trough’s word.', 'AND , B2 >= 10 , comma , C2 = "Full"'],
      explain: '12 cm of grass and a full trough: both true, so the cattle can move in.',
      tips: ['A test can compare text: C2="Full" asks if the cell says Full.', 'Text in a test goes in quote marks.'],
    }),
    task({
      id: 'xl.u5.l2.e9',
      skill: OR,
      apply: true,
      sheet: weather,
      prompt: 'The stall shuts for over 10 mm of rain or wind over 40. Label Sat in D2.',
      cell: 'D2',
      formula: '=IF(OR(B2>10,C2>40),"Shut","Open")',
      uses: 'OR',
      hints: ['OR is the question inside IF. Then "Shut" and "Open".', 'IF , OR , B2 > 10 , comma , C2 > 40 , ) , comma , "Shut" , comma , "Open"'],
      explain: 'Hardly any rain, but wind of 55. One reason is enough, so the stall shuts.',
      tips: ['Any one reason to stop is an OR.', 'Every condition needed at once is an AND.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u5.l2.p1',
      skill: AND,
      sheet: spray,
      prompt: 'Spray only if rain is under 5 mm and wind under 20. Ask for North in D2.',
      cell: 'D2',
      formula: '=AND(B2<5,C2<20)',
      uses: 'AND',
      hints: ['Both tests have to be true, so use AND.', 'AND , B2 < 5 , comma , C2 < 20'],
      explain: '2 mm of rain and wind of 15 are both under the limits, so AND gives TRUE.',
      tips: tipsFor(AND),
    }),
    task({
      id: 'xl.u5.l2.p2',
      skill: OR,
      sheet: loyal,
      prompt: 'A discount is for 10 or more orders, or 100 kg or more. Ask in D2.',
      cell: 'D2',
      formula: '=OR(B2>=10,C2>=100)',
      uses: 'OR',
      hints: ['Either test is enough, so use OR.', 'OR , B2 >= 10 , comma , C2 >= 100'],
      explain: 'Hill Market has 6 orders, but 150 kg. One test is true, so OR gives TRUE.',
      tips: tipsFor(OR),
    }),
    task({
      id: 'xl.u5.l2.p3',
      skill: AND,
      sheet: spray,
      prompt: 'Can the River block be sprayed? Rain under 5 and wind under 20. Use D3.',
      cell: 'D3',
      formula: '=AND(B3<5,C3<20)',
      uses: 'AND',
      hints: ['Both tests have to be true, so use AND.', 'AND , B3 < 5 , comma , C3 < 20'],
      explain: 'The wind is fine, but 8 mm of rain is too much. AND gives FALSE.',
      tips: tipsFor(AND),
    }),
    task({
      id: 'xl.u5.l2.p4',
      skill: AND,
      sheet: spray,
      prompt: 'Label the Hill block "Spray" or "Wait", using the same two tests.',
      cell: 'D4',
      formula: '=IF(AND(B4<5,C4<20),"Spray","Wait")',
      uses: 'AND',
      hints: ['AND is the question inside IF.', 'IF , AND , B4 < 5 , comma , C4 < 20 , ) , comma , "Spray" , comma , "Wait"'],
      explain: 'Little rain, but wind of 25. AND is FALSE, so IF shows Wait.',
      tips: tipsFor(AND),
    }),
    task({
      id: 'xl.u5.l2.p5',
      skill: OR,
      sheet: loyal,
      prompt: 'Does Bay Deli get a discount? 10 or more orders, or 100 kg or more.',
      cell: 'D3',
      formula: '=OR(B3>=10,C3>=100)',
      uses: 'OR',
      hints: ['Either test is enough, so use OR.', 'OR , B3 >= 10 , comma , C3 >= 100'],
      explain: '3 orders and 40 kg: neither test is true, so OR gives FALSE.',
      tips: tipsFor(OR),
    }),
    task({
      id: 'xl.u5.l2.p6',
      skill: OR,
      sheet: loyal,
      prompt: 'River Cafe’s discount in D4: 10 if either test passes, otherwise 0.',
      cell: 'D4',
      formula: '=IF(OR(B4>=10,C4>=100),10,0)',
      uses: 'OR',
      hints: ['OR is the question inside IF, then 10 and 0.', 'IF , OR , B4 >= 10 , comma , C4 >= 100 , ) , comma , 10 , comma , 0'],
      explain: '12 orders is enough on its own, so the discount is 10.',
      tips: tipsFor(OR),
    }),
  ],
};
