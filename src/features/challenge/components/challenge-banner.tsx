import { Pressable, Text, View } from 'react-native';

import { todayKey } from '@/features/habits/date';

import { useChallengeStore } from '../store';
import { CHALLENGE_TARGET } from '../types';

/**
 * Retention hook on the Today tab. Invites the user into a "show up 3 days"
 * challenge, then shows live progress. Finishing it unlocks the Challenge Champ
 * badge (see the achievements catalog) via the celebrate flow.
 */
export function ChallengeBanner() {
  const status = useChallengeStore((s) => s.status);
  const days = useChallengeStore((s) => s.days);
  const start = useChallengeStore((s) => s.start);
  const reset = useChallengeStore((s) => s.reset);

  if (status === 'idle') {
    return (
      <View className="mb-1 overflow-hidden rounded-3xl bg-brand p-5">
        <Text className="text-lg font-extrabold text-white">🔥 3-Day Challenge</Text>
        <Text className="mt-1 text-sm text-white/90">
          Show up 3 days and earn the 🏆 Challenge Champ badge.
        </Text>
        <Pressable
          onPress={() => start(todayKey())}
          accessibilityRole="button"
          className="mt-4 h-11 items-center justify-center rounded-2xl bg-white active:opacity-80">
          <Text className="text-base font-bold text-brand">Start the challenge</Text>
        </Pressable>
      </View>
    );
  }

  if (status === 'done') {
    return (
      <View className="mb-1 flex-row items-center gap-3 rounded-3xl bg-amber-100 p-5 dark:bg-amber-500/15">
        <Text className="text-3xl">🏆</Text>
        <View className="flex-1">
          <Text className="text-base font-extrabold text-amber-700 dark:text-amber-300">
            Challenge complete!
          </Text>
          <Text className="text-sm text-amber-700/80 dark:text-amber-200/80">
            You showed up 3 days. Go again?
          </Text>
        </View>
        <Pressable
          onPress={() => {
            reset();
            start(todayKey());
          }}
          accessibilityRole="button"
          className="h-10 items-center justify-center rounded-2xl bg-amber-500 px-4 active:opacity-80">
          <Text className="text-sm font-bold text-white">Restart</Text>
        </Pressable>
      </View>
    );
  }

  // active
  const loggedToday = days.includes(todayKey());
  const count = days.length;
  return (
    <View className="mb-1 rounded-3xl bg-neutral-100 p-5 dark:bg-neutral-900">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-extrabold text-black dark:text-white">🔥 3-Day Challenge</Text>
        <Text className="text-sm font-semibold text-neutral-500">
          Day {count}/{CHALLENGE_TARGET}
        </Text>
      </View>

      <View className="mt-3 flex-row gap-1.5">
        {Array.from({ length: CHALLENGE_TARGET }, (_, i) => (
          <View
            key={i}
            className="h-2.5 flex-1 rounded-full"
            style={{ backgroundColor: i < count ? '#208AEF' : '#9CA3AF33' }}
          />
        ))}
      </View>

      <Text className="mt-2.5 text-xs text-neutral-500">
        {loggedToday
          ? "Today's logged ✓ — keep the momentum going tomorrow."
          : 'Complete any habit today to log a day.'}
      </Text>
    </View>
  );
}
