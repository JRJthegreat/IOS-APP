import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BadgeId, UnlockedMap } from './types';

interface AchievementsState {
  /** badgeId → ISO date first unlocked */
  unlocked: UnlockedMap;
  hasHydrated: boolean;
  /**
   * Reconcile the set of currently-earned badge ids with what's persisted.
   * Stamps newly-earned badges with an unlock date and returns just those new
   * ids so the caller can fire an unlock celebration.
   */
  sync: (earnedIds: BadgeId[]) => BadgeId[];
}

export const useAchievementsStore = create<AchievementsState>()(
  persist(
    (set, get) => ({
      unlocked: {},
      hasHydrated: false,

      sync: (earnedIds) => {
        const { unlocked } = get();
        const fresh = earnedIds.filter((id) => !unlocked[id]);
        if (fresh.length === 0) return [];
        const stamp = new Date().toISOString();
        const nextUnlocked: UnlockedMap = { ...unlocked };
        for (const id of fresh) nextUnlocked[id] = stamp;
        set({ unlocked: nextUnlocked });
        return fresh;
      },
    }),
    {
      name: 'achievements-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ unlocked: state.unlocked }),
      onRehydrateStorage: () => () => {
        useAchievementsStore.setState({ hasHydrated: true });
      },
    },
  ),
);
