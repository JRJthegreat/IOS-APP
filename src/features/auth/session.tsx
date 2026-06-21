import type { Session, User } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface SessionState {
  session: Session | null;
  user: User | null;
  /** true while the initial getSession() is in flight */
  loading: boolean;
  /** false when there's no .env / Supabase isn't wired — app runs locally */
  configured: boolean;
}

const SessionContext = createContext<SessionState>({
  session: null,
  user: null,
  loading: isSupabaseConfigured,
  configured: isSupabaseConfigured,
});

/**
 * Wraps the app and tracks the Supabase auth session. Guarded on
 * `isSupabaseConfigured`: with no backend, it resolves to "not loading, no
 * session" so the gate can fall through to local mode.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<SessionState>(
    () => ({ session, user: session?.user ?? null, loading, configured: isSupabaseConfigured }),
    [session, loading],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
