import { supabase } from '@/lib/supabase';

/**
 * Passwordless email auth via 6-digit OTP code (no deep link, Expo Go friendly).
 * `signInWithOtp` emails the code; `verifyOtp` exchanges it for a session.
 * `shouldCreateUser` makes the same flow do sign-up on first use.
 *
 * Dashboard requirement: the email template must surface `{{ .Token }}` so the
 * email contains the code (see supabase/README.md).
 */
export async function sendOtp(email: string): Promise<void> {
  if (!supabase) throw new Error('Sign-in is not configured yet.');
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true },
  });
  if (error) throw error;
}

export async function verifyOtp(email: string, token: string): Promise<void> {
  if (!supabase) throw new Error('Sign-in is not configured yet.');
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: token.trim(),
    type: 'email',
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}
