import type { SheetSpec } from '@/engine';
import type { Lesson } from '@/lessons/types';

import { choice, table } from '../build';
import { BASICS, tipsFor } from '../tips';

const DROPDOWN = 'xl.dropdown';

/** The grading sheet on the stall's tablet: each bin gets a grade from the list in column C. */
const grading = table(['Bin', 'Grade', 'Grades'], [['Bin 1', null, 'Top'], ['Bin 2', null, 'Good'], ['Bin 3', null, 'Jam'], ['Bin 4']]);
/** The delivery sheet: who drives each order, from the list of drivers. */
const deliveries = table(['Order', 'Driver', 'Drivers'], [['Order 1', null, 'Ana'], ['Order 2', null, 'Ben'], ['Order 3', null, 'Dee'], ['Order 4']]);
/** The delivery sheet with its list already in place. */
const listed: SheetSpec = { ...deliveries, validations: [{ range: 'B2:B5', source: 'C2:C4' }] };
/** The stall's order form: every box is small, medium or large. */
const orderForm = table(['Item', 'Size', 'Sizes'], [['Apples', null, 'Small'], ['Pears', null, 'Medium'], ['Plums', null, 'Large'], ['Tomatoes'], ['Carrots']]);
/** Practice: which field each crop is planted in. */
const planting = table(['Crop', 'Field', 'Fields'], [['Apples', null, 'North'], ['Pears', null, 'River'], ['Plums', null, 'Hill'], ['Carrots']]);
/** Practice: the same planting sheet with its list made. */
const planted: SheetSpec = { ...planting, validations: [{ range: 'B2:B5', source: 'C2:C4' }] };

/** The grading sheet with its list made and the first two bins graded. */
const gradedList: SheetSpec = { ...grading, cells: { B2: 'Top', B3: 'Good' }, validations: [{ range: 'B2:B5', source: 'C2:C4' }] };
/** The evening gate check: each gate is shut, or not. */
const gates = table(['Gate', 'Shut?', 'Choices'], [['North', null, 'Yes'], ['River', null, 'No'], ['Hill']]);
/** The order form with its sizes list in place and Apples set. */
const sizedForm: SheetSpec = { ...orderForm, cells: { B2: 'Large' }, validations: [{ range: 'B2:B6', source: 'C2:C4' }] };
/** Practice: which picker works which orchard row. */
const roster = table(['Row', 'Picker', 'Pickers'], [['Row 1', null, 'Kim'], ['Row 2', null, 'Lee'], ['Row 3', null, 'Mo']]);

