import { Text, View } from 'react-native';

import type { SharePayload } from '@/features/rewards/types';

/** Fixed-size branded card that gets rasterized to a PNG for sharing. */
export function ShareCard({ payload }: { payload: SharePayload }) {
  return (
    <View
      // Solid dark background so the captured PNG isn't transparent.
      style={{ width: 320, height: 320, backgroundColor: '#0B1220' }}
      className="items-center justify-center p-7">
      <View
        className="h-24 w-24 items-center justify-center rounded-full"
        style={{ backgroundColor: `${payload.color}33` }}>
        <Text style={{ fontSize: 56 }}>{payload.emoji}</Text>
      </View>

      <Text className="mt-5 px-2 text-center text-2xl font-extrabold text-white">
        {payload.headline}
      </Text>
      <Text className="mt-2 px-2 text-center text-base text-white/70">{payload.sub}</Text>

      <View className="absolute bottom-6 flex-row items-center gap-1.5">
        <Text style={{ fontSize: 15 }}>✅</Text>
        <Text className="text-sm font-semibold text-white/80">Built with my habit tracker</Text>
      </View>
    </View>
  );
}
