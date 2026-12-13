import { err, isError, type CellError, type Scalar } from './errors';
import { roundHalfAway } from './format';
import { compareValues, isRange, numbersIn, toNumber, toText, type EvalEnv, type RangeValue, type Value } from './values';

export interface FunctionDef {
  name: string;
  /** Fewest and most arguments allowed. */
  min: number;
  max: number;
  /**
   * After this many arguments the rest come in pairs (a range, then its rule), as in
   * COUNTIFS and SUMIFS. Left out for functions that take any count.
   */
  pairsAfter?: number;
  /** Shown as a hint while typing, e.g. "SUM(number1, [number2], ...)". */
  signature: string;
  /** One line a beginner can understand. */
  summary: string;
  run(args: Value[], env: EvalEnv): Scalar;
}

const define = (def: FunctionDef): FunctionDef => def;

type Plain = Exclude<Scalar, CellError>;

const NEEDS_ONE_CELL = 'This needs one cell here, not a whole range.';

/** The single value an argument stands for. A reference to one cell is that cell's value. */
function single(arg: Value): Scalar {
  if (!isRange(arg)) return arg;
  if (arg.rows.length === 1 && arg.rows[0].length === 1) return arg.rows[0][0];
  return err('#VALUE!', NEEDS_ONE_CELL);
}

function numberArg(arg: Value): number | CellError {
  return toNumber(single(arg));
}

function textArg(arg: Value): string | CellError {
  const v = single(arg);
  return isError(v) ? v : toText(v);
}

/** Excel's idea of true and false: numbers are true unless zero, and "TRUE"/"FALSE" as text count. */
function toBool(v: Scalar): boolean | CellError {
  if (isError(v)) return v;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (v === null) return false;
  const upper = v.trim().toUpperCase();
  if (upper === 'TRUE') return true;
  if (upper === 'FALSE') return false;
  return err('#VALUE!', `"${v}" is text, so it can't be used as true or false.`);
}

/** Every cell in the arguments, in reading order. */
function flatten(args: Value[]): Scalar[] {
  const out: Scalar[] = [];
  for (const arg of args) {
    if (isRange(arg)) for (const row of arg.rows) out.push(...row);
    else out.push(arg);
  }
  return out;
}

/**
 * The true/false values AND and OR look at. Inside a range, text and blanks are skipped;
 * typed straight in, text must read as TRUE or FALSE.
 */
function logicalsIn(args: Value[]): boolean[] | CellError {
  const out: boolean[] = [];
  for (const arg of args) {
    if (isRange(arg)) {
      for (const row of arg.rows) {
        for (const v of row) {
          if (isError(v)) return v;
          if (typeof v === 'boolean') out.push(v);
          else if (typeof v === 'number') out.push(v !== 0);
        }
      }
      continue;
    }
    const b = toBool(arg);
    if (isError(b)) return b;
    out.push(b);
  }
  if (out.length === 0) return err('#VALUE!', 'There is nothing here that is true or false.');
  return out;
}

// ---- criteria (">100", "North", "a*") ---------------------------------------------------

const NUMERIC = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
type CriteriaOp = '=' | '<>' | '<' | '>' | '<=' | '>=';

interface Criteria {
  op: CriteriaOp;
  operand: number | string | boolean;
}

function parseCriteria(v: Plain): Criteria {
  if (typeof v === 'number' || typeof v === 'boolean') return { op: '=', operand: v };
  if (v === null) return { op: '=', operand: 0 };
  const m = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(v) as RegExpExecArray;
  const op = (m[1] ?? '=') as CriteriaOp;
  const rest = m[2];
  if (NUMERIC.test(rest.trim())) return { op, operand: Number(rest.trim()) };
  const upper = rest.trim().toUpperCase();
  if (upper === 'TRUE' || upper === 'FALSE') return { op, operand: upper === 'TRUE' };
  return { op, operand: rest };
}

