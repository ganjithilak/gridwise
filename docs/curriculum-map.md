# Gridwise — Curriculum Map

What each lesson introduces (I), reinforces (R) and requires (Q), how it fits the Golden
Apples Farm story, and which games reinforce it. Skill ids are those in
`src/content/excel/course.ts`. Status: every unit is now **rewritten** to the editorial standards
(Roots in Stage 2, the rest in Stage 8); Sharper Formulas, Words and Dates and Data Tools were
written to them from the start (9 Dec 2026).

## Narrative arc

The learner has been entrusted with running Golden Apples Farm for a growing season.

| Stage | Story | Units |
|---|---|---|
| Roots: foundations | Recording produce, stock and prices; reading and correcting the records | Start here |
| Trunk: developing the business | Totals, averages, stock left, revenue and profit with formulas | First formulas |
| Branches: improving operations | Comparing crops, suppliers and customers; categorising; working faster; filtering, highlighting, summarising and charting the records; answering questions with several conditions | Make it think; Getting around faster (side); Sharper formulas; Words and dates; Data tools; Totals that match |
| Fruit: applying knowledge | Independent projects, including beyond the farm | Put it to work |

## Roots — Start here (rewritten)

| Lesson | Story | I | R | Q |
|---|---|---|---|---|
| 0 Welcome to Golden Apples Farm | A new season; why the farm needs records | spreadsheet purpose; the words row, column, cell, select | — | — |
| 1 Cells and References | The stall's fruit price list | cell address | purpose | — |
| 2 Entering and Correcting Data | Keeping the stock record up to date | cell type (replace, edit, confirm, cancel) | cell address | cell address |
| 3 Selecting Rows and Columns | Reviewing stock and wholesale customers | select column, select row; range notation (B1:B5) | cell address | cell address |
| 4 Moving Around the Sheet | Navigating the stock record and customer orders | arrow keys, extend selection | select row/column (in a choice) | cell address |

**Dataset continuity (stock record, kg / price per kg):**

| | Carrots | Potatoes | Tomatoes | Apples |
|---|---|---|---|---|
| Lesson 0 (start of season) | 100 / $2.50 | 200 / $3.00 | 50 / $6.00 | — |
| Lesson 2 opens (a month in) | 15 / $2.50 | 120 / $3.00 | 30 / $6.00 | 80 / $4.00 |
| Lesson 2 ends | 115 / $3.00 | 110 / $2.75 | 80 / $6.00 | 100 / $4.50 |
| Lessons 3 and 4 | as lesson 2 ends | | | |

Lesson 0 also tracks stock sent to the roadside stall (carrots 100 picked, 40 sent, 60 left).
Practice rounds use separate records (stall deliveries, orchard pickers, supplier orders,
harvest log) so they assess the skill on unfamiliar data.

## Trunk — First Formulas (rewritten, Stage 8)

| Lesson | I | Q | Story |
|---|---|---|---|
| Add It Up | formula arithmetic, SUM range | cell address, type | The stall's week: profit (takings − costs) and totals; the week's harvest |
| The Average | AVERAGE | SUM range | Apples sold over a long weekend; the pickers' bins (a real 0); the stall shut on Sunday (an empty cell) |
| Smallest, Biggest, How Many | MIN/MAX, COUNT | ranges | Pickers' minutes to fill a bin; the stall's price list from Roots; customers who paid |
| AutoSum | AutoSum | SUM range | The month's feed and fuel; crates sold; the stall shut on Wednesday |
| Fill Down | fill handle | formulas | Takings per product (price × kg sold); the stall's week |
| Lock It with $ | absolute references | fill | A 10% rise in crate prices; pickers' bonus rate; each crop's share; the market's fee |

## Branches — Make It Think (rewritten, Stage 8)

