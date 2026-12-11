# Changelog

## [1.0.0] — 2026-12-10

### Added
- Full app scaffold: Expo SDK 58, TypeScript, Expo Router
- Design system: dark/light/system themes, VAIBHAV FIT palette (#C6F36A accent)
- 7-step onboarding with profile, goal, experience, preferences, targets
- 5-tab navigation with custom animated bottom bar + haptics
- Home dashboard: daily stats, workout recommendation, progress rings, weekly chart, streaks, quick actions, daily quote
- Workout library: 16 workouts, 40 exercises, search + filters, favourites
- Exercise detail: instructions, breathing, mistakes, safety
- Workout player: countdown, timed/rep sets, rest timers, pause/resume, skip/prev, timestamp-based background-safe timing, SQLite session persistence, completion summary
- Workout history with per-set logs
- Activity tracker: manual logging, device-integration disclaimer, 7-day view
- Progress analytics: 7/30/90/all ranges, comparisons, muscle distribution, goal completion
- Goals: editable targets + custom goals
- Challenges: 6 presets + custom, progress tracking
- Profile: Vaibhav Yadav identity, editable bio/links, photo upload, milestones
- FitMate AI: local assistant (exercise explainers, recommendations, progress Q&A)
- Settings: theme, units, rest duration, notifications, export, reset
- SQLite schema with migrations + seed; Zustand persisted stores
- Error boundary, empty states, haptic/sound toggles
- EAS build profiles (development/preview/production), iOS bundle id `com.vaibhavyadav.vaibhavfit`
- Branded app icon, splash, adaptive icons
- Documentation: README, IOS_DEPLOYMENT, DEVELOPMENT_GUIDE, TESTING
