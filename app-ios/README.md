# Goliath for iPhone (TestFlight)

This folder wraps the Goliath web app (the files one folder up) in a native iPhone shell using Capacitor.
The app ships its own copy of the web files, so it opens instantly and works offline. Accounts, friends and messages
use the same Supabase backend as goliath-fit.vercel.app.

- Bundle ID: `com.schellshokked.goliath` (change it in `capacitor.config.json` **and** in Xcode before the first upload if you want a different one)
- iPhone only, portrait, iOS 16+
- Push notifications are not in this first build (web push doesn't work inside an iPhone app; it needs a native APNs setup later)

## 1. One-time setup in App Store Connect

1. You need a paid Apple Developer account ($99/yr).
2. developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** → App IDs → App.
   Description "Goliath", Bundle ID **Explicit** `com.schellshokked.goliath`. No extra capabilities are needed.
3. appstoreconnect.apple.com → My Apps → **+** → New App.
   Platform iOS, name "Goliath Strength Trainer" (must be unique on the store), language English,
   bundle ID `com.schellshokked.goliath`, SKU `goliath-1`.
4. In the app's **App Privacy** section, declare: email address and fitness data, linked to the user, used for app functionality, not for tracking.
   Privacy policy URL: `https://goliath-fit.vercel.app/privacy.html` (needed for external testers and the store).

## 2a. Build in the cloud (no Mac needed) — GitHub Actions

1. App Store Connect → Users and Access → Integrations → **App Store Connect API** → Team Keys → **+**.
   Name "GitHub", access **Admin** (needed for cloud signing). Download the `.p8` file (you can only download it once).
   Note the **Key ID** and the **Issuer ID** shown above the list.
2. Your Team ID: developer.apple.com/account → Membership details.
3. GitHub → schellshokked/goliath-fit → Settings → Secrets and variables → Actions → New repository secret, add:
   - `APPLE_TEAM_ID`
   - `APPSTORE_KEY_ID`
   - `APPSTORE_ISSUER_ID`
   - `APPSTORE_P8` — open the .p8 in a text editor and paste the whole thing, including the BEGIN/END lines
4. GitHub → Actions → **iOS → TestFlight** → Run workflow. Each run uploads a new build (build number = run number).

## 2b. Build on a Mac — Xcode

Needs Xcode 16 or newer and Node 24.

```bash
cd app-ios
npm install
npm run sync        # copies the web app in and updates the iOS project
npm run open        # opens Xcode
```

In Xcode: select the **App** target → Signing & Capabilities → tick *Automatically manage signing*, pick your Team.
Set the device to **Any iOS Device (arm64)** → Product → **Archive** → Distribute App → **App Store Connect** → Upload.
Bump *Build* (General tab) every upload.

## 3. TestFlight

After an upload, the build shows in App Store Connect → TestFlight within about 5–30 minutes.

- **Internal testers** (people on your App Store Connect team, up to 100): add them and they get it right away.
- **External testers** (anyone by email or public link, up to 10,000): the first build goes through a short Beta App Review.
  Fill in "Test Information" (what to test, a contact email) and a demo account login if reviewers need one.

Testers install the free **TestFlight** app on their iPhone and accept the invite.

## Updating the app

A new iPhone build starts by itself whenever a change to the app (index.html, auth.js, the icons, this folder, …)
reaches `main`; it uploads to TestFlight about 3 minutes later and Apple processes it in 5–30 minutes.
Changes that only touch docs or Supabase functions don't start a build. If several changes land close together,
only the newest is built. You can still start one by hand from Actions → **iOS → TestFlight** (that's also where
you set a new version number, e.g. 1.1). App Store releases still need each build submitted for review.

## Notifications, Apple Health and rest-timer alerts

The iPhone app uses Apple's own push service. One-time setup:

1. developer.apple.com → Identifiers → `com.schellshokked.goliath`: tick **Push Notifications** and **HealthKit**, Save.
2. developer.apple.com → Keys → **+**: tick **Apple Push Notifications service (APNs)**, register, download the `.p8`, note the Key ID.
3. supabase.com → the Goliath project → Edge Functions → **Secrets**, add:
   - `APNS_KEY_ID` – the key's ID
   - `APNS_TEAM_ID` – your Team ID
   - `APNS_P8` – the whole text of the `.p8` file (BEGIN/END lines included)

Until those secrets exist, notifications still go to Android/web, and the iPhone app just doesn't receive them.
Apple Health (workouts, weight, body fat, waist) and the rest-timer alert need no server setup; the app asks permission the first time.

## What's different inside the iPhone app

- `window.GOLIATH_NATIVE = "ios"` is set, so the app skips the service worker and the "Install" card,
  and sign-up / password-reset emails link to goliath-fit.vercel.app.
- **Delete account** is in the account menu (Apple requires it). It calls the `goliath-delete-account` Supabase function,
  which removes the user and, through the database's cascade rules, all their data.
