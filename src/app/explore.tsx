import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { HABIT_COLORS } from '@/features/habits/colors';
import { Heatmap } from '@/features/habits/components/heatmap';
import { durationStatus } from '@/features/habits/duration';
import { bestStreak, completionRate, currentStreak } from '@/features/habits/stats';
import { useHabitsStore } from '@/features/habits/store';
import { tierForHabit } from '@/features/habits/tiers';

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
          const rate = Math.round(completionRate(h.completedDates, 30) * 100);
          const tier = tierForHabit(h.completedDates);
          const duration = durationStatus(h.createdAt, h.durationDays, h.completedDates);
          return (
            <View key={h.id} className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
              <View className="flex-row items-center gap-3">
                <Text className="text-xl">{h.emoji}</Text>
                <Text className="flex-1 text-base font-semibold text-black dark:text-white">
                  {h.name}
                </Text>
                {tier.tier !== 'none' ? (
                  <View
                    className="rounded-full px-2 py-0.5"
                    style={{ backgroundColor: `${tier.color}22` }}>
                    <Text className="text-[11px] font-bold" style={{ color: tier.color }}>
                      {tier.emoji} {tier.label}
                    </Text>
                  </View>
                ) : null}
                <Text className="text-xs text-neutral-500">{rate}% · 30d</Text>
              </View>

              <View className="mt-3">
                <Heatmap completedDates={h.completedDates} color={color} weeks={10} />
              </View>

              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-xs text-neutral-500">
                  🔥 {currentStreak(h.completedDates)} day streak
                </Text>
                {tier.next ? (
                  <Text className="text-xs text-neutral-500">
                    {tier.daysToNext} to {tier.next.emoji} {tier.next.label}
                  </Text>
                ) : (
                  <Text className="text-xs text-neutral-500">Top tier 🏆</Text>
                )}
              </View>

              {duration.active ? (
                <Text className="mt-1 text-xs text-neutral-500">
                  {duration.isComplete
                    ? `✓ Completed · ${duration.completed}/${duration.durationDays} days`
                    : `📅 Day ${duration.dayNumber} of ${duration.durationDays}`}
                </Text>
              ) : null}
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