/** Turns "a*" and "?b" into a pattern. `~*` and `~?` mean a real star or question mark. */
function wildcard(pattern: string): RegExp {
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === '~' && (pattern[i + 1] === '*' || pattern[i + 1] === '?' || pattern[i + 1] === '~')) {
      source += `\\${pattern[++i]}`;
    } else if (ch === '*') source += '[\\s\\S]*';
    else if (ch === '?') source += '[\\s\\S]';
    else source += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${source}$`, 'i');
}

const sameNumber = (a: number, b: number): boolean => compareValues(a, b) === 0;

function meets(cell: Scalar, c: Criteria): boolean {
  if (isError(cell)) return false;
  const { op, operand } = c;
  if (typeof operand === 'number') {
    const asNumber =
      typeof cell === 'number' ? cell : typeof cell === 'string' && NUMERIC.test(cell.trim()) ? Number(cell.trim()) : null;
    if (op === '=') return asNumber !== null && sameNumber(asNumber, operand);
    if (op === '<>') return !(asNumber !== null && sameNumber(asNumber, operand));
    // Greater and less only ever look at real numbers.
    if (typeof cell !== 'number') return false;
    const order = compareValues(cell, operand);
    return op === '<' ? order < 0 : op === '>' ? order > 0 : op === '<=' ? order <= 0 : order >= 0;
  }
  if (typeof operand === 'boolean') {
    const same = cell === operand;
    return op === '=' ? same : op === '<>' ? !same : false;
  }
  if (op === '=' || op === '<>') {
    // An empty pattern means "blank": "=" finds empty cells, "<>" finds filled ones.
    const same = operand === '' ? cell === null || cell === '' : typeof cell === 'string' && wildcard(operand).test(cell);
    return op === '=' ? same : !same;
  }
  if (typeof cell !== 'string') return false;
  const order = compareValues(cell, operand);
  return op === '<' ? order < 0 : op === '>' ? order > 0 : op === '<=' ? order <= 0 : order >= 0;
}

function criteriaArg(arg: Value): Criteria | CellError {
  const v = single(arg);
  return isError(v) ? v : parseCriteria(v);
}

const NEEDS_RANGE = 'This needs a range of cells here, like B2:B6.';
const SAME_SIZE = 'Every range here must be the same size, like B2:B6 and C2:C6.';

/**
 * Which cells meet every rule, for the -IFS functions: `pairs` is range, rule, range, rule...
 * Every range must be the shape of `shape`. A cell counts only when the cell in the same place
 * of every range meets its rule.
 */
function meetsAll(pairs: Value[], shape: RangeValue): boolean[][] | CellError {
  const height = shape.rows.length;
  const width = shape.rows[0]?.length ?? 0;
  const mask = shape.rows.map((row) => row.map(() => true));
  for (let i = 0; i < pairs.length; i += 2) {
    const range = pairs[i];
    if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
    if (range.rows.length !== height || (range.rows[0]?.length ?? 0) !== width) return err('#VALUE!', SAME_SIZE);
    const criteria = criteriaArg(pairs[i + 1]);
    if (isError(criteria)) return criteria;
    range.rows.forEach((row, r) =>
      row.forEach((v, c) => {
        if (mask[r][c] && !meets(v, criteria)) mask[r][c] = false;
      }),
    );
  }
  return mask;
}

/** The numbers of `range` where `mask` is true. An error on a matching row is the answer. */
function numbersWhere(range: RangeValue, mask: boolean[][]): number[] | CellError {
  const out: number[] = [];
  for (let r = 0; r < mask.length; r++) {
    for (let c = 0; c < mask[r].length; c++) {
      if (!mask[r][c]) continue;
      const v = range.rows[r][c];
      if (isError(v)) return v;
      if (typeof v === 'number') out.push(v);
    }
  }
  return out;
}

/** The -IFS functions that work on numbers: SUMIFS, AVERAGEIFS, MAXIFS, MINIFS. */
function numbersMatching(target: Value, pairs: Value[]): number[] | CellError {
  if (!isRange(target)) return err('#VALUE!', NEEDS_RANGE);
  const mask = meetsAll(pairs, target);
  return isError(mask) ? mask : numbersWhere(target, mask);
}

// ---- lookups ----------------------------------------------------------------------------

/** Exact match, the way lookups do it: text ignores case and may use * and ?. */
function matches(cell: Scalar, wanted: Plain, wildcards: boolean): boolean {
  if (isError(cell)) return false;
  if (typeof wanted === 'string') {
    if (typeof cell !== 'string') return false;
    return wildcards && /[*?]/.test(wanted) ? wildcard(wanted).test(cell) : cell.toUpperCase() === wanted.toUpperCase();
  }
  if (wanted === null) return cell === null;
  if (cell === null) return false;
  return typeof cell === typeof wanted && compareValues(cell, wanted) === 0;
}

const sameKind = (a: Plain, b: Plain): boolean => a !== null && b !== null && typeof a === typeof b;

/**
 * The position of the last value that is no bigger than `wanted`, found the way Excel
 * finds it: by halving a list it assumes is sorted. On unsorted data the answer is
 * unreliable, which is exactly why approximate lookups need sorted data.
 */
function lastNotAbove(values: Scalar[], wanted: Plain): number {
  let lo = 0;
  let hi = values.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = values[mid];
    if (!isError(v) && sameKind(v, wanted) && compareValues(v, wanted) <= 0) {
      found = mid;
      lo = mid + 1;
    } else if (!isError(v) && v !== null && !sameKind(v, wanted) && compareValues(v, wanted) < 0) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

const NOT_FOUND = "The lookup couldn't find what it was looking for.";

/** A one-row or one-column range as a flat list. */
function vector(range: RangeValue): Scalar[] | null {
  if (range.rows.length === 1) return range.rows[0];
  if (range.rows.every((row) => row.length === 1)) return range.rows.map((row) => row[0]);
  return null;
}

const DAY_MS = 86_400_000;
/** Excel counts days from here, so 1 Jan 1900 is day 1 (with its famous 1900 leap-year slip). */
const DAY_ZERO = Date.UTC(1899, 11, 30);

/** Excel's day number as a calendar date, in UTC. */
function serialToDate(serial: number): Date {
  return new Date(DAY_ZERO + Math.floor(serial) * DAY_MS);
}

/** A year, month and day as Excel's day number. Months and days past their end roll over, as in Excel. */
function serialOf(year: number, month: number, day: number): number {
  return Math.round((Date.UTC(year, month, day) - DAY_ZERO) / DAY_MS);
}

/** A date argument as a whole day number, or the error Excel gives for it. */
function dateArg(arg: Value): number | CellError {
  const n = numberArg(arg);
  if (isError(n)) return n;
  if (n < 0) return err('#NUM!', 'A date cannot be before 1900.');
  return Math.floor(n);
}

// ---- finding and splitting text ---------------------------------------------------------

/** FIND and SEARCH: where `find` starts in `within`, from 1. */
function position(findArg: Value, withinArg: Value, startArg: Value | undefined, loose: boolean): Scalar {
  const find = textArg(findArg);
  if (isError(find)) return find;
  const within = textArg(withinArg);
  if (isError(within)) return within;
  const start = startArg === undefined ? 1 : numberArg(startArg);
  if (isError(start)) return start;
  const from = Math.trunc(start);
  if (from < 1 || from > within.length + 1) return err('#VALUE!', 'The start has to be a position inside the text, counting from 1.');
  const name = loose ? 'SEARCH' : 'FIND';
  const missing = err('#VALUE!', `${name} couldn't find "${find}" in "${within}".`);
  if (find === '') return from;
  if (!loose) {
    const at = within.indexOf(find, from - 1);
    return at === -1 ? missing : at + 1;
  }
  // SEARCH: * is any run of characters, ? any one, ~ makes the next one plain.
  let pattern = '';
  for (let i = 0; i < find.length; i++) {
    const ch = find[i];
    if (ch === '~' && i + 1 < find.length) pattern += escapeRegex(find[++i]);
    else if (ch === '*') pattern += '[\\s\\S]*?';
    else if (ch === '?') pattern += '[\\s\\S]';
    else pattern += escapeRegex(ch);
  }
  const re = new RegExp(pattern, 'i');
  const m = re.exec(within.slice(from - 1));
  return m ? m.index + from : missing;
}

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** TEXTBEFORE and TEXTAFTER. */
function splitAt(args: Value[], side: 'before' | 'after'): Scalar {
  const [value, delimArg, whichArg, caseArg, endArg, notFoundArg] = args;
  const text = textArg(value);
  if (isError(text)) return text;
  const delim = textArg(delimArg);
  if (isError(delim)) return delim;
  const which = whichArg === undefined ? 1 : numberArg(whichArg);
  if (isError(which)) return which;
  const n = Math.trunc(which);
  if (n === 0 || Math.abs(n) > text.length) return err('#VALUE!', 'Which one counts from 1 (or from -1 at the end), and not past the end of the text.');
  const ignoreCase = caseArg === undefined ? false : toBool(single(caseArg));
  if (isError(ignoreCase)) return ignoreCase;
  const matchEnd = endArg === undefined ? false : toBool(single(endArg));
  if (isError(matchEnd)) return matchEnd;
  const notFound = (): Scalar =>
    notFoundArg === undefined ? err('#N/A', `"${delim}" isn't in "${text}" that many times.`) : single(notFoundArg);
  if (delim === '') return side === 'before' ? (n > 0 ? '' : text) : n > 0 ? text : '';
  const hay = ignoreCase ? text.toUpperCase() : text;
  const needle = ignoreCase ? delim.toUpperCase() : delim;
  // Every place the marker starts, plus the end (or start) of the text when match_end is on.
  const spots: number[] = [];
  for (let at = hay.indexOf(needle); at !== -1; at = hay.indexOf(needle, at + needle.length)) spots.push(at);
  let at: number;
  let size = delim.length;
  if (n > 0) {
    if (n <= spots.length) at = spots[n - 1];
    else if (matchEnd && n === spots.length + 1) {
      at = text.length;
      size = 0;
    } else return notFound();
  } else {
    const k = spots.length + n;
    if (k >= 0) at = spots[k];
    else if (matchEnd && k === -1) {
      at = 0;
      size = 0;
    } else return notFound();
  }
  return side === 'before' ? text.slice(0, at) : text.slice(at + size);
}

