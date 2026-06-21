# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A **habit tracker** mobile app (MVP) built with **Expo + React Native**, run in
Expo Go. It's **local-first** — no backend yet; data persists on-device. This
file is read by every Claude Code session — keep it accurate.

> Pin native/config APIs to the installed SDK. Verify against
> https://docs.expo.dev/versions/v54.0.0/ before writing native/config code.

## Stack

| Layer | Choice |
|---|---|
| Runtime | Expo SDK 54 · React Native 0.81 · React 19.1 · **New Architecture only** · React Compiler ON (`app.json` → `experiments.reactCompiler`) |
| Routing | Expo Router v6 (file-based, routes in `src/app/`), typed routes ON |
| Language | TypeScript `strict`; path aliases `@/` → `src/` and `@/assets/` → `assets/` |
| Styling | **NativeWind v4** (`className`) on **Tailwind v3** (never v4). Dark mode via `dark:` |
| State & persistence | **Zustand v5 + `persist`** over AsyncStorage (local-first, on-device) |
| Server state | **TanStack Query v5** — wired, unused until a backend is added |
| Backend | **Supabase v2** — wired in `src/lib/` + `supabase/`, **not used in the MVP** |

## Commands

```bash
npm start            # expo start (you run this — it's long-lived)
npx expo start -c    # start with cleared Metro cache (after .env or config changes)
npm run ios          # start + open iOS simulator   (also: android, web)
npx tsc --noEmit     # typecheck (no `tsc` npm script — run directly)
npm run lint         # expo lint
npx expo-doctor      # environment / version sanity
npm run reset-project  # archive starter code to app-example/ (one-time scaffold reset)
```

**No test runner is wired** — there's no Jest/Vitest setup or `test` script.
`date.ts`/`stats.ts` are written as pure functions so they *can* be unit-tested;
add a runner before writing tests.

Preview on a physical device with **Expo Go** (the SDK 54 build is on the App
Store). For custom native modules, build a dev client (see the `eas-build` skill).

## Architecture & conventions

**Feature-first.** Each domain lives in `src/features/<name>/`. Local features
need only `store.ts` + pure logic + `components/`; backend features add
`api.ts`/`queries.ts`:
- `types.ts` — domain types
- `api.ts` — async CRUD; branches on `isSupabaseConfigured` and includes an
  in-memory **mock fallback** so the app runs before a backend is wired
- `queries.ts` — TanStack hooks + a `<name>Keys` query-key factory; optimistic mutations
- `store.ts` — Zustand for UI state only (never mirror server data)
- `components/` — feature-scoped components

Shared primitives → `src/components/ui/` (`Button`, `Card`). Conditional classes
via `cn()` from `@/lib/cn`. Theme tokens in `src/constants/theme.ts`; brand
palette in `tailwind.config.js` — keep them in sync.

**Reference implementation: `src/features/habits/`** — the MVP feature (Today
tab `src/app/index.tsx`, Progress tab `src/app/explore.tsx`). Local-first:
`store.ts` (Zustand + persist), `date.ts`/`stats.ts` (pure logic, unit-testable),
`colors.ts`, `components/`. Copy this for new local features; for a server-backed
feature add `api.ts` + `queries.ts` guarded by `isSupabaseConfigured` from
`@/lib/supabase`.

Note: habit colors are applied via inline `style` (hex), not `className` —
NativeWind/Tailwind only generates classes from literal strings at build time,
so dynamic per-record colors must use `style`.

**Navigation lives in two places.** `src/app/_layout.tsx` is the root layout —
it mounts the providers (Gesture handler → Query → navigation Theme), the focus
manager, the splash overlay, then `<AppTabs />`, then the two app-wide overlays
`<RewardOverlay />` + `<ShareHost />`. The tab bar itself is an Expo Router
`<Tabs>` defined in `src/components/app-tabs.tsx` (icons, titles, colors) — there
is **no** `src/app/(tabs)/_layout.tsx` group. Routes sit flat in `src/app/`:
`index.tsx` (Today), `explore.tsx` (Progress), `achievements.tsx` (Awards) are
the **3 tabs**; `settings.tsx` is registered with `href: null` (hidden from the
bar, reached via the gear on Today) to hold the surface-area budget. Standard JS
`<Tabs>` is used deliberately — see the SDK-compat gotcha below.

