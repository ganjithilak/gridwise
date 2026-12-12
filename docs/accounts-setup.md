# Accounts, cloud sync and analytics

Signing in is optional. Without it the app is exactly as before: progress lives on the
device (AsyncStorage). With an account, a copy is kept in Supabase so progress survives a
reinstall and follows the learner to another phone. Analytics events are sent for everyone,
tied to an anonymous install ID (and the account ID when signed in).

Everything here runs inside Expo Go: no custom native build is needed.

## How it works

| Piece | File | Notes |
| --- | --- | --- |
| Supabase client | `src/cloud/client.ts` | Off when the two env vars are empty. |
| Sign-in | `src/cloud/auth.ts`, `app/account.tsx`, `app/auth/callback.tsx` | Email code, Apple (system sheet on iPhone, web elsewhere), Google (web). Sign out, delete account. |
| Sync | `src/cloud/sync.ts`, `src/cloud/merge.ts` | Device copy stays the source the app reads. Merges, never overwrites. |
| Analytics | `src/analytics/index.ts` | Typed events, queued on the device, sent in batches. |
| Database | `supabase/migrations/20261209000000_accounts_sync_analytics.sql` | Tables, row level security, `delete_my_account()`. |

**Sync rules.** It syncs on sign-in, when the app comes back to the front, and 3 seconds
after any change. Earned things are kept from both sides (lessons finished, tests passed,
badges, best scores, the higher XP, each day's XP). The profile and owed practice come from
the phone being used. A revision number on the row stops two phones overwriting each other.
Starting over from Profile clears the account too, and other phones follow. A different
account signing in on the same phone never inherits the previous account's progress.

**Events.** `lesson_start`, `lesson_complete` (wired into the lesson screen),
`paywall_view`, `purchase_start`, `purchase_complete`, `purchase_fail`, `purchase_restore`
(ready for the paywall, which does not exist yet), `sign_in`, `sign_out`. Call
`track('paywall_view', { source: 'locked-lesson' })` and so on; TypeScript checks the fields.
To add an event, add it to `Events` in `src/analytics/index.ts` and to the `check` list in a
new migration.

## One-time setup

1. **Supabase project.** Done: `gridwise` (ref `zrvlpjgilxipifonlerh`, region ap-south-1,
   free plan). For a fresh project, run the migration in the SQL editor or with `supabase db push`.
2. **Env vars.** Done: `.env` holds the project URL and publishable key (both are public by
   design). EAS builds read `.env` too. To use another project, put its values in `.env.local`.
3. **Redirect URLs** (Authentication > URL Configuration > Redirect URLs), for Apple and Google:
   - `gridwise://**` (installed builds)
   - `exp://**` (Expo Go while developing)
   - your web address, e.g. `https://gridwise.expo.app/**`, and `http://localhost:8081/**`
4. **Email sign-in.** With Supabase's built-in sender the email holds only a sign-in link,
   which opens the app at `/auth/callback` and signs in (open it on the same device). The
   built-in sender only delivers to the Supabase organization's own members and a few emails an
   hour, so before launch set up **custom SMTP** (Authentication > Emails > SMTP Settings).
   Until then a real learner who signs in by email never gets the link.

   The free route with no domain to buy is the team Gmail:
   1. Sign in to gridwise.app.team@gmail.com, turn on 2-Step Verification, then open
      myaccount.google.com/apppasswords and create an app password named "Supabase".
      Google shows 16 letters once: copy them.
   2. In Supabase, Authentication > Emails > SMTP Settings, turn on custom SMTP and fill in:
      sender email `gridwise.app.team@gmail.com`, sender name `Gridwise`, host `smtp.gmail.com`,
      port `587`, username `gridwise.app.team@gmail.com`, password the 16 letters. Save.
   3. Authentication > Rate Limits: raise "emails per hour" from the custom-SMTP default (30)
      to about 100. Gmail itself allows roughly 500 emails a day, plenty for the closed test
      and launch.
   4. Sign in on the web version with an address that is not in the Supabase organization
      and check the email arrives.

   Move to Resend or Postmark with a domain of Gridwise's own once sign-ups pass a few hundred
   a day, or if Gmail starts landing in spam. Custom SMTP also unlocks the templates: add
   `Your Gridwise code is {{ .Token }}` to "Magic link or OTP" and "Confirm sign up" so people
   can type the code instead, which is handier when the email is read on another device.
   Apple and Google buttons stay hidden until `EXPO_PUBLIC_AUTH_APPLE=true` /
   `EXPO_PUBLIC_AUTH_GOOGLE=true` is set in `.env` (do that once the provider below works),
   so learners never tap a button that ends on an error page.
5. **Google** (Authentication > Providers > Google). Done in Google Cloud with the team account
   gridwise.app.team@gmail.com. Android, iPhone and web all use the same *Web application*
   client: the app opens Google's page in the in-app browser and Supabase finishes the sign-in,
   so no Android client and no SHA-1 fingerprint are needed. (Those are only for Google's native
   one-tap sheet, which would need a custom native module.)
   1. https://console.cloud.google.com/projectcreate: project name `Gridwise`, no organisation.
   2. https://console.cloud.google.com/auth/overview, Get started. App name `Gridwise`, support
      email the team address, Audience **External**, contact email the team address. Leave the
      logo empty: a logo makes Google ask for brand verification.
   3. https://console.cloud.google.com/auth/clients, Create client, type **Web application**,
      name `Gridwise Supabase`. Authorized redirect URI:
      `https://zrvlpjgilxipifonlerh.supabase.co/auth/v1/callback`. Create, and keep the dialog
      with the client ID and secret open.
   4. https://supabase.com/dashboard/project/zrvlpjgilxipifonlerh/auth/providers, Google: turn it
      on, paste the client ID and the secret, leave "Skip nonce check" off, Save.
   5. https://console.cloud.google.com/auth/audience, **Publish app**, Confirm. While it says
      "Testing" only listed test users can sign in. The app only asks for name, email and
      picture, which Google does not review, so publishing is immediate.
   6. Test without a build: open
      `https://zrvlpjgilxipifonlerh.supabase.co/auth/v1/authorize?provider=google&redirect_to=https://gridwise.expo.app/`
      in Chrome. Google's account chooser means it works; a JSON error names what is missing.
   7. `EXPO_PUBLIC_AUTH_GOOGLE=true` in `.env` shows the button. On iPhone it stays hidden until
      `EXPO_PUBLIC_AUTH_APPLE=true` too, because the App Store requires Sign in with Apple
      alongside Google. Phones only get the button with a new build; the web after a redeploy.

   Google's page says "to continue to zrvlpjgilxipifonlerh.supabase.co". Showing "Gridwise"
   there needs a Supabase custom domain (paid plan); fine for launch.
6. **Apple** (Authentication > Providers > Apple): needs the paid Apple Developer account.
   - For the iPhone sheet, add the app's bundle ID to "Client IDs" (and `host.exp.Exponent`
     to test in Expo Go).
   - For Android and web, also create a Services ID and key in Apple Developer, and paste the
     Services ID and generated secret into Supabase. The secret expires every 6 months.
   - Until Apple is set up, the Apple button shows Supabase's "provider not enabled" message.
     App Store rules require Sign in with Apple whenever Google sign-in is offered on iOS.

