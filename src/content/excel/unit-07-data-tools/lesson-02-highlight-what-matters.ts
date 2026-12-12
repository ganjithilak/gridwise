import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, table, tipsFrom } from '../build';
import { BASICS, tipsFor } from '../tips';

const HIGHLIGHT = 'xl.highlight';

const money = { numFmt: 'currency' as const };

/** The cool room's stock, and what each box sells for. */
const stock: SheetSpec = {
  ...table(
    ['Produce', 'Boxes', 'Price'],
    [
      ['Apples', 24, 4.5],
      ['Pears', 6, 5],
      ['Plums', 3, 7],
      ['Tomatoes', 15, 6],
      ['Carrots', 9, 3],
    ],
  ),
  formats: { 'A1:C1': { bold: true }, 'C2:C6': money },
};
/** The same stock with the low-stock rule already on it: three carrots boxes have just arrived. */
const stocked: SheetSpec = { ...stock, rules: [{ range: 'B2:B6', op: '<', value: '10', colour: 'red' }] };
/** What each picker brought in against today's 50 kg target. */
const pickers = table(['Picker', 'Kg'], [['Ana', 52], ['Ben', 47], ['Cy', 61], ['Dee', 49]]);
/** Which crop went into each bin. */
const binLog = table(['Bin', 'Crop'], [['Bin 1', 'Apples'], ['Bin 2', 'Pears'], ['Bin 3', 'Apples'], ['Bin 4', 'Plums'], ['Bin 5', 'Pears']]);
/** How many days each crop in the cool room has left. */
const coolRoom = table(['Crop', 'Days left'], [['Apples', 12], ['Pears', 2], ['Plums', 1], ['Tomatoes', 5], ['Carrots', 9]]);
/** Practice: the pickers' hours this week. */
const hours = table(['Picker', 'Hours'], [['Ana', 38], ['Ben', 42], ['Cy', 35], ['Dee', 44]]);
/** Practice: which route each order goes out on. */
const routes = table(['Customer', 'Route'], [['River Cafe', 'River'], ['Hill Market', 'Hill'], ['Bay Deli', 'Hill'], ['Town Grocer', 'River']]);

/** The cool rooms' temperatures this morning. Fruit keeps best at 5 °C or below. */
const rooms = table(['Room', '°C'], [['Cool 1', 3], ['Cool 2', 6], ['Cool 3', 2], ['Cool 4', 8]]);
/** This week's farm jobs. */
const jobs = table(['Job', 'Status'], [['Fence', 'Done'], ['Prune', 'To do'], ['Spray', 'Done'], ['Mow', 'To do'], ['Weed', 'Done']]);
/** The pickers' week against a 250 kg goal. */
const week = table(['Picker', 'Kg'], [['Ana', 260], ['Ben', 240], ['Cy', 310], ['Dee', 250]]);

const RULE_TIPS = [
  'A rule has three parts: a sign, a value and a colour.',
  'Red for a problem, amber for a warning, green for good.',
  'A rule colours cells. It never changes what is in them.',
  '> is more than. >= is more than or equal to.',
  'A rule on words matches the whole word, capitals aside.',
];

