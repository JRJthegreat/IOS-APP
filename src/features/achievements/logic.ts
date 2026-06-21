import { bestStreak } from '@/features/habits/stats';
import { tierForHabit } from '@/features/habits/tiers';
import type { Habit } from '@/features/habits/types';

import { BADGES } from './catalog';
import type { BadgeContext, BadgeId } from './types';

/** Build the evaluation context from current habit + challenge state. */
export function buildContext(habits: Habit[], challengeDone: boolean): BadgeContext {
  const totalCheckIns = habits.reduce((n, h) => n + h.completedDates.length, 0);
  const bestStreakAll = habits.reduce((m, h) => Math.max(m, bestStreak(h.completedDates)), 0);
  const goldCount = habits.filter((h) => tierForHabit(h.completedDates).tier === 'gold').length;
  return { habits, totalCheckIns, bestStreakAll, goldCount, challengeDone };
}

/** Ids of every badge currently earned. */
export function evaluateEarned(ctx: BadgeContext): BadgeId[] {
  return BADGES.filter((b) => b.earned(ctx)).map((b) => b.id);
}
