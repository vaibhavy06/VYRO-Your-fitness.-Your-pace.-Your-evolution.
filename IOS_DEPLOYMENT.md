# iOS Deployment — VAIBHAV FIT (Windows → iPhone)

You develop on Windows; all iOS compilation happens in **EAS cloud builders**. You never need a Mac or Xcode.

## Option A — Expo Go (fastest, no Apple account needed)

Works for ~90% of the app: onboarding, navigation, workout library, player, SQLite persistence, analytics, profile, settings, FitMate.

```bash
npm install
npx expo start
```

1. Install **Expo Go** from the App TestFlight/App Store on your iPhone.
2. Make sure the phone and PC are on the same Wi-Fi.
3. Scan the QR code in the terminal (or open the `exp://` URL).

Limitations in Expo Go: no HealthKit/Health Connect sync, no custom native modules, push notifications are limited to local notifications.

## Option B — Development build (native features)

Needed for Apple Health sync and any native module.

```bash
npm install -g eas-cli
eas login                     # free Expo account
eas build:configure          # links project, sets bundle id com.vaibhavyadav.vaibhavfit
eas build --platform ios --profile development
```

- EAS builds the IPA in the cloud (~15–30 min, first build longer).
- When it finishes, scan the QR code / download the IPA.
- **iOS requires signing**: a free Apple ID works for development builds but the device must be registered (EAS can register it automatically for personal teams). For reliable internal distribution a **paid Apple Developer Program** ($99/yr) is recommended.

Then run:

```bash
npx expo start --dev-client
```

and open the installed dev client.

## Option C — TestFlight (beta testing, recommended for real use)

Requires Apple Developer Program membership.

```bash
eas build --platform ios --profile production
eas submit --platform ios        # uploads to App Store Connect
```

Then in App Store Connect → TestFlight → add yourself as a tester → install **TestFlight** on iPhone → accept invite → install VAIBHAV FIT.

## Bundle identifiers

- iOS: `com.vaibhavyadav.vaibhavfit`
- Android: `com.vaibhavyadav.vaibhavfit`

Both are set in `app.json`. Do not change them after the first EAS build or store records will treat it as a new app.

## Permissions declared

- HealthKit read/write (only used when health sync is enabled in a dev build)
- Photo library / camera (profile picture)
- Notifications (optional reminders)

## Troubleshooting

- **"iOS builds require a Mac"** — not true for EAS; the build runs in Expo's cloud. Only `expo run:ios` needs a Mac.
- **Provisioning errors** — run `eas credentials` and let EAS manage certificates, or check your Apple Developer account status.
- **App won't connect in Expo Go** — same Wi-Fi, disable VPN, try `npx expo start --tunnel`.
- **Stale bundle** — `npx expo start -c` to clear cache.
