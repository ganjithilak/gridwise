import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, table, task, typing } from '../build';
import { BASICS, FORMULAS, tipsFor } from '../tips';

const COUNTA = 'xl.counta';

/** The pickers' sign-in sheet for the first half of the week. A blank means they were off. */
const signIn = table(
  ['Picker', 'Mon', 'Tue', 'Wed', 'Days'],
  [
    ['Ana', 'Yes', 'Yes', 'Yes'],
    ['Ben', 'Yes', null, 'Yes'],
    ['Cy', null, 'Yes', null],
    ['Dee', 'Yes', null, null],
  ],
);
/** Bins weighed at the shed. One label came off, so its weight was written down as Lost. */
const weighed = table(['Bin', 'Kg'], [['Bin 1', 20], ['Bin 2', 'Lost'], ['Bin 3', 18]], { footer: 'Count' });
/** This week's wholesale customers. */
const customers = table(['Customer', 'Kg'], [['River Cafe', 12], ['Hill Market', 30], ['Town Grocer', 8], ['Bay Deli', 15]], { footer: 'Customers' });
/** The day's pickers and the kilograms each has handed in so far. */
const handedIn = table(['Picker', 'Kg'], [['Ana', 120], ['Ben', null], ['Cy', 95], ['Dee', null]], { footer: 'Missing' });

/** Practice: who is on each job this week. Pruning has nobody yet. */
const jobs = table(['Job', 'Who'], [['Fencing', 'Ana'], ['Pruning', null], ['Mowing', 'Cy'], ['Spraying', 'Ben']], { footer: 'Filled' });
/** Practice: which days each helper came to the pie kitchen. */
const kitchen = table(
  ['Helper', 'Thu', 'Fri', 'Sat', 'Days'],
  [
    ['Mo', 'Yes', null, 'Yes'],
    ['Lin', 'Yes', 'Yes', 'Yes'],
  ],
);

/** Who is serving at the stall each morning. Tuesday has nobody yet. */
const stallDays: [string, string | null][] = [['Mon', 'Ana'], ['Tue', null], ['Wed', 'Ben'], ['Thu', 'Cy']];
/** Practice: the same jobs list, to find the jobs still open. */
const jobsOpen = table(['Job', 'Who'], [['Fencing', 'Ana'], ['Pruning', null], ['Mowing', 'Cy'], ['Spraying', 'Ben']], { footer: 'Open' });

