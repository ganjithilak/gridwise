import { excelCourse } from '@/content/excel/course';
import type { Course } from '@/lessons/types';

import type { WorldId } from './ids';
import { reword, type Vocabulary } from './reword';
import { BUILD_WORDS } from './words/build';

/** Each world's vocabulary. The farm has none: its lessons are the master copy. */
export const VOCABULARY: Record<WorldId, Vocabulary | null> = {
  farm: null,
  build: BUILD_WORDS,
};

const made = new Map<WorldId, Course>();

/**
 * The course as it is told in a world. Lesson, exercise and skill IDs are the same in every
 * world, so progress, practice and badges carry over when the learner moves.
 */
export function courseFor(world: WorldId): Course {
  const known = made.get(world);
  if (known) return known;
  const vocabulary = VOCABULARY[world];
  const course = vocabulary ? { ...excelCourse, units: reword(excelCourse.units, vocabulary) } : excelCourse;
  made.set(world, course);
  return course;
}

/**
 * Anything made for the farm (a round of a game, say), told in a world. The numbers and the
 * formulas are untouched, so answers worked out before the retelling still hold after it.
 */
export function toldIn<T>(world: WorldId, value: T): T {
  const vocabulary = VOCABULARY[world];
  return vocabulary ? reword(value, vocabulary) : value;
}
