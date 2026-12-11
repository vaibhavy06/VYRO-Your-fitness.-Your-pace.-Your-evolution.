# Development Guide — VAIBHAV FIT

## Architecture

Feature-based, offline-first. All fitness data lives in **SQLite** (`src/db/`); user preferences and profile live in **Zustand stores persisted to AsyncStorage**.

```
UI (app/)  →  Stores (src/store/)  →  Repositories (src/db/repositories.ts)  →  SQLite
```

- Screens never write SQL — they call repository functions, then refresh local state on `useFocusEffect`.
- Theme is resolved centrally via `useTheme()` (dark/light/system from `useSettingsStore`).
- Validation schemas can be added with zod where forms grow complex (profile edit currently uses controlled state).

## Key files

| File | Purpose |
|---|---|
| `src/db/database.ts` | Opens SQLite, runs migrations, seeds exercise/workout JSON |
| `src/db/repositories.ts` | All CRUD: sessions, exercise logs, activity, favourites, milestones, challenges |
| `src/data/exercises.ts` | 40-exercise library (instructions, muscles, equipment, safety) |
| `src/data/workouts.ts` | 16 workouts referencing exercises with sets/reps/rest |
| `src/theme/` | Palette, spacing, typography, settings store, `useTheme()` |
| `app/player/[id].tsx` | Workout engine — see "Timer design" below |

## Timer design (important)

The workout player uses **timestamp-based timing**, not accumulated `setInterval` deltas:

- Each phase stores `endsAt = Date.now() + seconds*1000`; a 250 ms ticker recomputes `remaining`.
- Backgrounding the app pauses the *clock bookkeeping* via `AppState` (paused milliseconds are subtracted from total workout duration), and on foreground the next tick recalculates correctly — no drift, no reset.
- Rep-based exercises arm no timer (`endsAt = null`), so they wait for the "Complete set" tap.
- `loggedRef` + `finishedRef` prevent duplicate set logs and double session completion.

## Adding content

**New exercise**: append to `EXERCISES` in `src/data/exercises.ts` with a unique `id`, muscle group, equipment, instructions, breathing, mistakes, safety, and an icon key present in `src/components/ExerciseIcon.tsx`.

**New workout**: append to `WORKOUTS` in `src/data/workouts.ts` referencing exercise ids with `sets`, `reps` (or `durationSec` for timed moves) and `restSec`.

> Note: seed data is inserted with `INSERT OR REPLACE` only when `schema_version` < 1. For existing installs, bump `SCHEMA_VERSION` in `database.ts` and add a migration to re-seed.

## Theming

Colors live in `src/theme/palette.ts` (`darkPalette`, `lightPalette`). Add new tokens there, then consume via `useTheme()`. Never hardcode hex values in screens.

## FitMate AI

`app/fitmate.tsx` currently runs a **local rule-based responder** — zero API keys, works offline. To connect a real model:

1. Stand up a small backend (e.g. FastAPI) exposing `POST /chat { message, context }`.
2. Replace `respond()` in `fitmate.tsx` with a `fetch` to your endpoint (URL via env var, never hardcoded secrets).
3. Keep the safety prompt: no medical diagnosis, label AI output, encourage professional care.

## Notifications

`src/utils/notifications.ts` wraps `expo-notifications` for daily local reminders. Local notifications work in Expo Go; **remote/push** requires a dev build + EAS project.

## Health data honesty

Apple Health / Health Connect sync requires native modules (`react-native-health` or Health Connect equivalents) which **cannot run in Expo Go**. The app labels all manually entered data as `manual` and never claims sensor tracking unless `healthKitEnabled` is on *and* a dev build is installed. This is intentional — see `app/(tabs)/activity.tsx`.

## Commands

```bash
npx tsc --noEmit   # typecheck
npx expo start     # dev server
npx expo export --platform ios   # verify iOS bundle
npx expo-doctor    # dependency health
```
