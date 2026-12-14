import { excelCourse } from '@/content/excel/course';
import type { Course, Unit } from '@/lessons/types';

import type { WorldId } from './ids';
import { reword, vocabularyFor, type Vocabulary } from './reword';
import { BOOKS_WORDS } from './words/books';
import { BRAND_WORDS } from './words/brand';
import { DATA_WORDS } from './words/data';
import { BUILD_WORDS } from './words/build';

/** Each world's vocabulary. The farm has none: its lessons are the master copy. */
export const VOCABULARY: Record<WorldId, Vocabulary | null> = {
  farm: null,
  build: BUILD_WORDS,
  books: BOOKS_WORDS,
  brand: BRAND_WORDS,
  data: DATA_WORDS,
};

const made = new Map<WorldId, Course>();

/** A unit retold: each lesson and the checkpoint with any words of their own. */
function retell(unit: Unit, vocabulary: Vocabulary): Unit {
  const { lessons, checkpoint, ...rest } = unit;
  return {
    ...reword(rest, vocabulary),
    lessons: lessons.map((lesson) => reword(lesson, vocabularyFor(vocabulary, lesson.id))),
    ...(checkpoint ? { checkpoint: reword(checkpoint, vocabularyFor(vocabulary, checkpoint.id)) } : {}),
  };
}

/**
 * The course as it is told in a world. Lesson, exercise and skill IDs are the same in every
 * world, so progress, practice and badges carry over when the learner moves.
 */
export function courseFor(world: WorldId): Course {
  const known = made.get(world);
  if (known) return known;
  const vocabulary = VOCABULARY[world];
  const course = vocabulary ? { ...excelCourse, units: excelCourse.units.map((unit) => retell(unit, vocabulary)) } : excelCourse;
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
