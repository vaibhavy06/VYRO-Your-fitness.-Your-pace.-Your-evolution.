# VAIBHAV FIT

**Build strength. Track progress. Become better.**

A personalized, offline-first fitness app built with Expo / React Native / TypeScript. Workout library, immersive workout player with set & rest timers, activity logging, analytics, goals, challenges, and a built-in fitness assistant — all persisted locally in SQLite.

## Features

- **Onboarding** — 7-step personalized setup (profile, goal, experience, preferences, targets)
- **Home dashboard** — greeting, daily stats, recommended workout, progress rings, weekly chart, streaks, quick actions
- **Workout library** — 16 workouts · 40 exercises across chest/back/arms/shoulders/legs/core/cardio/mobility, with search & filters
- **Workout player** — countdown, timed & rep-based sets, rest timers, pause/resume, skip/prev, background-safe timestamp timers, session persistence, completion summary
- **Exercise database** — instructions, breathing cues, common mistakes, safety notes
- **Activity tracker** — manual logging (steps, active minutes, calories) + honest HealthKit/Health Connect integration notes
- **Progress analytics** — 7/30/90-day & all-time charts (gifted-charts), period-over-period comparisons, goal completion, muscle distribution
- **Goals & challenges** — daily/weekly targets, custom goals, 6 preset + custom challenges with progress rings
- **Profile** — Vaibhav Yadav identity, editable bio/links, photo upload, fitness info, milestones timeline
- **FitMate AI** — built-in assistant (exercise explainers, workout recommendations, progress Q&A) — works fully offline; pluggable backend architecture
- **Settings** — dark/light/system theme, units, rest timer, notifications, haptics/sound, data export (JSON), full reset
- **iOS-ready** — Expo Router, SQLite, Reanimated, safe-area aware, EAS build profiles for dev/preview/production

## Tech stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 58 · React Native 0.88 · React 19 |
| Navigation | Expo Router (file-based) |
| Language | TypeScript (strict) |
| State | Zustand (persisted via AsyncStorage) |
| Database | expo-sqlite (local-first, offline) |
| Charts | react-native-gifted-charts |
| Icons | lucide-react-native |
| Animations | react-native-reanimated |
| Forms/validation | react-hook-form · zod |
| Notifications | expo-notifications (local) |
| Build | EAS Build (cloud iOS compilation) |

## Getting started

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your iPhone.

## Project structure

```
app/                  # Expo Router screens
  (onboarding)/       # 7-step onboarding
  (tabs)/             # Home · Workouts · Activity · Progress · Profile
  workout/[id].tsx    # Workout detail
  exercise/[id].tsx   # Exercise detail
  player/[id].tsx     # Workout player engine
  history/            # Session history + detail
  goals.tsx challenges.tsx settings.tsx fitmate.tsx
src/
  theme/              # Palette (dark/light), spacing, typography, useTheme, settings store
  store/              # Zustand stores (profile, settings, goals)
  db/                 # SQLite: schema, migrations, seed, repositories
  data/               # Exercise & workout definitions
  components/         # UI kit (Card, Button, ProgressRing, EmptyState, ErrorBoundary…)
  utils/              # Stats/date helpers, notifications
```

## Documentation

- [IOS_DEPLOYMENT.md](IOS_DEPLOYMENT.md) — iPhone install via Expo Go, dev builds, TestFlight
- [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) — architecture & how to extend
- [TESTING.md](TESTING.md) — what to verify and how
- [CHANGELOG.md](CHANGELOG.md)

## Author

**Vaibhav Yadav** — B.Tech CSE, Maharana Pratap Engineering College, MPGI · Research Intern, IIT Kanpur
[GitHub](https://github.com/vaibhavy06) · [LinkedIn](https://www.linkedin.com/in/vaibhav-yadav-59a716355/) · [LeetCode](https://leetcode.com/u/vaibhavyadav_2006/)
# VYRO-Your-fitness.-Your-pace.-Your-evolution.
