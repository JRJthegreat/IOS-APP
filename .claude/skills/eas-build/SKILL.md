---
name: eas-build
description: Guide creating development, preview, and production builds with EAS and submitting to the stores — including the development build needed for native modules not in Expo Go. Use when the user says "build the app", "make a dev build", "ship to TestFlight/App Store/Play", "set up EAS", or hits "this needs a development build".
---

# EAS build & release

Use EAS Build (cloud) so the spaced project path doesn't affect native builds, and so you don't need full local Xcode.

## One-time setup
1. `npm install -D eas-cli` (or use `npx eas-cli`). Ensure the user is logged in: `npx eas login` (they run this — it's interactive).
2. `npx eas build:configure` — creates `eas.json` with build profiles.
3. Recommended `eas.json` profiles:
   - `development` — `developmentClient: true`, `distribution: internal`. The dev build replaces Expo Go and includes any custom native modules.
   - `preview` — `distribution: internal`, internal QA builds (ad-hoc / TestFlight internal).
   - `production` — store builds with autoincrementing build numbers.

## When a development build is required
Expo Go can't load custom native modules / config plugins. The moment the app needs one (or for reliable Reanimated/native testing), build a dev client:
- `npx eas build --profile development --platform ios` → install on device → run `npx expo start --dev-client`.

## Production + submit
- Set `version`, `ios.bundleIdentifier`, `android.package` in `app.json` before the first production build.
- iOS: `npx eas build --profile production --platform ios` then `npx eas submit -p ios`.
- Android: `npx eas build --profile production --platform android` then `npx eas submit -p android`.
- OTA JS updates: `npx eas update` (configure `expo-updates` first).

## Notes
- Interactive/auth commands (`eas login`, store credential prompts) must be run by the user — suggest they prefix with `! ` in the prompt. Don't run them yourself.
- Confirm `app.json` icons/splash, bundle IDs, and permissions before a store build. Run the `rn-doctor` skill first.
