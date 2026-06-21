import { create } from 'zustand';

import type { RewardEvent } from './types';

/**
 * Transient (not persisted) queue of reward moments. `current` is what the
 * overlay shows; finishing it pops the next queued event. Big moments can stack
 * (e.g. a completion that also crosses a tier *and* unlocks a badge).
 */
interface RewardState {
  current: RewardEvent | null;
  queue: RewardEvent[];
  /** enqueue one or more events in priority order */
  push: (events: RewardEvent | RewardEvent[]) => void;
  /** dismiss current and advance to the next queued event */
  next: () => void;
}

export const useRewardStore = create<RewardState>((set) => ({
  current: null,
  queue: [],
  push: (events) =>
    set((s) => {
      const list = Array.isArray(events) ? events : [events];
      if (list.length === 0) return s;
      if (s.current) return { queue: [...s.queue, ...list] };
      const [first, ...rest] = list;
      return { current: first, queue: [...s.queue, ...rest] };
    }),
  next: () =>
    set((s) => {
      const [head, ...rest] = s.queue;
      return { current: head ?? null, queue: rest };
    }),
}));
