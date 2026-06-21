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
}

export interface NewHabitInput {
  name: string;
  emoji: string;
  color: HabitColor;
}
