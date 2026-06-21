# Supabase

The app runs on **local mock data** until you configure these. The mock path
lives in `src/features/tasks/api.ts` and is selected by `isSupabaseConfigured`
in `src/lib/supabase.ts`.

## Connect a project

1. Create a project at https://supabase.com/dashboard.
2. **Project Settings → API** → copy the **Project URL** and **anon public** key.
3. `cp .env.example .env` and fill them in:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. Run `schema.sql` in the SQL editor to create the `tasks` table + RLS.
5. Restart Metro with a clean cache: `npx expo start -c` (env vars are inlined
   at build time, so a restart is required after editing `.env`).

## Notes

- Only `EXPO_PUBLIC_`-prefixed vars reach the client. The **anon key is safe**
  to ship — Row Level Security enforces access server-side. Never put the
  service-role key in the app.
- RLS requires an authenticated user. Add auth (e.g. `supabase.auth.signInWithOtp`)
  before inserts will succeed, or use the clearly-marked DEV-ONLY policy in
  `schema.sql` for quick local testing.
