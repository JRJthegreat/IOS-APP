import type { ReactNode } from 'react';

import { useSession } from '../session';
import { SignInScreen } from './sign-in-screen';

/**
 * Required-login gate. When Supabase isn't configured (no .env) it falls through
 * to local mode so the app still runs. Otherwise: brief null while the session
 * loads, the sign-in screen when signed out, the app when signed in.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { loading, session, configured } = useSession();
  if (!configured) return <>{children}</>;
  if (loading) return null; // the splash overlay covers this beat
  if (!session) return <SignInScreen />;
  return <>{children}</>;
}
