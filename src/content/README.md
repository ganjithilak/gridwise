# Course content

Lessons are data. How to add one is in the project README ("Adding or changing a lesson").

Before writing or editing any learner-facing text, read:

- [docs/editorial-standards.md](../../docs/editorial-standards.md): voice, feedback, terminology, technical accuracy, lesson structure.
- [docs/curriculum-map.md](../../docs/curriculum-map.md): what each lesson introduces and requires, the farm story, and the figures that carry from lesson to lesson.

Exercise IDs are permanent: rewrite an exercise under its existing ID, add new ones to
`src/content/ids.ts`, and move removed ones to `RETIRED_IDS`.

## Worlds

The farm's lessons are the master copy. Another world (see `src/worlds`) is the same course
told with its own vocabulary: `src/worlds/words/<world>.ts` maps the farm's words to the
world's ("apples" to "screws"), and `reword` swaps them in every sheet, prompt and hint, and
inside the quotes of a formula. Numbers, cell references and IDs never change.

- Write new lessons for the farm. Then run the tests: the content lint runs on every world,
  and `src/worlds/__tests__/worlds.test.ts` fails if a farm word is left with no word for it.
- Keep a world's word no longer than the farm's where you can, and the same length for
  anything the text lessons count (Apples and Screws are both 6 letters).
- A line that a word swap leaves reading badly goes in the vocabulary's `lines`, rewritten whole.