| Lesson | I | Q | Story |
|---|---|---|---|
| True or False | comparisons | formulas | Which crops met their picking target; cool-room count against the record |
| IF | IF | comparisons | Met or Short against target; bins graded Pass or Fail; pickers' bonus |
| Count and Add What Matches | COUNTIF, SUMIF | ranges, comparisons | Wholesale orders by delivery route; the harvest log by crop |
| Look It Up | XLOOKUP, VLOOKUP | ranges | Pricing an order from the stall's list; the seed shed; who is on which orchard row |
| When Things Go Wrong | IFERROR | lookups | Kg per tree on replanted rows (#DIV/0!); figs not on the price list (#N/A); SUMM (#NAME?) |

Practice rounds use other farm records (pie kitchen, dairy, orchard temperatures, feed
supplier, paddocks). The wholesale customers are the Roots ones: River Cafe, Hill Market, Town
Grocer, plus Bay Deli. The games use the same customers and the same produce list.

## Branches (side) — Getting Around Faster (rewritten, Stage 8)

| Lesson | I | Q | Story |
|---|---|---|---|
| Select | select range (drag), select all | extend selection | Bins picked this week |
| Copy and Move | copy, cut | select range | The job plan; who is on which job; market tables |
| Sort and Undo | sort, undo | select | Ranking the day's pickers; the stall's stock; the delivery round |
| Make It Readable | bold, number formats | select | The month's costs; the stall's price list; a day at the market |

## Branches — Sharper Formulas (new, 9 Dec 2026)

| Lesson | I | Q | Story |
|---|---|---|---|
| Round It Off | ROUND | arithmetic | Pickers' kg per hour; the stall's price per kg (currency format only changes the look); the season report to the nearest 10; sharing the market fee |
| Both or Either | AND, OR | comparisons, IF | Top-grade bins (weight and no bruises); free delivery (kg or boxes); pickers' bonus; which van |
| Count Every Entry | COUNTA | COUNT | The pickers' sign-in sheet; a bin weighed as "Lost"; customers counted with COUNT by mistake; weights still to come |

## Branches — Words and Dates (new, 9 Dec 2026)

| Lesson | I | Q | Story |
|---|---|---|---|
| Join Text | & and CONCAT (one skill) | cell references | Crate labels; full names on the pay list; the driver's packing slip |
| Part of the Text | LEFT and RIGHT; LEN | IF | Crate batch codes (APL-0412: produce, dash, batch); a code typed one digit short |
| Tidy Text | TRIM; UPPER and LOWER | LEN, XLOOKUP | Names typed on the stall's tablet; codes and emails in the wrong capitals; a lookup broken by a stray space |
| Days and Dates | date arithmetic; TODAY | arithmetic | Days from planting to picking; cool-room sell-by dates; days until each delivery; days since a field was watered |

## Branches — Data Tools (new, 9 Dec 2026)

| Lesson | I | Q | Story |
|---|---|---|---|
| Filter the Table | filter (tick values; one > or < condition; Clear filter); SUBTOTAL | SUM, ranges | The stall's sales log by produce and by day; sales over 30 kg; boxes of apples and Ana's bins totalled under a filter; the van's Hill route |
| Highlight What Matters | colour rules (greater than, less than, equal to; red, amber or green) | comparisons | Prices over $5; the 50 kg picking target; pears for the cool room; carrot stock that stops being red; days left in the cool room |
| Drop-down Lists | drop-down lists (make one from a range; choose from it; what it refuses) | select range | Grading bins Top, Good or Jam; which driver takes each order; a typed name that matches the list, and one that does not |
| Pivot Tables | pivot table (rows and values; sum, count or average; Refresh) | SUM, COUNT, AVERAGE | The harvest log: kg per crop and per day; bins and the average bin per picker; Monday's apples re-weighed |
| Charts | charts (column, bar, line, pie; a chart follows its numbers) | select range | The season's kg per crop; takings through the week; each crop's share of the boxes; a plum typo fixed on the chart; apples against pears week by week |

The tools are checked by the sheet's state, not the taps, so any route to the right filter, rule, list, pivot or chart passes. The unit test (8 questions) mixes all five tools with SUBTOTAL.

Exercises always see 16 Mar 2026 as today. Crop names in the dates sheets are short (Leeks, Garlic) so three dates fit a small phone.

## Branches — Totals That Match (new, 12 Dec 2026, Pro)

The first of the Pro units that take the course past the everyday core. Each exercise sheet
is a record of five rows with the question beside it: column D asks, column E answers.

| Lesson | I | Q | Story |
|---|---|---|---|
| Two Rules at Once | COUNTIFS | COUNTIF | Saturday's harvest log (crop, picker, kg): Ana's apple pickings; apple pickings over 50 kg; North orders over 10 boxes; North cows over 20 litres; three rules at once |
| Add Up What Matches | SUMIFS (what to add comes first) | SUMIF | Ana's and Ben's apple kg; SUMIFS written in SUMIF's order and corrected; the River Cafe's North boxes; Saturday's apple takings; Ana's Saturday hours |
| The Average That Matches | AVERAGEIF; AVERAGEIFS | AVERAGE, IFERROR | Sunday's average picking per crop (apples 50, pears 33); no plums gives #DIV/0!, shown as None with IFERROR; North cows' average milk; the River Cafe's average North order |
| Rules From the Sheet | between (">=" and "<=" on one column); a rule from a cell (">"&C2, or the cell alone) | COUNTIFS, SUMIFS, & | Bins weighed 30 to 50 kg; > against >= at the edges; a target in C2 that the count follows when it changes; a band in D2:D3; a pay period between two dates |
| Best and Worst | MAXIFS and MINIFS (one skill) | MAX, MIN | Each picker's biggest and smallest picking; no figs gives 0, not an error; MAX corrected to MAXIFS; the warmest cool-room reading; the cheapest hay; the spread between the biggest and smallest apple picking |

The unit test (8 questions) uses a new record, the farmers' market weekend (day, produce,
boxes). Practice rounds reuse the feed deliveries, the milking and the wholesale orders.
The engine's COUNTIFS, SUMIFS, AVERAGEIF, AVERAGEIFS, MAXIFS and MINIFS are checked in
`src/engine/__tests__/functions.test.ts`; their cases also sit in the `ifs` sheet of
`test/fixtures/parity-seed.json`, waiting for the next run of the parity script in desktop Excel.

