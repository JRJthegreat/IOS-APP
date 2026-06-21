import { useEffect, useMemo } from 'react';
import { Dimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const PALETTE = ['#3B82F6', '#22C55E', '#8B5CF6', '#F97316', '#EF4444', '#EC4899', '#F59E0B'];

interface PieceConfig {
  startX: number;
  drift: number;
  size: number;
  color: string;
  delay: number;
  rotate: number;
  duration: number;
  fall: number;
}

function makeConfig(width: number, height: number): PieceConfig {
  return {
    startX: Math.random() * width,
    drift: (Math.random() - 0.5) * 180,
    size: 6 + Math.random() * 9,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    delay: Math.random() * 180,
    rotate: (Math.random() - 0.5) * 720,
    duration: 1300 + Math.random() * 1300,
    fall: height * (0.75 + Math.random() * 0.3),
  };
}

function Piece({ width, height }: { width: number; height: number }) {
  // Stable per mount — pieces never re-render, so config is generated once.
  const cfg = useMemo(() => makeConfig(width, height), [width, height]);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      cfg.delay,
      withTiming(1, { duration: cfg.duration, easing: Easing.out(Easing.quad) }),
    );
  }, [cfg, progress]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: cfg.drift * progress.value },
      { translateY: cfg.fall * progress.value },
      { rotate: `${cfg.rotate * progress.value}deg` },
    ],
    opacity: 1 - progress.value * progress.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: cfg.startX,
          top: -24,
          width: cfg.size,
          height: cfg.size * 0.6,
          backgroundColor: cfg.color,
          borderRadius: 2,
        },
        style,
      ]}
    />
  );
}

/**
 * Fire-and-forget confetti burst. Mount it (keyed by reward id) to play once;
 * unmount to clear. Piece count scales with intensity. Pure Reanimated — no
 * native module, so it runs in Expo Go and in Chrome.
 */
export function Confetti({ intensity }: { intensity: number }) {
  const { width, height } = Dimensions.get('window');
  const count = Math.min(120, 18 * Math.max(1, intensity));
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => i), [count]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {pieces.map((i) => (
        <Piece key={i} width={width} height={height} />
      ))}
    </View>
  );
}
