import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Persisted reminder preference. Scheduling side effects live in the Settings
 * screen (which calls src/lib/notifications.ts) — this store stays pure data. */
interface SettingsState {
  remindersEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  hasHydrated: boolean;
  setRemindersEnabled: (enabled: boolean) => void;
  setReminderTime: (hour: number, minute: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      remindersEnabled: false,
      reminderHour: 19,
      reminderMinute: 0,
      hasHydrated: false,
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
      setReminderTime: (reminderHour, reminderMinute) => set({ reminderHour, reminderMinute }),
    }),
    {
      name: 'settings-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        remindersEnabled: s.remindersEnabled,
        reminderHour: s.reminderHour,
        reminderMinute: s.reminderMinute,
      }),
      onRehydrateStorage: () => () => {
        useSettingsStore.setState({ hasHydrated: true });
      },
    },
  ),
);
