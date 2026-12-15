import type { Stage } from '@/lessons/types';

import type { WorldId } from './ids';

/**
 * The words for what grows in a world as the learner does. The farm grows a plant, from roots
 * to fruit. Every other world builds something of its own in the same four parts, so the
 * lesson map, the tour and the bottom bar never talk about a plant away from the farm.
 */
export interface GrowingWords {
  /** What it is, after "like a …". */
  thing: string;
  /** The lesson map under the ground: one word, for the bottom bar. At most 8 letters. */
  below: string;
  /** The four parts of the course, bottom to top. The first is the same word as `below`. */
  stages: Record<Stage, string>;
  /** A unit off the main path, as its tag on the map. */
  side: string;
  /** Said of a lesson that is not open yet. */
  locked: string;
  /** The tour's first stop. */
  tour: { title: string; words: string };
}

const tour = (thing: string, verb: string, [a, b, c, d]: [string, string, string, string]): GrowingWords['tour'] => ({
  title: `From ${a} to ${d}`,
  words: `You ${verb} your skills like ${thing}. First the ${a}: the spreadsheet itself. Then the ${b}: your first formulas. Then the ${c}: smarter formulas. Last the ${d}: real jobs, start to finish.`,
});

export const GROWING_WORDS: Record<WorldId, GrowingWords> = {
  farm: {
    thing: 'a plant',
    below: 'Roots',
    stages: { roots: 'Roots', trunk: 'Trunk', branches: 'Branches', fruit: 'Fruit' },
    side: 'SIDE ROOT',
    locked: 'Grow the roots before this one to reach it.',
    tour: { ...tour('a plant', 'grow', ['roots', 'trunk', 'branches', 'fruit']), title: 'From roots to fruits' },
  },
  build: {
    thing: 'a building',
    below: 'Footings',
    stages: { roots: 'Footings', trunk: 'Frame', branches: 'Floors', fruit: 'Roof' },
    side: 'SIDE JOB',
    locked: 'Finish the lessons before this one to reach it.',
    tour: tour('a building', 'build', ['footings', 'frame', 'floors', 'roof']),
  },
  books: {
    thing: 'savings',
    below: 'Vault',
    stages: { roots: 'Vault', trunk: 'Coins', branches: 'Stacks', fruit: 'Profit' },
    side: 'SIDE ACCOUNT',
    locked: 'Finish the lessons before this one to reach it.',
    tour: tour('savings', 'build', ['vault', 'coins', 'stacks', 'profit']),
  },
  brand: {
    thing: 'a billboard',
    below: 'Wiring',
    stages: { roots: 'Wiring', trunk: 'Post', branches: 'Board', fruit: 'Lights' },
    side: 'SIDE LINE',
    locked: 'Finish the lessons before this one to reach it.',
    tour: tour('a billboard', 'build', ['wiring', 'post', 'board', 'lights']),
  },
  data: {
    thing: 'a signal tower',
    below: 'Cables',
    stages: { roots: 'Cables', trunk: 'Mast', branches: 'Dishes', fruit: 'Signal' },
    side: 'SIDE LINE',
    locked: 'Finish the lessons before this one to reach it.',
    tour: tour('a signal tower', 'build', ['cables', 'mast', 'dishes', 'signal']),
  },
};
