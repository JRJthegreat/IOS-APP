import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { CHALLENGE_TARGET, type ChallengeStatus } from './types';

/**
 * The "show up 3 days" retention challenge. Forgiving by design: it counts
 * distinct calendar days with at least one completion (not a strict streak), so
 * a single missed day doesn't wipe progress — it just keeps you coming back.
 */
interface ChallengeState {
  status: ChallengeStatus;
  startKey: string | null;
  /** distinct YYYY-MM-DD days with a completion since the challenge began */
  days: string[];
  hasHydrated: boolean;
  start: (todayKey: string) => void;
  reset: () => void;
  /**
   * Record a completion on `dayKey`. Returns true only on the completion that
   * *just* finished the challenge, so the caller can fire the win celebration.
   */
  recordDay: (dayKey: string) => boolean;
}

export const useChallengeStore = create<ChallengeState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      startKey: null,
      days: [],
      hasHydrated: false,

      start: (todayKey) => set({ status: 'active', startKey: todayKey, days: [] }),
      reset: () => set({ status: 'idle', startKey: null, days: [] }),

      recordDay: (dayKey) => {
        const s = get();
        if (s.status !== 'active') return false;
        if (s.days.includes(dayKey)) return false;
        const days = [...s.days, dayKey];
        const done = days.length >= CHALLENGE_TARGET;
        set({ days, status: done ? 'done' : 'active' });
        return done;
      },
    }),
    {
      name: 'challenge-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ status: state.status, startKey: state.startKey, days: state.days }),
      onRehydrateStorage: () => () => {
        useChallengeStore.setState({ hasHydrated: true });
      },
    },
  ),
);
