import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { signOut } from '@/features/auth/api';
import { useSession } from '@/features/auth/session';
import { getProfile, pickAndUploadAvatar } from '@/features/profile/api';
import { useSettingsStore } from '@/features/settings/store';
import { cancelReminders, REMINDERS_SUPPORTED, scheduleDailyReminder } from '@/lib/notifications';

const PRESETS = [
  { label: 'Morning', hour: 8, minute: 0 },
  { label: 'Noon', hour: 12, minute: 0 },
  { label: 'Evening', hour: 19, minute: 0 },
  { label: 'Night', hour: 21, minute: 0 },
];

function formatTime(hour: number, minute: number): string {
  const h12 = ((hour + 11) % 12) + 1;
  const ampm = hour < 12 ? 'AM' : 'PM';
  return `${h12}:${String(minute).padStart(2, '0')} ${ampm}`;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const remindersEnabled = useSettingsStore((s) => s.remindersEnabled);
  const reminderHour = useSettingsStore((s) => s.reminderHour);
  const reminderMinute = useSettingsStore((s) => s.reminderMinute);
  const setRemindersEnabled = useSettingsStore((s) => s.setRemindersEnabled);
  const setReminderTime = useSettingsStore((s) => s.setReminderTime);

  const { user } = useSession();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getProfile(user.id).then((p) => {
      if (active && p?.avatar_url) setAvatarUrl(p.avatar_url);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const onChangeAvatar = async () => {
    if (!user) return;
    setAvatarBusy(true);
    try {
      const url = await pickAndUploadAvatar(user.id);
      if (url) setAvatarUrl(url);
    } catch {
      Alert.alert('Upload failed', 'Could not update your photo. Try again.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const onSignOut = () => {
    Alert.alert('Sign out', 'Sign out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  const onToggle = async (value: boolean) => {
    setRemindersEnabled(value);
    if (value) {
      const ok = await scheduleDailyReminder(reminderHour, reminderMinute);
      if (!ok) setRemindersEnabled(false); // permission denied / unsupported
    } else {
      await cancelReminders();
    }
  };

  const onPickTime = async (hour: number, minute: number) => {
    setReminderTime(hour, minute);
    if (remindersEnabled) await scheduleDailyReminder(hour, minute);
  };

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-2 px-3 pb-3 pt-2">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityLabel="Back"
          hitSlop={8}
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-60">
          <Ionicons name="chevron-back" size={26} color="#9CA3AF" />
        </Pressable>
        <Text className="text-2xl font-bold text-black dark:text-white">Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: BottomTabInset + Spacing.five,
          gap: Spacing.three,
        }}>
        {user ? (
          <>
            <Text className="mt-1 text-xs font-medium uppercase text-neutral-500">Account</Text>
            <View className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={onChangeAvatar}
                  disabled={avatarBusy}
                  accessibilityLabel="Change profile photo"
                  className="active:opacity-80">
                  {avatarUrl ? (
                    <Image
                      source={{ uri: avatarUrl }}
                      style={{ width: 56, height: 56, borderRadius: 28 }}
                      contentFit="cover"
                    />
                  ) : (
                    <View className="h-14 w-14 items-center justify-center rounded-full bg-brand">
                      <Text className="text-xl font-bold text-white">
                        {(user.email?.[0] ?? '?').toUpperCase()}
                      </Text>
                    </View>
                  )}
                </Pressable>
                <View className="flex-1">
                  <Text
                    className="text-base font-semibold text-black dark:text-white"
                    numberOfLines={1}>
                    {user.email}
                  </Text>
                  <Pressable onPress={onChangeAvatar} disabled={avatarBusy} hitSlop={6}>
                    <Text className="mt-0.5 text-sm font-semibold text-brand">
                      {avatarBusy ? 'Uploading…' : 'Change photo'}
                    </Text>
                  </Pressable>
                </View>
              </View>
              <Pressable
                onPress={onSignOut}
                accessibilityRole="button"
                className="mt-4 h-11 items-center justify-center rounded-2xl bg-neutral-200 active:opacity-80 dark:bg-neutral-800">
                <Text className="text-sm font-semibold text-red-500">Sign out</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        <Text className="mt-1 text-xs font-medium uppercase text-neutral-500">Check-in reminders</Text>

        {REMINDERS_SUPPORTED ? (
          <>
            <View className="flex-row items-center justify-between rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-black dark:text-white">
                  Daily reminder
                </Text>
                <Text className="mt-0.5 text-xs text-neutral-500">
                  A nudge to keep your streaks alive.
                </Text>
              </View>
              <Switch value={remindersEnabled} onValueChange={onToggle} />
            </View>

            <View
              className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900"
              style={{ opacity: remindersEnabled ? 1 : 0.4 }}
              pointerEvents={remindersEnabled ? 'auto' : 'none'}>
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-black dark:text-white">Time</Text>
                <Text className="text-sm text-neutral-500">
                  {formatTime(reminderHour, reminderMinute)}
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {PRESETS.map((p) => {
                  const selected = p.hour === reminderHour && p.minute === reminderMinute;
                  return (
                    <Pressable
                      key={p.label}
                      onPress={() => onPickTime(p.hour, p.minute)}
                      className="rounded-2xl px-4 py-2"
                      style={{
                        borderWidth: selected ? 2 : 1,
                        borderColor: selected ? '#208AEF' : '#9CA3AF55',
                        backgroundColor: selected ? '#208AEF22' : 'transparent',
                      }}>
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: selected ? '#208AEF' : '#6B7280' }}>
                        {p.label} · {formatTime(p.hour, p.minute)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        ) : (
          <View className="rounded-3xl bg-neutral-100 p-4 dark:bg-neutral-900">
            <Text className="text-base font-semibold text-black dark:text-white">
              Reminders are on your phone 📱
            </Text>
            <Text className="mt-1 text-sm text-neutral-500">
              Local check-in notifications run in the app on a device (Expo Go or a build). The web
              preview can&apos;t schedule them.
            </Text>
          </View>
        )}

        <Text className="mt-2 px-1 text-xs text-neutral-400">
          Check-in reminders are scheduled on this device.
        </Text>
      </ScrollView>
    </View>
  );
}