/** Text that reads as a number, the way VALUE and TEXT see it: "1,200", "$4.50", "15%", " 7 ". */
function textToNumber(text: string): number | null {
  const t = text.trim();
  if (t === '') return 0;
  if (!/^[+-]?\$?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?%?$/.test(t)) return null;
  const n = Number(t.replace(/[$,%]/g, ''));
  if (!Number.isFinite(n)) return null;
  return t.endsWith('%') ? n / 100 : n;
}

// ---- TEXT's format codes ------------------------------------------------------------------

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Splits a format code into placeholders and literal text ("quoted", \x and plain characters). */
function formatParts(format: string): { code: string; literal: boolean }[] {
  const parts: { code: string; literal: boolean }[] = [];
  for (let i = 0; i < format.length; i++) {
    const ch = format[i];
    if (ch === '"') {
      const end = format.indexOf('"', i + 1);
      const stop = end === -1 ? format.length : end;
      parts.push({ code: format.slice(i + 1, stop), literal: true });
      i = stop;
    } else if (ch === '\\' && i + 1 < format.length) {
      parts.push({ code: format[++i], literal: true });
    } else parts.push({ code: ch, literal: false });
  }
  return parts;
}

/** Writes `n` with an Excel format code. Numbers (0 # , . %) and dates (d m y) are understood. */
function formatWith(n: number, format: string): Scalar {
  // Only the first section: what Excel shows for positive numbers. A minus sign is added for negatives.
  const section = format.split(';')[0];
  const parts = formatParts(section);
  const codes = parts.filter((p) => !p.literal).map((p) => p.code.toLowerCase()).join('');
  const isDate = /[dy]/.test(codes) || (/m/.test(codes) && !/[0#]/.test(codes));
  return isDate ? formatDate(n, parts) : formatNumberCode(n, parts);
}

function formatDate(n: number, parts: { code: string; literal: boolean }[]): Scalar {
  if (n < 0) return err('#VALUE!', 'A date before 1 Jan 1900 can’t be written as a date.');
  const date = serialToDate(Math.floor(n));
  let out = '';
  let i = 0;
  while (i < parts.length) {
    const p = parts[i];
    const ch = p.code.toLowerCase();
    if (p.literal || !'dmy'.includes(ch)) {
      out += p.code;
      i++;
      continue;
    }
    let run = 1;
    while (i + run < parts.length && !parts[i + run].literal && parts[i + run].code.toLowerCase() === ch) run++;
    i += run;
    const d = date.getUTCDate();
    const m = date.getUTCMonth();
    const y = date.getUTCFullYear();
    if (ch === 'd') out += run === 1 ? String(d) : run === 2 ? String(d).padStart(2, '0') : run === 3 ? DAY_NAMES[date.getUTCDay()].slice(0, 3) : DAY_NAMES[date.getUTCDay()];
    else if (ch === 'm') out += run === 1 ? String(m + 1) : run === 2 ? String(m + 1).padStart(2, '0') : run === 3 ? MONTH_NAMES[m].slice(0, 3) : run === 4 ? MONTH_NAMES[m] : MONTH_NAMES[m][0];
    else out += run <= 2 ? String(y % 100).padStart(2, '0') : String(y);
  }
  return out;
}

function formatNumberCode(n: number, parts: { code: string; literal: boolean }[]): Scalar {
  const isPlace = (p: { code: string; literal: boolean }) => !p.literal && (p.code === '0' || p.code === '#');
  const first = parts.findIndex(isPlace);
  if (first === -1) {
    // No digits at all: the format is all words, and the number doesn't show.
    return parts.map((p) => p.code).join('');
  }
  let last = parts.length - 1;
  while (!isPlace(parts[last])) last--;
  const body = parts.slice(first, last + 1);
  const percent = parts.some((p) => !p.literal && p.code === '%');
  const dot = body.findIndex((p) => !p.literal && p.code === '.');
  const intCodes = (dot === -1 ? body : body.slice(0, dot)).filter(isPlace).map((p) => p.code);
  const decCodes = dot === -1 ? [] : body.slice(dot + 1).filter(isPlace).map((p) => p.code);
  const commas = body.some((p) => !p.literal && p.code === ',');
  const value = Math.abs(percent ? n * 100 : n);
  const rounded = roundHalfAway(value, decCodes.length);
  const [whole, frac = ''] = rounded.toFixed(decCodes.length).split('.');
  // Leading zeros only as many as the format's 0s ask for.
  const minWhole = intCodes.filter((c) => c === '0').length;
  let intText = whole === '0' && minWhole === 0 ? '' : whole.padStart(minWhole, '0');
  if (commas) intText = intText.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // Trailing decimal places shown only where the format has a 0.
  let fracText = frac;
  const minFrac = decCodes.lastIndexOf('0') + 1;
  while (fracText.length > minFrac && fracText.endsWith('0')) fracText = fracText.slice(0, -1);
  const number = intText + (dot === -1 ? '' : `.${fracText}`);
  const before = parts.slice(0, first).map((p) => p.code).join('');
  const after = parts
    .slice(last + 1)
    .filter((p) => p.literal || p.code !== ',')
    .map((p) => p.code)
    .join('');
  // Literal text inside the digits (as in 000-000) is kept where it sits only in simple cases; here it is dropped.
  return (n < 0 && rounded !== 0 ? '-' : '') + before + number + after;
}

/** Rounds away from zero (up) or towards it (down), to `digits` places, without binary slips. */
function roundAway(n: number, digits: number, up: boolean): number {
  if (!Number.isFinite(n) || n === 0) return n;
  const sign = n < 0 ? -1 : 1;
  const shifted = Number((Math.abs(n) * 10 ** digits).toPrecision(15));
  const whole = up ? Math.ceil(shifted) : Math.floor(shifted);
  return Number(((sign * whole) / 10 ** digits).toPrecision(15));
}

/** A calendar date as Excel's day number. */
export function dateToSerial(date: Date): number {
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - DAY_ZERO) / DAY_MS);
}

/**
 * The function library. Each entry is checked against real Excel through
 * test/fixtures/excel-parity.xlsx, so add parity cases in the same change as a function.
 */
