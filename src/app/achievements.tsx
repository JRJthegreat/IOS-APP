import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { BADGES } from '@/features/achievements/catalog';
import { BadgeTile } from '@/features/achievements/components/badge-tile';
import { buildContext } from '@/features/achievements/logic';
import { useAchievementsStore } from '@/features/achievements/store';
import { useChallengeStore } from '@/features/challenge/store';
import { HABIT_COLORS } from '@/features/habits/colors';
import { bestStreak } from '@/features/habits/stats';
import { useHabitsStore } from '@/features/habits/store';
import { tierForHabit } from '@/features/habits/tiers';
import { useShareController } from '@/features/share/controller';

export default function AchievementsScreen() {
  const insets = useSafeAreaInsets();
  const habits = useHabitsStore((s) => s.habits);
  const unlocked = useAchievementsStore((s) => s.unlocked);
  const challengeDone = useChallengeStore((s) => s.status === 'done');
  const requestShare = useShareController((s) => s.requestShare);

  const ctx = useMemo(() => buildContext(habits, challengeDone), [habits, challengeDone]);

  const badges = useMemo(
    () =>
      BADGES.map((def) => ({
        def,
        earned: Boolean(unlocked[def.id]) || def.earned(ctx),
        progress: def.progress?.(ctx),
      })),
    [unlocked, ctx],
  );
  const earnedCount = badges.filter((b) => b.earned).length;

  const best = useMemo(
    () => habits.reduce((m, h) => Math.max(m, bestStreak(h.completedDates)), 0),
    [habits],
  );

  const shareProgress = () =>
    requestShare({
      headline: best > 0 ? `🔥 ${best}-day best streak` : 'Building my habits',
      sub: `${ctx.totalCheckIns} check-in${ctx.totalCheckIns === 1 ? '' : 's'} · ${earnedCount} badge${earnedCount === 1 ? '' : 's'} earned`,
      emoji: '🏅',
      color: '#208AEF',
    });

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-end justify-between px-5 pb-3 pt-2">
        <View>
          <Text className="text-3xl font-bold text-black dark:text-white">Achievements</Text>
          <Text className="text-sm text-neutral-500">
            {earnedCount} of {BADGES.length} unlocked
          </Text>
        </View>
        <Pressable
          onPress={shareProgress}
          accessibilityRole="button"
          className="h-10 items-center justify-center rounded-full bg-brand px-4 active:bg-brand-600">
          <Text className="text-sm font-bold text-white">Share</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: BottomTabInset + Spacing.five,
          gap: Spacing.three,
        }}>
        {habits.length > 0 ? (
          <View className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
            <Text className="mb-3 text-xs font-medium uppercase text-neutral-500">Habit tiers</Text>
            <View className="gap-3">
              {habits.map((h) => {
                const tier = tierForHabit(h.completedDates);
                return (
                  <View key={h.id} className="flex-row items-center gap-3">
                    <Text className="text-lg">{h.emoji}</Text>
                    <View className="flex-1">
                      <Text
                        className="text-sm font-semibold text-black dark:text-white"
                        numberOfLines={1}>
                        {h.name}
                      </Text>
                      <View className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-300/50 dark:bg-neutral-700">
                        <View
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round(tier.progress * 100)}%`,
                            backgroundColor: HABIT_COLORS[h.color],
                          }}
                        />
                      </View>
                    </View>
                    <Text
                      className="text-xs font-bold"
                      style={{ color: tier.tier === 'none' ? '#9CA3AF' : tier.color }}>
                      {tier.tier === 'none' ? 'No tier' : `${tier.emoji} ${tier.label}`}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        <View className="flex-row flex-wrap justify-between gap-y-3">
          {badges.map(({ def, earned, progress }) => (
            <BadgeTile
              key={def.id}
              def={def}
              earned={earned}
              progress={progress}
              onShare={() =>
                requestShare({
                  headline: `Unlocked: ${def.title}`,
                  sub: def.description,
                  emoji: def.emoji,
                  color: def.color,
                })
              }
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
