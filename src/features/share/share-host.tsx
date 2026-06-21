import { useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

import { captureAndShare } from './capture';
import { useShareController } from './controller';
import { ShareCard } from './share-card';

/**
 * Mounted once at the root. When anything calls `requestShare(payload)`, this
 * shows a preview of the branded card with Share / Close. Sharing rasterizes the
 * card and routes to the OS share sheet (native) or Web Share / download (web).
 */
export function ShareHost() {
  const pending = useShareController((s) => s.pending);
  const clear = useShareController((s) => s.clear);
  const cardRef = useRef<View | null>(null);
  const [busy, setBusy] = useState(false);

  if (!pending) return null;

  const onShare = async () => {
    setBusy(true);
    try {
      await captureAndShare(cardRef, pending);
    } finally {
      setBusy(false);
      clear();
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={clear}>
      <View className="flex-1 items-center justify-center bg-black/70 px-8">
        {/* collapsable={false} keeps the node capturable on Android. */}
        <View ref={cardRef} collapsable={false} className="overflow-hidden rounded-3xl">
          <ShareCard payload={pending} />
        </View>

        <View className="mt-6 w-full max-w-xs flex-row gap-3">
          <Pressable
            onPress={clear}
            accessibilityRole="button"
            className="h-12 flex-1 items-center justify-center rounded-2xl bg-white/15 active:opacity-80">
            <Text className="text-base font-semibold text-white">Close</Text>
          </Pressable>
          <Pressable
            onPress={onShare}
            disabled={busy}
            accessibilityRole="button"
            className="h-12 flex-1 flex-row items-center justify-center rounded-2xl bg-brand active:bg-brand-600">
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-base font-semibold text-white">Share</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
