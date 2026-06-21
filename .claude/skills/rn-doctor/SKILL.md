---
name: rn-doctor
description: Run the project health checks — expo-doctor, dependency/version alignment, TypeScript, and lint — then triage and fix issues. Use when the user says "check the project", "is everything ok", "run doctor", "fix the build", or before committing/releasing.
---

# Project health check

Run these in order and report a concise pass/fail summary, then fix what's broken.

## Checks (one-shot, safe to run)
1. `npx expo-doctor` — environment + config + native module sanity.
2. `npx expo install --check` — flags any dependency off the SDK-pinned version. Apply fixes with `npx expo install --fix` only after confirming.
3. `npx tsc --noEmit` — type errors.
4. `npx expo lint` — lint errors.

## Do NOT run
- `npx expo start` / `expo run:*` — long-lived; leave running the app to the user.

## Triage order
- Version mismatches first (they cause cascading errors) → `expo install --fix`.
- Then type errors, then lint.
- For NativeWind/Metro/Reanimated/env symptoms, delegate to the `rn-debugger` agent (it has the known-issue playbook) or apply its fixes: Tailwind stays v3; `global.css` imported only in `_layout.tsx`; no manual worklets babel plugin; `EXPO_PUBLIC_` env + restart with `-c`.

## Output
A table of check → status, the fixes applied (file:line), and anything the user must do manually (e.g. install a dev build, set env, run SQL).
