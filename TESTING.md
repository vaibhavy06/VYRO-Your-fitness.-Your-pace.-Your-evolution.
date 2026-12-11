# Testing — VAIBHAV FIT

## Automated checks

```bash
npx tsc --noEmit        # strict TypeScript — must pass clean
npx expo export --platform ios --output-dir dist-test   # Metro bundle check
npx expo-doctor         # Expo dependency/config diagnostics
```

## Manual test plan

### First launch
- [ ] App opens to onboarding (fresh install)
- [ ] All 7 steps advance; name/age/height/weight validation works
- [ ] Finish lands on Home tab; relaunch skips onboarding (persisted)

### Navigation & theme
- [ ] 5 tabs switch correctly; active tab animates + haptic
- [ ] Settings → theme Dark/Light/System applies instantly
- [ ] Dynamic Island / notch safe areas respected (real device)

### Workouts
- [ ] Library: search, muscle/difficulty/equipment filters work
- [ ] Favourite toggle persists across restart
- [ ] Workout detail shows correct sets/reps/rest
- [ ] Player: countdown → exercise → rest → next exercise
- [ ] Timed exercises auto-advance; rep exercises wait for "Complete set"
- [ ] Pause freezes timer; resume continues; backgrounding app doesn't break timing
- [ ] Skip/Prev work; "End workout" saves partial session
- [ ] Completion summary shows duration/calories/% and returns home
- [ ] History lists the session with per-set logs

### Activity & analytics
- [ ] Manual log updates today's stats everywhere
- [ ] Progress charts update for 7/30/90/all ranges
- [ ] Empty states show before any data exists (no fabricated stats)

### Data & privacy
- [ ] Kill + relaunch app → all data persists (SQLite + AsyncStorage)
- [ ] Settings → Export produces JSON share sheet
- [ ] Settings → Reset clears everything and returns to onboarding

### iPhone-specific
- [ ] Expo Go: scan QR, full flow works
- [ ] Dev build: notifications permission prompt appears only when enabling reminders
- [ ] Profile photo picker works (expo-image-picker)

## Known limitations (honest list)

- HealthKit/Health Connect sync is stubbed — requires native dev build + module integration; toggle exists but does not import data in Expo Go.
- FitMate AI is a local rule-based assistant; remote LLM backend is an architecture seam, not yet wired.
- Sound effects setting is stored but no sound files are bundled yet (haptics are active).
- Charts show manual + workout-derived calories; they are estimates, not sensor measurements.
