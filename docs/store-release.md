# Store builds: TestFlight, Google Play testing, and release

Gridwise is still worked on in Expo Go (see the README). This page is about the other path: real native builds, made by **EAS Build** in Expo's cloud and sent to the stores by **EAS Submit**. Everything here runs from Windows; no Mac is needed.

The settings live in two files:

- `app.json`: name, version, bundle id (`app.gridwise.mobile` on both platforms), icon, splash, permissions.
- `eas.json`: how builds are made (`preview`, `production`) and where they are sent (`submit.production`).

## 1. Accounts and credentials to create

Do these in order. The first two cost money and can take a day or two to be approved, so start them early.

| # | What | Cost | Needed for | Notes |
|---|------|------|------------|-------|
| 1 | **Expo organization** that owns the project (`gridwise-app`) | Free plan is enough to start | Every build | Already exists. Sign in with an account that is a member of it. The free plan has a limited number of low-priority cloud builds each month; when they run out, builds wait for the next month or a paid plan. |
| 2 | **Apple Developer Program** membership | US$99 a year | Any iOS build, TestFlight, App Store | Enroll at developer.apple.com/programs with an Apple ID that has two-factor authentication on. As an individual, the seller name shown on the App Store is your legal name. As a company you need a D-U-N-S number first. |
| 3 | **Google Play Console** developer account | US$25 once | Any Play Store track | Sign up at play.google.com/console. Google checks your identity. A new *personal* account must run a closed test with at least 12 testers opted in for 14 days in a row before it can ask for production access. An *organization* account skips that but needs a D-U-N-S number. |
| 4 | **App Store Connect app record** | Free | TestFlight | `eas submit` can create it for you the first time. The app name must be free on the App Store; "Gridwise" may already be taken, so have a second choice ready. |
| 5 | **App Store Connect API key** (`.p8`) | Free | Sending iOS builds without typing your Apple password | Let EAS create and store it: answer yes when `eas submit` offers. |
| 6 | **iOS distribution certificate and provisioning profile** | Free | Signing iOS builds | Let EAS create and store them: sign in with your Apple ID when `eas build` asks. |
| 7 | **Android upload keystore** | Free | Signing Android builds | EAS creates it on the first Android build. Download a backup once with `npx eas-cli@latest credentials` and keep it somewhere safe, outside the repo. |
| 8 | **Google Play app record** | Free | Play testing | Create it by hand in Play Console (Create app). Package name: `app.gridwise.mobile`. |
| 9 | **Google Cloud service account JSON** with access to the Play app | Free | `eas submit` for Android | Follow Expo's guide "Creating a Google Service Account Key for Play Store submissions". Save the file as `secrets/google-play-service-account.json`. The `secrets/` folder is ignored by git; never commit it. |
| 10 | **Privacy policy URL** | Free | Store listings on both stores | https://gridwise.expo.app/privacy, the in-app Privacy screen (`app/privacy.tsx`) served by the web version. Needed before an App Store review and for the Play data safety form. |
| 11 | **Support URL** | Free | App Store (required), Google Play (optional website field) | https://gridwise.expo.app/support, the in-app Help and support screen (`app/support.tsx`). |
| 12 | **Account deletion URL** | Free | Google Play (Data safety, "Delete account URL") | https://gridwise.expo.app/delete-account (`app/delete-account.tsx`). Gives the in-app steps, the web way for people who no longer have the app, and what is deleted and kept. |
| 13 | **Support email** | Free | Google Play (shown publicly), the Support and Delete your account pages | gridwise.app.team@gmail.com, set as `SUPPORT_EMAIL` in `src/support.ts`. Redeploy the web version (README, "As a web link") so both pages show it. |

All three pages are screens of the app, so they go live only when the web version is redeployed (`npx expo export --platform web`, then `npx eas-cli@latest deploy --prod`). Open each link in a private browser window afterwards to check it is public.

Only for paid subscriptions, later: the **Paid Apps agreement, bank and tax details** in App Store Connect, and a **payments profile** in Play Console. Neither is needed for testing.

## 2. One-time setup on this computer

```bash
npx eas-cli@latest login
```

Sign in as the Expo account that owns the project (`owner` in `app.json`).

## 3. iPhone: TestFlight

Build for the store. The first time, sign in with your Apple ID when asked and let EAS make the certificate and profile.

```bash
npx eas-cli@latest build --platform ios --profile production
```

