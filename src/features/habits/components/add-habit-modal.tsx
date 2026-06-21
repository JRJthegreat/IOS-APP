import { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';

import { HABIT_COLORS, HABIT_COLOR_KEYS, HABIT_EMOJIS } from '../colors';
import { DURATION_PRESETS } from '../duration';
import type { HabitColor, NewHabitInput } from '../types';

export function AddHabitModal({
  visible,
  onClose,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (input: NewHabitInput) => void;
}) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(HABIT_EMOJIS[0]);
  const [color, setColor] = useState<HabitColor>('blue');
  // null = ongoing (no end). Default to a 21-day window.
  const [durationDays, setDurationDays] = useState<number | null>(21);

  const reset = () => {
    setName('');
    setEmoji(HABIT_EMOJIS[0]);
    setColor('blue');
    setDurationDays(21);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate({ name: trimmed, emoji, color, durationDays });
    close();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable className="flex-1 justify-end bg-black/40" onPress={close}>
        {/* Sheet — its own Pressable so taps inside don't close the modal. */}
        <Pressable className="rounded-t-3xl bg-white p-6 dark:bg-neutral-950" onPress={() => {}}>
          <View className="mb-4 h-1.5 w-12 self-center rounded-full bg-neutral-300 dark:bg-neutral-700" />
          <Text className="mb-4 text-xl font-bold text-black dark:text-white">New habit</Text>

          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={submit}
            placeholder="e.g. Drink water"
            placeholderTextColor="#9CA3AF"
            autoFocus
            returnKeyType="done"
            className="h-12 rounded-2xl bg-neutral-100 px-4 text-base text-black dark:bg-neutral-900 dark:text-white"
          />

          <Text className="mb-2 mt-5 text-xs font-medium uppercase text-neutral-500">Icon</Text>
          <View className="flex-row flex-wrap gap-2">
            {HABIT_EMOJIS.map((e) => {
              const selected = emoji === e;
              return (
                <Pressable
                  key={e}
                  onPress={() => setEmoji(e)}
                  className="h-11 w-11 items-center justify-center rounded-2xl"
                  style={{
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? '#208AEF' : '#9CA3AF55',
                  }}>
                  <Text className="text-xl">{e}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text className="mb-2 mt-5 text-xs font-medium uppercase text-neutral-500">Color</Text>
          <View className="flex-row gap-3">
            {HABIT_COLOR_KEYS.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                className="h-9 w-9 items-center justify-center rounded-full"
                style={{
                  backgroundColor: HABIT_COLORS[c],
                  borderWidth: color === c ? 3 : 0,
                  borderColor: '#ffffff',
                }}>
                {color === c ? <Text className="text-xs font-bold text-white">✓</Text> : null}
              </Pressable>
            ))}
          </View>

          <Text className="mb-2 mt-5 text-xs font-medium uppercase text-neutral-500">Track for</Text>
          <View className="flex-row flex-wrap gap-2">
            {DURATION_PRESETS.map((d) => {
              const selected = durationDays === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDurationDays(d)}
                  className="rounded-2xl px-4 py-2"
                  style={{
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? '#208AEF' : '#9CA3AF55',
                    backgroundColor: selected ? '#208AEF22' : 'transparent',
                  }}>
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: selected ? '#208AEF' : '#6B7280' }}>
                    {d} days
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setDurationDays(null)}
              className="rounded-2xl px-4 py-2"
              style={{
                borderWidth: durationDays === null ? 2 : 1,
                borderColor: durationDays === null ? '#208AEF' : '#9CA3AF55',
                backgroundColor: durationDays === null ? '#208AEF22' : 'transparent',
              }}>
              <Text
                className="text-sm font-semibold"
                style={{ color: durationDays === null ? '#208AEF' : '#6B7280' }}>
                ∞ Ongoing
              </Text>
            </Pressable>
          </View>

          <Button title="Create habit" onPress={submit} className="mt-7" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
