import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { ChallengeBanner } from '@/features/challenge/components/challenge-banner';
import { AddHabitModal } from '@/features/habits/components/add-habit-modal';
import { HabitCard } from '@/features/habits/components/habit-card';
import { formatToday, todayKey } from '@/features/habits/date';
import { useHabitsStore } from '@/features/habits/store';
import { useProgramWatch } from '@/features/habits/use-program-watch';
import { useCelebrate } from '@/features/rewards/use-celebrate';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const habits = useHabitsStore((s) => s.habits);
  const hasHydrated = useHabitsStore((s) => s.hasHydrated);
  const addHabit = useHabitsStore((s) => s.addHabit);
  const removeHabit = useHabitsStore((s) => s.removeHabit);
  const celebrate = useCelebrate();
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  // Fires the "Program complete!" celebration when a habit's window elapses.
  useProgramWatch();

  const tKey = todayKey();
  const doneToday = habits.filter((h) => h.completedDates.includes(tKey)).length;

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-start justify-between px-5 pb-2 pt-2">
        <View>
          <Text className="text-3xl font-bold text-black dark:text-white">Today</Text>
          <Text className="text-sm text-neutral-500">{formatToday()}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
            className="h-11 w-11 items-center justify-center rounded-full bg-neutral-100 active:opacity-80 dark:bg-neutral-900">
            <Ionicons name="settings-outline" size={20} color="#9CA3AF" />
          </Pressable>
          <Pressable
            onPress={() => setModalOpen(true)}
            accessibilityLabel="Add habit"
            className="h-11 w-11 items-center justify-center rounded-full bg-brand active:opacity-80">
            <Text className="text-2xl leading-none text-white">+</Text>
          </Pressable>
        </View>
      </View>

      {habits.length > 0 ? (
        <Text className="px-5 pb-2 text-sm text-neutral-500">
          {doneToday} of {habits.length} done today
        </Text>
      ) : null}

      {!hasHydrated ? (
        <Text className="mt-20 text-center text-neutral-400">Loading…</Text>
      ) : (
        <FlatList
          data={habits}
          keyExtractor={(h) => h.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: Spacing.two,
            paddingBottom: BottomTabInset + Spacing.five,
            gap: Spacing.three,
          }}
          ListHeaderComponent={habits.length > 0 ? <ChallengeBanner /> : null}
          renderItem={({ item }) => (
            <HabitCard
              habit={item}
              todayKey={tKey}
              onToggleDate={(key) => celebrate(item.id, key)}
              onDelete={() => removeHabit(item.id)}
            />
          )}
          ListEmptyComponent={
            <View className="mt-24 items-center px-8">
              <Text className="text-5xl">🌱</Text>
              <Text className="mt-4 text-center text-lg font-semibold text-black dark:text-white">
                Build your first habit
              </Text>
              <Text className="mt-1 text-center text-sm text-neutral-500">
                Tap + to add a habit and start a streak. Everything is saved on your device.
              </Text>
            </View>
          }
        />
      )}

      <AddHabitModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={addHabit}
      />
    </View>
  );
}
