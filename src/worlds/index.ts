import type { Course } from '@/lessons/types';
import { usePrefs } from '@/world/prefs';

import { courseFor } from './course';
import { type WorldId } from './ids';

export { WORLD_IDS, type WorldId } from './ids';
export { courseFor, toldIn } from './course';

export { WORLDS, type WorldInfo } from './catalogue';
export { GROWING_WORDS, type GrowingWords } from './growing';

/** The world the learner has chosen. */
export const useWorldId = (): WorldId => usePrefs((s) => s.world);

/** The course, told in the learner's world. Lesson and skill IDs are the same in every world. */
export const useCourse = (): Course => courseFor(useWorldId());

/** The same, for code that is not a component. */
export const currentCourse = (): Course => courseFor(usePrefs.getState().world);
