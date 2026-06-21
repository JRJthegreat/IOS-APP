import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { todayKey } from './date';
import type { Habit, NewHabitInput } from './types';

interface HabitsState {
  habits: Habit[];
  /** False until AsyncStorage has rehydrated — screens wait on this. */
  hasHydrated: boolean;
  addHabit: (input: NewHabitInput) => void;
  removeHabit: (id: string) => void;
  /** Toggle completion for a specific YYYY-MM-DD day. */
  toggleDate: (id: string, key: string) => void;
  toggleToday: (id: string) => void;
  /** Stamp a habit's program-complete celebration so it fires only once. */
  markProgramDone: (id: string) => void;
}

const newId = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

/**
 * Local-first store: state lives on-device via AsyncStorage (no backend yet).
 * Swap in Supabase later by syncing these actions through src/lib/supabase.ts.
 */
export const useHabitsStore = create<HabitsState>()(
  persist(
    (set, get) => ({
      habits: [],
      hasHydrated: false,

      addHabit: ({ name, emoji, color, durationDays }) =>
        set((s) => ({
          habits: [
            ...s.habits,
            {
              id: newId(),
              name: name.trim(),
              emoji,
              color,
              createdAt: new Date().toISOString(),
              completedDates: [],
              durationDays,
              programDoneAt: null,
            },
          ],
        })),

      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      markProgramDone: (id) =>
        set((s) => ({
          habits: s.habits.map((h) =>
            h.id === id ? { ...h, programDoneAt: new Date().toISOString() } : h,
          ),
        })),

      toggleDate: (id, key) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const done = h.completedDates.includes(key);
            return {
              ...h,
              completedDates: done
                ? h.completedDates.filter((d) => d !== key)
                : [...h.completedDates, key],
            };
          }),
        })),

      toggleToday: (id) => get().toggleDate(id, todayKey()),
    }),
    {
      name: 'habits-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist the data, not the transient hydration flag.
      partialize: (state) => ({ habits: state.habits }),
      onRehydrateStorage: () => () => {
        useHabitsStore.setState({ hasHydrated: true });
      },
    },
  ),
);
