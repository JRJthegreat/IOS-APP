import type { RefObject } from 'react';

import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import type { SharePayload } from '@/features/rewards/types';

/**
 * Web: capture the card to a data URI, then prefer the Web Share API (image
 * file) → fall back to a file download → fall back to a text share. Browser
 * globals are reached via globalThis so this file needs no DOM lib types.
 */
export async function captureAndShare(
  ref: RefObject<View | null>,
  payload: SharePayload,
): Promise<void> {
  const g = globalThis as any;

  let dataUri: string | null = null;
  try {
    if (ref.current) {
      dataUri = await captureRef(ref, { format: 'png', quality: 1, result: 'data-uri' });
    }
  } catch {
    dataUri = null;
  }

  // 1) Web Share API with the actual image.
  try {
    if (dataUri && g.fetch && g.navigator?.canShare && g.File) {
      const blob = await (await g.fetch(dataUri)).blob();
      const file = new g.File([blob], 'habit-achievement.png', { type: 'image/png' });
      if (g.navigator.canShare({ files: [file] })) {
        await g.navigator.share({ files: [file], title: payload.headline, text: payload.sub });
        return;
      }
    }
  } catch {
    // fall through
  }

  // 2) Download the image.
  if (dataUri && g.document?.createElement) {
    try {
      const a = g.document.createElement('a');
      a.href = dataUri;
      a.download = 'habit-achievement.png';
      g.document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    } catch {
      // fall through
    }
  }

  // 3) Text-only share.
  try {
    if (g.navigator?.share) {
      await g.navigator.share({ title: payload.headline, text: `${payload.headline} — ${payload.sub}` });
    }
  } catch {
    // give up silently
  }
}