**Engagement layer (the MVP's hook).** On top of habits sit four local-first
feature modules, same pattern as `habits/`:
- `features/rewards/` — the dopamine loop. `useCelebrate()` is the single entry
  point screens call to complete a habit; it toggles the date and, on a
  *completion*, queues reward moments (`store.ts` queue) shown by the root
  `RewardOverlay` (Reanimated confetti + `haptics.ts` + sound). Priority:
  badge unlock → challenge win → tier-up → plain completion pop. Sound is
  platform-split: native plays `assets/sounds/chime.wav` via `expo-audio`
  (`sound.ts`); web synthesizes the same notes with Web Audio (`sound.web.ts`).
  The wav is generated, not hand-committed — regenerate with
  `node scripts/gen-chime.js`.
- `features/achievements/` — badge catalog (`catalog.ts`, pure predicates over a
  `BadgeContext`) + persisted unlock dates (`store.ts`). Drives the Awards tab.
- `features/habits/tiers.ts` — Bronze/Silver/Gold derived purely from streak
  (no new Habit fields); used by cards, rewards, and the Gold-Standard badge.
- `features/habits/duration.ts` + `use-program-watch.ts` — optional fixed-length
  tracking window (`Habit.durationDays`, `null` = ongoing). `durationStatus()` is
  a pure calendar view (Day X of N, completed-in-window). Completion is *time-
  based* (the window elapses — there's no action to hook), so `useProgramWatch()`
  (mounted on Today) scans on render for finished windows, stamps `programDoneAt`
  so it fires once, and queues the "Program complete!" reward.
- `features/challenge/` — the "show up 3 days" retention challenge (forgiving:
  distinct active days, not a strict streak). Banner on Today.
- `features/share/` — branded card (`share-card.tsx`) rasterized via
  `react-native-view-shot` and sent to the OS share sheet; `controller.ts` lets
  anything call `requestShare(payload)` and the root `ShareHost` does the work.
- `features/settings/` + `src/lib/notifications.ts` — local daily check-in
  reminders (web-safe no-ops; see gotcha).

Key files: `src/lib/supabase.ts` (client + session), `src/lib/query-client.ts`
(QueryClient + NetInfo online manager), `src/app/_layout.tsx` (providers +
focus manager + `global.css` import).

## Gotchas (don't relearn these the hard way)

- **Tailwind stays v3** (`^3.4.x`). v4 breaks NativeWind v4.
- **Kept forward-compatible with SDK 56.** Code is meant to round-trip cleanly
  between SDK 54 and 56 — avoid version-specific beta APIs (e.g. don't swap in
  `expo-router/unstable-native-tabs`; that's why tabs use the standard JS
  `<Tabs>`). Note: an SDK 56 Expo Go may not be on the App Store yet — when on
  56, preview via TestFlight or `npx eas go`.
- **`expo install`, then run `npx expo-doctor`.** `expo-audio` declares
  `expo-asset: "*"` as a peer, so a plain install hoists the *latest*
  `expo-asset` (wrong major for SDK 54) and trips the duplicate-native-module
  check. `expo-asset` is pinned as a direct dep to force dedup to the SDK-54
  version — keep it. Any new module with a `"*"` peer can re-introduce this;
  doctor catches it.
- **Don't** add `react-native-worklets/plugin` to `babel.config.js` — Reanimated 4 bundles it.
- **`import.meta` crashes the web build — keep the Babel shim.** `babel.config.js`
  has a small `inlineImportMeta` plugin. zustand's ESM `middleware.mjs` (pulled by
  `zustand/middleware`) contains `import.meta.env`; Metro serves the web bundle as
  a *classic* script, so one literal `import.meta` token makes the browser reject
  the **entire** bundle at parse time ("Cannot use 'import.meta' outside a module")
  and nothing mounts — blank page, the app looks dead. The shim rewrites the node;
  it's a no-op on native. Don't remove it. If a new dep adds `import.meta`, the
  shim already covers it.
- **NativeWind `className` does NOT reliably apply to reanimated `Animated.View`**
  (a wrapped, non-core component) — backgrounds/padding silently vanish. Put only
  the animated `style` on `Animated.View` and wrap an inner plain `<View>` that
  carries the `className`. (Same root cause as the SafeAreaView note below.)
- **Web-safe native modules.** Device-only APIs are guarded so the Chrome build
  runs clean: haptics no-op on web, `src/lib/notifications.ts` no-ops on web
  (local reminders are device-only — Settings shows a notice), and `share/`
  has a `capture.web.ts` (Web Share API / download) beside `capture.ts`.
  Follow this `Platform.OS === 'web'` / `.web.ts` pattern for any new native dep.
- Import `global.css` **only** in `src/app/_layout.tsx`.
- Env vars need the `EXPO_PUBLIC_` prefix and are inlined at build time → restart with `-c` after editing `.env`.
- Install native deps with `npx expo install <pkg>`, not plain `npm install`.
- Lists: `FlatList`/`FlashList`, not `.map()`. `className` works on **core** RN components; for third-party ones (e.g. `SafeAreaView`) prefer `useSafeAreaInsets` + a `View`.
- Node: pinned to **22 LTS** (`.nvmrc`/`.node-version`). Dev is currently on Node 25 (non-LTS) — switch if Metro misbehaves.
- The project path contains a space (`/Users/air/IOS APP`). Fine for Expo Go + EAS cloud builds; **local** native builds (`expo run:ios`, CocoaPods) may choke — move to a space-free path if you go that route.

## Custom Claude Code tooling (in `.claude/`)

**Subagents** (`.claude/agents/`) — delegate with the Agent tool:
- `expo-rn-engineer` — build features/screens/components to conventions (workhorse)
- `rn-ui-reviewer` — review UI for correctness, a11y, perf, NativeWind, platform parity (read-only)
- `rn-debugger` — root-cause build/Metro/runtime errors
- `supabase-architect` — schema, RLS, auth, and the matching typed data-layer

**Skills** (`.claude/skills/`) — invoke with the Skill tool:
- `scaffold-feature` — new feature module end-to-end
- `add-screen` — new Expo Router route/screen
- `setup-auth` — Supabase auth + protected routes
- `rn-doctor` — health checks (doctor, version align, tsc, lint) + fixes
- `eas-build` — dev/preview/production builds & store submission

## Backend & auth (Supabase)

The app runs **fully local with no `.env`** (`isSupabaseConfigured === false`).
Adding `.env` (Project URL + anon key — see `supabase/README.md`) flips on the
backend; `supabase/schema.sql` provisions profiles, a habits table, an avatars
Storage bucket, RLS, and a signup trigger.

- **Auth is built** in `src/features/auth/`: required login via `AuthGate`
  (mounted in `_layout.tsx` inside `SessionProvider`). It falls through to local
  mode when unconfigured, shows `SignInScreen` when signed out, the app when
  signed in. Passwordless — `signInWithOtp` emails a 6-digit code, `verifyOtp`
  exchanges it (no deep link → Expo Go friendly; `detectSessionInUrl: false`).
- **Profile + avatar** in `src/features/profile/api.ts`: `profiles` row +
  `avatars` Storage bucket (`avatars/{userId}/avatar.<ext>`); surfaced as the
  Account section in `settings.tsx` (avatar via `expo-image-picker`, sign-out).
- **Habit cloud-sync** in `src/features/habits/sync.ts` + `use-habit-sync.ts`
  (mounted as headless `<HabitSync/>` in `_layout.tsx`). Cloud-authoritative: on
  sign-in it pulls the `habits` table into the Zustand store, then pushes later
  store changes up (diffed by object reference, so only deltas sync). The store
  + all screens are unchanged — sync is a thin layer on top. Online-first: an
  offline edit is best-effort and reconciles on the next pull. No-op in local mode.
- Social logins (Apple/Google) need a **dev build**, not Expo Go; the App Store
  requires Sign in with Apple once any social login ships.