## Branches — Find Anything (new, 12 Dec 2026, Pro)

| Lesson | I | Q | Story |
|---|---|---|---|
| Where Is It? | MATCH (exact, with 0; down a column or along a row); INDEX (a place in a list, or a row and column of a block) | lookups | The stall's price list (Find in column D, answer in E); the picking queue; the customer list |
| INDEX and MATCH | INDEX with MATCH inside (one skill) | MATCH, INDEX, IFERROR | Prices and stock by name; who is on orchard row 3 (looking left, which VLOOKUP cannot); figs shown as Not sold; kg by picker and day with two MATCHes |
| In Which Band? | near-match lookups in band tables: VLOOKUP with TRUE, XLOOKUP with -1, MATCH with 1 | VLOOKUP, XLOOKUP, INDEX and MATCH | The wholesale discount by kg; delivery charges by km; bin grades by quality score; the pickers' bonus by bins |
| Many Choices | IFS, ending with TRUE as a catch-all; strictest test first | IF, comparisons | The pickers' bonus (100 from 20 bins, 50 from 15); freight by boxes; stars for bin scores; late fees on invoices; pay per kg in three tiers |

IFS answers are numbers in this lesson: a text answer for each of three outcomes would need
more than the five ready-made pieces a task may show. The unit test uses the seed shed, a
trailer's hire rates and the morning's milking. Engine cases for MATCH, INDEX and IFS are in
`functions.test.ts` and the `find` sheet of `parity-seed.json`.

## Branches — Dates and Numbers (new, 12 Dec 2026, Pro)

| Lesson | I | Q | Story |
|---|---|---|---|
| Make a Date | DATE (a month past 12 rolls on); YEAR, MONTH and DAY (one skill) | dates as numbers | Planting dates sent as three numbers; market sales by month; when each machine was bought; same day next year; the 1st of an invoice's month |
| Months Ahead | EDATE (forward and back; 31 Jan plus a month is 28 Feb); EOMONTH (0 this month, 1 next, +1 for the 1st of the next) | date arithmetic | Machine warranties and services; invoices due at month end; suppliers' end-of-next-month terms; lease reminders; when new pickers start on the payroll; days left in the month |
| Weekdays | WEEKDAY (Sunday 1, or Monday 1 with 2; weekend test with >5); NETWORKDAYS (with a holiday range) | comparisons | Market days; the roster; farm jobs in workdays; the Easter job without Good Friday and Easter Monday |
| Up, Down and Proper | ROUNDUP and ROUNDDOWN (one skill; 0 places and -1 for tens); PROPER (with TRIM inside) | ROUND, TRIM, UPPER | Crates for apple orders; full egg boxes; fence posts in bundles of ten; names from the sign-up form |

The unit test uses a seed order, licences and deliveries, the harvest job with a holiday,
compost bags and supplier names. DATE and TODAY formulas show as dates by themselves. Engine
cases for DATE, YEAR, MONTH, DAY, EDATE, EOMONTH, WEEKDAY, NETWORKDAYS, ROUNDUP, ROUNDDOWN
and PROPER are in `functions.test.ts` and the `dates` sheet of `parity-seed.json`.

## Branches — Bigger Workbooks (new, 12 Dec 2026, Pro)

