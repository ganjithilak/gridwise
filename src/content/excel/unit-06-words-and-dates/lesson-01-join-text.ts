import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, table, task, typing, withCells } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const JOIN = 'xl.join';

/** Every crate going to market gets a label: what is in it and how much. */
const labels = table(['Produce', 'Kg', 'Label'], [['Apples', 20], ['Pears', 15], ['Plums', 12], ['Tomatoes', 18]]);
/** The pickers' names as they are on the pay list, first and last apart. */
const names = table(['First', 'Last', 'Full name'], [['Ana', 'Reyes'], ['Ben', 'Clarke'], ['Cy', 'Moana']]);
/** Lines for the delivery driver's packing slip. */
const slips = table(['Customer', 'Kg', 'Slip'], [['River Cafe', 12], ['Hill Market', 30], ['Bay Deli', 15]]);

/** Practice: a tag for each orchard row, with the apple variety on it. */
const tags = table(['Row', 'Variety', 'Tag'], [['Row 3', 'Gala'], ['Row 4', 'Fuji'], ['Row 5', 'Pink Lady']]);
/** Practice: the dairy's cows, with their herd numbers. */
const cows = table(['Name', 'Number', 'Ear tag'], [['Daisy', 104], ['Clover', 117], ['Rosie', 121]]);

/** What each wholesale customer owes: kilograms times the price per kg. */
const owing = table(['Customer', 'Kg', 'Price', 'Text'], [['River Cafe', 12, 5], ['Bay Deli', 15, 4]]);
/** Apple boxes are labelled with the variety and its grade. */
const grades = table(['Variety', 'Grade', 'Box label'], [['Gala', 'A'], ['Fuji', 'B'], ['Pink Lady', 'A']]);

