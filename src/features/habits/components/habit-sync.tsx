import { useHabitSync } from '../use-habit-sync';

/** Headless: runs the cloud-sync effect. Mounted once inside the authed area. */
export function HabitSync() {
  useHabitSync();
  return null;
}