export const countEveryEntry: Lesson = {
  id: 'xl.u5.l3',
  title: 'Count Every Entry',
  summary: 'Count the pickers’ sign-ins and find what is missing with COUNTA.',
  recap: [
    'COUNTA counts every cell that is not empty: text, numbers, anything.',
    'COUNT counts numbers only, so a column of names gives 0.',
    'Take one count from another to find what is missing.',
  ],
  newSkills: [COUNTA],
  hideKeys: ['$', 'SUM'],
  exercises: [
    demo({
      id: 'xl.u5.l3.e1',
      skill: COUNTA,
      sheet: signIn,
      script: typing('E2', '=COUNTA(B2:D2)', {
        says: [
          'How many days did each picker work? Select E2.',
          'COUNTA counts the cells that are not empty.',
          'From Monday...',
          '...to Wednesday.',
          'Enter. Ana signed in on all 3 days.',
        ],
      }),
      prompt: 'Your turn. How many days did Ben work? Count them in E3.',
      cell: 'E3',
      formula: '=COUNTA(B3:D3)',
      uses: 'COUNTA',
      hints: ['COUNTA over Ben’s three days.', 'COUNTA , B3 : D3'],
      explain: 'Ben signed in on Monday and Wednesday. COUNTA skips the empty Tuesday: 2.',
      tips: ['COUNTA counts text, numbers, anything but an empty cell.', 'A range can run along a row as well as down a column.'],
    }),
    task({
      id: 'xl.u5.l3.e2',
      skill: COUNTA,
      sheet: signIn,
      prompt: 'How many days did Dee work? Count them in E5.',
      cell: 'E5',
      formula: '=COUNTA(B5:D5)',
      uses: 'COUNTA',
      hints: ['The same count, on Dee’s row.', 'COUNTA , B5 : D5'],
      explain: 'Only Monday has an entry on Dee’s row, so COUNTA gives 1.',
      tips: ['The A in COUNTA stands for "all".', FORMULAS.range],
    }),
    predict({
      id: 'xl.u5.l3.e3',
      skill: COUNTA,
      sheet: weighed,
      prompt: 'This formula is in B5. What will it show?',
      cell: 'B5',
      formula: '=COUNT(B2:B4)',
      options: ['2', '3', '38', '0'],
      hints: ['COUNT is the older function, from First Formulas.', 'COUNT only counts numbers.', 'Lost is text, not a number.'],
      explain: 'COUNT skips Lost, because it is text. COUNTA would count it and give 3.',
      tips: ['COUNT and COUNTA differ only on text.', FORMULAS.shows],
    }),
    fix({
      id: 'xl.u5.l3.e4',
      skill: COUNTA,
      sheet: customers,
      prompt: 'B6 should count the customers, but it shows 0. Correct it.',
      cell: 'B6',
      broken: '=COUNT(A2:A5)',
      formula: '=COUNTA(A2:A5)',
      uses: 'COUNTA',
      hints: ['The names are text. Which count includes text?', 'Select B6 and type it again with COUNTA , A2 : A5'],
      explain: 'COUNT found no numbers among the names. COUNTA counts all 4 of them.',
      tips: ['A count of 0 over a full column is a clue: it may be text.', FORMULAS.check],
    }),
    choice({
      id: 'xl.u5.l3.e5',
      skill: COUNTA,
      prompt: 'Which function counts cells that hold text as well as numbers?',
      options: ['COUNTA', 'COUNT', 'SUM'],
      right: 0,
      hints: ['One of them only counts numbers.', 'One adds rather than counts.', 'The A stands for "all".'],
      explain: 'COUNTA counts every cell that is not empty. COUNT counts numbers only.',
      tips: ['COUNTA skips only cells that are truly empty.', BASICS.free],
    }),
    task({
      id: 'xl.u5.l3.e6',
      skill: COUNTA,
      sheet: handedIn,
      prompt: 'How many pickers have not handed in their kg yet? Work it out in B6.',
      cell: 'B6',
      formula: '=COUNTA(A2:A5)-COUNT(B2:B5)',
      uses: 'COUNTA',
      apply: true,
      hints: ['Count the names, then take away the weights that are in.', 'COUNTA , A2 : A5 , ) , - , COUNT , B2 : B5'],
      explain: '4 pickers, 2 weights in: 2 are still to come. It updates as each one arrives.',
      tips: ['One count can be taken away from another.', 'Names are text. Weights are numbers.'],
    }),
    task({
      id: 'xl.u5.l3.e7',
      skill: COUNTA,
      apply: true,
      sheet: weighed,
      prompt: 'How many bins were weighed, the lost label included? Count in B5.',
      cell: 'B5',
      formula: '=COUNTA(B2:B4)',
      uses: 'COUNTA',
      moreChips: ['COUNT'],
      hints: ['Lost is text. Which count includes text?', 'COUNTA , B2 : B4'],
      explain: 'COUNTA counts Lost too: 3 bins were weighed, even if one weight is unknown.',
      tips: ['Choose the count by what the cells hold.', 'Words like Lost or n/a still fill a cell.'],
    }),
    task({
      id: 'xl.u5.l3.e8',
      skill: COUNTA,
      apply: true,
      sheet: table(['Day', 'Stall'], stallDays, { footer: 'Staffed' }),
      prompt: 'The stall roster. How many mornings have someone on? Use B6.',
      cell: 'B6',
      formula: '=COUNTA(B2:B5)',
      uses: 'COUNTA',
      moreChips: ['COUNT'],
      hints: ['The names are text, so count with COUNTA.', 'COUNTA , B2 : B5'],
      explain: 'Three mornings have a name. Tuesday is empty, so COUNTA leaves it out.',
      tips: ['An empty cell is the only thing COUNTA skips.', 'A roster is a list to count, not to add.'],
    }),
    task({
      id: 'xl.u5.l3.e9',
      skill: COUNTA,
      apply: true,
      sheet: table(['Day', 'Stall'], stallDays, { footer: 'Gaps' }),
      prompt: 'How many mornings still need someone? Work it out in B6.',
      cell: 'B6',
      formula: '=COUNTA(A2:A5)-COUNTA(B2:B5)',
      uses: 'COUNTA',
      hints: ['Count the days, then take away the mornings that have a name.', 'COUNTA , A2 : A5 , ) , - , COUNTA , B2 : B5'],
      explain: '4 days, 3 names: 1 morning still needs someone. Fill it in and the gap goes to 0.',
      tips: ['All the rows, minus the filled ones, leaves the gaps.', 'A count that updates itself is a live to-do list.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u5.l3.p1',
      skill: COUNTA,
      sheet: jobs,
      prompt: 'How many jobs have somebody on them? Count them in B6.',
      cell: 'B6',
      formula: '=COUNTA(B2:B5)',
      uses: 'COUNTA',
      hints: ['The names are text, so count with COUNTA.', 'COUNTA , B2 : B5'],
      explain: 'Three jobs have a name. Pruning is empty, so COUNTA leaves it out.',
      tips: tipsFor(COUNTA),
    }),
    task({
      id: 'xl.u5.l3.p2',
      skill: COUNTA,
      sheet: kitchen,
      prompt: 'How many days did Mo help in the pie kitchen? Count them in E2.',
      cell: 'E2',
      formula: '=COUNTA(B2:D2)',
      uses: 'COUNTA',
      hints: ['Count the entries on Mo’s row.', 'COUNTA , B2 : D2'],
      explain: 'Mo came on Thursday and Saturday, so COUNTA gives 2.',
      tips: tipsFor(COUNTA),
    }),
    task({
      id: 'xl.u5.l3.p3',
      skill: COUNTA,
      sheet: kitchen,
      prompt: 'How many days did Lin help? Count them in E3.',
      cell: 'E3',
      formula: '=COUNTA(B3:D3)',
      uses: 'COUNTA',
      hints: ['Count the entries on Lin’s row.', 'COUNTA , B3 : D3'],
      explain: 'Lin came all three days, so COUNTA gives 3.',
      tips: tipsFor(COUNTA),
    }),
    task({
      id: 'xl.u5.l3.p4',
      skill: COUNTA,
      sheet: jobsOpen,
      prompt: 'How many jobs still have nobody on them? Work it out in B6.',
      cell: 'B6',
      formula: '=COUNTA(A2:A5)-COUNTA(B2:B5)',
      uses: 'COUNTA',
      hints: ['Count the jobs, then take away the ones with a name.', 'COUNTA , A2 : A5 , ) , - , COUNTA , B2 : B5'],
      explain: '4 jobs, 3 names: 1 job, pruning, is still open.',
      tips: tipsFor(COUNTA),
    }),
  ],
};
