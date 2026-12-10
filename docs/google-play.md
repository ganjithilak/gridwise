# Google Play: from new account to public release

The Android side of the launch, in the order it happens. Tren signs up and pays for the
Play Console account (and the Apple Developer account) under their own ID, then adds THILAK as
an admin. THILAK does the day-to-day Android work. Build and submit commands are in
[store-release.md](store-release.md), and every text and answer to paste is in
[store-listing.md](store-listing.md). This page says where each one goes.

Rough timeline for a new **personal** account:

| When | What |
|---|---|
| Day 0 | Shared Gmail, Play Console sign-up, pay, upload ID |
| Day 1 to 3 | Google checks the ID and the Android phone. Meanwhile, redeploy the web pages |
| Day 3 | Create the app, fill in App content, first build into **internal testing** |
| Day 3 to 4 | Store listing done, first build into **closed testing**, invite 15 or more testers |
| Day 4 to 18 | Closed test: at least 12 testers opted in for 14 days in a row. Ship one or two updates from their feedback |
| Day 18 | Apply for production access (Google answers in about 7 days) |
| Day 25 or so | Production release, rolled out in stages |

## 1. Accounts

1. **Shared Gmail** for the business, gridwise.app.team@gmail.com (also used for the Apple Developer account).
   Turn on 2-Step Verification. Add both partners' phones, so either can get in.