export const dropDownLists: Lesson = {
  id: 'xl.u7.l3',
  title: 'Drop-down Lists',
  summary: 'Stop the typos: give the grading sheet a list to choose from.',
  recap: [
    'A drop-down list lets only the entries on it into a cell.',
    'Select the cells, tap List, then tap the cells that hold the entries.',
    'Tap a cell twice to open its list. Typing an entry works too, if it matches.',
  ],
  newSkills: [DROPDOWN],
  hideKeys: ['=', '+', '-', '*', '/', '(', ')', ':', ',', '$', 'SUM'],
  exercises: [
    {
      id: 'xl.u7.l3.e1',
      type: 'demo',
      skill: DROPDOWN,
      sheet: grading,
      tools: ['validate'],
      script: [
        { drag: 'B2:B5', say: 'Grades get typed every which way. Select the Grade cells.' },
        { tool: 'validate', say: 'List: only these entries will be allowed in.' },
        { drag: 'C2:C4', say: 'Drag across the cells that hold the entries.' },
        { apply: true, say: 'Apply. Each Grade cell now has a list.' },
        { tap: 'B2', say: 'Select a cell with a list...' },
        { tap: 'B2', say: '...and tap it again to open the list.' },
        { choose: { field: 'item', value: 'Top' }, say: 'Top goes in. No typing, no typos.' },
      ],
      prompt: 'Your turn. Grade Bin 2 as Good, from its list.',
      checks: [{ type: 'cellValue', cell: 'B3', equals: 'Good' }],
      hints: ['B3 already has a list. Open it.', 'Tap B3, then tap it again, then Good.', 'B3 should show Good.'],
      explain: 'The list offers Top, Good and Jam, so a grade can only ever be one of those three.',
      tips: ['A cell with a list shows a small arrow when it is selected.', BASICS.enter],
      solution: [
        { tap: 'B3', say: 'Select B3.' },
        { tap: 'B3', say: 'Tap again to open its list.' },
        { choose: { field: 'item', value: 'Good' }, say: 'Good.' },
      ],
    },
    {
      id: 'xl.u7.l3.e2',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: deliveries,
      tools: ['validate'],
      prompt: 'Give the Driver cells, B2:B5, a list of the drivers in C2:C4.',
      checks: [{ type: 'listOffers', range: 'B2:B5', items: ['Ana', 'Ben', 'Dee'] }],
      hints: ['Select the cells that get the list first.', 'Select B2:B5, tap List, then drag across C2:C4.', 'Each Driver cell should offer Ana, Ben and Dee.'],
      explain: 'The list is drawn from C2:C4. Add a driver there and every list offers the new name.',
      tips: ['The list lives in ordinary cells, so you can edit it.', BASICS.free],
      solution: [
        { drag: 'B2:B5', say: 'Select the Driver cells.' },
        { tool: 'validate', say: 'Tap List.' },
        { drag: 'C2:C4', say: 'The entries are in C2:C4.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l3.e3',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: listed,
      prompt: 'Dee takes Order 3. Enter Dee in B4 from its list.',
      checks: [{ type: 'cellValue', cell: 'B4', equals: 'Dee' }],
      hints: ['Open the list on B4.', 'Tap B4, tap it again, then Dee.', 'B4 should show Dee.'],
      explain: 'Chosen from the list, the name is spelled the same way every time, so it can be counted and looked up.',
      tips: ['Typing the entry works too, as long as it matches the list.', BASICS.hint],
      solution: [
        { tap: 'B4', say: 'Select B4.' },
        { tap: 'B4', say: 'Tap again to open the list.' },
        { choose: { field: 'item', value: 'Dee' }, say: 'Dee.' },
      ],
    },
    {
      id: 'xl.u7.l3.e4',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: listed,
      prompt: 'Type ben into B2 and press Enter. It matches the list, so it goes in.',
      checks: [{ type: 'cellValue', cell: 'B2', equals: 'ben' }],
      hints: ['Typing works when the entry is on the list, whatever the capitals.', 'Select B2, type ben, Enter.', 'B2 should show ben.'],
      explain: 'The list accepted ben because it matches Ben, capitals aside. A name not on the list would be refused.',
      tips: ['A list is a check on what goes in, not a ban on typing.', BASICS.backspace],
      solution: [
        { tap: 'B2', say: 'Select B2.' },
        { chip: 'ben', say: 'Type ben.' },
        { key: 'enter', say: 'Enter. It matches, so it goes in.' },
      ],
      chips: ['ben'],
    },
    choice({
      id: 'xl.u7.l3.e5',
      skill: DROPDOWN,
      sheet: { ...listed, rows: 4, grid: deliveries.grid!.slice(0, 4) },
      prompt: 'You type Zed into B2, which lists Ana, Ben and Dee. What happens?',
      options: ['It is refused: only entries on the list go in', 'Zed is added to the list', 'It goes in, with a warning'],
      right: 0,
      hints: ['The list is a rule about what a cell may hold.', 'Zed is not on the list.', 'Refused.'],
      explain: 'A cell with a list refuses anything not on the list. That is how it stops typos.',
      tips: ['Lists keep data clean, so counts and lookups work.', BASICS.bar],
    }),
    {
      id: 'xl.u7.l3.e6',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: orderForm,
      tools: ['validate'],
      prompt: 'Give B2:B6 a list of the sizes in C2:C4, then set Apples to Large.',
      checks: [
        { type: 'listOffers', range: 'B2:B6', items: ['Small', 'Medium', 'Large'] },
        { type: 'cellValue', cell: 'B2', equals: 'Large' },
      ],
      hints: ['First the list, then use it.', 'Select B2:B6, tap List, drag C2:C4, Apply. Then open B2’s list.', 'B2 should show Large, and every Size cell should offer the three sizes.'],
      explain: 'The form now takes only Small, Medium or Large, and Apples is marked Large from the list.',
      tips: ['Make the list once. Every cell in the range gets it.', BASICS.labels],
      solution: [
        { drag: 'B2:B6', say: 'Select the Size cells.' },
        { tool: 'validate', say: 'Tap List.' },
        { drag: 'C2:C4', say: 'The sizes are in C2:C4.' },
        { apply: true, say: 'Apply.' },
        { tap: 'B2', say: 'Select B2...' },
        { tap: 'B2', say: '...and open its list.' },
        { choose: { field: 'item', value: 'Large' }, say: 'Large.' },
      ],
    },
    {
      id: 'xl.u7.l3.e7',
      type: 'grid-task',
      skill: DROPDOWN,
      apply: true,
      sheet: gradedList,
      prompt: 'Grade the last two bins from their lists: Bin 3 is Jam, Bin 4 is Top.',
      checks: [
        { type: 'cellValue', cell: 'B4', equals: 'Jam' },
        { type: 'cellValue', cell: 'B5', equals: 'Top' },
      ],
      hints: ['One list at a time: B4, then B5.', 'Tap B4 twice, choose Jam. Then tap B5 twice, choose Top.', 'B4 should show Jam and B5 should show Top.'],
      explain: 'Four bins, four grades, every one spelled the same way as the list.',
      tips: ['Each cell in the range has its own copy of the list.', 'Lists make long forms quick to fill.'],
      solution: [
        { tap: 'B4', say: 'Select B4.' },
        { tap: 'B4', say: 'Open its list.' },
        { choose: { field: 'item', value: 'Jam' }, say: 'Jam.' },
        { tap: 'B5', say: 'Now B5.' },
        { tap: 'B5', say: 'Open its list.' },
        { choose: { field: 'item', value: 'Top' }, say: 'Top.' },
      ],
    },
    {
      id: 'xl.u7.l3.e8',
      type: 'grid-task',
      skill: DROPDOWN,
      apply: true,
      sheet: gates,
      tools: ['validate'],
      prompt: 'Make the gate check a Yes or No list, then mark the North gate Yes.',
      checks: [
        { type: 'listOffers', range: 'B2:B4', items: ['Yes', 'No'] },
        { type: 'cellValue', cell: 'B2', equals: 'Yes' },
      ],
      hints: ['The list is B2:B4, drawn from C2:C3.', 'Select B2:B4, tap List, drag C2:C3, Apply. Then open B2’s list.', 'B2 should show Yes, and each gate should offer Yes and No.'],
      explain: 'A two-item list is the simplest check of all: no maybes, no typos.',
      tips: ['Yes and No lists suit checklists.', 'The list can be as short as two entries.'],
      solution: [
        { drag: 'B2:B4', say: 'Select the Shut? cells.' },
        { tool: 'validate', say: 'Tap List.' },
        { drag: 'C2:C3', say: 'The choices are in C2:C3.' },
        { apply: true, say: 'Apply.' },
        { tap: 'B2', say: 'Select B2...' },
        { tap: 'B2', say: '...and open its list.' },
        { choose: { field: 'item', value: 'Yes' }, say: 'Yes.' },
      ],
    },
    {
      id: 'xl.u7.l3.e9',
      type: 'grid-task',
      skill: DROPDOWN,
      apply: true,
      sheet: sizedForm,
      prompt: 'Finish the order form: Pears are Small and Plums are Medium.',
      checks: [
        { type: 'cellValue', cell: 'B3', equals: 'Small' },
        { type: 'cellValue', cell: 'B4', equals: 'Medium' },
      ],
      hints: ['Open each list in turn.', 'Tap B3 twice, choose Small. Then tap B4 twice, choose Medium.', 'B3 should show Small and B4 should show Medium.'],
      explain: 'Every size came from the list, so the packing shed can count them without surprises.',
      tips: ['Clean entries make COUNTIF and filters reliable later.', 'Check each row against what was asked.'],
      solution: [
        { tap: 'B3', say: 'Select B3.' },
        { tap: 'B3', say: 'Open its list.' },
        { choose: { field: 'item', value: 'Small' }, say: 'Small.' },
        { tap: 'B4', say: 'Now B4.' },
        { tap: 'B4', say: 'Open its list.' },
        { choose: { field: 'item', value: 'Medium' }, say: 'Medium.' },
      ],
    },
  ],
  practice: [
    {
      id: 'xl.u7.l3.p1',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: planting,
      tools: ['validate'],
      prompt: 'Give the Field cells, B2:B5, a list of the fields in C2:C4.',
      checks: [{ type: 'listOffers', range: 'B2:B5', items: ['North', 'River', 'Hill'] }],
      hints: ['Select the cells that get the list first.', 'Select B2:B5, tap List, then drag across C2:C4.', 'Each Field cell should offer North, River and Hill.'],
      explain: 'Every Field cell now offers the same three fields.',
      tips: tipsFor(DROPDOWN),
      solution: [
        { drag: 'B2:B5', say: 'Select the Field cells.' },
        { tool: 'validate', say: 'Tap List.' },
        { drag: 'C2:C4', say: 'The fields are in C2:C4.' },
        { apply: true, say: 'Apply.' },
      ],
    },
    {
      id: 'xl.u7.l3.p2',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: planted,
      prompt: 'The plums go in the Hill field. Enter Hill in B4 from its list.',
      checks: [{ type: 'cellValue', cell: 'B4', equals: 'Hill' }],
      hints: ['Open the list on B4.', 'Tap B4, tap it again, then Hill.', 'B4 should show Hill.'],
      explain: 'Hill went in from the list, spelled the same way as everywhere else.',
      tips: ['A cell with a list shows a small arrow when it is selected.', 'Tap a cell with a list twice to open the list.'],
      solution: [
        { tap: 'B4', say: 'Select B4.' },
        { tap: 'B4', say: 'Tap again to open the list.' },
        { choose: { field: 'item', value: 'Hill' }, say: 'Hill.' },
      ],
    },
    {
      id: 'xl.u7.l3.p3',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: planted,
      prompt: 'The apples are in the North field. Enter North in B2 from its list.',
      checks: [{ type: 'cellValue', cell: 'B2', equals: 'North' }],
      hints: ['Open the list on B2.', 'Tap B2, tap it again, then North.', 'B2 should show North.'],
      explain: 'North went in from the list.',
      tips: tipsFor(DROPDOWN),
      solution: [
        { tap: 'B2', say: 'Select B2.' },
        { tap: 'B2', say: 'Tap again to open the list.' },
        { choose: { field: 'item', value: 'North' }, say: 'North.' },
      ],
    },
    {
      id: 'xl.u7.l3.p4',
      type: 'grid-task',
      skill: DROPDOWN,
      sheet: roster,
      tools: ['validate'],
      prompt: 'Give the Picker cells, B2:B4, a list of the pickers in C2:C4.',
      checks: [{ type: 'listOffers', range: 'B2:B4', items: ['Kim', 'Lee', 'Mo'] }],
      hints: ['Select the cells that get the list first.', 'Select B2:B4, tap List, then drag across C2:C4.', 'Each Picker cell should offer Kim, Lee and Mo.'],
      explain: 'Every row of the roster now offers the same three pickers.',
      tips: tipsFor(DROPDOWN),
      solution: [
        { drag: 'B2:B4', say: 'Select the Picker cells.' },
        { tool: 'validate', say: 'Tap List.' },
        { drag: 'C2:C4', say: 'The pickers are in C2:C4.' },
        { apply: true, say: 'Apply.' },
      ],
    },
  ],
};
