import { useEffect } from 'react';

import { newRewardId } from '@/features/rewards/id';
import { useRewardStore } from '@/features/rewards/store';
import type { RewardEvent } from '@/features/rewards/types';

import { HABIT_COLORS } from './colors';
import { durationStatus } from './duration';
import { useHabitsStore } from './store';

/**
 * Program completion is time-based (the window simply elapses), so there's no
 * action to hook. Instead, whenever habits are visible this scans for any
 * finite-duration habit whose window just finished and hasn't been celebrated,
 * stamps it (so it fires once), and queues a "Program complete!" reward. Mount
 * it on the Today screen; the reward overlay lives at the app root.
 */
export function useProgramWatch() {
  const habits = useHabitsStore((s) => s.habits);
  const hasHydrated = useHabitsStore((s) => s.hasHydrated);
  const markProgramDone = useHabitsStore((s) => s.markProgramDone);
  const push = useRewardStore((s) => s.push);

  useEffect(() => {
    if (!hasHydrated) return;

    const events: RewardEvent[] = [];
    for (const h of habits) {
      if (h.programDoneAt) continue;
      const status = durationStatus(h.createdAt, h.durationDays, h.completedDates);
      if (!status.active || !status.isComplete) continue;

      markProgramDone(h.id);
      const color = HABIT_COLORS[h.color];
      events.push({
        id: newRewardId(),
        kind: 'program',
        title: 'Program complete!',
        subtitle: `${h.name} · ${status.completed}/${status.durationDays} days done`,
        emoji: '🎉',
        color,
        intensity: 4,
        shareable: {
          headline: `Finished my ${status.durationDays}-day ${h.name} program!`,
          sub: `${status.completed}/${status.durationDays} days done 🔥`,
          emoji: '🎉',
          color,
        },
      });
    }
    if (events.length > 0) push(events);
  }, [habits, hasHydrated, markProgramDone, push]);
}
