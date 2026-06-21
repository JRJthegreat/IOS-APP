import { useEffect } from 'react';

import { useSession } from '@/features/auth/session';
import { supabase } from '@/lib/supabase';

import { useHabitsStore } from './store';
import { deleteRemoteHabits, fetchRemoteHabits, upsertRemoteHabits } from './sync';
import type { Habit } from './types';

/**
 * Keeps the local habits store in sync with Supabase while signed in:
 *  1. On sign-in, pull cloud habits → store (cloud is authoritative).
 *  2. Push every later store change up (upsert changed/new, delete removed).
 *
 * Because the store updates immutably, a habit's object reference only changes
 * when that habit changed — so we diff by reference and push just the deltas.
 * No-op when Supabase isn't configured (local-only mode). Online-first: an
 * offline edit pushes best-effort and reconciles on the next sign-in/pull.
 */
export function useHabitSync() {
  const { user, configured } = useSession();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!configured || !userId || !supabase) return;

    let cancelled = false;
    let hydrating = true;
    let snapshot = new Map<string, Habit>();

    fetchRemoteHabits(userId)
      .then((remote) => {
        if (cancelled) return;
        snapshot = new Map(remote.map((h) => [h.id, h]));
        useHabitsStore.setState({ habits: remote, hasHydrated: true });
      })
      .catch(() => {
        // Offline / error: keep the local cache and seed the snapshot from it so
        // we don't echo everything back, while still allowing future edits to sync.
        if (cancelled) return;
        snapshot = new Map(useHabitsStore.getState().habits.map((h) => [h.id, h]));
      })
      .finally(() => {
        hydrating = false;
      });

    const unsubscribe = useHabitsStore.subscribe((state, prev) => {
      if (hydrating || state.habits === prev.habits) return;
      const current = state.habits;
      const currentIds = new Set(current.map((h) => h.id));
      const changed = current.filter((h) => snapshot.get(h.id) !== h);
      const removed = [...snapshot.keys()].filter((id) => !currentIds.has(id));
      snapshot = new Map(current.map((h) => [h.id, h]));
      void upsertRemoteHabits(changed, userId);
      void deleteRemoteHabits(removed);
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [configured, userId]);
}
