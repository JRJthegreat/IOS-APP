import { useCallback } from 'react';

import { BADGES_BY_ID } from '@/features/achievements/catalog';
import { buildContext, evaluateEarned } from '@/features/achievements/logic';
import { useAchievementsStore } from '@/features/achievements/store';
import { useChallengeStore } from '@/features/challenge/store';
import { HABIT_COLORS } from '@/features/habits/colors';
import { currentStreak } from '@/features/habits/stats';
import { useHabitsStore } from '@/features/habits/store';
import { tierForHabit, tierFromStreak, tierRank } from '@/features/habits/tiers';

import { newRewardId } from './id';
import { useRewardStore } from './store';
import type { RewardEvent } from './types';

/**
 * The one entry point screens use to complete a habit. It performs the toggle
 * and, only on a *completion* (not an un-check), evaluates tier-ups, badge
 * unlocks, and challenge progress, then queues the matching reward moment(s).
 *
 * Priority when several things happen at once: badge unlock → challenge win →
 * tier-up → a plain completion pop. The reward queue plays them in order.
 */
export function useCelebrate() {
  const push = useRewardStore((s) => s.push);
  const syncAchievements = useAchievementsStore((s) => s.sync);
  const recordChallengeDay = useChallengeStore((s) => s.recordDay);

  return useCallback(
    (habitId: string, dateKeyStr: string) => {
      const before = useHabitsStore.getState().habits.find((h) => h.id === habitId);
      if (!before) return;
      const wasDone = before.completedDates.includes(dateKeyStr);

      useHabitsStore.getState().toggleDate(habitId, dateKeyStr);
      if (wasDone) return; // un-completing — no celebration

      const habitsAfter = useHabitsStore.getState().habits;
      const after = habitsAfter.find((h) => h.id === habitId);
      if (!after) return;

      // Tier-up?
      const beforeTier = tierFromStreak(currentStreak(before.completedDates)).tier;
      const afterStatus = tierForHabit(after.completedDates);
      const tieredUp = tierRank(afterStatus.tier) > tierRank(beforeTier);

      // Challenge progress (no-op until a challenge is active).
      const challengeJustWon = recordChallengeDay(dateKeyStr);
      const challengeDone = useChallengeStore.getState().status === 'done';

      // Badge unlocks, evaluated against the new state.
      const ctx = buildContext(habitsAfter, challengeDone);
      const newlyUnlocked = syncAchievements(evaluateEarned(ctx));

      const events: RewardEvent[] = [];

      for (const id of newlyUnlocked) {
        const def = BADGES_BY_ID[id];
        events.push({
          id: newRewardId(),
          kind: 'badge',
          title: def.title,
          subtitle: 'Achievement unlocked',
          emoji: def.emoji,
          color: def.color,
          intensity: 4,
          shareable: {
            headline: `Unlocked: ${def.title}`,
            sub: def.description,
            emoji: def.emoji,
            color: def.color,
          },
        });
      }

      if (challengeJustWon) {
        events.push({
          id: newRewardId(),
          kind: 'challenge',
          title: 'Challenge complete!',
          subtitle: 'You showed up 3 days 🔥',
          emoji: '🏆',
          color: '#FACC15',
          intensity: 4,
          shareable: {
            headline: 'Finished the 3-day challenge!',
            sub: 'Three days of showing up 🔥',
            emoji: '🏆',
            color: '#FACC15',
          },
        });
      }

      if (tieredUp && afterStatus.emoji) {
        events.push({
          id: newRewardId(),
          kind: 'tier',
          title: `${afterStatus.label} tier!`,
          subtitle: `${after.name} reached a ${afterStatus.streak}-day streak`,
          emoji: afterStatus.emoji,
          color: afterStatus.color,
          streak: afterStatus.streak,
          progress: afterStatus.progress,
          progressLabel: afterStatus.next
            ? `${afterStatus.daysToNext} days to ${afterStatus.next.emoji} ${afterStatus.next.label}`
            : 'Top tier reached 🏆',
          intensity: 3,
          shareable: {
            headline: `${afterStatus.label} tier on ${after.name}!`,
            sub: `${afterStatus.streak}-day streak 🔥`,
            emoji: afterStatus.emoji,
            color: afterStatus.color,
          },
        });
      }

      // Plain completion — only when nothing bigger fired.
      if (events.length === 0) {
        events.push({
          id: newRewardId(),
          kind: 'complete',
          title: 'Done!',
          emoji: after.emoji,
          color: HABIT_COLORS[after.color],
          streak: afterStatus.streak,
          progress: afterStatus.progress,
          progressLabel: afterStatus.next
            ? `${afterStatus.daysToNext} to ${afterStatus.next.emoji}`
            : undefined,
          intensity: 1,
        });
      }

      push(events);
    },
    [push, syncAchievements, recordChallengeDay],
  );
}
