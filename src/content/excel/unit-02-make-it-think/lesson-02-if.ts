import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const IF = 'xl.if';

/** The week's picking against each crop's target, from True or False. */
const targets = table(
  ['Crop', 'Picked', 'Target', 'Result'],
  [
    ['Apples', 120, 100],
    ['Pears', 80, 100],
    ['Plums', 100, 100],
    ['Carrots', 150, 120],
  ],
);

/** Each bin of apples is scored for quality when it reaches the packing shed. */
const exam = table(['Bin', 'Score', 'Result'], [['Bin 1', 72], ['Bin 2', 45], ['Bin 3', 50]]);
/** A picker who picks over 100 kg in a day earns a bonus. */
const bonus = table(['Picker', 'Kg', 'Bonus'], [['Ana', 120], ['Ben', 80], ['Cy', 100]]);
/** Practice: boxing up delivery orders. */
const post = table(['Order', 'Kg', 'Box'], [['River Cafe', 6], ['Bay Deli', 1], ['Town Grocer', 3]]);
/** Practice: pick-your-own entry, cheaper for children. */
const fares = table(['Visitor', 'Age', 'Entry'], [['Sam', 9], ['Jo', 34], ['Lin', 15]]);

/** The farm's water tanks: each needs refilling below 400 litres. */
const tanks = table(['Tank', 'Litres', 'Action'], [['House', 300], ['Shed', 450], ['Orchard', 800]]);
/** Delivery is free over 20 kg; smaller orders pay $2 a kg. */
const delivery = table(['Order', 'Kg', 'Delivery'], [['Bay Deli', 8], ['River Cafe', 30], ['Hill Market', 15]]);
delivery.formats = { ...delivery.formats, 'C2:C4': { numFmt: 'currency' } };

