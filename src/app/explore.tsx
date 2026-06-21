import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { HABIT_COLORS } from '@/features/habits/colors';
import { lastNDays } from '@/features/habits/date';
import { bestStreak, completionRate, currentStreak } from '@/features/habits/stats';
import { useHabitsStore } from '@/features/habits/store';

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-2xl bg-neutral-100 p-4 dark:bg-neutral-900">
      <Text className="text-2xl font-bold text-black dark:text-white">{value}</Text>
      <Text className="mt-0.5 text-xs text-neutral-500">{label}</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const habits = useHabitsStore((s) => s.habits);

  const totals = useMemo(() => {
    const checkIns = habits.reduce((n, h) => n + h.completedDates.length, 0);
    const best = habits.reduce((m, h) => Math.max(m, bestStreak(h.completedDates)), 0);
    return { checkIns, best };
  }, [habits]);

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
      <Text className="px-5 pb-3 pt-2 text-3xl font-bold text-black dark:text-white">Progress</Text>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: BottomTabInset + Spacing.five,
          gap: Spacing.three,
        }}>
        <View className="flex-row gap-3">
          <StatTile label="Habits" value={String(habits.length)} />
          <StatTile label="Check-ins" value={String(totals.checkIns)} />
          <StatTile label="Best streak" value={String(totals.best)} />
        </View>

        {habits.map((h) => {
          const color = HABIT_COLORS[h.color];
          const days = lastNDays(14);
          const completed = new Set(h.completedDates);
          const rate = Math.round(completionRate(h.completedDates, 30) * 100);
          return (
            <View key={h.id} className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
              <View className="flex-row items-center gap-3">
                <Text className="text-xl">{h.emoji}</Text>
                <Text className="flex-1 text-base font-semibold text-black dark:text-white">
                  {h.name}
                </Text>
                <Text className="text-xs text-neutral-500">{rate}% · 30d</Text>
              </View>
              <View className="mt-3 flex-row flex-wrap gap-1.5">
                {days.map((d) => (
                  <View
                    key={d.key}
                    className="h-6 w-6 rounded-md"
                    style={{ backgroundColor: completed.has(d.key) ? color : '#9CA3AF22' }}
                  />
                ))}
              </View>
              <Text className="mt-2 text-xs text-neutral-500">
                🔥 {currentStreak(h.completedDates)} day streak
              </Text>
            </View>
          );
        })}

        {habits.length === 0 ? (
          <Text className="mt-16 text-center text-neutral-400">
            Add habits on the Today tab to see your progress.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
