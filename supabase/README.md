# Supabase

The app runs **fully local** until you connect a project (`isSupabaseConfigured`
in `src/lib/supabase.ts` is `false` with no `.env`). Connecting it turns on
required login, cloud profiles, and avatar storage.

## Connect a project (one-time — only you can do this)

1. Create a project at https://supabase.com/dashboard.
2. **Project Settings → API** → copy the **Project URL** and **anon public** key.
3. `cp .env.example .env` and fill them in:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. **SQL Editor → New query** → paste & run `schema.sql` (profiles, habits,
   avatars bucket, RLS, signup trigger). Safe to re-run.
5. **Authentication → Providers → Email**: enable it. Leave "Confirm email" on.
6. **Authentication → Email Templates → "Magic Link"**: make sure the body
   includes the code token `{{ .Token }}` (the app verifies a 6-digit code, not
   a clicked link). Example line: `Your code is {{ .Token }}`.
7. Restart Metro with a clean cache: `npx expo start -c` (env vars are inlined at
   build time, so a restart is required after editing `.env`).

## How auth works in the app

- Required login: `AuthGate` (`src/features/auth/`) shows the sign-in screen
  until there's a session. Passwordless — `signInWithOtp` emails a 6-digit code,
  `verifyOtp` exchanges it for a session (no deep link → works in Expo Go). New
  users are created on first code.
- Profile + avatar: `src/features/profile/api.ts` reads/writes `profiles` and
  uploads to the `avatars` Storage bucket at `avatars/{userId}/avatar.<ext>`.

## Notes

- Only `EXPO_PUBLIC_`-prefixed vars reach the client. The **anon key is safe** to
  ship — RLS enforces access server-side. Never put the service-role key in the app.
- The `habits` table + RLS exist in the schema, but the app's habit store is
  still **local-only** — wiring the local Zustand store to sync through Supabase
  is the next step (do it against this live project so sync can be verified).
- Social logins (Apple/Google) need a **development build**, not Expo Go — and
  the App Store requires Sign in with Apple once any social login is offered.
