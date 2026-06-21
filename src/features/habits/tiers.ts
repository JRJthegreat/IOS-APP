/**
 * Multi-tier habits: Bronze / Silver / Gold status derived purely from the
 * habit's *current streak* — no extra fields on the Habit model. Pure logic so
 * it stays unit-testable alongside date.ts / stats.ts.
 */
import { currentStreak } from './stats';

export type Tier = 'none' | 'bronze' | 'silver' | 'gold';

export interface TierStep {
  tier: Exclude<Tier, 'none'>;
  label: string;
  emoji: string;
  /** streak days required to reach this tier */
  days: number;
  color: string;
}

// Thresholds, ascending. Tune here and everything (cards, rewards, badges) follows.
export const TIER_STEPS: TierStep[] = [
  { tier: 'bronze', label: 'Bronze', emoji: '🥉', days: 3, color: '#CD7F32' },
  { tier: 'silver', label: 'Silver', emoji: '🥈', days: 14, color: '#9CA3AF' },
  { tier: 'gold', label: 'Gold', emoji: '🥇', days: 30, color: '#F59E0B' },
];

export interface TierStatus {
  tier: Tier;
  label: string;
  emoji: string | null;
  /** accent color for the *current* tier (neutral grey at 'none') */
  color: string;
  streak: number;
  /** the next step to unlock, or null when maxed out */
  next: TierStep | null;
  /** 0..1 progress from the current tier threshold toward the next step */
  progress: number;
  daysToNext: number;
}

/** Tier reached at a given streak length. */
export function tierFromStreak(streak: number): TierStatus {
  // Highest step whose threshold is met.
  let currentIdx = -1;
  for (let i = 0; i < TIER_STEPS.length; i++) {
    if (streak >= TIER_STEPS[i].days) currentIdx = i;
  }
  const current = currentIdx >= 0 ? TIER_STEPS[currentIdx] : null;
  const next = currentIdx + 1 < TIER_STEPS.length ? TIER_STEPS[currentIdx + 1] : null;

  const base = current ? current.days : 0;
  const target = next ? next.days : base;
  const span = target - base;
  const progress = next ? Math.min(1, Math.max(0, (streak - base) / span)) : 1;

  return {
    tier: current ? current.tier : 'none',
    label: current ? current.label : 'No tier yet',
    emoji: current ? current.emoji : null,
    color: current ? current.color : '#9CA3AF',
    streak,
    next,
    progress,
    daysToNext: next ? Math.max(0, next.days - streak) : 0,
  };
}

/** Convenience: tier for a habit's completion history. */
export function tierForHabit(completedDates: string[]): TierStatus {
  return tierFromStreak(currentStreak(completedDates));
}

/** Numeric rank for comparing two tiers (none < bronze < silver < gold). */
export function tierRank(tier: Tier): number {
  switch (tier) {
    case 'bronze':
      return 1;
    case 'silver':
      return 2;
    case 'gold':
      return 3;
    default:
      return 0;
  }
}
