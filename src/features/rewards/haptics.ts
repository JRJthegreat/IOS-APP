/**
 * Haptics wrapper. No-op on web (expo-haptics has no desktop equivalent) so the
 * Chrome build runs clean. Intensity 1..4 maps to Light → Heavy + a success
 * notification for the big moments.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const isNative = Platform.OS !== 'web';

export function rewardHaptic(intensity: number): void {
  if (!isNative) return;
  const style =
    intensity >= 3
      ? Haptics.ImpactFeedbackStyle.Heavy
      : intensity === 2
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light;
  Haptics.impactAsync(style).catch(() => {});
  if (intensity >= 3) {
    // a celebratory double-tap feel for tier-ups / badges
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}
