# Project Architecture — VAIBHAV FIT

## Overview

Offline-first React Native fitness app. All persistent data is local (SQLite + AsyncStorage). No backend required; a sync backend can be added later behind the repository layer.

## Layers

```
┌─────────────────────────────────────────────┐
│  app/  — Expo Router screens (UI only)      │
├─────────────────────────────────────────────┤
│  src/store/ — Zustand stores (client state) │
├─────────────────────────────────────────────┤
│  src/db/repositories.ts — domain services   │
├─────────────────────────────────────────────┤
│  src/db/database.ts — SQLite schema/seed    │
└─────────────────────────────────────────────┘
```

## Data model (SQLite)

| Table | Contents |
|---|---|
| `exercises` | Seeded exercise JSON (40 rows) |
| `workouts` | Seeded workout JSON (16 rows) |
| `workout_sessions` | One row per started workout (duration, calories, completion) |
| `exercise_logs` | Per-set log: exercise, set #, reps or seconds, completed |
| `activity_logs` | Per-day steps/distance/active-min/calories (UNIQUE date, source: manual/device) |
| `favourites` | Favourite workout ids |
| `milestones` | User-added timeline entries |
| `challenges` | Enrolled challenges with progress/status |
| `meta` | Schema version for migrations |

AsyncStorage (Zustand persist): profile, settings (theme/units/notifications/rest), custom goals.

## Navigation

- `(onboarding)` — shown until `onboardingCompleted`
- `(tabs)` — Home / Workouts / Activity / Progress / Profile, custom bottom bar
- Stack screens — workout detail, exercise detail, player (modal), history, goals, challenges, settings, FitMate (modal)

## Workout engine state machine

`countdown → exercise ⇄ rest → … → done`

- Timed exercises: auto countdown per set → rest → next
- Rep exercises: manual "Complete set" → rest → next
- Timer: `endsAt` timestamp + 250 ms ticker; `AppState` tracks background time; pause stores remaining seconds
- Every completed set writes an `exercise_logs` row immediately (crash-safe)
- Session row created at start, finalized at end (or `abandonSession` on early exit)

## Theming

`useTheme()` resolves `dark | light | system` → concrete `Palette`. All colors/spacing/typography come from `src/theme/`.

## External integrations

- **FitMate AI** — local rule-based responder; swap `respond()` for a backend call to upgrade
- **Notifications** — `expo-notifications` local daily reminders
- **Health sync** — gated behind `healthKitEnabled`; requires dev build (documented, not faked)
- **EAS** — `eas.json`: development (dev client), preview (internal), production (auto-increment)

## Extending

See DEVELOPMENT_GUIDE.md — adding exercises/workouts is a data-only change.