Send the finished build to App Store Connect. The first time, let it create the app record and the API key.

```bash
npx eas-cli@latest submit --platform ios --latest
```

Apple takes 5 to 30 minutes to process the build. Then, in App Store Connect under TestFlight:

- **Internal testers** (up to 100 people who are members of your App Store Connect team) can install it straight away through the TestFlight app.
- **External testers** (anyone with an email or a public link, up to 10,000) need a short beta review by Apple for the first build of each version.

The export compliance question is already answered: `app.json` says the app uses no non-exempt encryption.

After the first submit, EAS prints the App Store Connect app id (`ascAppId`). Adding it to `eas.json` under `submit.production.ios` lets later submits run without questions.

## 4. Android: Google Play internal testing

Create the app in Play Console first (step 8 above). Then build:

```bash
npx eas-cli@latest build --platform android --profile production
```

**The very first upload has to be done by hand**, because Google's API refuses to upload to an app that has never had a build. Download the `.aab` from the build page on expo.dev, then in Play Console go to Testing, Internal testing, Create new release, and upload it.

After that, with the service account file in `secrets/`, later builds go up with:

```bash
npx eas-cli@latest submit --platform android --latest
```

That sends them to the **internal** track as a **draft** (set in `eas.json`); open Play Console to roll the draft out. Internal testing allows up to 100 testers by email list, and they install from a Play Store link.

To reach production with a personal account, also start a **closed test** (Testing, Closed testing) with 12 or more testers and keep them opted in for 14 days. Send builds to it with `npx eas-cli@latest submit --platform android --latest --profile closed`. The whole Play path, from account sign-up to the production release, is in [google-play.md](google-play.md).

## 5. Quick test builds without the stores

```bash
npx eas-cli@latest build --platform android --profile preview
```

This makes an `.apk` that anyone can install from a link on an Android phone. The iOS version of this (ad hoc) needs each iPhone registered first with `npx eas-cli@latest device:create`, so TestFlight is usually easier.

## 6. Version numbers

- `version` in `app.json` (now `1.0.0`) is the version people see. Raise it by hand for each store release.
- Build numbers (iOS `buildNumber`, Android `versionCode`) are kept by EAS (`appVersionSource: remote`) and go up by one on every production build (`autoIncrement`). Don't set them in `app.json`.

## 7. Before the first public release

Not needed for TestFlight internal testing or Play internal testing, but needed before a store review:

- Screenshots for each required phone size, a short and a long description, and the support URL (step 11).
- The privacy policy URL (step 10), Apple's App Privacy answers and Play's data safety form (both written out in `docs/store-listing.md`), and the account deletion URL (step 12).
- The web version redeployed, so the pages show the support email (step 13).
- Age rating questionnaires on both stores, and Play's content rating and target audience forms.
- A final app name.

## 8. Making a store build you will release

1. **Freeze features once the Google Play closed test starts.** From then until launch, main only
   takes fixes, so the 14 days test the app that actually ships. New worlds, lessons and
   features wait on their own branches and merge after launch.
2. **Build only from a green main.** The Checks workflow (type check, lint, tests) must have
   passed on the commit you build. Pull first: `git pull origin main`.
3. **Tag the commit you build**, so every store build can be traced to its code:

   ```bash
   git tag -a android-1.0.0-3 -m "Play internal testing, versionCode 3"
   git push origin android-1.0.0-3
   ```

   Use `android-<version>-<versionCode>` or `ios-<version>-<buildNumber>`; EAS prints the build
   number when the build finishes. Build 1.0.0 (3) was made from `460d69c`.
4. **Test it on a real phone** (internal testing track or the preview `.apk`) before sending it
   to testers or reviewers: one lesson, one game, sign in, close and reopen, and the Android
   back button.

## What is already set in `app.json` for the stores

- Bundle id and package name `app.gridwise.mobile`. **These cannot change once the store records exist**, so change them before step 4 or 8 if you want a different one.
- iPhone only (`supportsTablet: false`).
- No permissions requested. `expo-audio` plays the three sound effects only: no microphone, no recording, no background audio. The Android microphone, foreground service, overlay and storage permissions that libraries would otherwise add are blocked, so the Play listing and data safety form have nothing to explain.
- No non-exempt encryption, so TestFlight skips the export compliance question.
- Icon `assets/icon.png` (1024 by 1024), Android adaptive icon, and the splash screen with light and dark backgrounds.
