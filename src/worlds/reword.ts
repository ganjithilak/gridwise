/**
 * Rewording: how a lesson written for Golden Apples Farm is told in another world.
 *
 * The farm's lessons are the master copy. A world brings a vocabulary (apples become cement,
 * the stall becomes the yard) and this module swaps the words wherever they are shown or
 * typed: in the sheet, in the prompts and hints, and inside the quotes of a formula. The
 * numbers, the cell references and the functions never change, so every answer and every
 * worked solution stays exactly as it was checked for the farm.
 */

export interface Vocabulary {
  /**
   * Farm word or phrase (lower case) to this world's. Capitals follow the lesson: "Apples"
   * becomes "Cement", "APL" becomes "CMT". Whole words only.
   */
  words: Record<string, string>;
  /** Whole lines that a word swap would leave reading badly, rewritten by hand. */
  lines?: Record<string, string>;
  /** What a word becomes when it stands alone in brackets, as a unit does in a heading: "Stock (kg)". */
  bracketed?: Record<string, string>;
  /**
   * Words and lines for one lesson or checkpoint alone, by its ID. A side story (the cows, the
   * hives) is told differently from lesson to lesson, so its words can be too. They win over
   * the world's own.
   */
  lessons?: Record<string, { words?: Record<string, string>; lines?: Record<string, string> }>;
}

const scoped = new WeakMap<Vocabulary, Map<string, Vocabulary>>();

/** The vocabulary as one lesson or checkpoint uses it. */
export function vocabularyFor(vocabulary: Vocabulary, id: string): Vocabulary {
  const own = vocabulary.lessons?.[id];
  if (!own) return vocabulary;
  const known = scoped.get(vocabulary) ?? new Map<string, Vocabulary>();
  scoped.set(vocabulary, known);
  let made = known.get(id);
  if (!made) {
    made = { words: { ...vocabulary.words, ...own.words }, lines: { ...vocabulary.lines, ...own.lines }, bracketed: vocabulary.bracketed };
    known.set(id, made);
  }
  return made;
}

/** Parts of a lesson that are the app's own machinery, never something a learner reads. */
const MACHINERY = new Set([
  'id',
  'type',
  'skill',
  'skills',
  'newSkills',
  'key',
  'hideKeys',
  'tap',
  'drag',
  'fill',
  'cell',
  'range',
  'over',
  'select',
  'fn',
  'tool',
  'tools',
  'combo',
  'field',
  'numFmt',
  'op',
  'colour',
  'chartType',
  'stage',
  'simulator',
  'correct',
]);

/** Formulas and their pieces: only the text between double quotes is the learner's data. */
const FORMULAS = new Set(['chip', 'chips', 'tokens', 'reference', 'formula', 'broken']);

/** The key a sheet tab's name is reworded under: never reworded. */
const TAB_NAME = '#tab-name';

/** Where a sheet keeps what its cells hold. */
const CELLS = new Set(['grid', 'cells']);

type Phrase = { parts: string[]; to: string; exact: boolean };

interface Compiled {
  /** Phrases by their first word, longest first. */
  byFirst: Map<string, Phrase[]>;
  lines: Record<string, string>;
  bracketed: Record<string, string>;
}

const compiled = new WeakMap<Vocabulary, Compiled>();

const split = (text: string): string[] => text.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? [];
const isWord = (token: string): boolean => /^[A-Za-z]/.test(token);

function compile(vocabulary: Vocabulary): Compiled {
  const known = compiled.get(vocabulary);
  if (known) return known;
  const byFirst = new Map<string, Phrase[]>();
  for (const [from, to] of Object.entries(vocabulary.words)) {
    // A key written with capitals (a code such as PER) only matches written exactly that way.
    const exact = from !== from.toLowerCase();
    const parts = split(exact ? from : from.toLowerCase());
    const first = parts[0].toLowerCase();
    const list = byFirst.get(first) ?? [];
    list.push({ parts, to, exact });
    byFirst.set(first, list);
  }
  // Longest first, and a key written with capitals before the same word written without.
  for (const list of byFirst.values()) list.sort((a, b) => b.parts.length - a.parts.length || Number(b.exact) - Number(a.exact));
  const made = { byFirst, lines: vocabulary.lines ?? {}, bracketed: vocabulary.bracketed ?? {} };
  compiled.set(vocabulary, made);
  return made;
}