export const highlightWhatMatters: Lesson = {
  id: 'xl.u7.l2',
  title: 'Highlight What Matters',
  summary: 'Make low stock, missed targets and the right crops stand out with a colour rule.',
  recap: [
    'Highlight colours the cells that fit a rule, such as less than 10.',
    'The rule is live: change a number and the colour follows.',
    'Red for a problem, amber for a warning, green for good: a habit worth keeping.',
  ],
  newSkills: [HIGHLIGHT],
  hideKeys: ['=', '+', '-', '*', '/', '(', ')', ':', ',', '$', 'SUM'],
  exercises: [
    {
      id: 'xl.u7.l2.e1',
      type: 'demo',
      skill: HIGHLIGHT,
      sheet: stock,
      tools: ['highlight'],
      script: [
        { drag: 'B2:B6', say: 'Which stock is running low? Select the boxes.' },
        { tool: 'highlight', say: 'Highlight colours the cells that fit a rule.' },
        { choose: { field: 'op', value: '<' }, say: 'Cells that are less than...' },
        { key: '1', say: '...10.' },
        { key: '0' },
        { choose: { field: 'colour', value: 'red' }, say: 'Red, for a problem.' },
        { apply: true, say: 'Apply. Pears, Plums and Carrots light up.' },
      ],
      prompt: 'Your turn. Colour the prices over $5 green.',
      checks: [{ type: 'highlights', range: 'C2:C6', op: '>', value: '5', colour: 'green' }],
      hints: ['Select the Price cells first, then Highlight.', 'The rule is: greater than 5, in green.', 'Plums and Tomatoes should turn green. Pears, at exactly $5, should not.'],
      explain: 'Over $5 means more than 5, so the $5 pears stay plain. Plums and tomatoes are green.',
      tips: tipsFrom(RULE_TIPS, 0, 2),
      solution: [
        { drag: 'C2:C6', say: 'Select the prices.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '>' }, say: 'Greater than...' },
        { key: '5', say: '...5.' },
        { choose: { field: 'colour', value: 'green' }, say: 'Green.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e2',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: pickers,
      tools: ['highlight'],
      prompt: 'The target is 50 kg. Colour the kilograms of 50 or more green.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '>=', value: '50', colour: 'green' }],
      hints: ['50 itself counts, so the sign is not a plain >.', 'Select B2:B5, then the rule: >= 50, green.', 'Ana and Cy should turn green.'],
      explain: '>= means 50 or more, so a picker on exactly 50 kg would count as on target.',
      tips: [...tipsFrom(RULE_TIPS, 3, 1), BASICS.headings],
      solution: [
        { drag: 'B2:B5', say: 'Select the kilograms.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '>=' }, say: '50 or more.' },
        { key: '5' },
        { key: '0' },
        { choose: { field: 'colour', value: 'green' }, say: 'Green.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e3',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: binLog,
      tools: ['highlight'],
      prompt: 'The pears go to the cool room. Colour every Pears entry amber.',
      checks: [{ type: 'highlights', range: 'B2:B6', op: '=', value: 'Pears', colour: 'amber' }],
      hints: ['A rule can be about a word as well as a number.', 'Select the Crop cells, then the rule: equal to Pears, amber.', 'Bin 2 and Bin 5 should turn amber.'],
      explain: 'The = rule matches a word exactly, so only the Pears entries change colour.',
      tips: [...tipsFrom(RULE_TIPS, 4, 1), BASICS.labels],
      solution: [
        { drag: 'B2:B6', say: 'Select the crops.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '=' }, say: 'Equal to...' },
        { choose: { field: 'value', value: 'Pears' }, say: '...Pears.' },
        { choose: { field: 'colour', value: 'amber' }, say: 'Amber.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e4',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: stocked,
      prompt: 'Ten boxes of carrots have arrived. Change B6 from 9 to 19 and watch the red go.',
      checks: [{ type: 'cellValue', cell: 'B6', equals: 19 }],
      hints: ['Select B6 and type the new number.', 'Type 19, then Enter.', 'B6 should show 19, and it should no longer be red.'],
      explain: 'The rule is live. 19 is not less than 10, so the red went the moment you pressed Enter.',
      tips: [BASICS.tapTwice, tipsFrom(RULE_TIPS, 2, 1)[0]],
      solution: [
        { tap: 'B6', say: 'Select B6.' },
        { key: '1', say: 'Type 19.' },
        { key: '9' },
        { key: 'enter', say: 'Enter. The red goes.' },
      ],
    },
    choice({
      id: 'xl.u7.l2.e5',
      skill: HIGHLIGHT,
      sheet: { ...stocked, rows: 4, grid: stock.grid!.slice(0, 4) },
      prompt: 'Pears shows 6 in red. What has the rule changed?',
      options: ['Only how the cell looks', 'The number in the cell', 'The formula bar for that cell'],
      right: 0,
      hints: ['Look at the formula bar: what does B3 contain?', 'The 6 is still a 6.', 'A rule is about looks.'],
      explain: 'A rule changes only the look of a cell. The 6 is still a 6, and any formula that uses it still works.',
      tips: [BASICS.bar, BASICS.free],
    }),
    {
      id: 'xl.u7.l2.e6',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: coolRoom,
      tools: ['highlight'],
      prompt: 'The cool room. Colour anything with 3 days or fewer left red.',
      checks: [{ type: 'highlights', range: 'B2:B6', op: '<=', value: '3', colour: 'red' }],
      hints: ['3 itself counts, so the sign is <=.', 'Select B2:B6, then the rule: <= 3, red.', 'Pears and Plums should turn red.'],
      explain: 'Pears and plums have three days or fewer, so they go to the stall first.',
      tips: ['<= is less than or equal to.', BASICS.hint],
      solution: [
        { drag: 'B2:B6', say: 'Select the days.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '<=' }, say: '3 or fewer.' },
        { key: '3' },
        { choose: { field: 'colour', value: 'red' }, say: 'Red.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e7',
      type: 'grid-task',
      skill: HIGHLIGHT,
      apply: true,
      sheet: rooms,
      tools: ['highlight'],
      prompt: 'Fruit spoils above 5 °C. Colour any cool room warmer than that red.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '>', value: '5', colour: 'red' }],
      hints: ['Warmer than 5 means more than 5.', 'Select B2:B5, then the rule: > 5, red.', 'Cool 2 and Cool 4 should turn red.'],
      explain: 'Two rooms are too warm. Fix them and the red goes by itself.',
      tips: ['A rule turns a column of numbers into a warning light.', 'Choose the colour by how urgent it is.'],
      solution: [
        { drag: 'B2:B5', say: 'Select the temperatures.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '>' }, say: 'More than 5.' },
        { key: '5' },
        { choose: { field: 'colour', value: 'red' }, say: 'Red.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e8',
      type: 'grid-task',
      skill: HIGHLIGHT,
      apply: true,
      sheet: jobs,
      tools: ['highlight'],
      prompt: 'This week’s jobs. Colour every Done job green.',
      checks: [{ type: 'highlights', range: 'B2:B6', op: '=', value: 'Done', colour: 'green' }],
      hints: ['A rule on a word uses =.', 'Select B2:B6, then the rule: equal to Done, green.', 'Fence, Spray and Weed should turn green.'],
      explain: 'Three jobs done. When someone types Done next to Mow, it turns green too.',
      tips: ['Green ticks off what is finished at a glance.', 'The rule waits for new entries as well.'],
      solution: [
        { drag: 'B2:B6', say: 'Select the statuses.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '=' }, say: 'Equal to...' },
        { choose: { field: 'value', value: 'Done' }, say: '...Done.' },
        { choose: { field: 'colour', value: 'green' }, say: 'Green.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.e9',
      type: 'grid-task',
      skill: HIGHLIGHT,
      apply: true,
      sheet: week,
      tools: ['highlight'],
      prompt: 'The week’s goal is 250 kg. Colour anyone short of it amber.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '<', value: '250', colour: 'amber' }],
      hints: ['Short of 250 means less than 250. Exactly 250 is not short.', 'Select B2:B5, then the rule: < 250, amber.', 'Only Ben should turn amber.'],
      explain: 'Ben is 10 kg short. Dee, on exactly 250, met the goal, so < leaves her plain.',
      tips: ['Think about the edge: should exactly the goal be coloured?', 'Amber says “look at this”, not “alarm”.'],
      solution: [
        { drag: 'B2:B5', say: 'Select the kilograms.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '<' }, say: 'Less than 250.' },
        { key: '2' },
        { key: '5' },
        { key: '0' },
        { choose: { field: 'colour', value: 'amber' }, say: 'Amber.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
  practice: [
    {
      id: 'xl.u7.l2.p1',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: hours,
      tools: ['highlight'],
      prompt: 'Colour the hours over 40 amber: those pickers are owed a day off.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '>', value: '40', colour: 'amber' }],
      hints: ['Over 40 means more than 40.', 'Select B2:B5, then the rule: > 40, amber.', 'Ben and Dee should turn amber.'],
      explain: 'Ben and Dee are over 40 hours, so their cells are amber.',
      tips: tipsFor(HIGHLIGHT),
      solution: [
        { drag: 'B2:B5', say: 'Select the hours.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '>' }, say: 'More than 40.' },
        { key: '4' },
        { key: '0' },
        { choose: { field: 'colour', value: 'amber' }, say: 'Amber.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.p2',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: routes,
      tools: ['highlight'],
      prompt: 'Colour every Hill route entry green.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '=', value: 'Hill', colour: 'green' }],
      hints: ['A rule on words uses =.', 'Select B2:B5, then the rule: equal to Hill, green.', 'Hill Market and Bay Deli should turn green.'],
      explain: 'The = rule matched the word Hill, and only that word.',
      tips: ['A rule on words matches the whole word, capitals aside.', 'Select the cells first, then Highlight, then the rule.'],
      solution: [
        { drag: 'B2:B5', say: 'Select the routes.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '=' }, say: 'Equal to...' },
        { choose: { field: 'value', value: 'Hill' }, say: '...Hill.' },
        { choose: { field: 'colour', value: 'green' }, say: 'Green.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.p3',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: hours,
      tools: ['highlight'],
      prompt: 'Colour the hours under 36 red: that picker is short of a full week.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '<', value: '36', colour: 'red' }],
      hints: ['Under 36 means less than 36.', 'Select B2:B5, then the rule: < 36, red.', 'Only Cy should turn red.'],
      explain: 'Cy worked 35 hours, so only that cell is red.',
      tips: tipsFor(HIGHLIGHT),
      solution: [
        { drag: 'B2:B5', say: 'Select the hours.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '<' }, say: 'Less than 36.' },
        { key: '3' },
        { key: '6' },
        { choose: { field: 'colour', value: 'red' }, say: 'Red.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l2.p4',
      type: 'grid-task',
      skill: HIGHLIGHT,
      sheet: routes,
      tools: ['highlight'],
      prompt: 'Colour every River route entry amber.',
      checks: [{ type: 'highlights', range: 'B2:B5', op: '=', value: 'River', colour: 'amber' }],
      hints: ['A rule on words uses =.', 'Select B2:B5, then the rule: equal to River, amber.', 'River Cafe and Town Grocer should turn amber.'],
      explain: 'The = rule matched River and nothing else.',
      tips: tipsFor(HIGHLIGHT),
      solution: [
        { drag: 'B2:B5', say: 'Select the routes.' },
        { tool: 'highlight', say: 'Highlight.' },
        { choose: { field: 'op', value: '=' }, say: 'Equal to...' },
        { choose: { field: 'value', value: 'River' }, say: '...River.' },
        { choose: { field: 'colour', value: 'amber' }, say: 'Amber.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
};
