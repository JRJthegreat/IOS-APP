import type { RefObject } from 'react';

import * as Sharing from 'expo-sharing';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import type { SharePayload } from '@/features/rewards/types';

/**
 * Native: rasterize the card to a temp PNG and hand it to the OS share sheet.
 * Best-effort — sharing should never throw into the UI.
 */
export async function captureAndShare(
  ref: RefObject<View | null>,
  payload: SharePayload,
): Promise<void> {
  try {
    if (!ref.current) return;
    const uri = await captureRef(ref, { format: 'png', quality: 1 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: payload.headline,
        UTI: 'public.png',
      });
    }
  } catch {
    // ignore — best-effort
  }
}
