import type { Habit } from '@/features/habits/types';

export type BadgeId =
  | 'first-step'
  | 'getting-going'
  | 'week-warrior'
  | 'fortnight'
  | 'monthly-master'
  | 'century'
  | 'unstoppable'
  | 'collector'
  | 'gold-standard'
  | 'challenge-champ';

/** Everything a badge predicate needs, computed once per evaluation. */
export interface BadgeContext {
  habits: Habit[];
  totalCheckIns: number;
  bestStreakAll: number;
  /** number of habits currently at the Gold tier */
  goldCount: number;
  challengeDone: boolean;
}

export interface BadgeDef {
  id: BadgeId;
  title: string;
  /** how you earn it — shown on locked badges */
  description: string;
  emoji: string;
  color: string;
  earned: (c: BadgeContext) => boolean;
  /** optional progress toward earning, for the locked state */
  progress?: (c: BadgeContext) => { current: number; target: number };
}

/** Persisted shape: badgeId → ISO date it was unlocked. */
export type UnlockedMap = Partial<Record<BadgeId, string>>;
