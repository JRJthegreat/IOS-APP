import type { BadgeDef, BadgeId } from './types';

/**
 * Badge catalog. Each badge is a pure predicate over a BadgeContext, so the set
 * a user has earned is fully derived from habit data + challenge state — the
 * store only persists *when* each was first unlocked (for the unlock moment).
 */
export const BADGES: BadgeDef[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Complete a habit for the first time',
    emoji: '🌱',
    color: '#22C55E',
    earned: (c) => c.totalCheckIns >= 1,
  },
  {
    id: 'getting-going',
    title: 'Getting Going',
    description: 'Reach a 3-day streak',
    emoji: '🔥',
    color: '#F97316',
    earned: (c) => c.bestStreakAll >= 3,
    progress: (c) => ({ current: Math.min(c.bestStreakAll, 3), target: 3 }),
  },
  {
    id: 'week-warrior',
    title: '7-Day Warrior',
    description: 'Reach a 7-day streak',
    emoji: '🗡️',
    color: '#3B82F6',
    earned: (c) => c.bestStreakAll >= 7,
    progress: (c) => ({ current: Math.min(c.bestStreakAll, 7), target: 7 }),
  },
  {
    id: 'fortnight',
    title: 'Fortnight',
    description: 'Reach a 14-day streak',
    emoji: '🌗',
    color: '#8B5CF6',
    earned: (c) => c.bestStreakAll >= 14,
    progress: (c) => ({ current: Math.min(c.bestStreakAll, 14), target: 14 }),
  },
  {
    id: 'monthly-master',
    title: 'Monthly Master',
    description: 'Reach a 30-day streak',
    emoji: '👑',
    color: '#F59E0B',
    earned: (c) => c.bestStreakAll >= 30,
    progress: (c) => ({ current: Math.min(c.bestStreakAll, 30), target: 30 }),
  },
  {
    id: 'century',
    title: 'Century',
    description: 'Log 100 total check-ins',
    emoji: '💯',
    color: '#EF4444',
    earned: (c) => c.totalCheckIns >= 100,
    progress: (c) => ({ current: Math.min(c.totalCheckIns, 100), target: 100 }),
  },
  {
    id: 'unstoppable',
    title: 'Unstoppable',
    description: 'Log 500 total check-ins',
    emoji: '🚀',
    color: '#EC4899',
    earned: (c) => c.totalCheckIns >= 500,
    progress: (c) => ({ current: Math.min(c.totalCheckIns, 500), target: 500 }),
  },
  {
    id: 'collector',
    title: 'Collector',
    description: 'Track 5 habits at once',
    emoji: '🧺',
    color: '#06B6D4',
    earned: (c) => c.habits.length >= 5,
    progress: (c) => ({ current: Math.min(c.habits.length, 5), target: 5 }),
  },
  {
    id: 'gold-standard',
    title: 'Gold Standard',
    description: 'Take any habit to the Gold tier (30-day streak)',
    emoji: '🥇',
    color: '#F59E0B',
    earned: (c) => c.goldCount >= 1,
  },
  {
    id: 'challenge-champ',
    title: 'Challenge Champ',
    description: 'Finish the 3-day challenge',
    emoji: '🏆',
    color: '#FACC15',
    earned: (c) => c.challengeDone,
  },
];

export const BADGES_BY_ID: Record<BadgeId, BadgeDef> = BADGES.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<BadgeId, BadgeDef>,
);
