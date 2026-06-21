---
name: setup-auth
description: Wire Supabase authentication into the app — session context, sign-in screen, protected route group, and sign-out. Use when the user says "add auth/login/sign-in", "gate the app behind login", "add user accounts", or needs authenticated Supabase access.
---

# Set up Supabase auth

The Supabase client (`src/lib/supabase.ts`) already persists sessions (AsyncStorage) and auto-refreshes on foreground. Build the app-level auth layer on top. Prefer email magic-link/OTP unless the user wants password or OAuth.

## Steps

1. **Session provider** — `src/features/auth/session.tsx`:
   - A context exposing `{ session, user, loading }`.
   - On mount: `supabase.auth.getSession()` then subscribe via `supabase.auth.onAuthStateChange`. Clean up the subscription.
   - Guard the whole thing on `isSupabaseConfigured` so the app still runs on mock data.

2. **Auth API + hooks** — `src/features/auth/`:
   - `signInWithOtp(email)`, `verifyOtp`, `signOut`, using `supabase.auth.*`.
   - Expose `useSignIn`, `useSignOut` mutations.

3. **Protected routing** — Expo Router groups:
   - `src/app/(auth)/sign-in.tsx` — the sign-in screen (NativeWind, `Button`, `TextInput`).
   - In the root layout, redirect based on session: unauthenticated → `(auth)`, authenticated → app. Use `<Redirect>` or imperative `router.replace` guarded by the session loading state.

4. **Deep links** (only if using magic links that return to the app): set the `scheme` in `app.json` (already `iosapp`), and handle the callback URL; set `detectSessionInUrl` accordingly.

5. **Backend**: confirm the user enabled the chosen auth provider in the Supabase dashboard (Auth → Providers) and set redirect URLs. RLS policies must key off `auth.uid()`.

## Verify
`npx tsc --noEmit`. Walk through: launch → sign-in screen → enter email → OTP → lands in app → sign-out returns to sign-in. Note any dashboard config the user must complete.