export const joinText: Lesson = {
  id: 'xl.u6.l1',
  title: 'Join Text',
  summary: 'Make crate labels and full names by joining cells with & and CONCAT.',
  recap: [
    '& joins whatever is either side of it into one piece of text.',
    'CONCAT does the same job: list the pieces, with commas between.',
    'A space or a word you add yourself goes in quote marks.',
  ],
  newSkills: [JOIN],
  hideKeys: ['$', ':', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u6.l1.e1',
      skill: JOIN,
      sheet: labels,
      script: typing('C2', '=A2&" "&B2&" kg"', {
        says: [
          'Every crate needs a label. Select C2.',
          'Start with =.',
          'First, the produce. Tap A2.',
          '& joins on the next piece: a space.',
          '& again, and then the kilograms.',
          'One more &, and the word kg.',
          'Enter. One label: Apples 20 kg.',
        ],
      }),
      prompt: 'Your turn. Make the label for the pears in C3.',
      cell: 'C3',
      formula: '=A3&" "&B3&" kg"',
      hints: ['Produce, a space, the kg, then " kg", with & between each.', '= A3 & " " & B3 & " kg"'],
      explain: 'Each & joins on the next piece, so the label reads Pears 15 kg.',
      tips: ['& joins two pieces into one piece of text.', 'Without " ", the words run together.'],
    }),
    task({
      id: 'xl.u6.l1.e2',
      skill: JOIN,
      sheet: labels,
      prompt: 'Make the label for the tomatoes in C5.',
      cell: 'C5',
      formula: '=A5&" "&B5&" kg"',
      hints: ['The same pieces as the labels above, on row 5.', '= A5 & " " & B5 & " kg"'],
      explain: 'The label reads Tomatoes 18 kg. Change the kg and the label changes too.',
      tips: ['Numbers join on as they look: 18 becomes "18".', FORMULAS.equals],
    }),
    demo({
      id: 'xl.u6.l1.e3',
      skill: JOIN,
      sheet: names,
      script: typing('C2', '=CONCAT(A2," ",B2)', {
        says: [
          'The pay list needs full names. Select C2.',
          'CONCAT joins everything you list in it.',
          'The first name, then a comma...',
          '...a space in quotes, and a comma...',
          '...then the last name.',
          'Enter. Ana Reyes.',
        ],
      }),
      prompt: 'Your turn. Put Ben’s full name in C3 with CONCAT.',
      cell: 'C3',
      formula: '=CONCAT(A3," ",B3)',
      uses: 'CONCAT',
      hints: ['First name, a space, last name, with commas between.', 'CONCAT , A3 , comma , " " , comma , B3'],
      explain: 'CONCAT joined the three pieces in order: Ben, a space, Clarke.',
      tips: ['In CONCAT, commas separate the pieces to join.', 'CONCAT and & give the same result.'],
    }),
    predict({
      id: 'xl.u6.l1.e4',
      skill: JOIN,
      sheet: names,
      prompt: 'This formula is in C4. What will it show?',
      cell: 'C4',
      formula: '=A4&B4',
      options: ['CyMoana', 'Cy Moana', 'A4B4', '#VALUE!'],
      hints: ['& joins exactly what it is given.', 'Is there a space anywhere in the formula?', 'Nothing adds a space between the names.'],
      explain: '& adds nothing of its own, so the names run together: CyMoana.',
      tips: ['& never adds a space. You add it yourself.', FORMULAS.shows],
    }),
    fix({
      id: 'xl.u6.l1.e5',
      skill: JOIN,
      sheet: names,
      prompt: 'C4 shows CyMoana. Correct it so there is a space between the names.',
      cell: 'C4',
      broken: '=A4&B4',
      formula: '=A4&" "&B4',
      hints: ['Join a space in the middle.', 'Select C4 and type: = A4 & " " & B4'],
      explain: 'The space in quotes sits between the names, so it reads Cy Moana.',
      tips: ['A space in quote marks counts as a piece of text.', FORMULAS.check],
    }),
    task({
      id: 'xl.u6.l1.e6',
      skill: JOIN,
      sheet: slips,
      prompt: 'The driver’s slip should read River Cafe: 12 kg. Make it in C2.',
      cell: 'C2',
      formula: '=A2&": "&B2&" kg"',
      apply: true,
      hints: ['The customer, then ": ", the kg, then " kg".', '= A2 & ": " & B2 & " kg"'],
      explain: 'The slip reads River Cafe: 12 kg, built from the cells, so it is never mistyped.',
      tips: ['Joining cells avoids typing the same words twice.', BASICS.bar],
    }),
    task({
      id: 'xl.u6.l1.e7',
      skill: JOIN,
      apply: true,
      sheet: withCells(slips, { C2: '=A2&": "&B2&" kg"' }),
      prompt: 'Now Hill Market’s slip, in C3.',
      cell: 'C3',
      formula: '=A3&": "&B3&" kg"',
      hints: ['The same four pieces as C2, from row 3.', '= A3 & ": " & B3 & " kg"'],
      explain: 'Hill Market: 30 kg. Same pattern, new row.',
      tips: ['Copy a pattern you trust from the row above.', 'Spaces inside quote marks show up in the result.'],
    }),
    task({
      id: 'xl.u6.l1.e8',
      skill: JOIN,
      apply: true,
      sheet: grades,
      prompt: 'Label the Gala box in C2 so it reads Gala grade A. Use CONCAT.',
      cell: 'C2',
      formula: '=CONCAT(A2," grade ",B2)',
      uses: 'CONCAT',
      hints: ['Three pieces: the variety, " grade ", the grade.', 'CONCAT , A2 , comma , " grade " , comma , B2'],
      explain: 'The word in the middle brings its own spaces, so it reads Gala grade A.',
      tips: ['A word you add can carry its spaces with it.', 'Read the result aloud to check the spacing.'],
    }),
    task({
      id: 'xl.u6.l1.e9',
      skill: JOIN,
      apply: true,
      sheet: owing,
      prompt: 'Write a reminder in D2: Owes $ and then kg times price.',
      cell: 'D2',
      formula: '="Owes $"&B2*C2',
      hints: ['Start with the words, then & the sum.', '= "Owes $" & B2 * C2'],
      explain: 'The sum is worked out first, then joined on: Owes $60.',
      tips: ['A calculation can be joined on like any cell.', 'Text that is not in a cell needs quote marks.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u6.l1.p1',
      skill: JOIN,
      sheet: tags,
      prompt: 'Make the tag for row 3 in C2: the row, a space, then the variety.',
      cell: 'C2',
      formula: '=A2&" "&B2',
      hints: ['Join the two cells with a space between.', '= A2 & " " & B2'],
      explain: 'The tag reads Row 3 Gala.',
      tips: tipsFor(JOIN),
    }),
    task({
      id: 'xl.u6.l1.p2',
      skill: JOIN,
      sheet: cows,
      prompt: 'Daisy’s ear tag is her name, a dash, then her number. Use CONCAT in C2.',
      cell: 'C2',
      formula: '=CONCAT(A2,"-",B2)',
      uses: 'CONCAT',
      hints: ['Three pieces: the name, "-", the number.', 'CONCAT , A2 , comma , "-" , comma , B2'],
      explain: 'CONCAT joins the name, the dash and the number: Daisy-104.',
      tips: tipsFor(JOIN),
    }),
    task({
      id: 'xl.u6.l1.p3',
      skill: JOIN,
      sheet: tags,
      prompt: 'Make the tag for row 4 in C3: the row, a space, then the variety.',
      cell: 'C3',
      formula: '=A3&" "&B3',
      hints: ['Join the two cells with a space between.', '= A3 & " " & B3'],
      explain: 'The tag reads Row 4 Fuji.',
      tips: tipsFor(JOIN),
    }),
    task({
      id: 'xl.u6.l1.p4',
      skill: JOIN,
      sheet: cows,
      prompt: 'Make Clover’s ear tag in C3: her name, a dash, her number.',
      cell: 'C3',
      formula: '=CONCAT(A3,"-",B3)',
      uses: 'CONCAT',
      hints: ['Three pieces: the name, "-", the number.', 'CONCAT , A3 , comma , "-" , comma , B3'],
      explain: 'CONCAT joins them: Clover-117.',
      tips: tipsFor(JOIN),
    }),
  ],
};
