import { dateKey, parseKey } from './date';

/**
 * Consecutive days completed up to today. If today isn't done yet, the streak
 * counts up to yesterday — so you don't "lose" the streak until a full day is missed.
 */
export function currentStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const cursor = new Date();
  if (!set.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (set.has(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Longest run of consecutive completed days, ever. */
export function bestStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  const sorted = [...completedDates].sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const next = parseKey(sorted[i - 1]);
    next.setDate(next.getDate() + 1);
    if (dateKey(next) === sorted[i]) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

/** Completion rate over the trailing `days` window, as 0..1. */
export function completionRate(completedDates: string[], days: number): number {
  if (days <= 0) return 0;
  const set = new Set(completedDates);
  const today = new Date();
  let hit = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (set.has(dateKey(d))) hit++;
  }
  return hit / days;
}
