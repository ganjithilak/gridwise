import type { Lesson } from '@/lessons/types';

import { choice, demo, fix, predict, task, typing, withCells } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { asking, FEED, HARVEST, HERD, ORDERS } from './sheets';

const MAXIFS = 'xl.maxifs';

const log = (...asks: string[]) => asking(['Crop', 'Picker', 'Kg'], HARVEST, asks, 'Kg');

/** The cool rooms' temperature log for the day. */
const rooms = (...asks: string[]) =>
  asking(
    ['Room', 'Time', 'Temp'],
    [
      ['Room 1', '6 am', 3],
      ['Room 2', '6 am', 5],
      ['Room 1', 'Noon', 4],
      ['Room 2', 'Noon', 7],
      ['Room 1', '6 pm', 2],
    ],
    asks,
    'Temp',
  );

/** What each supplier charges a bag. */
const prices = (...asks: string[]) =>
  asking(
    ['Feed', 'Supplier', 'Price'],
    [
      ['Hay', 'Grain Co', 12],
      ['Oats', 'Mill St', 9],
      ['Hay', 'Mill St', 11],
      ['Oats', 'Grain Co', 10],
      ['Hay', 'Bay Feed', 13],
    ],
    asks,
    'Price',
  );

const feed = (...asks: string[]) => asking(['Feed', 'Supplier', 'Bags'], FEED, asks, 'Bags');
const herd = (...asks: string[]) => asking(['Cow', 'Paddock', 'Litres'], HERD, asks, 'Litres');
const orders = (...asks: string[]) => asking(['Route', 'Customer', 'Boxes'], ORDERS, asks, 'Boxes');

