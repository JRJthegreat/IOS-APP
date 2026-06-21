import { Pressable, Text, View } from 'react-native';

import type { BadgeDef } from '../types';

/**
 * One badge in the grid. Unlocked badges are full-color and tappable to share;
 * locked badges are muted and show how to earn them (+ a progress bar if the
 * badge defines progress).
 */
export function BadgeTile({
  def,
  earned,
  progress,
  onShare,
}: {
  def: BadgeDef;
  earned: boolean;
  progress?: { current: number; target: number };
  onShare?: () => void;
}) {
  const pct = progress ? Math.min(1, progress.current / progress.target) : 0;

  return (
    <Pressable
      disabled={!earned}
      onPress={onShare}
      accessibilityRole={earned ? 'button' : 'image'}
      accessibilityLabel={
        earned ? `${def.title}, unlocked. Tap to share.` : `${def.title}, locked. ${def.description}`
      }
      className="w-[48%] rounded-3xl p-4"
      style={{ backgroundColor: earned ? `${def.color}1A` : '#9CA3AF14' }}>
      <View className="flex-row items-center justify-between">
        <Text style={{ fontSize: 34, opacity: earned ? 1 : 0.35 }}>{def.emoji}</Text>
        {earned ? (
          <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${def.color}33` }}>
            <Text className="text-[10px] font-bold" style={{ color: def.color }}>
              Share
            </Text>
          </View>
        ) : (
          <Text className="text-base">🔒</Text>
        )}
      </View>

      <Text
        className={
          earned
            ? 'mt-3 text-sm font-bold text-black dark:text-white'
            : 'mt-3 text-sm font-bold text-neutral-500'
        }
        numberOfLines={1}>
        {def.title}
      </Text>
      <Text className="mt-0.5 text-[11px] text-neutral-500" numberOfLines={2}>
        {def.description}
      </Text>

      {!earned && progress ? (
        <View className="mt-2.5">
          <View className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-300/50 dark:bg-neutral-700">
            <View
              className="h-full rounded-full"
              style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: def.color }}
            />
          </View>
          <Text className="mt-1 text-[10px] text-neutral-500">
            {progress.current}/{progress.target}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