/** Gives `to` the capitals `as` was written with: APPLES, Apples or apples. */
function recase(to: string, as: string): string {
  if (as.length > 1 && as === as.toUpperCase()) return to.toUpperCase();
  if (as[0] !== as[0].toLowerCase()) return to[0].toUpperCase() + to.slice(1);
  return to;
}

function matches(token: string, part: string, exact: boolean, last: boolean): boolean {
  const written = exact ? token : token.toLowerCase();
  return last && !isWord(part) ? written.startsWith(part) : written === part;
}

const VOWEL_SOUND = /^(?:[aeio]|u(?![ns]i|se)|h(?:our|rs?\b))/i;

function swapWords(text: string, { byFirst, bracketed }: Compiled): string {
  const tokens = split(text);
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    const short = isWord(token) && (tokens[i - 1] ?? '').endsWith('(') && (tokens[i + 1] ?? '').startsWith(')') ? bracketed[token.toLowerCase()] : undefined;
    if (short !== undefined) {
      out.push(recase(short, token));
      i++;
      continue;
    }
    const candidates = isWord(token) ? byFirst.get(token.toLowerCase()) : undefined;
    const hit = candidates?.find((phrase) => phrase.parts.every((part, k) => matches(tokens[i + k] ?? '', part, phrase.exact, k === phrase.parts.length - 1)));
    if (!hit) {
      out.push(token);
      i++;
      continue;
    }
    const word = hit.exact ? hit.to : recase(hit.to, token);
    // "an apple" must not become "an brick".
    const article = out.length >= 2 && out[out.length - 1] === ' ' ? out[out.length - 2] : '';
    if (/^an?$/i.test(article)) {
      const right = VOWEL_SOUND.test(word) ? 'an' : 'a';
      out[out.length - 2] = article[0] === 'A' ? right[0].toUpperCase() + right.slice(1) : right;
    }
    out.push(word);
    // A key that ends in a sign ("per-") takes only that much of what follows the word.
    const lastPart = hit.parts[hit.parts.length - 1];
    const lastToken = tokens[i + hit.parts.length - 1];
    if (!isWord(lastPart) && lastToken.length > lastPart.length) out.push(lastToken.slice(lastPart.length));
    i += hit.parts.length;
  }
  return out.join('');
}

/** One string, reworded. `quotedOnly` is for formulas: only the text in double quotes changes. */
export function rewordText(text: string, vocabulary: Vocabulary, quotedOnly = false): string {
  const c = compile(vocabulary);
  const line = c.lines[text];
  if (line !== undefined) return line;
  if (!quotedOnly) return swapWords(text, c);
  return text.replace(/"[^"]*"/g, (quoted) => swapWords(quoted, c));
}

/** A lesson, a unit or a whole course, reworded. Nothing is changed in place. */
export function reword<T>(value: T, vocabulary: Vocabulary, key = ''): T {
  if (typeof value === 'string') {
    // A sheet's tab name is how formulas reach it (Prices!B2), so it never changes.
    if (MACHINERY.has(key) || key === 'sheet' || key === TAB_NAME) return value;
    // In a cell, = starts a formula. In a hint it may only be the first key to press.
    return rewordText(value, vocabulary, FORMULAS.has(key) || (CELLS.has(key) && value.startsWith('='))) as T;
  }
  if (Array.isArray(value)) return (MACHINERY.has(key) ? value : value.map((item) => reword(item, vocabulary, key))) as T;
  if (value && typeof value === 'object') {
    if (MACHINERY.has(key)) return value;
    const out: Record<string, unknown> = {};
    // A sheet's `cells` and `formats` are keyed by cell address: the address is not a word, what it holds may be.
    // A sheet's name is its tab's name, which formulas use (Prices!B2): it is kept as it is.
    const isSheet = 'cols' in value && 'rows' in value;
    for (const [k, v] of Object.entries(value)) {
      out[k] = reword(v, vocabulary, isSheet && k === 'name' ? TAB_NAME : /^[A-Z]+[0-9]+(?::[A-Z]+[0-9]+)?$/.test(k) ? key : k);
    }
    return out as T;
  }
  return value;
}
