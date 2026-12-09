# Gridwise Pro: subscriptions

Gridwise Pro is one subscription, monthly or yearly, with a free trial. It unlocks the same `pro`
entitlement whether it was bought on an iPhone, an Android phone or the web, through RevenueCat.

| Platform | Store | Charged by |
| --- | --- | --- |
| iPhone | App Store | Apple |
| Android | Google Play | Google |
| Web (gridwise.expo.app) | RevenueCat Web Billing | Stripe |

## Switched off for version 1

Version 1 launches free. Pro is off unless the build sets `EXPO_PUBLIC_PRO_ENABLED=true`. While it
is off, nothing is locked, RevenueCat is never started, `/paywall` goes back to the farm, and the
Pro card on Profile is hidden. This branch is safe to merge before payments launch.

## What is free (first version, a guess to tune)

All in `src/pro/plan.ts`; change it there and the whole app follows.

- Free: Unit 0 Start Here and Unit 1 First Formulas, their unit test and practice rounds.
- Pro: Units 2, 3 and 4 and their tests, every mini game, and the Practice review round.
- `FREE_GAMES` lets one game be given away as a taster.

## Prices (guesses)

Shown on the paywall only until the store answers with the real, local price:
$6.99 a month, $39.99 a year (saves 52%), 7-day free trial on both. Set the real prices in App
Store Connect, Google Play Console and the RevenueCat Web Billing product; the paywall reads them.

## How it fits together

- `src/pro/plan.ts`: free/Pro split, fallback prices, legal links. Pure, tested.
- `src/pro/offer.ts`: turns the store's packages into the paywall's plans. Pure, tested.
- `src/pro/billing.ts`: the only file that calls `react-native-purchases`.
- `src/pro/store.ts`: Zustand store. Keeps the last Pro answer on the device so Pro opens offline,
  until its expiry date.
- `src/pro/gate.tsx`: `lockedNow` (used by `useLessonNav`), `ProOnly` (lesson screen), `proGame`
  (each mini game route).
- `app/paywall.tsx`: the paywall, opened as a modal. After buying it goes straight to what was tapped.

In a development build (`__DEV__`) the paywall has a "pretend to have Pro" switch for trying the
locked content in Expo Go.

## Expo Go and real purchases

`react-native-purchases` runs inside Expo Go: it notices Expo Go and swaps its native calls for
mock ones (RevenueCat's Preview API mode). The paywall and gating can be tried on a phone as today.
**Real purchases need a store build** made with EAS (`eas build`), which in turn needs:

- iOS: a paid Apple Developer account ($99 a year), the app in App Store Connect, the Paid
  Applications agreement signed, and two auto-renewable subscriptions in one group.
- Android: a Google Play Console account ($25 once), the app uploaded to a testing track at least
  once, and two subscriptions (or one subscription with monthly and yearly base plans).

EAS builds run in Expo's cloud, so this still works from Windows.

## Set-up checklist

1. RevenueCat: create a project. Add an App Store app, a Play Store app and a Web Billing app.
2. Connect Stripe to the Web Billing app in RevenueCat, and create the monthly and yearly web products there.
3. Create the store products, then in RevenueCat: entitlement `pro` with all six products attached,
   and a **current** offering with a Monthly package and an Annual package.
4. Put the three public SDK keys in `.env` (see `.env.example`) and in the EAS environment
   variables for builds. The web build reads `EXPO_PUBLIC_REVENUECAT_WEB_KEY` at export time.
5. Publish a privacy policy and terms of use and put their addresses in `LEGAL` in `src/pro/plan.ts`.
   Both stores reject subscription apps without them.

## Known limits

- No accounts yet. A web subscription belongs to the browser it was bought in, and a phone
  subscription to that Apple ID or Google account. Sharing Pro across devices needs sign-in
  (Supabase is the planned backend) and `Purchases.logIn(userId)`.
- Restore purchases is hidden on the web, where RevenueCat cannot restore.
