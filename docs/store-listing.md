# Store listing: App Store and Google Play

Everything the two store forms ask for, ready to paste. Version 1 is free, with no
subscription and no in-app purchases. The build and submit steps are in
[store-release.md](store-release.md).

"Excel" is Microsoft's trademark. It is used here only to say what the app teaches, never in
the app's name, subtitle or icon (App Store guideline 5.2.1; Google Play's metadata policy).
The Google Play short description names Excel in that teaching sense (chosen 12 Dec 2026), and
the full description ends with the line saying Gridwise is not made by or affiliated with Microsoft.

## Names

| Field | Limit | Text |
|---|---|---|
| App name (App Store) | 30 | Gridwise: Learn Spreadsheets |
| App name (Google Play) | 30 | Gridwise: Learn Spreadsheets |
| Subtitle (App Store) | 30 | Hands-on lessons, no quizzes |
| Short description (Google Play) | 80 | Learn Excel on your phone. Start from zero, finish like a pro. |

If "Gridwise" is taken on either store, the fallback is "Gridwise Sheets".

## Promotional text (App Store, 170, can change without a review)

Learn spreadsheets the way you will use them: one short lesson at a time, doing every step yourself in a real working sheet. No ads, no hearts, no timers.

## Description (both stores, 4,000)

Gridwise teaches spreadsheets by having you do them. Every lesson takes two or three minutes, and every step happens in a real, working sheet on your phone: you select the cells, type the formula, fill it down and see the answer appear.

HOW IT WORKS
• Teach: watch a short step, shown on a real sheet.
• Lesson: do it yourself, straight away. Hints are there if you want them.
• Apply: use it on a practical task, like updating a price or totalling a week's takings.

WHAT YOU WILL LEARN
• The sheet itself: cells, rows, columns, ranges and how to move around fast
• Your first formulas: + − × ÷, SUM, AVERAGE, MIN, MAX, COUNT and AutoSum
• Filling a formula down, and locking a cell with $
• Smarter formulas: IF, COUNTIF, SUMIF, VLOOKUP, XLOOKUP and IFERROR
• Reading and fixing error values such as #DIV/0! and #N/A
• Tidier figures and sharper tests: ROUND, AND, OR and COUNTA
• Text and dates: join, split and tidy text, and count the days between dates
• Data tools: filter a table, colour rules, drop-down lists, pivot tables and charts
• Real projects that put it all together

BUILT TO BE FAIR TO YOUR TIME
• Wrong answers cost nothing. Your work stays on screen so you can fix it.
• Already know something? Test out of a unit and skip ahead.
• Skills you get right are not repeated for the sake of it. Only what you missed comes back.
• Feedback that says what went wrong: "the data goes to row 6" rather than just "wrong".

A WORLD THAT GROWS WITH YOU
Your lessons sit along the roots of a plant on a small farm. As you learn, the roots spread and the plant grows. Cell, a cheerful little cloud, guides you from the farm's sky.

SIX QUICK GAMES
Match Pairs, Cell Hunt, Speed Trial, Find the Error, Formula Builder and Predict the Result, each on what you have already learned.

PRIVATE BY DESIGN
No ads and no tracking. No account needed: your progress is saved on your phone. Sign in, if you like, to keep it safe and take it to another phone.

The formulas behave as they do in Microsoft Excel: Gridwise's answers are checked against Excel's own. Gridwise is not made by or affiliated with Microsoft.

## Keywords (App Store, 100 characters, comma separated, no spaces after commas)

excel,spreadsheet,formulas,learn,sheets,vlookup,sum,office,course,training,lessons,data,skills

(94 characters.)

## Category and rating

| Field | App Store | Google Play |
|---|---|---|
| Primary category | Education | Education |
| Secondary category | Productivity | — |
| Tags (Play) | — | Education, Productivity |
| Age rating | 4+ (answer "None" to every content question) | IARC questionnaire: no violence, no user-generated content, no data sharing, no purchases → Everyone / PEGI 3 |
| Target audience (Play) | — | 13 and over. Choosing under-13 groups pulls in the Families policy and teacher-approval forms; it is not needed for launch. |
| Ads | — | "No, my app does not contain ads" |
| In-app purchases | None | None |

## Privacy

| Field | Answer |
|---|---|
| Privacy policy URL | https://gridwise.expo.app/privacy (the app's own Privacy screen, live once the web version is redeployed; see README "Update the web version"). The same text is in the app under Profile → About → Privacy policy. |
| Apple App Privacy | **Data Linked to You**: Contact Info → Email Address and Name (App Functionality; only when signed in; the name is the one typed on Profile). Identifiers → User ID (App Functionality, Analytics). User Content → Other User Content, i.e. learning progress (App Functionality). **Data Not Linked to You**: Usage Data → Product Interaction (Analytics), Identifiers → Device ID (Analytics; a random install ID, not the advertising ID). **Tracking: No** (nothing is used for ads or shared with data brokers). |
| Google Play data safety (form layout in [google-play.md](google-play.md)) | Data collected: **Yes**. Data shared: **No**. Personal info → Email address (optional, account management), Name (optional, the name typed on Profile, kept with the account) and User IDs (optional, the account id). App activity → App interactions and Other user-generated content (progress) (app functionality, analytics). Device or other IDs (analytics). Encrypted in transit: **Yes**. Users can request deletion: **Yes** (in-app: Account → Delete my account; on the web: https://gridwise.expo.app/delete-account). Account creation is optional. |
| Account deletion URL (Google Play) | https://gridwise.expo.app/delete-account (`app/delete-account.tsx`, live once the web version is redeployed). In-app steps, the web way without the app, what is deleted and what is kept. |

The policy screen (`app/privacy.tsx`) and these answers describe accounts, cloud sync and
analytics (Supabase, ap-south-1). Change all three together if what is collected changes.

## Contact

| Field | Text |
|---|---|
| Support URL | https://gridwise.expo.app/support (`app/support.tsx`, live once the web version is redeployed). The same page is in the app under Profile → About → Help and support. |
| Support email | gridwise.app.team@gmail.com (the partners' shared address). Shown publicly on Google Play and on the Support and Delete your account pages (`SUPPORT_EMAIL` in `src/support.ts`); redeploy the web version for the pages to show it. |
| Copyright (App Store) | 2026 + the developer's legal name. **Needs the owner.** |

## Screenshots

Made from the production web build, framed with a caption, in the project files
(`store-screenshots/`):

| Store slot | Size | Files |
|---|---|---|
| App Store iPhone 6.9" (required; Apple scales it to the smaller sizes) | 1290 × 2796 | `ios-6.9/1-farm.png` … `6-welcome.png` |
| Google Play phone (2 to 8 required) | 1080 × 1920 | `android-phone/1-farm.png` … `6-welcome.png` |
| Google Play feature graphic | 1024 × 500 | `google-play/feature-graphic.png` |

Captions, in order: Grow your spreadsheet skills · Learn by doing, in a real sheet · From your
first cell to real formulas · Six quick games · Find any cell at a glance · No ads. No hearts.
No timers.

They were taken in a phone-sized browser, not on a phone, so the clock and battery bar is
missing. Apple accepts that; retaking them on a real iPhone later would look more native.

## App Review notes (App Store)

> Signing in is optional (Profile → Save your progress) and only keeps progress in sync between devices; all content is available without it from first launch. Account deletion is under Account → Delete my account. To reach a formula lesson quickly, answer "A little" to "Have you used a spreadsheet before?".
