import type { Course } from '@/lessons/types';

import { EXTRA_BADGES, type BadgeInfo } from './engage';
import { STREAK_BADGES, streakBadge, unitBadge } from './path';

/** Every badge there is, in roughly the order they are earned: units, then streaks, then the rest. */
export function allBadges(course: Course): BadgeInfo[] {
  return [
    ...course.units.map((unit) => ({
      id: unitBadge(unit.id),
      name: unit.title,
      // Passing a unit's test earns its badge too (see badgesFor).
      how: unit.checkpoint ? `Finish every lesson in “${unit.title}”, or pass its test` : `Finish every lesson in “${unit.title}”`,
    })),
    ...STREAK_BADGES.map((days) => ({ id: streakBadge(days), name: `${days} days in a row`, how: `Learn something ${days} days running` })),
    ...EXTRA_BADGES,
  ];
}

/** A badge's name, for saying it has just been earned. */
export function badgeName(course: Course, id: string): string {
  const unit = course.units.find((u) => unitBadge(u.id) === id);
  if (unit) return `Unit finished: ${unit.title}`;
  return allBadges(course).find((badge) => badge.id === id)?.name ?? id;
}
