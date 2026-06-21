import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useShareController } from '@/features/share/controller';

import { rewardHaptic } from '../haptics';
import { playChime } from '../sound';
import { useRewardStore } from '../store';
import type { RewardEvent } from '../types';
import { Confetti } from './confetti';

const AUTO_DISMISS_MS = 1700;

// NOTE: NativeWind `className` is unreliable on reanimated's Animated.View
// (a wrapped, non-core component), so Animated.View carries ONLY the animated
// transform via `style`; all visual styling lives on an inner plain <View>.

/** The big tap-to-dismiss card for tier-ups, badges, and challenge wins. */
function BigReward({ reward, onDismiss }: { reward: RewardEvent; onDismiss: () => void }) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);
  const requestShare = useShareController((s) => s.requestShare);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 180 });
    opacity.value = withSpring(1);
  }, [scale, opacity]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Pressable
      onPress={onDismiss}
      className="flex-1 items-center justify-center bg-black/60 px-8"
      accessibilityRole="button"
      accessibilityLabel="Dismiss reward">
      <Animated.View style={[cardStyle, { width: '100%', maxWidth: 384 }]}>
        <View className="items-center rounded-3xl bg-white p-7 dark:bg-neutral-900">
          <View
            className="mb-4 h-20 w-20 items-center justify-center rounded-full"
            style={{ backgroundColor: `${reward.color}22` }}>
            <Text className="text-5xl">{reward.emoji}</Text>
          </View>

          <Text className="text-center text-2xl font-extrabold text-black dark:text-white">
            {reward.title}
          </Text>
          {reward.subtitle ? (
            <Text className="mt-1 text-center text-base text-neutral-500">{reward.subtitle}</Text>
          ) : null}

          {typeof reward.streak === 'number' && reward.streak > 0 ? (
            <View
              className="mt-4 flex-row items-center gap-1 rounded-full px-4 py-1.5"
              style={{ backgroundColor: `${reward.color}22` }}>
              <Text className="text-base font-bold" style={{ color: reward.color }}>
                🔥 {reward.streak} day{reward.streak > 1 ? 's' : ''}
              </Text>
            </View>
          ) : null}

          {reward.progressLabel ? (
            <View className="mt-5 w-full">
              <View className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round((reward.progress ?? 0) * 100)}%`,
                    backgroundColor: reward.color,
                  }}
                />
              </View>
              <Text className="mt-1.5 text-center text-xs text-neutral-500">
                {reward.progressLabel}
              </Text>
            </View>
          ) : null}

          <View className="mt-6 w-full flex-row gap-3">
            {reward.shareable ? (
              <Pressable
                onPress={() => {
                  if (reward.shareable) requestShare(reward.shareable);
                  onDismiss();
                }}
                className="h-12 flex-1 flex-row items-center justify-center rounded-2xl bg-neutral-200 active:opacity-80 dark:bg-neutral-800">
                <Text className="text-base font-semibold text-black dark:text-white">Share</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={onDismiss}
              className="h-12 flex-1 flex-row items-center justify-center rounded-2xl bg-brand active:bg-brand-600">
              <Text className="text-base font-semibold text-white">Nice!</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

/** The light, non-blocking pop for an ordinary completion. */
function LightReward({ reward }: { reward: RewardEvent }) {
  const scale = useSharedValue(0.6);
  const translateY = useSharedValue(20);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 11, stiffness: 200 });
    translateY.value = withSpring(0);
  }, [scale, translateY]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <View pointerEvents="none" className="flex-1 items-center justify-center px-8">
      <Animated.View style={style}>
        <View className="flex-row items-center gap-2 rounded-full bg-white px-5 py-3 shadow-lg dark:bg-neutral-900">
          <Text className="text-2xl">{reward.emoji}</Text>
          <View>
            <Text className="text-base font-bold text-black dark:text-white">{reward.title}</Text>
            {typeof reward.streak === 'number' && reward.streak > 0 ? (
              <Text className="text-xs font-semibold" style={{ color: reward.color }}>
                🔥 {reward.streak} day{reward.streak > 1 ? 's' : ''}
                {reward.progressLabel ? ` · ${reward.progressLabel}` : ''}
              </Text>
            ) : null}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

/**
 * Single overlay mounted once at the app root. Plays haptics + a chime when a
 * reward appears, shows confetti, and renders either a light auto-dismissing pop
 * or a blocking celebration card. Keyed by reward id so animations replay.
 */
export function RewardOverlay() {
  const current = useRewardStore((s) => s.current);
  const next = useRewardStore((s) => s.next);
  const blocking = (current?.intensity ?? 0) >= 2;

  useEffect(() => {
    if (!current) return;
    rewardHaptic(current.intensity);
    playChime(current.intensity);
    if (current.intensity >= 2) return; // big rewards wait for the user
    const t = setTimeout(() => next(), AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [current, next]);

  if (!current) return null;

  return (
    <View
      // box-none lets background taps through for the light pop; the BigReward
      // backdrop captures taps itself.
      pointerEvents={blocking ? 'auto' : 'box-none'}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <Confetti key={`confetti-${current.id}`} intensity={current.intensity} />
      {blocking ? (
        <BigReward key={current.id} reward={current} onDismiss={next} />
      ) : (
        <LightReward key={current.id} reward={current} />
      )}
    </View>
  );
}
