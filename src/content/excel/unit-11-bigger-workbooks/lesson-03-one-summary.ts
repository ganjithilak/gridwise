import type { GridTaskExercise, Lesson } from '@/lessons/types';

import { demo, fix, task, typing, withCells } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { BARE_WEEKS, PRICES, WEEKS, workbook } from './sheets';

const ACROSS = 'xl.acrosssheets';
const FILL = 'xl.sheetfill';

/** The season so far: each crop over all three weeks. */
const season = workbook('Season', ['Crop', 'Total', 'Best', 'Average'], [['Apples'], ['Pears'], ['Plums']], BARE_WEEKS);

/** The whole season in one number. */
const grand = workbook('Season', ['Question', 'Answer'], [['All weeks'], ['Apples up']], WEEKS);

/** Takings for each crop, filled down from one formula. */
const takings = workbook('Money', ['Crop', 'Kg', 'Takings'], [['Apples', 12], ['Pears', 8], ['Plums', 10]], [PRICES], 'C');

const TOTAL = "='Week 1'!B2+'Week 2'!B2+'Week 3'!B2";
const BEST = "=MAX('Week 1'!B2,'Week 2'!B2,'Week 3'!B2)";
const AVERAGE = "=AVERAGE('Week 1'!B2,'Week 2'!B2,'Week 3'!B2)";

/** Write the first row, then fill it down: the formula moves down a row on every sheet at once. */
function filled(
  o: Pick<GridTaskExercise, 'id' | 'skill' | 'prompt' | 'explain' | 'tips' | 'sheet'> & { cell: string; formula: string; over: string; hints: [string, string]; chips?: string[]; apply?: boolean },
): GridTaskExercise {
  return {
    id: o.id,
    type: 'grid-task',
    skill: o.skill,
    sheet: o.sheet,
    tools: ['fill'],
    prompt: o.prompt,
    checks: [{ type: 'filledResults', range: o.over, reference: o.formula }],
    hints: [o.hints[0], o.hints[1], o.formula],
    explain: o.explain,
    tips: o.tips,
    solution: [...typing(o.cell, o.formula, { home: o.sheet.name }), { fill: o.over, say: `Now drag the corner down to ${o.over.split(':')[1]}.` }],
    ...(o.chips ? { chips: o.chips } : {}),
    ...(o.apply ? { apply: true } : {}),
  };
}

