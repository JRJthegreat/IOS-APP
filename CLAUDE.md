# Project guide

A **habit tracker** mobile app (MVP) built with **Expo + React Native**, run in
Expo Go. It's **local-first** — no backend yet; data persists on-device. This
file is read by every Claude Code session — keep it accurate.

> Expo **SDK 56** is newer than most training data. Verify native/config APIs
> against https://docs.expo.dev/versions/v56.0.0/ before writing them.

## Stack

| Layer | Choice |
|---|---|
| Runtime | Expo SDK 56 · React Native 0.85 · React 19.2 · **New Architecture only** · React Compiler ON |
| Routing | Expo Router (file-based, routes in `src/app/`), typed routes ON |
| Language | TypeScript `strict`; path alias `@/` → `src/` |
| Styling | **NativeWind v4** (`className`) on **Tailwind v3** (never v4). Dark mode via `dark:` |
| State & persistence | **Zustand v5 + `persist`** over AsyncStorage (local-first, on-device) |
| Server state | **TanStack Query v5** — wired, unused until a backend is added |
| Backend | **Supabase v2** — wired in `src/lib/` + `supabase/`, **not used in the MVP** |

## Commands

```bash
npm start            # expo start (you run this — it's long-lived)
npx expo start -c    # start with cleared Metro cache (after .env or config changes)
npx tsc --noEmit     # typecheck
npx expo lint        # lint
npx expo-doctor      # environment / version sanity
```

Preview on a physical device with **Expo Go**. Note: SDK 56's Expo Go may not be
on the App Store yet — install via TestFlight or `npx eas go`. For custom native
modules, build a dev client (see the `eas-build` skill).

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

Key files: `src/lib/supabase.ts` (client + session), `src/lib/query-client.ts`
(QueryClient + NetInfo online manager), `src/app/_layout.tsx` (providers +
focus manager + `global.css` import).

## Gotchas (don't relearn these the hard way)

- **Tailwind stays v3** (`^3.4.x`). v4 breaks NativeWind v4.
- **Don't** add `react-native-worklets/plugin` to `babel.config.js` — Reanimated 4 bundles it.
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

## Adding a backend (later)

The MVP stores everything on-device via the Zustand `persist` store. To add
cloud sync, set `.env` (see `supabase/README.md` + `supabase/schema.sql`) and
route the habits store actions through Supabase — the client is already
initialized in `src/lib/supabase.ts`.
