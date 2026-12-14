/** @jest-environment node */
import { excelCourse } from '@/content/excel/course';
import { FUNCTIONS } from '@/engine';
import { buildRound } from '@/game/formulaBuilder';
import { errorRound } from '@/game/findTheError';
import { huntRound } from '@/game/cellHunt';
import { predictRound } from '@/game/predict';
import type { Exercise } from '@/lessons/types';

import { courseFor, toldIn, VOCABULARY } from '../course';
import { WORLD_IDS, type WorldId } from '../ids';
import { WORLDS } from '../catalogue';
import { reword, rewordText, vocabularyFor, type Vocabulary } from '../reword';

/**
 * Words that belong to the farm alone. A world that leaves one of them in a lesson has a hole
 * in its vocabulary: the learner would meet an apple in the builders' yard.
 */
const FARM_ONLY =
  /\b(farms?|stalls?|orchards?|paddocks?|apples?|pears?|plums?|carrots?|tomato(es)?|potato(es)?|crops?|takings|pick(ed|ers?|ings?)?|crates?|harvests?|cows?|hens|calves|milk(ing)?|hay|bales|eggs|honey|hives?|pumpkins?|goats|sheep|horses|graze|vet|pies|baked|jam|chutney|preserves|cheese|leeks|garlic|sown|planted|weeding|mowing|pruning|spray(ing)?|watered|bruises|figs|barley|wheat|oats|ducks)\b/i;

/**
 * Words a world uses that the farm's sheets also use and keep, checked by hand: they never
 * meet in one sheet where a formula tells them apart.
 */
const ALLOWED_SHARED: Partial<Record<WorldId, string[]>> = {
  build: ['item', 'pack', 'packing', 'product', 'red'],
  books: ['item', 'product', 'red', 'stock'],
  brand: ['email', 'red'],
  data: ['product', 'red'],
};

/** Words a world drops although another world keeps them: an office has no rain gauge or water tank. */
const ALSO_GONE: Partial<Record<WorldId, RegExp>> = {
  books: /\b(hen|lay (?:more|a)|cattle|trough|tanks?|litres?|lucerne|grass|spoils?(?! a total)|sell-by|sowing|graz\w*|re-weighed)\b/i,
};

const told = WORLD_IDS.filter((id): id is Exclude<WorldId, 'farm'> => id !== 'farm');

const exercisesOf = (world: WorldId): Exercise[] =>
  courseFor(world).units.flatMap((unit) => [...unit.lessons.flatMap((lesson) => [...lesson.exercises, ...(lesson.practice ?? [])]), ...(unit.checkpoint?.exercises ?? [])]);

