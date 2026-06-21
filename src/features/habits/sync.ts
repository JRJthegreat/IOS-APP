/**
 * Cloud sync for habits (Supabase). The Zustand store stays the UI source of
 * truth; this maps it to/from the `habits` table. RLS keys every row to
 * auth.uid(), so a user only ever reads/writes their own habits. The client id
 * is the primary key, so local and cloud ids match (no reconciliation needed).
 */
import { supabase } from '@/lib/supabase';

import type { Habit, HabitColor } from './types';

interface HabitRow {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  color: string;
  completed_dates: string[] | null;
  duration_days: number | null;
  program_done_at: string | null;
  created_at: string;
}

function rowToHabit(row: HabitRow): Habit {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    color: row.color as HabitColor,
    createdAt: row.created_at,
    completedDates: row.completed_dates ?? [],
    durationDays: row.duration_days,
    programDoneAt: row.program_done_at,
  };
}

function habitToRow(habit: Habit, userId: string): HabitRow {
  return {
    id: habit.id,
    user_id: userId,
    name: habit.name,
    emoji: habit.emoji,
    color: habit.color,
    completed_dates: habit.completedDates,
    duration_days: habit.durationDays ?? null,
    program_done_at: habit.programDoneAt ?? null,
    created_at: habit.createdAt,
  };
}

export async function fetchRemoteHabits(userId: string): Promise<Habit[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data as HabitRow[]).map(rowToHabit);
}

export async function upsertRemoteHabits(habits: Habit[], userId: string): Promise<void> {
  if (!supabase || habits.length === 0) return;
  const { error } = await supabase
    .from('habits')
    .upsert(habits.map((h) => habitToRow(h, userId)));
  if (error) throw error;
}

export async function deleteRemoteHabits(ids: string[]): Promise<void> {
  if (!supabase || ids.length === 0) return;
  const { error } = await supabase.from('habits').delete().in('id', ids);
  if (error) throw error;
}
