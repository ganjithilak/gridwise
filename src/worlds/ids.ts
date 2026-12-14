/**
 * The worlds a learner can study in. Each is a whole setting: its own place, its own character
 * by the fence and its own records in every lesson's sheet. The course, the skills and the
 * learner's tree are the same in all of them, so changing world never loses progress.
 */
export const WORLD_IDS = ['farm', 'build', 'books', 'brand', 'data'] as const;
export type WorldId = (typeof WORLD_IDS)[number];

export const isWorldId = (value: unknown): value is WorldId => (WORLD_IDS as readonly unknown[]).includes(value);