2. **Play Console** at play.google.com/console/signup, signed in with that Gmail.
   - Account type: **Yourself** (personal). An organisation account skips the closed test
     but needs a D-U-N-S number; you can move to one later without losing the app.
   - Developer name: **Gridwise**. While the app is free, the store shows the developer
     name and country. Once it sells subscriptions, it also shows the legal name and address.
   - Contact email: the shared Gmail. Phone: Tren's.
   - Pay US$25, upload a driver's licence or passport (name and address must match exactly),
     and verify an Android phone through the Play Console app. The ID and card are Tren's,
     so the legal name on the account is Tren's. Any Android phone works for the device check
     (THILAK's is fine): install the Play Console app and sign in with the shared Gmail.
3. **Add THILAK as admin**: Users and permissions → Invite new users → THILAK's own Google
   account → Account permissions → **Admin (all permissions)**. THILAK accepts the email
   invite and can then do everything below without the shared password. Only the account
   owner (Tren) can do identity checks, the payments profile and closing the account.

## 2. Before the app record: make the public pages live

Google checks these links. The support email is set in `src/support.ts`; redeploy the web
version (README, "As a web link") and open each link in a private window:

- https://gridwise.expo.app/privacy
- https://gridwise.expo.app/support
- https://gridwise.expo.app/delete-account

## 3. Create the app

Home → **Create app**:

| Field | Answer |
|---|---|
| App name | Gridwise: Learn Spreadsheets |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | **Free**. This can never change to paid later; subscriptions inside a free app are fine. |
| Declarations | Tick the Developer Program Policies and US export laws boxes |

The package name (`app.gridwise.mobile`) is fixed by the first uploaded build and can never
change.

## 4. App content (Policy and programs → App content)

| Section | Answer |
|---|---|
| Privacy policy | https://gridwise.expo.app/privacy |
| App access | **All functionality is available without any special access.** Signing in is optional. |
| Ads | **No, my app does not contain ads.** |
| Content rating | Email: the shared Gmail. Category: **Reference, News, or Educational**. Answer No to every content question (no violence, sexual content, language, drugs, gambling). Users interacting or sharing content: **No**. Shares location: **No**. Digital purchases: **No** for v1. Expected result: Everyone / PEGI 3 / ACB G. |
| Target audience | **13 to 15, 16 to 17 and 18 and over.** Do not pick under-13 groups: that pulls in the Families policy. Appeal to children: **No**. |
| News app | No |
| Health apps | None |
| Financial features | My app doesn't provide any financial features |
| Government app | No |
| Advertising ID | **No.** The app has no ads and no ad SDK, and `app.json` blocks the `AD_ID` permission. |
| Data safety | Below |

### Data safety

The same answers as `store-listing.md`, laid out the way the form asks:

- **Does your app collect or share any of the required user data types?** Yes.
- **Is all of the user data collected encrypted in transit?** Yes.
- **Which account creation methods?** Username and password or other authentication
  (email code), OAuth (Google, Apple). Account creation is **optional**.
- **Delete account URL:** https://gridwise.expo.app/delete-account
- **Can users request that some data is deleted without deleting the account?** Yes: Profile →
  Start over clears progress on the phone and in the account.

| Data type | Collected | Shared | Optional? | Purposes |
|---|---|---|---|---|
| Personal info → Email address | Yes | No | Optional (only with an account) | Account management, App functionality |
| Personal info → Name (the name typed on Profile, kept with the account) | Yes | No | Optional (only with an account) | App functionality |
| App activity → App interactions | Yes | No | Required | Analytics, App functionality |
| App activity → Other user-generated content (learning progress) | Yes | No | Optional (cloud copy only with an account) | App functionality |
| Device or other IDs (random install ID, not the advertising ID) | Yes | No | Required | Analytics |

Processed ephemerally: **No** for all. Nothing else (location, contacts, photos, audio,
financial info, crash logs) is collected.

## 5. Store listing (Grow users → Store presence → Main store listing)

| Field | Where it comes from |
|---|---|
| App name, short description, full description | `store-listing.md` |
| App icon, 512 × 512 PNG | project files `store-screenshots/app-icon.png` |
| Feature graphic, 1024 × 500 | project files `store-screenshots/google-play/feature-graphic.png` |
| Phone screenshots | project files `store-screenshots/android-phone/1-farm.png` to `6-welcome.png`, in that order |
| Tablet screenshots | Leave empty: the app is phone-only |
| Category | Education. Tags: Education, Productivity (Store settings) |
| Contact email | gridwise.app.team@gmail.com (shown publicly) |
| Website | https://gridwise.expo.app/support |
| Countries | Store settings → All countries, or start with Australia, NZ, UK, US, Canada and India |

## 6. First build: internal testing

Internal testing has no review, so it is the fastest way to see the real Play build on a phone.

1. `npx eas-cli@latest build --platform android --profile production`
   (the first time, let EAS create the upload keystore, then back it up with
   `npx eas-cli@latest credentials`).
2. Testing → Internal testing → Testers: create a list with THILAK's and Tren's Google
   accounts.
3. Create new release, upload the `.aab` from the build page on expo.dev by hand (Google
   refuses API uploads before the first manual one), name it `1.0.0 (1)`, roll it out.
4. Open the opt-in link on an Android phone, install, and play through the first unit,
   sign-in, sync and account deletion.
5. Set up the service account key (`store-release.md`, step 9) so later builds go up with
   `eas submit`.

## 7. Closed test: 12 testers for 14 days

Google only unlocks production for a new personal account after a closed test with **at least
12 testers who stay opted in for 14 days in a row**. Days only count while 12 or more are opted
in, so invite more than 12.

**Set it up**

1. Make a Google Group from the shared Gmail at groups.google.com, for example
   `gridwise-testers`, with "Anyone on the web can ask to join" or invite-only. A group lets
   people join without you typing every email.
2. Testing → Closed testing → **Create track** or use the default (Alpha) → Testers → add
   the Google Group's email. Countries: the same as the listing.
3. Create a release with the latest build. With the service account set up:
   `npx eas-cli@latest submit --platform android --latest --profile closed`
   then roll out the draft in Play Console. Closed releases need a review (usually a few hours
   to two days for a new account), which is why the store listing and App content must be done
   first.
4. Copy the **opt-in link** (Testers tab) and send it with the invite below.

**Who to ask**

Aim for 15 to 20 people so a few dropping out does not reset the count: family, friends,
workmates, classmates, Tren's contacts, a local uni or TAFE study group. Each needs an Android
phone and a Google account (the email they join with must be the one signed in to Play on
their phone). Real people who actually open the app are worth more than tester-swap groups:
when you apply for production, Google asks how testers used the app and what you changed.

**Invite to send** (from the shared Gmail):

> Hi! We're launching Gridwise, an app that teaches spreadsheets with 2-minute hands-on
> lessons, and Google needs 12 people to test it for 2 weeks before it can go public.
> Could you help?
>
> 1. Join our tester group: [Google Group link]
> 2. Open this link on your Android phone and tap "Become a tester": [opt-in link]
> 3. Install Gridwise from the Play Store link on that page.
>
> Please keep it installed for 14 days and open it a few times (a lesson a day is perfect).
> Anything confusing, broken or great, just reply to this email. Thank you!

**During the 14 days**

- Day 1: check Testers shows 12 or more opted in. Chase anyone who joined the group but did
  not tap "Become a tester".
- Day 4 and day 10: a short nudge with something new to try (a game, a theme, the data
  tools unit).
- Ship at least one update from tester feedback (raise nothing by hand: EAS bumps the
  `versionCode`). Keep a note of each piece of feedback and what you changed, for the
  application below.
- Leave everyone opted in until production access is granted.

## 8. Apply for production access

Dashboard → **Apply for production** (shows once the 14 days are met). It asks, in short
answers. Draft answers, to fill in with what really happened:

- *How did you recruit testers?* Friends, family and colleagues through a Google Group, with
  a direct invite email.
- *How easy was it to recruit?* Fill in.
- *How did testers engage with the app?* Lessons, games, themes; how many finished a unit.
  Play Console's statistics for the closed track help here.
- *Summary of feedback and what you changed:* from the notes kept during the test.
- *Who is the app for?* Adults and teens who want practical spreadsheet skills for work or
  study, with no prior experience needed.
- *How does it provide value?* Hands-on lessons in a real working sheet, with the formulas
  checked against Excel's results, free with no ads.
- *Expected installs in the first year:* an honest estimate (for example 1,000 to 10,000).
- *Is the app ready for production?* Yes, with what changed since the first test build.

If Google says no, it explains why; fix that, keep testing, and apply again.

## 9. Production release

1. Production → Create new release → **Promote** the tested release from closed testing (or
   upload the latest build).
2. Release notes: "First release of Gridwise. Learn spreadsheets in 2-minute hands-on
   lessons."
3. Roll out to **20%** first. Watch Android vitals (crashes, ANRs) and reviews for two days,
   then go to 100%.
4. Review for a new account's first production release can take up to 7 days.

## Later: subscriptions

Not for v1. When the paid tier is ready: Setup → **Payments profile** (bank and tax details,
including the Australian tax info), then Monetise → Subscriptions. Remember that from then on
the store shows the legal name and address of the account owner, so this is a good moment to
decide whether to move to an organisation account (needs an ABN and a D-U-N-S number).
