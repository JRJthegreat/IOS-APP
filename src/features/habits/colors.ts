import type { HabitColor } from './types';

/**
 * Habit colors are dynamic (chosen per habit), so they're applied via inline
 * `style` with these hex values — NOT NativeWind classes, which Tailwind can
 * only generate from literal strings present at build time.
 */
export const HABIT_COLORS: Record<HabitColor, string> = {
  blue: '#3B82F6',
  green: '#22C55E',
  purple: '#8B5CF6',
  orange: '#F97316',
  red: '#EF4444',
  pink: '#EC4899',
};

export const HABIT_COLOR_KEYS = Object.keys(HABIT_COLORS) as HabitColor[];

export const HABIT_EMOJIS = ['💪', '📚', '🧘', '🏃', '💧', '🥗', '😴', '🧠', '✍️', '🎯', '🎸', '🧹'];