export const ifLesson: Lesson = {
  id: 'xl.u2.l2',
  title: 'IF',
  summary: 'Label each crop Met or Short: show one thing or another, depending on a question.',
  recap: [
    'IF has three parts: a question, then two possible answers.',
    'The first answer is shown for TRUE, the second for FALSE.',
    'An answer can be a number, or text in "quote marks".',
  ],
  newSkills: [IF],
  hideKeys: ['$', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u2.l2.e1',
      skill: IF,
      sheet: targets,
      script: typing('D2', '=IF(B2>=C2,"Met","Short")', {
        says: [
          'IF chooses between two answers. Select D2.',
          'Tap IF.',
          'First the question: is Picked...',
          '...at least the Target? Then a comma.',
          'What to show if it is true, then a comma.',
          'Then what to show if it is not.',
          'Enter. 120 is at least 100, so: Met.',
        ],
      }),
      prompt: 'Your turn. Label the pears in D3 in the same way.',
      cell: 'D3',
      formula: '=IF(B3>=C3,"Met","Short")',
      uses: 'IF',
      hints: ['Three parts: the question, the text if true, the text if not.', 'IF , B3 >= C3 , comma , "Met" , comma , "Short"'],
      explain: '80 is not at least 100, so IF shows the second answer: Short.',
      tips: ['IF has three parts: a question, then two possible answers.', 'Commas keep the three parts of IF apart.'],
    }),
    task({
      id: 'xl.u2.l2.e2',
      skill: IF,
      sheet: targets,
      prompt: 'The plums picked exactly their target. Label them in D4.',
      cell: 'D4',
      formula: '=IF(B4>=C4,"Met","Short")',
      uses: 'IF',
      hints: ['The same question: is Picked at least the Target?', 'IF , B4 >= C4 , comma , "Met" , comma , "Short"'],
      explain: '100 is at least 100, so IF shows Met. With > alone, it would have shown Short.',
      tips: ['The first answer is for TRUE. The second is for FALSE.', FORMULAS.bracket],
    }),
    predict({
      id: 'xl.u2.l2.e3',
      skill: IF,
      sheet: targets,
      prompt: 'This formula is in D5. What will it show?',
      cell: 'D5',
      formula: '=IF(B5>=C5,"Met","Short")',
      options: ['Met', 'Short', 'TRUE', '150'],
      hints: ['Answer the question first: is B5 at least C5?', '150 is more than 120, so the question is true.', 'When it is true, IF shows the first of its two answers.'],
      explain: '150 is at least 120, so the question is true and IF shows the first answer.',
      tips: ['Read IF out loud: if this is true, show this, otherwise that.', FORMULAS.shows],
    }),
    {
      id: 'xl.u2.l2.e4',
      type: 'formula-build',
      skill: IF,
      sheet: exam,
      cell: 'C2',
      tokens: ['=IF(', 'B2', '>=', '50', ',', '"Pass"', '"Fail"', '<', 'C2', ')'],
      prompt: 'A bin passes with a score of at least 50. Build the formula from the pieces.',
      checks: [
        { type: 'outcome', cell: 'C2', reference: '=IF(B2>=50,"Pass","Fail")' },
        { type: 'formulaUses', cell: 'C2', fn: 'IF' },
      ],
      hints: ['Start with =IF( and then the question about the score.', 'Question, comma, "Pass", comma, "Fail".', '=IF(B2>=50,"Pass","Fail")'],
      explain: '72 is at least 50, so the question is true and it shows Pass.',
      tips: ['Text inside a formula goes in "quote marks".', BASICS.backspace],
      solution: [
        { chip: '=IF(', say: 'Start with =IF(' },
        { chip: 'B2', say: 'The question: is the score...' },
        { chip: '>=' },
        { chip: '50', say: '...at least 50?' },
        { chip: ',' },
        { chip: '"Pass"', say: 'What to show if it is.' },
        { chip: ',' },
        { chip: '"Fail"', say: 'What to show if it is not.' },
        { key: 'enter', say: 'Enter.' },
      ],
    },
    task({
      id: 'xl.u2.l2.e5',
      skill: IF,
      sheet: bonus,
      prompt: 'Over 100 kg in a day earns a bonus of 10, otherwise 0. Use C2.',
      cell: 'C2',
      formula: '=IF(B2>100,10,0)',
      uses: 'IF',
      hints: ['The two answers are numbers this time, so no quote marks.', 'IF , B2 > 100 , comma , 10 , comma , 0'],
      explain: 'IF can show numbers as well as text. 120 is over 100, so Ana’s bonus is 10.',
      tips: ['IF can show numbers as well as text.', 'Numbers go in a formula as they are. Only text needs quote marks.'],
    }),
    fix({
      id: 'xl.u2.l2.e6',
      skill: IF,
      sheet: targets,
      prompt: 'D5 says Short, but the carrots beat their target. Correct the formula.',
      cell: 'D5',
      broken: '=IF(B5>=C5,"Short","Met")',
      formula: '=IF(B5>=C5,"Met","Short")',
      uses: 'IF',
      hints: ['The question is right. Look at the order of the two answers.', 'Select D5 and type the formula again with "Met" first. Typing replaces it.'],
      explain: 'The two answers were the wrong way round. The first is shown when the question is TRUE.',
      tips: ['If IF gives the opposite answer, its two answers may be swapped.', FORMULAS.check],
    }),
    task({
      id: 'xl.u2.l2.e7',
      skill: IF,
      apply: true,
      sheet: exam,
      prompt: 'Bin 3 scored exactly 50. Pass at 50 or more. Label it in C4.',
      cell: 'C4',
      formula: '=IF(B4>=50,"Pass","Fail")',
      uses: 'IF',
      moreChips: ['>'],
      hints: ['“50 or more” is >= 50.', 'IF , B4 >= 50 , comma , "Pass" , comma , "Fail"'],
      explain: '50 is at least 50, so Bin 3 passes. With > it would have failed by a whisker.',
      tips: ['Check the edge case: what should exactly the mark give?', 'Write the question first, then the two answers.'],
    }),
    task({
      id: 'xl.u2.l2.e8',
      skill: IF,
      apply: true,
      sheet: tanks,
      prompt: 'Show "Refill" for a tank under 400 litres, otherwise "OK". Use C2.',
      cell: 'C2',
      formula: '=IF(B2<400,"Refill","OK")',
      uses: 'IF',
      moreChips: ['>'],
      hints: ['The question: is Litres less than 400?', 'IF , B2 < 400 , comma , "Refill" , comma , "OK"'],
      explain: '300 is under 400, so the house tank shows Refill.',
      tips: ['IF turns TRUE and FALSE into words people can act on.', 'Short labels are easiest to read down a column.'],
    }),
    task({
      id: 'xl.u2.l2.e9',
      skill: IF,
      apply: true,
      sheet: delivery,
      prompt: 'Free delivery over 20 kg, otherwise $2 a kg. Work out Bay Deli’s in C2.',
      cell: 'C2',
      formula: '=IF(B2>20,0,B2*2)',
      uses: 'IF',
      hints: ['If over 20 kg, show 0. If not, show the kg times 2.', 'IF , B2 > 20 , comma , 0 , comma , B2 * 2'],
      explain: '8 kg is not over 20, so IF works out the second answer: 8 × $2 = $16.',
      tips: ['An answer in IF can be a calculation, not just a value.', 'Only the answer that is chosen gets worked out.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u2.l2.p1',
      skill: IF,
      sheet: post,
      prompt: 'An order over 5 kg goes in a "Big" box, otherwise "Small". Use C2.',
      cell: 'C2',
      formula: '=IF(B2>5,"Big","Small")',
      uses: 'IF',
      hints: ['Three parts: the question, the text if true, the text if not.', 'IF , B2 > 5 , comma , "Big" , comma , "Small"'],
      explain: 'The River Cafe’s 6 kg is over 5, so IF shows Big.',
      tips: tipsFor(IF),
    }),
    task({
      id: 'xl.u2.l2.p2',
      skill: IF,
      sheet: fares,
      prompt: 'Pick-your-own entry is 2 for anyone under 16, otherwise 5. Use C2.',
      cell: 'C2',
      formula: '=IF(B2<16,2,5)',
      uses: 'IF',
      hints: ['The two answers are numbers, so no quote marks.', 'IF , B2 < 16 , comma , 2 , comma , 5'],
      explain: 'Sam is 9, which is under 16, so entry is 2.',
      tips: tipsFor(IF),
    }),
    task({
      id: 'xl.u2.l2.p3',
      skill: IF,
      sheet: post,
      prompt: 'Box up Bay Deli’s order in C3: "Big" over 5 kg, otherwise "Small".',
      cell: 'C3',
      formula: '=IF(B3>5,"Big","Small")',
      uses: 'IF',
      hints: ['Three parts: the question, the text if true, the text if not.', 'IF , B3 > 5 , comma , "Big" , comma , "Small"'],
      explain: 'Bay Deli’s 1 kg is not over 5, so IF shows Small.',
      tips: tipsFor(IF),
    }),
    task({
      id: 'xl.u2.l2.p4',
      skill: IF,
      sheet: fares,
      prompt: 'Work out Jo’s entry in C3: 2 for under 16, otherwise 5.',
      cell: 'C3',
      formula: '=IF(B3<16,2,5)',
      uses: 'IF',
      hints: ['The two answers are numbers, so no quote marks.', 'IF , B3 < 16 , comma , 2 , comma , 5'],
      explain: 'Jo is 34, which is not under 16, so entry is 5.',
      tips: tipsFor(IF),
    }),
  ],
};
