/**
 * Local check-in reminders. Local scheduled notifications work in Expo Go on
 * SDK 54 (only *remote push* needs a dev build). Everything here is a no-op on
 * web so the Chrome build runs clean — the Settings screen reflects that.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

/** Whether reminders can be scheduled on this platform at all. */
export const REMINDERS_SUPPORTED = !isWeb;

let handlerReady = false;
function ensureHandler() {
  if (handlerReady || isWeb) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  handlerReady = true;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (isWeb) return false;
  ensureHandler();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

// Rotating copy so the daily nudge doesn't feel robotic.
const MESSAGES = [
  'How are your habits going today? 🔥',
  'Quick check-in — keep your streak alive 💪',
  'Two minutes for a habit? Your future self says thanks 🙌',
  'Show up today. Tap, done, dopamine. ✅',
];

function pickMessage(): string {
  return MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
}

/**
 * Schedule (or reschedule) a single daily check-in at hour:minute local time.
 * Returns false if unsupported or permission was denied.
 */
export async function scheduleDailyReminder(hour: number, minute: number): Promise<boolean> {
  if (isWeb) return false;
  ensureHandler();
  if (!(await requestNotificationPermission())) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Check-in reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Habit check-in', body: pickMessage() },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === 'android' ? { channelId: 'reminders' } : {}),
    },
  });
  return true;
}

export async function cancelReminders(): Promise<void> {
  if (isWeb) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
