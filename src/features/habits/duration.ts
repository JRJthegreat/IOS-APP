/**
 * Optional fixed-length tracking window for a habit ("Track for 21 days").
 * A pure, calendar-based view derived from createdAt + durationDays — no extra
 * timers. `durationDays == null` means the habit is ongoing (no end).
 */
import { dateKey, parseKey, todayKey } from './date';

/** Preset windows offered in the Add-habit sheet (days). */
export const DURATION_PRESETS = [7, 21, 30, 60, 90] as const;

export interface DurationStatus {
  /** true only when the habit has a finite duration */
  active: boolean;
  durationDays: number;
  /** raw days since the start day (day 1 = creation day); can exceed duration */
  daysElapsed: number;
  /** current day index, clamped to 1..durationDays */
  dayNumber: number;
  /** whole days left in the window (0 once finished) */
  remaining: number;
  /** completions that fall inside the window */
  completed: number;
  /** the window has elapsed */
  isComplete: boolean;
  /** 0..1 elapsed fraction */
  progress: number;
}

const ONGOING: DurationStatus = {
  active: false,
  durationDays: 0,
  daysElapsed: 0,
  dayNumber: 0,
  remaining: 0,
  completed: 0,
  isComplete: false,
  progress: 0,
};

function daysBetween(aKey: string, bKey: string): number {
  return Math.round((parseKey(bKey).getTime() - parseKey(aKey).getTime()) / 86_400_000);
}

export function durationStatus(
  createdAt: string,
  durationDays: number | null | undefined,
  completedDates: string[],
): DurationStatus {
  if (!durationDays || durationDays <= 0) return ONGOING;

  const startKey = dateKey(new Date(createdAt));
  const daysElapsed = Math.max(1, daysBetween(startKey, todayKey()) + 1);
  const dayNumber = Math.min(daysElapsed, durationDays);
  const remaining = Math.max(0, durationDays - daysElapsed);
  const isComplete = daysElapsed >= durationDays;

  // Last calendar day in the window, for counting in-window completions.
  const end = parseKey(startKey);
  end.setDate(end.getDate() + durationDays - 1);
  const endKey = dateKey(end);
  const completed = completedDates.filter((d) => d >= startKey && d <= endKey).length;

  return {
    active: true,
    durationDays,
    daysElapsed,
    dayNumber,
    remaining,
    completed,
    isComplete,
    progress: Math.min(1, daysElapsed / durationDays),
  };
}
