---
name: scaffold-feature
description: Scaffold a new feature module (types, api with mock fallback, TanStack Query hooks, Zustand UI store, components) following this project's feature-first conventions. Use when the user says "add a feature", "scaffold X", "create a new module for Y", or starts building a new domain area.
---

# Scaffold a feature

Create a new `src/features/<name>/` module that mirrors the reference feature in `src/features/habits/` (local-first). Read those files first to copy the exact style. For server-backed features, also add the `api.ts`/`queries.ts` layer described below.

## Steps

1. **Confirm scope**: feature name (kebab-case folder, e.g. `notes`), the core entity, its fields, and whether it needs a Supabase table. If a table is needed, hand the schema to the `supabase-architect` agent (or the `add-supabase-table` flow) and continue with the client layer.

2. **Create the files** under `src/features/<name>/`:
   - `types.ts` — the domain interface(s). Match column names if backed by Supabase.
   - `api.ts` (server-backed features only) — async CRUD functions. Branch on `isSupabaseConfigured` from `@/lib/supabase` and include an in-memory mock fallback so the feature runs in Expo Go before a backend exists. Purely local features skip this and persist via a Zustand `persist` store instead (see `src/features/habits/store.ts`).
   - `queries.ts` — a `<name>Keys` query-key factory + TanStack Query hooks. Mutations that change visible state use optimistic updates (`onMutate` snapshot → `onError` rollback → `onSettled` invalidate).
   - `store.ts` — Zustand store for **UI-only** state (filters, selection). Omit if the feature has no UI state.
   - `components/` — presentational components using NativeWind `className` + `cn()`; pull shared primitives from `src/components/ui/`.

3. **Surface it**: add or update an Expo Router screen in `src/app/` (use the `add-screen` skill) that consumes the hooks. Respect safe areas and `BottomTabInset`.

4. **Verify**: run `npx tsc --noEmit` and `npx expo lint`; fix anything introduced.

5. **Report**: list created files, any SQL/env the user must apply, and which tab/route shows the feature.

## Rules
- Server state → TanStack Query. UI state → Zustand. Never mirror server data in Zustand.
- Full TypeScript types, no `any`. Path alias `@/`.
- Keep the mock fallback working — it's how the app stays runnable without a backend.
