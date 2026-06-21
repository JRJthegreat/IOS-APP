import { Alert, Pressable, Text, View } from 'react-native';

import { HABIT_COLORS } from '../colors';
import { lastNDays } from '../date';
import { currentStreak } from '../stats';
import type { Habit } from '../types';

const WEEK = 7;

export function HabitCard({
  habit,
  todayKey,
  onToggleDate,
  onDelete,
}: {
  habit: Habit;
  todayKey: string;
  onToggleDate: (key: string) => void;
  onDelete: () => void;
}) {
  const color = HABIT_COLORS[habit.color];
  const completed = new Set(habit.completedDates);
  const doneToday = completed.has(todayKey);
  const streak = currentStreak(habit.completedDates);
  const days = lastNDays(WEEK);

  const confirmDelete = () =>
    Alert.alert('Delete habit', `Remove "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  return (
    <View className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
      <View className="flex-row items-center gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${color}22` }}>
          <Text className="text-xl">{habit.emoji}</Text>
        </View>

        <Pressable className="flex-1" onLongPress={confirmDelete} hitSlop={4}>
          <Text className="text-base font-semibold text-black dark:text-white">{habit.name}</Text>
          <Text className="text-xs text-neutral-500">
            {streak > 0 ? `🔥 ${streak} day${streak > 1 ? 's' : ''}` : 'No streak yet — start today'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: doneToday }}
          accessibilityLabel={`Mark ${habit.name} done today`}
          hitSlop={8}
          onPress={() => onToggleDate(todayKey)}
          className="h-10 w-10 items-center justify-center rounded-full border-2"
          style={{ borderColor: color, backgroundColor: doneToday ? color : 'transparent' }}>
          {doneToday ? <Text className="text-base font-bold text-white">✓</Text> : null}
        </Pressable>
      </View>

      <View className="mt-4 flex-row justify-between">
        {days.map((d) => {
          const isDone = completed.has(d.key);
          return (
            <Pressable
              key={d.key}
              onPress={() => onToggleDate(d.key)}
              hitSlop={4}
              className="items-center gap-1">
              <Text className="text-[10px] text-neutral-400">{d.weekday}</Text>
              <View
                className="h-7 w-7 items-center justify-center rounded-full"
                style={{
                  backgroundColor: isDone ? color : 'transparent',
                  borderWidth: isDone ? 0 : 1.5,
                  borderColor: d.isToday ? color : '#9CA3AF55',
                }}>
                {isDone ? <Text className="text-[11px] text-white">✓</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