## Account deletion

Learners delete their own account on the Account screen ("Delete my account", then "Delete it"),
which calls `delete_my_account()`. That removes the `auth.users` row; the `progress` row goes with
it (cascade) and past `events` rows stay with `user_id` set to null. Apple requires this in-app
path for any app with accounts.

Google Play also asks for a public web page: **https://gridwise.expo.app/delete-account**
(`app/delete-account.tsx`). It gives the in-app steps, the same steps on the web version
(https://gridwise.expo.app/account, for people who no longer have the app), and an email
request to gridwise.app.team@gmail.com (`SUPPORT_EMAIL` in `src/support.ts`). If an email request comes in, check it
comes from the account's address, then delete the user in Authentication > Users; the cascade
does the rest. The page promises it within 7 days and a reply to confirm.

If what deletion removes ever changes, change the migration, this page, `app/privacy.tsx` and the
Data safety answers in `docs/store-listing.md` together.

## Querying analytics

Events are write-only through the API. Read them in the SQL editor, for example:

```sql
-- Lesson funnel for the last 7 days
select props->>'lesson_id' as lesson,
       count(*) filter (where name = 'lesson_start')    as started,
       count(*) filter (where name = 'lesson_complete') as completed
from events
where at > now() - interval '7 days' and name in ('lesson_start', 'lesson_complete')
group by 1 order by 2 desc;

-- Paywall conversion
select count(distinct device_id) filter (where name = 'paywall_view')      as saw_paywall,
       count(distinct device_id) filter (where name = 'purchase_complete') as bought
from events where at > now() - interval '30 days';
```
