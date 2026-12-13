import { LIMITS, type Checkpoint } from '@/lessons/types';

import { fix, predict, table, task } from '../build';
import { tipsFor } from '../tips';

/** A messy export from the online shop: who ordered, and how much, as words. */
const orders = table(['Customer', 'Amount', 'First', 'Number'], [['Lee, Ana', '6 kg'], ['Cox, Ben', '10 kg']]);
/** Item codes with the size at the end. */
const items = table(['Code', 'Size', 'Tidy'], [['AP.0042.L'], ['PR.0107.M']]);
/** The noticeboard's dates and prices. */
const board = {
  ...table(['Date', 'Price', 'Note'], [[46101, 3.5]]),
  formats: { 'A1:C1': { bold: true }, A2: { numFmt: 'date' as const }, B2: { numFmt: 'currency' as const } },
};

/** The test at the end of Clean Up Your Data. Pass it without the lessons and the unit is skipped. */
export const unit12Test: Checkpoint = {
  id: 'xl.u12.test',
  title: 'Clean Up Your Data: Test',
  passMark: LIMITS.checkpointPassMark,
  exercises: [
    task({
      id: 'xl.u12.test.e1',
      skill: 'xl.substitute',
      sheet: items,
      prompt: 'The codes should use dashes, not dots. Tidy A2 in C2.',
      cell: 'C2',
      formula: '=SUBSTITUTE(A2,".","-")',
      uses: 'SUBSTITUTE',
      hints: ['Swap every dot for a dash.', 'SUBSTITUTE , A2 , "." , "-"'],
      explain: 'AP.0042.L becomes AP-0042-L.',
      tips: tipsFor('xl.substitute'),
    }),
    task({
      id: 'xl.u12.test.e2',
      skill: 'xl.value',
      sheet: orders,
      prompt: 'Turn the amount in B2 into a number, without the " kg". Use D2.',
      cell: 'D2',
      formula: '=VALUE(SUBSTITUTE(B2," kg",""))',
      uses: 'VALUE',
      hints: ['Take off " kg", then use VALUE.', 'VALUE , SUBSTITUTE , B2 , " kg" , ""'],
      explain: '6 kg becomes the number 6.',
      tips: tipsFor('xl.value'),
    }),
    predict({
      id: 'xl.u12.test.e3',
      skill: 'xl.find',
      sheet: table(['Code', 'Dot'], [['AP.0042.L']]),
      prompt: 'What will this formula in B2 show?',
      cell: 'B2',
      formula: '=FIND(".",A2)',
      options: ['3', '2', '8', '#VALUE!'],
      hints: ['FIND gives the position of the first match.', 'Count from 1.', 'A, P, then the dot.'],
      explain: 'The first dot is the 3rd character.',
      tips: tipsFor('xl.find'),
    }),
    task({
      id: 'xl.u12.test.e4',
      skill: 'xl.mid',
      sheet: items,
      prompt: 'Take the 4-digit number out of the code in A3. Use B3.',
      cell: 'B3',
      formula: '=MID(A3,4,4)',
      uses: 'MID',
      hints: ['It starts at the 4th character and is 4 long.', 'MID , A3 , 4 , 4'],
      explain: 'PR.0107.M gives 0107.',
      tips: tipsFor('xl.mid'),
    }),
    task({
      id: 'xl.u12.test.e5',
      skill: 'xl.textsplit',
      sheet: orders,
      prompt: 'Take the first name, after the comma, out of A2. Use C2.',
      cell: 'C2',
      formula: '=TEXTAFTER(A2,", ")',
      uses: 'TEXTAFTER',
      hints: ['What comes after the comma and the space.', 'TEXTAFTER , A2 , ", "'],
      explain: 'Lee, Ana gives Ana.',
      tips: tipsFor('xl.textsplit'),
    }),
    fix({
      id: 'xl.u12.test.e6',
      skill: 'xl.textsplit',
      sheet: items,
      prompt: 'B2 should show the size, L, after the last dot. Correct it.',
      cell: 'B2',
      broken: '=TEXTAFTER(A2,".")',
      formula: '=TEXTAFTER(A2,".",-1)',
      uses: 'TEXTAFTER',
      hints: ['It splits at the first dot. Count from the end.', 'TEXTAFTER , A2 , "." , - 1'],
      explain: 'With -1 it splits at the last dot, leaving L.',
      tips: tipsFor('xl.textsplit'),
    }),
    task({
      id: 'xl.u12.test.e7',
      skill: 'xl.textformat',
      sheet: board,
      prompt: 'Write the short name of the day in A2, like Mon, in C2.',
      cell: 'C2',
      formula: '=TEXT(A2,"ddd")',
      uses: 'TEXT',
      hints: ['"ddd" gives the short name.', 'TEXT , A2 , "ddd"'],
      explain: '20 Mar 2026 is a Friday: Fri.',
      tips: tipsFor('xl.textformat'),
    }),
    task({
      id: 'xl.u12.test.e8',
      skill: 'xl.find',
      sheet: orders,
      prompt: 'Where is the comma in A3? Use SEARCH or FIND, in C3.',
      cell: 'C3',
      formula: '=FIND(",",A3)',
      hints: ['What to find, then where to look.', 'FIND , "," , A3'],
      explain: 'C, o, x, then the comma: the 4th character.',
      tips: tipsFor('xl.find'),
    }),
  ],
};