| Lesson | I | Q | Story |
|---|---|---|---|
| Another Sheet | a cell on another sheet (tap the tab mid-formula; quotes for names with a space); sums that mix this sheet and another | references, arithmetic | Weekly picking sheets behind a Summary; orders priced from a Prices sheet; next week's prices; comparing weeks |
| Totals Across Sheets | ranges on another sheet in SUM, MAX, COUNTIF; lookups and SUMIF into a table on another sheet (tapping this sheet's tab to point back) | SUM, MAX, COUNTIF, VLOOKUP, SUMIF | Week totals and best crops; prices looked up from the Prices sheet; crop totals from the Sales log |
| One Summary | the same cell on every sheet (week 1 + week 2 + week 3); filling a cross-sheet formula down | fill, MAX, AVERAGE | The season by crop: total, best week, average week; the season's grand total; takings filled down |

Workbooks are new in the app: a sheet can list `tabs` (other sheets, by name) and formulas
reach them as `Prices!B2` or `'Week 1'!B2:B4`. Tabs sit along the bottom of the sheet; mid-formula
a tap on a tab brings that sheet up to point at, and Enter goes back. Demos tap tabs with a
`{ sheet: 'Week 1' }` step, which `typing()` writes for itself. Tab names are never retold in
other worlds. Freeze panes are still not taught: every sheet in the course fits on one screen.

## Branches — Clean Up Your Data (new, 13 Dec 2026, Pro)

| Lesson | I | Q | Story |
|---|---|---|---|
| Swap and Strip | SUBSTITUTE (one piece of text for another, or for nothing); VALUE (numbers typed as text back into numbers) | TRIM, SUM, & | Codes with dots instead of dashes, " kg" left on weights, phone numbers with spaces, "3 boxes" turned into 3 |
| Find the Spot | FIND and SEARCH (where a character sits); MID (a piece from the middle) | LEFT, RIGHT, LEN | Codes like AP-0042: the number in the middle; where the @ sits; "gala" found whatever its capitals |
| Split It Up | TEXTBEFORE and TEXTAFTER (split at a marker); TEXT (numbers and dates written as text, e.g. "$0.00", "dddd", "mmm") | &, dates | Surname-first bookings, email sites, shop signs, day names for market dates |

The unit test mixes all six skills on one messy farm export. TEXT reads the first section of a
format only. Engine cases are in the parity seed (sheet `clean`); FIND("", text) and IFNA follow
Excel where LibreOffice differs.

## Branches — Check Your Work (new, 13 Dec 2026, Pro)

| Lesson | I | Q | Story |
|---|---|---|---|
| Spot the Gaps | ISBLANK (a 0 is not blank); COUNTBLANK | IF, COUNT | Pickers' hours still to come in, pay only when hours are in, days nobody counted the stall |
| Is It a Number? | ISNUMBER and ISTEXT (dates are numbers); NOT | IF, SEARCH | Weights typed in as text or words, what has sold out, orders that mention gala (ISNUMBER(SEARCH(...))) |
| Catch the Misses | IFNA; ISERROR and ISNA | VLOOKUP, MATCH, IF | Orders for crops not on the price list, boxes not packed yet (#DIV/0!) |

The unit test mixes all six skills on one end-of-day sheet. IFERROR stays in Make It Think;
IFNA is taught as the safer choice for lookups because other errors still show.

## Fruit — Put It to Work (reviewed, Stage 8)

Two projects with no new skills: a cafe's week (unit 1 skills) and marking a class (unit 2
skills). They intentionally leave the farm, to show the skills transfer to work and home; each
summary now says so ("Away from the farm"). A third project, The Season Report (added 9 Dec
2026), returns to the farm: total kg, price per kg with ROUND, keep or review with IF and AND,
COUNTIF over the plans, a report line joined with &, and the season's length in days. A fourth, The Harvest Board (9 Dec 2026), is the packing shed's season board: the log filtered to one crop, a SUBTOTAL that follows the filter, a colour rule for the big crops, kg per picker in a pivot table, each crop against its target in a column chart, a drop-down list for where each crop goes, and the last four market weeks as a line chart.

## Game-to-curriculum map

Approved list (27 Nov 2026). Games test only what has been taught, and get harder as the
course progresses. All reuse the Workbench sheet (Stage 4).

| Game | Status | Reinforces | Unlocks after |
|---|---|---|---|
| Match Pairs | built (Stage 5) | words, references, shortcuts, symbols, functions, formula results, error values, formatting | per category: the lesson that teaches it |
| Speed Trial | rebuilt (Stage 5) | entering data (Enter, Esc, F2), rows and columns, arrows, stretching, then the side unit's shortcuts | each level when its lessons are finished |
| Formula Builder | built (Stage 5) | arithmetic, SUM, AVERAGE, MIN/MAX, COUNT, $, comparisons, IF, COUNTIF, SUMIF | Add It Up |
| Find the Error | built (Stage 5) | typed values, ranges, references, functions, $, IF, #DIV/0!, #NAME? | Entering and Correcting Data (values); formulas as taught |
| Cell Hunt | built (Stage 5) | cell references, rows and columns, blocks, arrow keys | Cells and References |
| Predict the Result | built (Stage 5) | what a formula returns | Add It Up |
| Grid Master | locked in Advanced Arcade | cell references, Shift + arrows | — |
