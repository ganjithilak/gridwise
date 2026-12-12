# Gridwise — Editorial Standards

Permanent rules for every learner-facing word: lessons, hints, tips, feedback, Cell's
dialogue, games, onboarding and the interface. The content tests (`src/content/__tests__`)
enforce the measurable parts, including a wording test (no exclamation marks or praise, the
approved terms, Australian spelling); this document covers the rest.

## Voice

An experienced, approachable educator who respects the learner's intelligence (ages 12–65,
many learning for work).

- **Australian English** (organise, colour, centre, kilogram), except Excel's own terms
  (Format Cells, AutoSum, Fill Handle are spelled as Excel spells them).
- Natural, complete sentences. No robotic fragments, no baby talk, no exclamation-mark praise.
- Explain *why* as well as *what*, in one short line.
- The farm gives a reason to learn each skill; it never replaces the instruction. One farm
  reference per screen is plenty. No forced agricultural puns.
- Define a term the first time it appears ("the active cell: the cell with the outline").

## Feedback

Feedback reinforces knowledge; it neither celebrates nor criticises.

| Situation | Pattern | Example |
|---|---|---|
| Correct | Title **Correct** / **That's right**, then the reason | "C2 is where column C meets row 2. That name is its cell reference." |
| Nearly right | Say what is right, then what to check | "You're in the correct column. Check the row number and try again." |
| Formula wrong | Name exactly what the formula does (`src/lessons/mistakes.ts`) | "Your formula covers B2:B4, so B5 is left out." |
| Never | "Wrong!", "Amazing!", "Superstar!", "Excellent work!" | — |

A lesson's own `praise` is used only when the task needs its own wording, never for extra
enthusiasm. The explanation (`explain`) never starts with "Correct": the title says it.

## Cell, the mascot

A knowledgeable, patient tutor: not a children's mascot and not an automated marker. Warm,
brief, specific. Cell introduces what is coming, points out what matters, and stays calm when
something goes wrong. It never punishes, never gushes, and never talks down. Cell's sky speech
uses the same voice as lessons.

Feedback titles come from `src/lessons/voice.ts` so they vary without becoming mechanical. Each
exercise always gets the same line for the same situation:

| Situation | Lines |
|---|---|
| Right first time | Correct · That's right · Exactly · Spot on · Yes, that's it · Precisely |
| Right after a hint or a miss | That's it · There it is · Got it now · That's the one · Correct |
| Not passed | Not quite · Not yet · Have another look · Check that again (never "nearly": the message says what to check) |
| Right result, other method | Right result, different method |

Demonstrations may have Cell speak without touching the sheet (`{ say: '…' }`). Use it for
story and context so the selection only moves when the movement means something.

## Approved terminology

| Use | Not | Notes |
|---|---|---|
| select (a cell) | pick, choose, tap on | "Tap" only for the physical gesture on the phone. "Pick" stays for the harvest |
| active cell | current cell, chosen cell | The outlined cell |
| cell reference | cell name, address | "B3": column letter, then row number |
| range | block, area | "B2:B5": first cell, colon, last cell. "Block" is acceptable in Roots before ranges are taught |
| enter (a value) / type | put, write | |
| replace (typing over) / edit (part of an entry) | change | Excel's distinction: typing replaces; F2 or double-click edits |
| formula bar | the bar | Shows what a cell actually contains |
| Name Box | top left, the box | Shows the active cell's reference |
| heading | title, label | Row 1 |
| extend (a selection) | stretch, grow | Shift + arrow |
| currency format | money format | Excel's Number Format name is "Currency" |
| Ctrl / Cmd | Control/Command in prompts | Prompts use `{mod}` where Windows and Mac differ |

## Technical accuracy

Every lesson must describe how Excel actually behaves. Where the phone works differently,
say so.

- **Selecting vs editing.** Typing into a selected cell replaces its contents, formulas
  included: select, then type =. To change part of an entry: a second tap here; F2 or
  double-click in Excel. Never "tap it again to type". (Exception: tasks with a toolbar need the
  second tap, and say so.)
- **Confirm and cancel.** Enter confirms; ✕ in the formula bar here, Esc in Excel, cancels.
- **Windows vs Mac.** Ctrl + Space selects a column on both (Control, not Command, on a Mac).
  Copy, paste, undo: Ctrl on Windows, Cmd on a Mac (`{mod}` in prompts).
- **Key strip.** On the phone, Ctrl and Shift stay held until used; on a keyboard they are held
  down. Say so when a shortcut is first taught.
- **Formats.** A format changes how a value looks, never the value: enter 2.75, not $2.75.
- **Prerequisites.** Never ask for a shortcut, function, gesture or term before it has been
  demonstrated (`newSkills` must appear in a demo first; enforced).

## Lesson structure

Teach, Lesson, Apply, carried out as:

1. Introduce the concept and why it matters on the farm (demo dialogue, one idea per screen,
   60 characters at most).
2. Demonstrate it (the demo's script).
3. Guided practice (the demo's "Your turn", with hints).
4. Independent practice (grid tasks, fewer hints in the prompt).
5. Apply it to a real farm task (`apply: true`).
6. Recap: two or three points (80 characters each) that also point forward.

Nine or ten exercises per lesson (enforced): a lesson is a full session of doing, not a
taster. Each lesson also has a practice pool of at least three exercises per new skill
(four or more in all), with fresh figures, for practice rounds and the Practice tab. Orientation lessons may use recognition tasks
instead of practice. Choice questions stay at or below one in five. Each later task in a
lesson should give less help in its prompt than the one before.

## Data and continuity

- Related tasks carry the sheet forward (`withCells`), so the learner's own changes persist.
- Use a fresh dataset for independent practice and assessment.
- Produce in lessons matches the farm stall: apples, golden apples, pears, plums, tomatoes,
  carrots, potatoes (plus preserves, oil, milk, pies). Fruit projects (unit 4) deliberately
  leave the farm to show the skills transfer.
- Figures must stay consistent between lessons; see the dataset notes in
  [curriculum-map.md](curriculum-map.md).

## Length limits (enforced by tests)

Prompt and hint 80 characters; explanation 110; demo caption 60; tip 70; recap point 80;
two or three tips per exercise, never repeated within a lesson, never giving the answer.