export const FUNCTIONS: Record<string, FunctionDef> = {
  SUM: define({
    name: 'SUM',
    min: 1,
    max: Infinity,
    signature: 'SUM(number1, [number2], ...)',
    summary: 'Adds numbers together.',
    run(args) {
      const nums = numbersIn(args);
      if (isError(nums)) return nums;
      return nums.reduce((total, n) => total + n, 0);
    },
  }),

  AVERAGE: define({
    name: 'AVERAGE',
    min: 1,
    max: Infinity,
    signature: 'AVERAGE(number1, [number2], ...)',
    summary: 'The middle value you get by sharing the total out evenly.',
    run(args) {
      const nums = numbersIn(args);
      if (isError(nums)) return nums;
      if (nums.length === 0) return err('#DIV/0!', 'There are no numbers here to average.');
      return nums.reduce((total, n) => total + n, 0) / nums.length;
    },
  }),

  MIN: define({
    name: 'MIN',
    min: 1,
    max: Infinity,
    signature: 'MIN(number1, [number2], ...)',
    summary: 'The smallest number.',
    run(args) {
      const nums = numbersIn(args);
      if (isError(nums)) return nums;
      return nums.length === 0 ? 0 : Math.min(...nums);
    },
  }),

  MAX: define({
    name: 'MAX',
    min: 1,
    max: Infinity,
    signature: 'MAX(number1, [number2], ...)',
    summary: 'The biggest number.',
    run(args) {
      const nums = numbersIn(args);
      if (isError(nums)) return nums;
      return nums.length === 0 ? 0 : Math.max(...nums);
    },
  }),

  COUNT: define({
    name: 'COUNT',
    min: 1,
    max: Infinity,
    signature: 'COUNT(value1, [value2], ...)',
    summary: 'How many cells hold a number.',
    run(args) {
      let n = 0;
      for (const arg of args) {
        if (isRange(arg)) {
          for (const row of arg.rows) for (const v of row) if (typeof v === 'number') n++;
        } else if (typeof arg === 'number' || typeof arg === 'boolean' || arg === null) {
          n++;
        } else if (typeof arg === 'string' && NUMERIC.test(arg.trim())) {
          n++;
        }
      }
      return n;
    },
  }),

  COUNTA: define({
    name: 'COUNTA',
    min: 1,
    max: Infinity,
    signature: 'COUNTA(value1, [value2], ...)',
    summary: 'How many cells are not empty.',
    run(args) {
      let n = 0;
      for (const arg of args) {
        if (isRange(arg)) {
          for (const row of arg.rows) for (const v of row) if (v !== null) n++;
        } else {
          n++;
        }
      }
      return n;
    },
  }),

  ROUND: define({
    name: 'ROUND',
    min: 2,
    max: 2,
    signature: 'ROUND(number, digits)',
    summary: 'Rounds a number to the decimal places you choose.',
    run([value, places]) {
      const n = numberArg(value);
      if (isError(n)) return n;
      const digits = numberArg(places);
      if (isError(digits)) return digits;
      return roundHalfAway(n, Math.trunc(digits));
    },
  }),

  ROUNDUP: define({
    name: 'ROUNDUP',
    min: 2,
    max: 2,
    signature: 'ROUNDUP(number, digits)',
    summary: 'Rounds up, away from zero, to the decimal places you choose.',
    run([value, places]) {
      const n = numberArg(value);
      if (isError(n)) return n;
      const digits = numberArg(places);
      if (isError(digits)) return digits;
      return roundAway(n, Math.trunc(digits), true);
    },
  }),

  ROUNDDOWN: define({
    name: 'ROUNDDOWN',
    min: 2,
    max: 2,
    signature: 'ROUNDDOWN(number, digits)',
    summary: 'Rounds down, towards zero, to the decimal places you choose.',
    run([value, places]) {
      const n = numberArg(value);
      if (isError(n)) return n;
      const digits = numberArg(places);
      if (isError(digits)) return digits;
      return roundAway(n, Math.trunc(digits), false);
    },
  }),

  IF: define({
    name: 'IF',
    min: 2,
    max: 3,
    signature: 'IF(test, value_if_true, [value_if_false])',
    summary: 'Gives one answer if the test is true and another if it is false.',
    run([test, whenTrue, whenFalse]) {
      const passed = toBool(single(test));
      if (isError(passed)) return passed;
      if (passed) return single(whenTrue);
      return whenFalse === undefined ? false : single(whenFalse);
    },
  }),

  AND: define({
    name: 'AND',
    min: 1,
    max: Infinity,
    signature: 'AND(test1, [test2], ...)',
    summary: 'TRUE only if every test is true.',
    run(args) {
      const values = logicalsIn(args);
      return isError(values) ? values : values.every(Boolean);
    },
  }),

  OR: define({
    name: 'OR',
    min: 1,
    max: Infinity,
    signature: 'OR(test1, [test2], ...)',
    summary: 'TRUE if any one of the tests is true.',
    run(args) {
      const values = logicalsIn(args);
      return isError(values) ? values : values.some(Boolean);
    },
  }),

  NOT: define({
    name: 'NOT',
    min: 1,
    max: 1,
    signature: 'NOT(test)',
    summary: 'Flips TRUE to FALSE and FALSE to TRUE.',
    run([test]) {
      const value = toBool(single(test));
      return isError(value) ? value : !value;
    },
  }),

  IFERROR: define({
    name: 'IFERROR',
    min: 2,
    max: 2,
    signature: 'IFERROR(value, value_if_error)',
    summary: 'Shows something friendlier when a formula gives an error.',
    run([value, fallback]) {
      const v = single(value);
      return isError(v) ? single(fallback) : v;
    },
  }),

  COUNTIF: define({
    name: 'COUNTIF',
    min: 2,
    max: 2,
    signature: 'COUNTIF(range, criteria)',
    summary: 'Counts the cells that match a rule, such as ">100" or "North".',
    run([range, rule]) {
      if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
      const criteria = criteriaArg(rule);
      if (isError(criteria)) return criteria;
      let n = 0;
      for (const row of range.rows) for (const v of row) if (meets(v, criteria)) n++;
      return n;
    },
  }),

  SUMIF: define({
    name: 'SUMIF',
    min: 2,
    max: 3,
    signature: 'SUMIF(range, criteria, [sum_range])',
    summary: 'Adds up only the rows that match a rule.',
    run([range, rule, sumRange], env) {
      if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
      if (sumRange !== undefined && !isRange(sumRange)) return err('#VALUE!', NEEDS_RANGE);
      const criteria = criteriaArg(rule);
      if (isError(criteria)) return criteria;
      // The cells to add start at the top-left of sum_range and follow the shape of `range`.
      const target = sumRange ?? range;
      const from = target.addr.start;
      const read = target.read ?? env.getCell;
      let total = 0;
      for (let r = 0; r < range.rows.length; r++) {
        for (let c = 0; c < range.rows[r].length; c++) {
          if (!meets(range.rows[r][c], criteria)) continue;
          const v = read({ col: from.col + c, row: from.row + r });
          if (isError(v)) return v;
          if (typeof v === 'number') total += v;
        }
      }
      return total;
    },
  }),

  COUNTIFS: define({
    name: 'COUNTIFS',
    min: 2,
    max: 254,
    pairsAfter: 0,
    signature: 'COUNTIFS(range1, criteria1, [range2, criteria2], ...)',
    summary: 'Counts the rows that match every rule, such as "Apples" and ">20".',
    run(args) {
      const first = args[0];
      if (!isRange(first)) return err('#VALUE!', NEEDS_RANGE);
      const mask = meetsAll(args, first);
      if (isError(mask)) return mask;
      return mask.reduce((n, row) => n + row.filter(Boolean).length, 0);
    },
  }),

  SUMIFS: define({
    name: 'SUMIFS',
    min: 3,
    max: 255,
    pairsAfter: 1,
    signature: 'SUMIFS(sum_range, criteria_range1, criteria1, ...)',
    summary: 'Adds up the rows that match every rule. What to add comes first.',
    run([target, ...pairs]) {
      const numbers = numbersMatching(target, pairs);
      return isError(numbers) ? numbers : numbers.reduce((a, b) => a + b, 0);
    },
  }),

  AVERAGEIF: define({
    name: 'AVERAGEIF',
    min: 2,
    max: 3,
    signature: 'AVERAGEIF(range, criteria, [average_range])',
    summary: 'Averages only the rows that match a rule.',
    run([range, rule, averageRange], env) {
      if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
      if (averageRange !== undefined && !isRange(averageRange)) return err('#VALUE!', NEEDS_RANGE);
      const criteria = criteriaArg(rule);
      if (isError(criteria)) return criteria;
      // As in SUMIF, the cells to average start at the top-left of average_range and follow the shape of `range`.
      const target = averageRange ?? range;
      const from = target.addr.start;
      const read = target.read ?? env.getCell;
      const numbers: number[] = [];
      for (let r = 0; r < range.rows.length; r++) {
        for (let c = 0; c < range.rows[r].length; c++) {
          if (!meets(range.rows[r][c], criteria)) continue;
          const v = read({ col: from.col + c, row: from.row + r });
          if (isError(v)) return v;
          if (typeof v === 'number') numbers.push(v);
        }
      }
      if (numbers.length === 0) return err('#DIV/0!', 'Nothing matched the rule, so there is nothing to average.');
      return numbers.reduce((a, b) => a + b, 0) / numbers.length;
    },
  }),

  AVERAGEIFS: define({
    name: 'AVERAGEIFS',
    min: 3,
    max: 255,
    pairsAfter: 1,
    signature: 'AVERAGEIFS(average_range, criteria_range1, criteria1, ...)',
    summary: 'Averages the rows that match every rule. What to average comes first.',
    run([target, ...pairs]) {
      const numbers = numbersMatching(target, pairs);
      if (isError(numbers)) return numbers;
      if (numbers.length === 0) return err('#DIV/0!', 'Nothing matched every rule, so there is nothing to average.');
      return numbers.reduce((a, b) => a + b, 0) / numbers.length;
    },
  }),

  MAXIFS: define({
    name: 'MAXIFS',
    min: 3,
    max: 255,
    pairsAfter: 1,
    signature: 'MAXIFS(max_range, criteria_range1, criteria1, ...)',
    summary: 'The biggest number on the rows that match every rule.',
    run([target, ...pairs]) {
      const numbers = numbersMatching(target, pairs);
      if (isError(numbers)) return numbers;
      return numbers.length === 0 ? 0 : Math.max(...numbers);
    },
  }),

  MINIFS: define({
    name: 'MINIFS',
    min: 3,
    max: 255,
    pairsAfter: 1,
    signature: 'MINIFS(min_range, criteria_range1, criteria1, ...)',
    summary: 'The smallest number on the rows that match every rule.',
    run([target, ...pairs]) {
      const numbers = numbersMatching(target, pairs);
      if (isError(numbers)) return numbers;
      return numbers.length === 0 ? 0 : Math.min(...numbers);
    },
  }),

  VLOOKUP: define({
    name: 'VLOOKUP',
    min: 3,
    max: 4,
    signature: 'VLOOKUP(lookup_value, table, column_number, [approximate])',
    summary: 'Finds a row by its first column and returns a value from that row.',
    run([wantedArg, table, columnArg, approxArg]) {
      const wanted = single(wantedArg);
      if (isError(wanted)) return wanted;
      if (!isRange(table)) return err('#VALUE!', NEEDS_RANGE);
      const column = numberArg(columnArg);
      if (isError(column)) return column;
      const approximate = approxArg === undefined ? true : toBool(single(approxArg));
      if (isError(approximate)) return approximate;
      const index = Math.trunc(column);
      if (index < 1) return err('#VALUE!', 'The column number starts at 1, for the first column of the table.');
      if (index > table.rows[0].length) {
        return err('#REF!', `The table only has ${table.rows[0].length} columns, so there is no column ${index}.`);
      }
      const keys = table.rows.map((row) => row[0]);
      const at = approximate ? lastNotAbove(keys, wanted) : keys.findIndex((key) => matches(key, wanted, true));
      if (at < 0) return err('#N/A', NOT_FOUND);
      return table.rows[at][index - 1];
    },
  }),

  MATCH: define({
    name: 'MATCH',
    min: 2,
    max: 3,
    signature: 'MATCH(lookup_value, lookup_range, [match_type])',
    summary: 'Says where in a list a value is: 1 for the first cell, 2 for the second.',
    run([wantedArg, rangeArg, typeArg]) {
      const wanted = single(wantedArg);
      if (isError(wanted)) return wanted;
      if (!isRange(rangeArg)) return err('#N/A', NEEDS_RANGE);
      const values = vector(rangeArg);
      if (!values) return err('#N/A', 'MATCH looks along one row or down one column, not a block.');
      const type = typeArg === undefined ? 1 : numberArg(typeArg);
      if (isError(type)) return type;
      let at = -1;
      if (type === 0) at = values.findIndex((v) => matches(v, wanted, true));
      else if (type > 0) at = lastNotAbove(values, wanted);
      else {
        // Sorted biggest first: the last value that is still no smaller than the one wanted.
        for (let i = 0; i < values.length; i++) {
          const v = values[i];
          if (isError(v) || !sameKind(v, wanted)) continue;
          if (compareValues(v, wanted) >= 0) at = i;
          else break;
        }
      }
      return at < 0 ? err('#N/A', NOT_FOUND) : at + 1;
    },
  }),

  INDEX: define({
    name: 'INDEX',
    min: 2,
    max: 3,
    signature: 'INDEX(range, row_number, [column_number])',
    summary: 'The value at a row and column of a range: INDEX(B2:B6, 3) is the third.',
    run([range, rowArg, colArg]) {
      if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
      const rowNumber = numberArg(rowArg);
      if (isError(rowNumber)) return rowNumber;
      const colNumber = colArg === undefined ? null : numberArg(colArg);
      if (isError(colNumber)) return colNumber;
      const height = range.rows.length;
      const width = range.rows[0]?.length ?? 0;
      let r = Math.trunc(rowNumber);
      let c = colNumber === null ? 1 : Math.trunc(colNumber);
      // A range that is one row across counts along it with a single number.
      if (colNumber === null && height === 1 && width > 1) {
        c = r;
        r = 1;
      }
      if (r < 0 || c < 0) return err('#VALUE!', 'Row and column numbers start at 1.');
      if (r === 0 || c === 0) return err('#VALUE!', 'Here INDEX needs a row and a column number from 1 up.');
      if (r > height || c > width) return err('#REF!', `That is outside the range: it has ${height} rows and ${width} columns.`);
      return range.rows[r - 1][c - 1];
    },
  }),

  IFS: define({
    name: 'IFS',
    min: 2,
    max: 254,
    pairsAfter: 0,
    signature: 'IFS(test1, value_if_true1, [test2, value_if_true2], ...)',
    summary: 'Checks tests in order and gives the value of the first one that is true.',
    run(args) {
      for (let i = 0; i < args.length; i += 2) {
        const test = toBool(single(args[i]));
        if (isError(test)) return test;
        if (test) return single(args[i + 1]);
      }
      return err('#N/A', 'None of the tests was true. End with TRUE and a value to catch the rest.');
    },
  }),

  XLOOKUP: define({
    name: 'XLOOKUP',
    min: 3,
    max: 6,
    signature: 'XLOOKUP(lookup_value, lookup_range, return_range, [if_not_found])',
    summary: 'Finds a value in one column and returns the matching value from another.',
    run([wantedArg, lookIn, giveBack, missing, matchArg, searchArg]) {
      const wanted = single(wantedArg);
      if (isError(wanted)) return wanted;
      if (!isRange(lookIn) || !isRange(giveBack)) return err('#VALUE!', NEEDS_RANGE);
      const keys = vector(lookIn);
      const results = vector(giveBack);
      if (!keys || !results || keys.length !== results.length) {
        return err('#VALUE!', 'The two ranges must be the same size: one column or one row each.');
      }
      const mode = matchArg === undefined ? 0 : numberArg(matchArg);
      if (isError(mode)) return mode;
      const direction = searchArg === undefined ? 1 : numberArg(searchArg);
      if (isError(direction)) return direction;

      const order = keys.map((_, i) => i);
      if (direction < 0) order.reverse();
      let at = order.find((i) => matches(keys[i], wanted, mode === 2)) ?? -1;
      if (at < 0 && (mode === -1 || mode === 1)) {
        // Nothing exact, so take the nearest value on the side that was asked for.
        for (const i of order) {
          const key = keys[i];
          if (isError(key) || !sameKind(key, wanted)) continue;
          const gap = compareValues(key, wanted) * mode;
          if (gap < 0) continue;
          if (at < 0 || compareValues(key, keys[at] as Plain) * mode < 0) at = i;
        }
      }
      if (at >= 0) return results[at];
      return missing === undefined ? err('#N/A', NOT_FOUND) : single(missing);
    },
  }),

  LEN: define({
    name: 'LEN',
    min: 1,
    max: 1,
    signature: 'LEN(text)',
    summary: 'How many characters the text has, spaces included.',
    run([value]) {
      const text = textArg(value);
      return isError(text) ? text : text.length;
    },
  }),

  LEFT: define({
    name: 'LEFT',
    min: 1,
    max: 2,
    signature: 'LEFT(text, [how_many])',
    summary: 'The first characters of the text.',
    run([value, countArg]) {
      const text = textArg(value);
      if (isError(text)) return text;
      const count = countArg === undefined ? 1 : numberArg(countArg);
      if (isError(count)) return count;
      if (count < 0) return err('#VALUE!', "You can't take a negative number of characters.");
      return text.slice(0, Math.trunc(count));
    },
  }),

  RIGHT: define({
    name: 'RIGHT',
    min: 1,
    max: 2,
    signature: 'RIGHT(text, [how_many])',
    summary: 'The last characters of the text.',
    run([value, countArg]) {
      const text = textArg(value);
      if (isError(text)) return text;
      const count = countArg === undefined ? 1 : numberArg(countArg);
      if (isError(count)) return count;
      if (count < 0) return err('#VALUE!', "You can't take a negative number of characters.");
      const n = Math.trunc(count);
      return n === 0 ? '' : text.slice(-n);
    },
  }),

  UPPER: define({
    name: 'UPPER',
    min: 1,
    max: 1,
    signature: 'UPPER(text)',
    summary: 'Turns the text into CAPITAL LETTERS.',
    run([value]) {
      const text = textArg(value);
      return isError(text) ? text : text.toUpperCase();
    },
  }),

  LOWER: define({
    name: 'LOWER',
    min: 1,
    max: 1,
    signature: 'LOWER(text)',
    summary: 'Turns the text into small letters.',
    run([value]) {
      const text = textArg(value);
      return isError(text) ? text : text.toLowerCase();
    },
  }),

  TRIM: define({
    name: 'TRIM',
    min: 1,
    max: 1,
    signature: 'TRIM(text)',
    summary: 'Removes extra spaces, leaving one between words.',
    run([value]) {
      const text = textArg(value);
      return isError(text) ? text : text.replace(/ +/g, ' ').replace(/^ | $/g, '');
    },
  }),

  CONCAT: define({
    name: 'CONCAT',
    min: 1,
    max: Infinity,
    signature: 'CONCAT(text1, [text2], ...)',
    summary: 'Joins pieces of text into one.',
    run(args) {
      let out = '';
      for (const v of flatten(args)) {
        if (isError(v)) return v;
        out += toText(v);
      }
      return out;
    },
  }),

  SUBTOTAL: define({
    name: 'SUBTOTAL',
    min: 2,
    max: Infinity,
    signature: 'SUBTOTAL(function_number, range1, ...)',
    summary: 'Adds up (9), averages (1), counts (2, 3), or finds the biggest (4) or smallest (5) of what a filter leaves showing.',
    run([which, ...ranges], env) {
      const code = numberArg(which);
      if (isError(code)) return code;
      const fn = Math.trunc(code) % 100;
      if (![1, 2, 3, 4, 5, 9].includes(fn) || Math.trunc(code) < 1 || (Math.trunc(code) > 11 && Math.trunc(code) < 101) || Math.trunc(code) > 111) {
        return err('#VALUE!', 'SUBTOTAL starts with a number for the job: 9 adds up, 1 averages, 2 and 3 count, 4 and 5 find the biggest and smallest.');
      }
      // Rows a filter hides are left out, which is the point of SUBTOTAL.
      const shown: Scalar[] = [];
      for (const arg of ranges) {
        if (!isRange(arg)) {
          shown.push(arg);
          continue;
        }
        arg.rows.forEach((row, i) => {
          if (env.isHidden?.(arg.addr.start.row + i)) return;
          shown.push(...row);
        });
      }
      for (const v of shown) if (isError(v)) return v;
      const numbers = shown.filter((v): v is number => typeof v === 'number');
      if (fn === 2) return numbers.length;
      if (fn === 3) return shown.filter((v) => v !== null && v !== '').length;
      if (fn === 9) return numbers.reduce((a, b) => a + b, 0);
      if (numbers.length === 0) return fn === 1 ? err('#DIV/0!', 'There are no numbers showing to average.') : 0;
      if (fn === 1) return numbers.reduce((a, b) => a + b, 0) / numbers.length;
      if (fn === 4) return Math.max(...numbers);
      return Math.min(...numbers);
    },
  }),

  PROPER: define({
    name: 'PROPER',
    min: 1,
    max: 1,
    signature: 'PROPER(text)',
    summary: 'Gives each word a capital first letter and small letters after it.',
    run([value]) {
      const text = textArg(value);
      if (isError(text)) return text;
      let out = '';
      let afterLetter = false;
      for (const ch of text) {
        const letter = ch.toLowerCase() !== ch.toUpperCase();
        out += letter ? (afterLetter ? ch.toLowerCase() : ch.toUpperCase()) : ch;
        afterLetter = letter;
      }
      return out;
    },
  }),

  DATE: define({
    name: 'DATE',
    min: 3,
    max: 3,
    signature: 'DATE(year, month, day)',
    summary: 'Makes a date from a year, a month and a day.',
    run([y, m, d]) {
      const parts = [numberArg(y), numberArg(m), numberArg(d)];
      for (const p of parts) if (isError(p)) return p;
      let [year, month, day] = (parts as number[]).map(Math.trunc);
      // As in Excel, a year below 1900 counts from 1900: DATE(26,3,1) is 1 Mar 1926.
      if (year >= 0 && year < 1900) year += 1900;
      if (year < 0 || year > 9999) return err('#NUM!', 'The year must be from 1900 to 9999.');
      const serial = serialOf(year, month - 1, day);
      return serial < 1 ? err('#NUM!', 'That date is before 1900.') : serial;
    },
  }),

  YEAR: define({
    name: 'YEAR',
    min: 1,
    max: 1,
    signature: 'YEAR(date)',
    summary: 'The year of a date.',
    run([value]) {
      const serial = dateArg(value);
      return isError(serial) ? serial : serialToDate(serial).getUTCFullYear();
    },
  }),

  MONTH: define({
    name: 'MONTH',
    min: 1,
    max: 1,
    signature: 'MONTH(date)',
    summary: 'The month of a date, from 1 for January to 12 for December.',
    run([value]) {
      const serial = dateArg(value);
      return isError(serial) ? serial : serialToDate(serial).getUTCMonth() + 1;
    },
  }),

  DAY: define({
    name: 'DAY',
    min: 1,
    max: 1,
    signature: 'DAY(date)',
    summary: 'The day of the month of a date, from 1 to 31.',
    run([value]) {
      const serial = dateArg(value);
      return isError(serial) ? serial : serialToDate(serial).getUTCDate();
    },
  }),

  EDATE: define({
    name: 'EDATE',
    min: 2,
    max: 2,
    signature: 'EDATE(start_date, months)',
    summary: 'The same day a number of months later (or earlier, with a minus).',
    run([start, monthsArg]) {
      const serial = dateArg(start);
      if (isError(serial)) return serial;
      const months = numberArg(monthsArg);
      if (isError(months)) return months;
      const date = serialToDate(serial);
      const target = date.getUTCMonth() + Math.trunc(months);
      // The 31st of a short month becomes its last day: EDATE(31 Jan, 1) is 28 or 29 Feb.
      const last = new Date(Date.UTC(date.getUTCFullYear(), target + 1, 0)).getUTCDate();
      const result = serialOf(date.getUTCFullYear(), target, Math.min(date.getUTCDate(), last));
      return result < 0 ? err('#NUM!', 'That date is before 1900.') : result;
    },
  }),

  EOMONTH: define({
    name: 'EOMONTH',
    min: 2,
    max: 2,
    signature: 'EOMONTH(start_date, months)',
    summary: 'The last day of the month, a number of months on: 0 for this month.',
    run([start, monthsArg]) {
      const serial = dateArg(start);
      if (isError(serial)) return serial;
      const months = numberArg(monthsArg);
      if (isError(months)) return months;
      const date = serialToDate(serial);
      const result = serialOf(date.getUTCFullYear(), date.getUTCMonth() + Math.trunc(months) + 1, 0);
      return result < 0 ? err('#NUM!', 'That date is before 1900.') : result;
    },
  }),

  WEEKDAY: define({
    name: 'WEEKDAY',
    min: 1,
    max: 2,
    signature: 'WEEKDAY(date, [return_type])',
    summary: 'The day of the week as a number: 1 for Sunday, or with 2, 1 for Monday.',
    run([value, typeArg]) {
      const serial = dateArg(value);
      if (isError(serial)) return serial;
      const type = typeArg === undefined ? 1 : numberArg(typeArg);
      if (isError(type)) return type;
      const sunday0 = serialToDate(serial).getUTCDay();
      const monday0 = (sunday0 + 6) % 7;
      if (Math.trunc(type) === 1) return sunday0 + 1;
      if (Math.trunc(type) === 2) return monday0 + 1;
      if (Math.trunc(type) === 3) return monday0;
      return err('#NUM!', 'WEEKDAY’s second part is 1 (Sunday first), 2 (Monday first) or 3 (Monday is 0).');
    },
  }),

  NETWORKDAYS: define({
    name: 'NETWORKDAYS',
    min: 2,
    max: 3,
    signature: 'NETWORKDAYS(start_date, end_date, [holidays])',
    summary: 'Counts the weekdays from one date to another, both included, less any holidays.',
    run([startArg, endArg, holidaysArg]) {
      const start = dateArg(startArg);
      if (isError(start)) return start;
      const end = dateArg(endArg);
      if (isError(end)) return end;
      const off = new Set<number>();
      if (holidaysArg !== undefined) {
        for (const v of flatten([holidaysArg])) {
          if (isError(v)) return v;
          if (typeof v === 'number') off.add(Math.floor(v));
        }
      }
      const [from, to] = start <= end ? [start, end] : [end, start];
      let n = 0;
      for (let day = from; day <= to; day++) {
        const weekday = serialToDate(day).getUTCDay();
        if (weekday !== 0 && weekday !== 6 && !off.has(day)) n++;
      }
      return start <= end ? n : -n;
    },
  }),

  SUBSTITUTE: define({
    name: 'SUBSTITUTE',
    min: 3,
    max: 4,
    signature: 'SUBSTITUTE(text, old_text, new_text, [which_one])',
    summary: 'Swaps one piece of text for another, everywhere or just once.',
    run([value, oldArg, newArg, whichArg]) {
      const text = textArg(value);
      if (isError(text)) return text;
      const old = textArg(oldArg);
      if (isError(old)) return old;
      const fresh = textArg(newArg);
      if (isError(fresh)) return fresh;
      if (old === '') return text;
      if (whichArg === undefined) return text.split(old).join(fresh);
      const which = numberArg(whichArg);
      if (isError(which)) return which;
      if (Math.trunc(which) < 1) return err('#VALUE!', 'Which one counts from 1, for the first time the text appears.');
      let at = -1;
      for (let n = 0; n < Math.trunc(which); n++) {
        at = text.indexOf(old, at + 1);
        if (at === -1) return text;
      }
      return text.slice(0, at) + fresh + text.slice(at + old.length);
    },
  }),

  FIND: define({
    name: 'FIND',
    min: 2,
    max: 3,
    signature: 'FIND(find_text, within_text, [start])',
    summary: 'Where a piece of text starts, counting letters from 1. Capitals matter.',
    run([findArg, withinArg, startArg]) {
      return position(findArg, withinArg, startArg, false);
    },
  }),

  SEARCH: define({
    name: 'SEARCH',
    min: 2,
    max: 3,
    signature: 'SEARCH(find_text, within_text, [start])',
    summary: 'Like FIND, but capitals don’t matter and * and ? stand for any letters.',
    run([findArg, withinArg, startArg]) {
      return position(findArg, withinArg, startArg, true);
    },
  }),

  MID: define({
    name: 'MID',
    min: 3,
    max: 3,
    signature: 'MID(text, start, how_many)',
    summary: 'Some characters from the middle of the text.',
    run([value, startArg, countArg]) {
      const text = textArg(value);
      if (isError(text)) return text;
      const start = numberArg(startArg);
      if (isError(start)) return start;
      const count = numberArg(countArg);
      if (isError(count)) return count;
      if (Math.trunc(start) < 1) return err('#VALUE!', 'MID counts from 1, the first character.');
      if (count < 0) return err('#VALUE!', "You can't take a negative number of characters.");
      const from = Math.trunc(start) - 1;
      return text.slice(from, from + Math.trunc(count));
    },
  }),

  TEXTBEFORE: define({
    name: 'TEXTBEFORE',
    min: 2,
    max: 6,
    signature: 'TEXTBEFORE(text, delimiter, [which_one], [ignore_case], [match_end], [if_not_found])',
    summary: 'The text before a marker, such as everything before the comma.',
    run(args) {
      return splitAt(args, 'before');
    },
  }),

  TEXTAFTER: define({
    name: 'TEXTAFTER',
    min: 2,
    max: 6,
    signature: 'TEXTAFTER(text, delimiter, [which_one], [ignore_case], [match_end], [if_not_found])',
    summary: 'The text after a marker, such as everything after the @.',
    run(args) {
      return splitAt(args, 'after');
    },
  }),

  VALUE: define({
    name: 'VALUE',
    min: 1,
    max: 1,
    signature: 'VALUE(text)',
    summary: 'Turns text that looks like a number into a real number.',
    run([value]) {
      const v = single(value);
      if (isError(v)) return v;
      if (typeof v === 'number') return v;
      if (v === null) return 0;
      if (typeof v === 'boolean') return err('#VALUE!', 'TRUE and FALSE are not numbers written as text.');
      const n = textToNumber(v);
      return n === null ? err('#VALUE!', `"${v}" doesn't look like a number.`) : n;
    },
  }),

  TEXT: define({
    name: 'TEXT',
    min: 2,
    max: 2,
    signature: 'TEXT(value, format)',
    summary: 'Writes a number or date as text, in a format such as "0.00" or "d mmm".',
    run([value, formatArg]) {
      const v = single(value);
      if (isError(v)) return v;
      const format = textArg(formatArg);
      if (isError(format)) return format;
      if (typeof v === 'string') {
        const n = textToNumber(v);
        if (n === null) return v;
        return formatWith(n, format);
      }
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
      return formatWith(v ?? 0, format);
    },
  }),

  ISBLANK: define({
    name: 'ISBLANK',
    min: 1,
    max: 1,
    signature: 'ISBLANK(value)',
    summary: 'TRUE when the cell is empty.',
    run([value]) {
      return single(value) === null;
    },
  }),

  ISNUMBER: define({
    name: 'ISNUMBER',
    min: 1,
    max: 1,
    signature: 'ISNUMBER(value)',
    summary: 'TRUE when the value is a real number, not text that looks like one.',
    run([value]) {
      return typeof single(value) === 'number';
    },
  }),

  ISTEXT: define({
    name: 'ISTEXT',
    min: 1,
    max: 1,
    signature: 'ISTEXT(value)',
    summary: 'TRUE when the value is text.',
    run([value]) {
      return typeof single(value) === 'string';
    },
  }),

  ISERROR: define({
    name: 'ISERROR',
    min: 1,
    max: 1,
    signature: 'ISERROR(value)',
    summary: 'TRUE when the value is an error of any kind, such as #N/A or #DIV/0!.',
    run([value]) {
      return isError(single(value));
    },
  }),

  ISNA: define({
    name: 'ISNA',
    min: 1,
    max: 1,
    signature: 'ISNA(value)',
    summary: 'TRUE only for #N/A, the error a lookup gives when it finds nothing.',
    run([value]) {
      const v = single(value);
      return isError(v) && v.code === '#N/A';
    },
  }),

  IFNA: define({
    name: 'IFNA',
    min: 2,
    max: 2,
    signature: 'IFNA(value, value_if_na)',
    summary: 'Shows something else when a lookup finds nothing, and lets other errors through.',
    run([value, fallback]) {
      const v = single(value);
      return isError(v) && v.code === '#N/A' ? single(fallback) : v;
    },
  }),

  COUNTBLANK: define({
    name: 'COUNTBLANK',
    min: 1,
    max: 1,
    signature: 'COUNTBLANK(range)',
    summary: 'Counts the empty cells in a range.',
    run([range]) {
      if (!isRange(range)) return err('#VALUE!', NEEDS_RANGE);
      let n = 0;
      for (const row of range.rows) for (const v of row) if (v === null || v === '') n++;
      return n;
    },
  }),

  TODAY: define({
    name: 'TODAY',
    min: 0,
    max: 0,
    signature: 'TODAY()',
    summary: "Today's date.",
    run(_args, env) {
      return dateToSerial(env.context.today());
    },
  }),
};

export const functionNames = (): string[] => Object.keys(FUNCTIONS).sort();

/** A learner-friendly message if the argument count is wrong, otherwise null. */
export function arityProblem(name: string, count: number): string | null {
  const def = FUNCTIONS[name];
  if (!def) return null;
  if (count >= def.min && count <= def.max) {
    if (def.pairsAfter === undefined || (count - def.pairsAfter) % 2 === 0) return null;
    return name === 'IFS' ? `IFS needs each test followed by its value: ${def.signature}` : `${name} needs each range followed by its rule: ${def.signature}`;
  }
  if (def.max === 0) return `${name} takes nothing inside its brackets: ${def.signature}`;
  const needs =
    def.max === Infinity
      ? `at least ${def.min}`
      : def.min === def.max
        ? `exactly ${def.min}`
        : `${def.min} to ${def.max}`;
  const noun = def.min === 1 && def.max === 1 ? 'input' : 'inputs';
  return `${name} needs ${needs} ${noun}: ${def.signature}`;
}
