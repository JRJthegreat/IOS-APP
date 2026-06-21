/**
 * Local-time date helpers. Habits are keyed by the device's calendar day
 * (YYYY-MM-DD) so there's no UTC drift across midnight.
 */

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const todayKey = (): string => dateKey(new Date());

/** Parse a YYYY-MM-DD key back into a local-midnight Date. */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export interface DayCell {
  key: string;
  date: Date;
  /** Single-letter weekday, e.g. "M". */
  weekday: string;
  isToday: boolean;
}

export function lastNDays(n: number): DayCell[] {
  const cells: DayCell[] = [];
  const today = new Date();
  const tKey = dateKey(today);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dateKey(d);
    cells.push({
      key,
      date: d,
      weekday: d.toLocaleDateString(undefined, { weekday: 'narrow' }),
      isToday: key === tKey,
    });
  }
  return cells;
}

export function formatToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