export const oneSummary: Lesson = {
  id: 'xl.u11.l3',
  title: 'One Summary',
  summary: 'Bring the same cell from every sheet together, and fill it down for every row.',
  recap: [
    'Point at the same cell on each sheet to bring a whole season together.',
    'Sheets laid out alike can share one formula.',
    'Fill it down, and every sheet’s reference moves down a row together.',
  ],
  newSkills: [ACROSS, FILL],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u11.l3.e1',
      skill: ACROSS,
      sheet: season,
      script: typing('B2', TOTAL, {
        home: 'Season',
        says: [
          'Apples over the whole season. Select B2.',
          'Start with =',
          'The Week 1 tab...',
          '...its apples, B2. Then +.',
          'The Week 2 tab...',
          '...its apples too. Then +.',
          'And the Week 3 tab...',
          '...and B2 once more.',
          'Enter. 40, 35 and 45: 120 apples.',
        ],
      }),
      prompt: 'Your turn. The pears over all three weeks, in B3.',
      cell: 'B3',
      formula: "='Week 1'!B3+'Week 2'!B3+'Week 3'!B3",
      hints: ['B3 on each week’s sheet, added together.', '= , Week 1 tab , B3 , + , Week 2 tab , B3 , + , Week 3 tab , B3'],
      explain: '25, 30 and 20: 75 pears.',
      tips: ['Tap a tab after each + to point at the next sheet.', 'The same cell on each sheet holds the same crop.'],
    }),
    task({
      id: 'xl.u11.l3.e2',
      skill: ACROSS,
      sheet: withCells(season, { B2: TOTAL }),
      prompt: 'And the plums, in B4.',
      cell: 'B4',
      formula: "='Week 1'!B4+'Week 2'!B4+'Week 3'!B4",
      hints: ['B4 on each week’s sheet, added together.', '= , Week 1 tab , B4 , + , Week 2 tab , B4 , + , Week 3 tab , B4'],
      explain: '15, 20 and 25: 60 plums.',
      tips: ['Lay out every sheet the same, and summaries are easy.', FORMULAS.tapCell],
    }),
    demo({
      id: 'xl.u11.l3.e3',
      skill: FILL,
      sheet: withCells(season, { B2: TOTAL }),
      tools: ['fill'],
      script: [
        { tap: 'B2', say: 'B2 adds up the apples from all three sheets.' },
        { fill: 'B2:B4', say: 'Fill it down to B4.' },
        { tap: 'B3', say: 'B3 reads B3 on every sheet: the pears, 75.' },
      ],
      prompt: 'Your turn. The best week for apples in C2, with MAX. Fill to C4.',
      cell: 'C2',
      formula: BEST,
      uses: 'MAX',
      hints: ['MAX of B2 on each sheet, then drag the corner down.', 'MAX , Week 1 tab , B2 , Week 2 tab , B2 , Week 3 tab , B2'],
      explain: 'Each row takes the best of its three weeks: 45 apples, 30 pears, 25 plums.',
      tips: ['A fill moves every reference, on every sheet.', 'One formula, written once, serves the whole column.'],
    }),
    filled({
      id: 'xl.u11.l3.e4',
      skill: FILL,
      sheet: season,
      cell: 'C2',
      formula: BEST,
      over: 'C2:C4',
      chips: ['MAX'],
      prompt: 'Write the apples’ best week in C2 with MAX, then fill down to C4.',
      hints: ['MAX of B2 on each week’s sheet. Then drag the corner.', 'MAX , Week 1 tab , B2 , Week 2 tab , B2 , Week 3 tab , B2'],
      explain: 'The best weeks: 45 apples, 30 pears and 25 plums.',
      tips: ['Commas between the parts, a tab before each one.', 'Drag the corner down once the first row is right.'],
    }),
    filled({
      id: 'xl.u11.l3.e5',
      skill: FILL,
      sheet: season,
      cell: 'D2',
      formula: AVERAGE,
      over: 'D2:D4',
      chips: ['AVERAGE'],
      prompt: 'Now the average week for each crop: write D2, then fill to D4.',
      hints: ['AVERAGE of B2 on each week’s sheet. Then drag the corner.', 'AVERAGE , Week 1 tab , B2 , Week 2 tab , B2 , Week 3 tab , B2'],
      explain: 'Apples average 40 a week, pears 25 and plums 20.',
      tips: ['AVERAGE takes cells from many sheets, split by commas.', 'Each row of the fill lines up with its crop.'],
    }),
    fix({
      id: 'xl.u11.l3.e6',
      skill: ACROSS,
      sheet: season,
      prompt: 'B2 counts week 2 twice and leaves out week 3. Correct it.',
      cell: 'B2',
      broken: "='Week 1'!B2+'Week 2'!B2+'Week 2'!B2",
      formula: TOTAL,
      hints: ['The last part should be on the Week 3 sheet.', '= , Week 1 tab , B2 , + , Week 2 tab , B2 , + , Week 3 tab , B2'],
      explain: 'With week 3 in place of the second week 2: 40, 35 and 45 make 120.',
      tips: ['Read the sheet names in a long formula one by one.', FORMULAS.check],
    }),
    task({
      id: 'xl.u11.l3.e7',
      skill: ACROSS,
      apply: true,
      sheet: grand,
      prompt: 'What did the whole season pick? Add the three weekly totals in B2.',
      cell: 'B2',
      formula: "='Week 1'!B5+'Week 2'!B5+'Week 3'!B5",
      hints: ['Each week’s total sits in B5 on its sheet.', '= , Week 1 tab , B5 , + , Week 2 tab , B5 , + , Week 3 tab , B5'],
      explain: '80, 85 and 90: 255 for the season.',
      tips: ['Totals on each sheet, then a total of totals.', 'The front sheet tells the story at a glance.'],
    }),
    task({
      id: 'xl.u11.l3.e8',
      skill: ACROSS,
      apply: true,
      sheet: grand,
      prompt: 'How many more apples in week 3 than in week 1? Use B3.',
      cell: 'B3',
      formula: "='Week 3'!B2-'Week 1'!B2",
      hints: ['Week 3’s apples take away week 1’s.', '= , Week 3 tab , B2 , - , Week 1 tab , B2'],
      explain: '45 take away 40: 5 more apples.',
      tips: ['Compare the same cell across two sheets.', 'A minus answer would mean fewer.'],
    }),
    filled({
      id: 'xl.u11.l3.e9',
      skill: FILL,
      apply: true,
      sheet: takings,
      cell: 'C2',
      formula: '=B2*Prices!B2',
      over: 'C2:C4',
      prompt: 'Multiply by the price on the Prices sheet: write C2, then fill to C4.',
      hints: ['The amount here times the price there. Then drag the corner.', '= , B2 , * , Prices tab , B2 . Then fill down.'],
      explain: '$48 of apples, $48 of pears and $50 of plums.',
      tips: ['The price list lines up with the rows, so a fill works.', 'If it didn’t, VLOOKUP would find each price.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u11.l3.p1',
      skill: ACROSS,
      sheet: season,
      prompt: 'Apples over all three weeks, in B2.',
      cell: 'B2',
      formula: TOTAL,
      hints: ['B2 on each week’s sheet, added together.', '= , Week 1 tab , B2 , + , Week 2 tab , B2 , + , Week 3 tab , B2'],
      explain: '40, 35 and 45: 120.',
      tips: tipsFor(ACROSS),
    }),
    task({
      id: 'xl.u11.l3.p2',
      skill: ACROSS,
      sheet: season,
      prompt: 'Pears over all three weeks, in B3.',
      cell: 'B3',
      formula: "='Week 1'!B3+'Week 2'!B3+'Week 3'!B3",
      hints: ['B3 on each week’s sheet, added together.', '= , Week 1 tab , B3 , + , Week 2 tab , B3 , + , Week 3 tab , B3'],
      explain: '25, 30 and 20: 75.',
      tips: tipsFor(ACROSS),
    }),
    task({
      id: 'xl.u11.l3.p3',
      skill: ACROSS,
      sheet: grand,
      prompt: 'Add the three weekly totals for the whole season, in B2.',
      cell: 'B2',
      formula: "='Week 1'!B5+'Week 2'!B5+'Week 3'!B5",
      hints: ['Each week’s total sits in B5.', '= , Week 1 tab , B5 , + , Week 2 tab , B5 , + , Week 3 tab , B5'],
      explain: '80, 85 and 90: 255.',
      tips: tipsFor(ACROSS),
    }),
    filled({
      id: 'xl.u11.l3.p4',
      skill: FILL,
      sheet: season,
      cell: 'B2',
      formula: TOTAL,
      over: 'B2:B4',
      prompt: 'Write the apples’ season total in B2, then fill down to B4.',
      hints: ['B2 on each sheet, added. Then drag the corner.', '= , Week 1 tab , B2 , + , Week 2 tab , B2 , + , Week 3 tab , B2'],
      explain: '120 apples, 75 pears and 60 plums.',
      tips: tipsFor(FILL),
    }),
    filled({
      id: 'xl.u11.l3.p5',
      skill: FILL,
      sheet: season,
      cell: 'C2',
      formula: BEST,
      over: 'C2:C4',
      chips: ['MAX'],
      prompt: 'The best week for each crop: write C2 with MAX, then fill to C4.',
      hints: ['MAX of B2 on each sheet. Then drag the corner.', 'MAX , Week 1 tab , B2 , Week 2 tab , B2 , Week 3 tab , B2'],
      explain: '45 apples, 30 pears and 25 plums.',
      tips: tipsFor(FILL),
    }),
    filled({
      id: 'xl.u11.l3.p6',
      skill: FILL,
      sheet: takings,
      cell: 'C2',
      formula: '=B2*Prices!B2',
      over: 'C2:C4',
      prompt: 'Kg times the price on the Prices sheet: write C2, then fill to C4.',
      hints: ['The amount here times the price there. Then drag the corner.', '= , B2 , * , Prices tab , B2 . Then fill down.'],
      explain: '$48, $48 and $50.',
      tips: tipsFor(FILL),
    }),
  ],
};