/** Every string a learner could read or type in a value, with the key it sits under. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => strings(item, out));
  return out;
}

describe('rewording', () => {
  const words: Vocabulary = { words: { apples: 'screws', apple: 'screw', 'golden apples farm': 'Ironbark Yard', PER: 'NAL', 'per-': 'nal-', hour: 'hr' } };

  it('keeps the capitals the lesson was written with', () => {
    expect(rewordText('Apples, apples and APPLES', words)).toBe('Screws, screws and SCREWS');
  });

  it('prefers the longest phrase', () => {
    expect(rewordText('Welcome to Golden Apples Farm.', words)).toBe('Welcome to Ironbark Yard.');
  });

  it('only swaps whole words', () => {
    expect(rewordText('Pineapples and applesauce', words)).toBe('Pineapples and applesauce');
  });

  it('keeps a code apart from the everyday word it looks like', () => {
    expect(rewordText('PER-0388 costs 4 per kg; per-0388 is the same code', words)).toBe('NAL-0388 costs 4 per kg; nal-0388 is the same code');
  });

  it('fixes a and an', () => {
    expect(rewordText('Pick an apple, then a second apple.', words)).toBe('Pick a screw, then a second screw.');
    expect(rewordText('Paid by a hour', words)).toBe('Paid by an hr');
  });

  it('changes a formula only between its quotes', () => {
    expect(rewordText('=COUNTIF(A2:A5,"Apples")', words, true)).toBe('=COUNTIF(A2:A5,"Screws")');
    expect(reword({ reference: '=IF(B2>4,"apple","")', sheet: { grid: [['Apples', '=LEN("apples")']] }, hints: ['= , the apples cell'] }, words)).toEqual({
      reference: '=IF(B2>4,"screw","")',
      sheet: { grid: [['Screws', '=LEN("screws")']] },
      hints: ['= , the screws cell'],
    });
  });

  it('leaves the app’s own machinery alone', () => {
    const exercise = { id: 'apples', type: 'apple', skill: 'apples', key: 'apple', tap: 'A1', prompt: 'apples' };
    expect(reword(exercise, words)).toEqual({ ...exercise, prompt: 'screws' });
  });
});

describe('a world with words of its own for one lesson', () => {
  const words: Vocabulary = {
    words: { kg: 'units', Kg: 'Qty', cows: 'reps' },
    bracketed: { kg: 'qty' },
    lessons: { 'xl.u1.l2': { words: { litres: 'leads' }, lines: { 'The cows gave 96 litres.': 'The reps brought in 96 leads.' } } },
  };

  it('uses the short form inside a heading’s brackets, and the capital’s own word for a heading', () => {
    expect(rewordText('Stock (kg)', words)).toBe('Stock (qty)');
    expect(rewordText('Kg', words)).toBe('Qty');
    expect(rewordText('40 kg of apples', words)).toBe('40 units of apples');
  });

  it('keeps a lesson’s words to that lesson', () => {
    const own = vocabularyFor(words, 'xl.u1.l2');
    expect(rewordText('24 litres from the cows', own)).toBe('24 leads from the reps');
    expect(rewordText('The cows gave 96 litres.', own)).toBe('The reps brought in 96 leads.');
    expect(rewordText('24 litres from the cows', vocabularyFor(words, 'xl.u1.l3'))).toBe('24 litres from the reps');
  });
});

describe.each(told)('the %s world', (world) => {
  const vocabulary = VOCABULARY[world] as Vocabulary;

  it('is on the list a learner chooses from', () => {
    expect(WORLDS[world].name.length).toBeGreaterThan(0);
    expect(vocabulary).toBeTruthy();
  });

  it('never renames a function, or a word the keyboard uses', () => {
    const reserved = new Set([...Object.keys(FUNCTIONS), 'ENTER', 'TRUE', 'FALSE', 'SHIFT', 'CTRL', 'CUT', 'COPY', 'PASTE', 'SORT', 'FILTER', 'CHART', 'PIVOT', 'PIE', 'BAR', 'LINE', 'COLUMN', 'COLUMNS', 'ROW', 'ROWS', 'CELL', 'CELLS', 'SHEET', 'SHEETS', 'RANGE', 'FORMULA']);
    // A lesson's own words count too: "rows" as an orchard's rows would also rename the sheet's.
    const words = [vocabulary.words, ...Object.values(vocabulary.lessons ?? {}).map((lesson) => lesson.words ?? {})].flatMap((w) => Object.keys(w));
    expect(words.filter((word) => reserved.has(word.toUpperCase()))).toEqual([]);
  });

  it('leaves nothing of the farm behind', () => {
    const left = strings(courseFor(world).units).filter((text) => FARM_ONLY.test(text) || ALSO_GONE[world]?.test(text));
    expect(left).toEqual([]);
  });

  it('keeps every ID, so progress carries over between worlds', () => {
    const ids = (w: WorldId) => exercisesOf(w).map((exercise) => exercise.id);
    expect(ids(world)).toEqual(ids('farm'));
    expect(courseFor(world).units.flatMap((u) => u.lessons.map((l) => l.id))).toEqual(excelCourse.units.flatMap((u) => u.lessons.map((l) => l.id)));
  });

  it('keeps every cell about as wide as the farm’s, so sheets still fit a phone', () => {
    const farm = exercisesOf('farm');
    const wide: string[] = [];
    exercisesOf(world).forEach((exercise, i) => {
      const before = strings((farm[i] as { sheet?: unknown }).sheet ?? []);
      strings((exercise as { sheet?: unknown }).sheet ?? []).forEach((text, n) => {
        if (!text.startsWith('=') && text.length > Math.max(before[n].length + 2, 8)) wide.push(`${exercise.id}: ${before[n]} -> ${text}`);
      });
    });
    expect(wide).toEqual([]);
  });

  it('never gives a sheet two columns with the same heading', () => {
    const farm = exercisesOf('farm');
    const twice: string[] = [];
    exercisesOf(world).forEach((exercise, i) => {
      const heads = (sheet: unknown) => ((sheet as { grid?: unknown[][] } | undefined)?.grid?.[0] ?? []).filter((h): h is string => typeof h === 'string' && h !== '');
      const now = heads((exercise as { sheet?: unknown }).sheet);
      const was = heads((farm[i] as { sheet?: unknown }).sheet);
      if (new Set(now).size < new Set(was).size) twice.push(`${exercise.id}: ${now.join(', ')}`);
    });
    expect(twice).toEqual([]);
  });

  it('keeps different farm words different, so a count of one thing never picks up another', () => {
    const made = Object.values(vocabulary.words).map((word) => word.toLowerCase());
    const kept = strings(excelCourse.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises.map((e) => (e as { sheet?: unknown }).sheet))))
      .filter((text) => !text.startsWith('='))
      .map((text) => text.toLowerCase());
    // A new word must not be one the farm's sheets already use for something else and keep.
    const clash = made.filter((word) => kept.includes(word) && !(word in vocabulary.words) && rewordText(word, vocabulary) === word);
    expect([...new Set(clash)].sort()).toEqual(ALLOWED_SHARED[world] ?? []);
  });

  it('retells the games without changing their shape', () => {
    const taught = new Set(excelCourse.skills.map((skill) => skill.id));
    for (let seed = 1; seed <= 25; seed++) {
      const rounds = [errorRound(taught, [], seed), predictRound(taught, [], seed), buildRound(taught, [], 2, seed), huntRound(taught, 2, seed)];
      for (const round of rounds) {
        const retold = toldIn(world, round);
        const shape = (value: unknown): unknown =>
          Array.isArray(value) ? value.map(shape) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;
        expect(shape(retold)).toEqual(shape(round));
        expect(strings(retold).filter((text) => FARM_ONLY.test(text))).toEqual([]);
      }
    }
  });
});
