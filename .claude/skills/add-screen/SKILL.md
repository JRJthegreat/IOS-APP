---
name: add-screen
description: Add a new Expo Router screen/route (tab, stack screen, modal, or dynamic route) with NativeWind styling, safe-area handling, and theming wired correctly. Use when the user says "add a screen/page/route", "make a modal", "add a tab", or "create a details screen".
---

# Add an Expo Router screen

Routes live in `src/app/` (file-based). Read `src/app/_layout.tsx`, `src/app/index.tsx`, and `src/components/app-tabs.tsx` first to match conventions.

## Decide the route type
- **Tab**: add a file under `src/app/` and a `<NativeTabs.Trigger>` in `src/components/app-tabs.tsx` (needs a template PNG in `assets/images/tabIcons/`).
- **Stack screen**: a new file in the relevant group; navigate with `router.push('/path')` or `<Link href>`.
- **Dynamic**: `src/app/<thing>/[id].tsx`; read params via `useLocalSearchParams`.
- **Modal**: configure `presentation: 'modal'` in the route's options.
- **Group / protected**: parenthesized folders, e.g. `src/app/(auth)/` (see the `setup-auth` skill).

## Build the screen
- Default-export a component. Wrap content in `SafeAreaView` (from `react-native-safe-area-context`) with appropriate `edges`.
- Style with NativeWind `className`; support dark mode via `dark:` variants. Use `cn()` for conditionals.
- For scrolling/tab screens, pad the bottom by `BottomTabInset + Spacing.*` so content clears the native tab bar.
- Consume data via feature hooks from `src/features/<name>/queries.ts` — never call Supabase directly from a screen.
- Typed routes are ON; use the generated href types.

## Verify
Run `npx tsc --noEmit` and `npx expo lint`. Report the new route path and how to reach it.