export const bestAndWorst: Lesson = {
  id: 'xl.u8.l5',
  title: 'Best and Worst',
  summary: 'Find each picker’s biggest and smallest picking with MAXIFS and MINIFS.',
  recap: [
    'MAXIFS finds the biggest number on the rows that match every rule.',
    'MINIFS finds the smallest. Both put the cells to check first, like SUMIFS.',
    'With no match they show 0, so check a surprising 0 with COUNTIFS.',
  ],
  newSkills: [MAXIFS],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u8.l5.e1',
      skill: MAXIFS,
      sheet: log('Ana best', 'Ben best'),
      script: typing('E2', '=MAXIFS(C2:C6,B2:B6,"Ana")', {
        says: [
          'What was Ana’s biggest picking? Select E2.',
          'MAXIFS: MAX, but only where the rules match.',
          'The cells to check come first: the Kg...',
          '...to C6.',
          'Then the rule. Where to look: the pickers...',
          '...to B6.',
          'What to look for: Ana.',
          'Enter. Ana’s best was 55 kg.',
        ],
      }),
      prompt: 'Your turn. What was Ben’s biggest picking? Find it in E3.',
      cell: 'E3',
      formula: '=MAXIFS(C2:C6,B2:B6,"Ben")',
      uses: 'MAXIFS',
      hints: ['The Kg first, then the picker rule with Ben.', 'MAXIFS , Kg , pickers , "Ben"'],
      explain: 'Ben picked 30 and 60 kg. The bigger is 60.',
      tips: ['MAXIFS puts the cells to check first.', 'Each rule after that is a range and what to look for.'],
    }),
    task({
      id: 'xl.u8.l5.e2',
      skill: MAXIFS,
      sheet: withCells(log('Ana best', 'Ben best', 'Ana least'), { E2: '=MAXIFS(C2:C6,B2:B6,"Ana")', E3: '=MAXIFS(C2:C6,B2:B6,"Ben")' }),
      prompt: 'MINIFS finds the smallest. What was Ana’s smallest picking? Use E4.',
      cell: 'E4',
      formula: '=MINIFS(C2:C6,B2:B6,"Ana")',
      uses: 'MINIFS',
      hints: ['MINIFS is laid out just like MAXIFS.', 'MINIFS , Kg , pickers , "Ana"'],
      explain: 'Ana picked 40, 20 and 55 kg. The smallest is the 20 kg of plums.',
      tips: ['MIN and MINIFS find the smallest number.', 'Swap MAX for MIN and nothing else changes.'],
    }),
    predict({
      id: 'xl.u8.l5.e3',
      skill: MAXIFS,
      sheet: asking(['Crop', 'Picker', 'Kg'], HARVEST.slice(0, 4), ['Best figs'], 'Kg'),
      prompt: 'No figs were picked. What will this formula in E2 show?',
      cell: 'E2',
      formula: '=MAXIFS(C2:C5,A2:A5,"Figs")',
      options: ['0', '#N/A', '#DIV/0!', '60'],
      hints: ['Does any row match the rule?', 'MAXIFS does not show an error when nothing matches.', 'It shows a number instead.'],
      explain: 'Nothing matched, and MAXIFS shows 0 when nothing does. It is not an error.',
      tips: ['A count of matches can be 0. So can a MAXIFS.', FORMULAS.shows],
    }),
    choice({
      id: 'xl.u8.l5.e4',
      skill: MAXIFS,
      prompt: 'A MINIFS shows 0. What could that mean?',
      options: ['Nothing matched, or a match really was 0', 'The formula has a mistake in it', 'Every row matched'],
      right: 0,
      hints: ['What does MINIFS show when nothing matches?', 'And what if a matching row holds 0?', 'Both look the same.'],
      explain: 'Both give 0. COUNTIFS with the same rules tells them apart: 0 matches, or some.',
      tips: ['A 0 can mean two different things.', 'COUNTIFS shows how many rows matched.'],
    }),
    fix({
      id: 'xl.u8.l5.e5',
      skill: MAXIFS,
      sheet: log('Ana best'),
      prompt: 'E2 should show Ana’s biggest picking, but it shows Ben’s. Correct it.',
      cell: 'E2',
      broken: '=MAX(C2:C6)',
      formula: '=MAXIFS(C2:C6,B2:B6,"Ana")',
      uses: 'MAXIFS',
      hints: ['MAX looks at every row. It needs a rule.', 'Type it again: MAXIFS , Kg , pickers , "Ana"'],
      explain: 'MAX found the biggest of all, Ben’s 60. With Ana’s rule, MAXIFS finds her 55.',
      tips: ['MAX has no rules. MAXIFS does.', FORMULAS.check],
    }),
    task({
      id: 'xl.u8.l5.e6',
      skill: MAXIFS,
      sheet: log('Ana apples'),
      prompt: 'What was Ana’s smallest apple picking? Find it in E2.',
      cell: 'E2',
      formula: '=MINIFS(C2:C6,A2:A6,"Apples",B2:B6,"Ana")',
      uses: 'MINIFS',
      hints: ['The Kg first, then a crop rule and a picker rule.', 'MINIFS , Kg , crops , "Apples" , pickers , "Ana"'],
      explain: 'Ana picked apples twice, 40 and 55 kg. Her plums do not count, so the answer is 40.',
      tips: ['Two rules: crop and picker.', 'Every rule must hold on the row.'],
    }),
    task({
      id: 'xl.u8.l5.e7',
      skill: MAXIFS,
      apply: true,
      sheet: rooms('Room 2'),
      prompt: 'Did Room 2 get too warm today? Find its highest temperature in E2.',
      cell: 'E2',
      formula: '=MAXIFS(C2:C6,A2:A6,"Room 2")',
      uses: 'MAXIFS',
      hints: ['The temperatures first, then the room rule.', 'MAXIFS , temps , rooms , "Room 2"'],
      explain: 'Room 2 read 5 at 6 am and 7 at noon. Its highest was 7.',
      tips: ['A log of readings is just rows, like any record.', 'MAXIFS answers “what was the worst?”'],
    }),
    task({
      id: 'xl.u8.l5.e8',
      skill: MAXIFS,
      apply: true,
      sheet: prices('Cheap hay'),
      prompt: 'Which hay price is cheapest? Find it in E2.',
      cell: 'E2',
      formula: '=MINIFS(C2:C6,A2:A6,"Hay")',
      uses: 'MINIFS',
      hints: ['The prices first, then the feed rule.', 'MINIFS , prices , feed , "Hay"'],
      explain: 'Hay costs 12, 11 and 13 a bag. Mill St’s 11 is the cheapest.',
      tips: ['Cheapest is the smallest price, so MINIFS.', 'Look in the feed column for the rule.'],
    }),
    task({
      id: 'xl.u8.l5.e9',
      skill: MAXIFS,
      apply: true,
      sheet: log('Spread'),
      prompt: 'How far apart were the biggest and smallest apple pickings? Use E2.',
      cell: 'E2',
      formula: '=MAXIFS(C2:C6,A2:A6,"Apples")-MINIFS(C2:C6,A2:A6,"Apples")',
      uses: 'MAXIFS',
      hints: ['The biggest apple picking, minus the smallest.', 'MAXIFS , Kg , crops , "Apples" , ) , - , MINIFS , Kg , crops , "Apples"'],
      explain: 'The biggest was 60 kg and the smallest 40, so they were 20 kg apart.',
      tips: ['Two functions can sit on either side of a minus.', 'Close the first bracket before the minus.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u8.l5.p1',
      skill: MAXIFS,
      sheet: feed('Big hay'),
      prompt: 'What was the biggest hay delivery, in bags? Find it in E2.',
      cell: 'E2',
      formula: '=MAXIFS(C2:C6,A2:A6,"Hay")',
      uses: 'MAXIFS',
      hints: ['The bags first, then the feed rule.', 'MAXIFS , bags , feed , "Hay"'],
      explain: 'Hay came in 20, 8 and 25 bags. The biggest was 25.',
      tips: tipsFor(MAXIFS),
    }),
    task({
      id: 'xl.u8.l5.p2',
      skill: MAXIFS,
      sheet: herd('Low North'),
      prompt: 'What is the least milk a North cow gave? Find it in E2.',
      cell: 'E2',
      formula: '=MINIFS(C2:C6,B2:B6,"North")',
      uses: 'MINIFS',
      hints: ['The litres first, then the paddock rule.', 'MINIFS , litres , paddocks , "North"'],
      explain: 'North gave 24, 18 and 30 litres. Rosie’s 18 is the least.',
      tips: tipsFor(MAXIFS),
    }),
    task({
      id: 'xl.u8.l5.p3',
      skill: MAXIFS,
      sheet: orders('Big North'),
      prompt: 'What was the biggest North order, in boxes? Find it in E2.',
      cell: 'E2',
      formula: '=MAXIFS(C2:C6,A2:A6,"North")',
      uses: 'MAXIFS',
      hints: ['The boxes first, then the route rule.', 'MAXIFS , boxes , routes , "North"'],
      explain: 'North orders were 12, 15 and 6 boxes. The biggest was 15.',
      tips: tipsFor(MAXIFS),
    }),
    task({
      id: 'xl.u8.l5.p4',
      skill: MAXIFS,
      sheet: feed('Small Grain'),
      prompt: 'What was Grain Co’s smallest delivery, in bags? Find it in E2.',
      cell: 'E2',
      formula: '=MINIFS(C2:C6,B2:B6,"Grain Co")',
      uses: 'MINIFS',
      hints: ['The bags first, then the supplier rule.', 'MINIFS , bags , suppliers , "Grain Co"'],
      explain: 'Grain Co brought 20, 15 and 25 bags. The smallest was 15.',
      tips: tipsFor(MAXIFS),
    }),
  ],
};
