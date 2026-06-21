export type HabitColor = 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'pink';

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: HabitColor;
  /** ISO timestamp */
  createdAt: string;
  /** YYYY-MM-DD keys for each day the habit was completed. */
  completedDates: string[];
  /** How long to track, in days from createdAt. `null` = ongoing (no end). */
  durationDays: number | null;
  /** ISO timestamp the program-complete celebration fired (once). */
  programDoneAt?: string | null;
}

export interface NewHabitInput {
  name: string;
  emoji: string;
  color: HabitColor;
  durationDays: number | null;
}
