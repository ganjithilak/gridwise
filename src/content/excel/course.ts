import { isGrid, isScored, type Course, type Lesson } from '@/lessons/types';

import { goldenApplesFarm } from './unit-00-start-here/lesson-00-golden-apples-farm';
import { meetTheGrid } from './unit-00-start-here/lesson-01-meet-the-grid';
import { typeInACell } from './unit-00-start-here/lesson-02-type-in-a-cell';
import { rowsAndColumns } from './unit-00-start-here/lesson-03-rows-and-columns';
import { arrows } from './unit-00-start-here/lesson-04-arrows';
import { unit1Test } from './unit-01-first-formulas/checkpoint';
import { addItUp } from './unit-01-first-formulas/lesson-01-add-it-up';
import { theAverage } from './unit-01-first-formulas/lesson-02-the-average';
import { smallestBiggestCount } from './unit-01-first-formulas/lesson-03-smallest-biggest-count';
import { autoSum } from './unit-01-first-formulas/lesson-04-autosum';
import { fillDown } from './unit-01-first-formulas/lesson-05-fill-down';
import { lockIt } from './unit-01-first-formulas/lesson-06-lock-it';
import { unit2Test } from './unit-02-make-it-think/checkpoint';
import { trueOrFalse } from './unit-02-make-it-think/lesson-01-true-or-false';
import { ifLesson } from './unit-02-make-it-think/lesson-02-if';
import { countAndAddMatches } from './unit-02-make-it-think/lesson-03-count-and-add-matches';
import { lookItUp } from './unit-02-make-it-think/lesson-04-look-it-up';
import { whenThingsGoWrong } from './unit-02-make-it-think/lesson-05-when-things-go-wrong';
import { unit3Test } from './unit-03-getting-around/checkpoint';
import { select } from './unit-03-getting-around/lesson-01-select';
import { copyAndMove } from './unit-03-getting-around/lesson-02-copy-and-move';
import { sortAndUndo } from './unit-03-getting-around/lesson-03-sort-and-undo';
import { makeItReadable } from './unit-03-getting-around/lesson-04-make-it-readable';
import { unit5Test } from './unit-05-sharper-formulas/checkpoint';
import { roundItOff } from './unit-05-sharper-formulas/lesson-01-round-it-off';
import { bothOrEither } from './unit-05-sharper-formulas/lesson-02-both-or-either';
import { countEveryEntry } from './unit-05-sharper-formulas/lesson-03-count-every-entry';
import { unit6Test } from './unit-06-words-and-dates/checkpoint';
import { joinText } from './unit-06-words-and-dates/lesson-01-join-text';
import { partOfTheText } from './unit-06-words-and-dates/lesson-02-part-of-the-text';
import { tidyText } from './unit-06-words-and-dates/lesson-03-tidy-text';
import { daysAndDates } from './unit-06-words-and-dates/lesson-04-days-and-dates';
import { filterTheTable } from './unit-07-data-tools/lesson-01-filter-the-table';
import { highlightWhatMatters } from './unit-07-data-tools/lesson-02-highlight-what-matters';
import { dropDownLists } from './unit-07-data-tools/lesson-03-drop-down-lists';
import { pivotTables } from './unit-07-data-tools/lesson-04-pivot-tables';
import { charts } from './unit-07-data-tools/lesson-05-charts';
import { unit7Test } from './unit-07-data-tools/checkpoint';
import { unit8Test } from './unit-08-totals-that-match/checkpoint';
import { twoRulesAtOnce } from './unit-08-totals-that-match/lesson-01-two-rules-at-once';
import { addUpWhatMatches } from './unit-08-totals-that-match/lesson-02-add-up-what-matches';
import { theAverageThatMatches } from './unit-08-totals-that-match/lesson-03-the-average-that-matches';
import { rulesFromTheSheet } from './unit-08-totals-that-match/lesson-04-rules-from-the-sheet';
import { bestAndWorst } from './unit-08-totals-that-match/lesson-05-best-and-worst';
import { unit9Test } from './unit-09-find-anything/checkpoint';
import { unit10Test } from './unit-10-dates-and-numbers/checkpoint';
import { makeADate } from './unit-10-dates-and-numbers/lesson-01-make-a-date';
import { monthsAhead } from './unit-10-dates-and-numbers/lesson-02-months-ahead';
import { weekdays } from './unit-10-dates-and-numbers/lesson-03-weekdays';
import { upDownAndProper } from './unit-10-dates-and-numbers/lesson-04-up-down-and-proper';
import { unit11Test } from './unit-11-bigger-workbooks/checkpoint';
import { anotherSheet } from './unit-11-bigger-workbooks/lesson-01-another-sheet';
import { totalsAcrossSheets } from './unit-11-bigger-workbooks/lesson-02-totals-across-sheets';
import { oneSummary } from './unit-11-bigger-workbooks/lesson-03-one-summary';
import { unit12Test } from './unit-12-clean-up-your-data/checkpoint';
import { swapAndStrip } from './unit-12-clean-up-your-data/lesson-01-swap-and-strip';
import { findTheSpot } from './unit-12-clean-up-your-data/lesson-02-find-the-spot';
import { splitItUp } from './unit-12-clean-up-your-data/lesson-03-split-it-up';
import { unit13Test } from './unit-13-check-your-work/checkpoint';
import { spotTheGaps } from './unit-13-check-your-work/lesson-01-spot-the-gaps';
import { isItANumber } from './unit-13-check-your-work/lesson-02-is-it-a-number';
import { catchTheMisses } from './unit-13-check-your-work/lesson-03-catch-the-misses';
import { whereIsIt } from './unit-09-find-anything/lesson-01-where-is-it';
import { indexAndMatch } from './unit-09-find-anything/lesson-02-index-and-match';
import { inWhichBand } from './unit-09-find-anything/lesson-03-in-which-band';
import { manyChoices } from './unit-09-find-anything/lesson-04-many-choices';
import { cafeWeek } from './unit-04-put-it-to-work/lesson-01-cafe-week';
import { markTheClass } from './unit-04-put-it-to-work/lesson-02-mark-the-class';
import { seasonReport } from './unit-04-put-it-to-work/lesson-03-season-report';
import { harvestBoard } from './unit-04-put-it-to-work/lesson-04-harvest-board';

/**
 * Every lesson goes Teach, Lesson, Apply. A lesson that does not say which of its tasks
 * is the practical one gets its last task on the sheet marked as that: lessons are
 * written to end on a job set in a real situation.
 */
function withApply(lesson: Lesson): Lesson {
  if (lesson.exercises.some((exercise) => exercise.apply)) return lesson;
  const last = [...lesson.exercises].reverse().find((exercise) => isScored(exercise) && isGrid(exercise));
  if (!last) return lesson;
  return { ...lesson, exercises: lesson.exercises.map((exercise) => (exercise === last ? { ...exercise, apply: true } : exercise)) };
}

const lessons = (...list: Lesson[]): Lesson[] => list.map(withApply);

export const excelCourse: Course = {
  id: 'xl',
  title: 'Spreadsheets',
  simulator: 'spreadsheet',
  skills: [
    { id: 'xl.spreadsheet.purpose', name: 'Understanding spreadsheets' },
    { id: 'xl.cell.address', name: 'Finding a cell' },
    { id: 'xl.cell.type', name: 'Entering and correcting data' },
    { id: 'xl.select.column', name: 'Selecting a whole column' },
    { id: 'xl.select.row', name: 'Selecting a whole row' },
    { id: 'xl.keys.move', name: 'Moving with the arrow keys' },
    { id: 'xl.select.extend', name: 'Extending a selection' },
    { id: 'xl.formula.arithmetic', name: 'Formulas with + - * /' },
    { id: 'xl.sum.range', name: 'SUM over a range' },
    { id: 'xl.average', name: 'AVERAGE' },
    { id: 'xl.minmax', name: 'MIN and MAX' },
    { id: 'xl.count', name: 'COUNT' },
    { id: 'xl.autosum', name: 'AutoSum' },
    { id: 'xl.fill', name: 'Filling a formula' },
    { id: 'xl.absolute', name: 'Locking a cell with $' },
    { id: 'xl.compare', name: 'Comparing with > < =' },
    { id: 'xl.if', name: 'IF' },
    { id: 'xl.countif', name: 'COUNTIF' },
    { id: 'xl.sumif', name: 'SUMIF' },
    { id: 'xl.xlookup', name: 'XLOOKUP' },
    { id: 'xl.vlookup', name: 'VLOOKUP' },
    { id: 'xl.iferror', name: 'Handling errors' },
    { id: 'xl.select.range', name: 'Selecting a range' },
    { id: 'xl.select.all', name: 'Selecting everything' },
    { id: 'xl.copy', name: 'Copy and paste' },
    { id: 'xl.cut', name: 'Cut and paste' },
    { id: 'xl.sort', name: 'Sorting' },
    { id: 'xl.undo', name: 'Undo' },
    { id: 'xl.bold', name: 'Bold' },
    { id: 'xl.numfmt', name: 'Currency and percentage formats' },
    { id: 'xl.round', name: 'ROUND' },
    { id: 'xl.and', name: 'AND' },
    { id: 'xl.or', name: 'OR' },
    { id: 'xl.counta', name: 'COUNTA' },
    { id: 'xl.join', name: 'Joining text' },
    { id: 'xl.leftright', name: 'LEFT and RIGHT' },
    { id: 'xl.len', name: 'LEN' },
    { id: 'xl.trim', name: 'TRIM' },
    { id: 'xl.case', name: 'UPPER and LOWER' },
    { id: 'xl.dates', name: 'Working with dates' },
    { id: 'xl.today', name: 'TODAY' },
    { id: 'xl.filter', name: 'Filtering a table' },
    { id: 'xl.subtotal', name: 'SUBTOTAL' },
    { id: 'xl.highlight', name: 'Highlight rules' },
    { id: 'xl.dropdown', name: 'Drop-down lists' },
    { id: 'xl.pivot', name: 'Pivot tables' },
    { id: 'xl.chart', name: 'Charts' },
    { id: 'xl.countifs', name: 'COUNTIFS' },
    { id: 'xl.sumifs', name: 'SUMIFS' },
    { id: 'xl.averageif', name: 'AVERAGEIF' },
    { id: 'xl.averageifs', name: 'AVERAGEIFS' },
    { id: 'xl.between', name: 'Rules for between' },
    { id: 'xl.rulecell', name: 'A rule from a cell' },
    { id: 'xl.maxifs', name: 'MAXIFS and MINIFS' },
    { id: 'xl.match', name: 'MATCH' },
    { id: 'xl.index', name: 'INDEX' },
    { id: 'xl.indexmatch', name: 'INDEX and MATCH' },
    { id: 'xl.bands', name: 'Lookups in bands' },
    { id: 'xl.ifs', name: 'IFS' },
    { id: 'xl.date', name: 'DATE' },
    { id: 'xl.dateparts', name: 'YEAR, MONTH and DAY' },
    { id: 'xl.edate', name: 'EDATE' },
    { id: 'xl.monthend', name: 'EOMONTH' },
    { id: 'xl.weekday', name: 'WEEKDAY' },
    { id: 'xl.workdays', name: 'NETWORKDAYS' },
    { id: 'xl.roundupdown', name: 'ROUNDUP and ROUNDDOWN' },
    { id: 'xl.proper', name: 'PROPER' },
    { id: 'xl.sheetref', name: 'A cell on another sheet' },
    { id: 'xl.sheetmath', name: 'Sums with another sheet' },
    { id: 'xl.sheetrange', name: 'Ranges on another sheet' },
    { id: 'xl.sheetlookup', name: 'Look up on another sheet' },
    { id: 'xl.acrosssheets', name: 'The same cell on every sheet' },
    { id: 'xl.sheetfill', name: 'Fill across sheets' },
    { id: 'xl.substitute', name: 'SUBSTITUTE' },
    { id: 'xl.value', name: 'VALUE' },
    { id: 'xl.find', name: 'FIND and SEARCH' },
    { id: 'xl.mid', name: 'MID' },
    { id: 'xl.textsplit', name: 'TEXTBEFORE and TEXTAFTER' },
    { id: 'xl.textformat', name: 'TEXT' },
    { id: 'xl.isblank', name: 'ISBLANK' },
    { id: 'xl.countblank', name: 'COUNTBLANK' },
    { id: 'xl.isnumber', name: 'ISNUMBER and ISTEXT' },
    { id: 'xl.not', name: 'NOT' },
    { id: 'xl.iserror', name: 'ISERROR and ISNA' },
    { id: 'xl.ifna', name: 'IFNA' },
  ],
  // Roots to fruits: strong foundations first, then core skill, then more advanced
  // functions, and at the end real jobs that use all of it.
  units: [
    {
      id: 'xl.u0',
      title: 'Start Here',
      summary: 'Understand the spreadsheet itself: cells, rows, columns and getting around.',
      stage: 'roots',
      intro: true,
      lessons: lessons(goldenApplesFarm, meetTheGrid, typeInACell, rowsAndColumns, arrows),
    },
    {
      id: 'xl.u1',
      title: 'First Formulas',
      summary: 'Work out the farm’s totals, averages and takings with formulas.',
      stage: 'trunk',
      lessons: lessons(addItUp, theAverage, smallestBiggestCount, autoSum, fillDown, lockIt),
      checkpoint: unit1Test,
    },
    {
      id: 'xl.u2',
      title: 'Make It Think',
      summary: 'Formulas that compare, decide and look things up in the farm’s records.',
      stage: 'branches',
      lessons: lessons(trueOrFalse, ifLesson, countAndAddMatches, lookItUp, whenThingsGoWrong),
      checkpoint: unit2Test,
    },
    {
      id: 'xl.u3',
      title: 'Getting Around Faster',
      summary: 'Select, copy, sort, undo and format. Take it at any point in the course.',
      stage: 'branches',
      optional: true,
      lessons: lessons(select, copyAndMove, sortAndUndo, makeItReadable),
      checkpoint: unit3Test,
    },
    {
      id: 'xl.u5',
      title: 'Sharper Formulas',
      summary: 'Round the figures, test two things at once, and count every entry.',
      stage: 'branches',
      lessons: lessons(roundItOff, bothOrEither, countEveryEntry),
      checkpoint: unit5Test,
    },
    {
      id: 'xl.u6',
      title: 'Words and Dates',
      summary: 'Join, split and tidy the farm’s text, and count the days between dates.',
      stage: 'branches',
      lessons: lessons(joinText, partOfTheText, tidyText, daysAndDates),
      checkpoint: unit6Test,
    },
    {
      id: 'xl.u7',
      title: 'Data Tools',
      summary: 'Filter, highlight, list, summarise and chart the farm’s records.',
      stage: 'branches',
      lessons: lessons(filterTheTable, highlightWhatMatters, dropDownLists, pivotTables, charts),
      checkpoint: unit7Test,
    },
    {
      id: 'xl.u8',
      title: 'Totals That Match',
      summary: 'Count, total, average and rank only the rows that match every rule.',
      stage: 'branches',
      lessons: lessons(twoRulesAtOnce, addUpWhatMatches, theAverageThatMatches, rulesFromTheSheet, bestAndWorst),
      checkpoint: unit8Test,
    },
    {
      id: 'xl.u9',
      title: 'Find Anything',
      summary: 'Look up by position, in any direction, in bands, and choose between many outcomes.',
      stage: 'branches',
      lessons: lessons(whereIsIt, indexAndMatch, inWhichBand, manyChoices),
      checkpoint: unit9Test,
    },
    {
      id: 'xl.u10',
      title: 'Dates and Numbers',
      summary: 'Build and move dates, count workdays, round up or down, and tidy names.',
      stage: 'branches',
      lessons: lessons(makeADate, monthsAhead, weekdays, upDownAndProper),
      checkpoint: unit10Test,
    },
    {
      id: 'xl.u11',
      title: 'Bigger Workbooks',
      summary: 'Spread the work over several sheets and bring it together with formulas.',
      stage: 'branches',
      lessons: lessons(anotherSheet, totalsAcrossSheets, oneSummary),
      checkpoint: unit11Test,
    },
    {
      id: 'xl.u12',
      title: 'Clean Up Your Data',
      summary: 'Swap, find, cut out and split text, and turn it into numbers you can use.',
      stage: 'branches',
      lessons: lessons(swapAndStrip, findTheSpot, splitItUp),
      checkpoint: unit12Test,
    },
    {
      id: 'xl.u13',
      title: 'Check Your Work',
      summary: 'Spot gaps, text posing as numbers and failed lookups before they spoil a total.',
      stage: 'branches',
      lessons: lessons(spotTheGaps, isItANumber, catchTheMisses),
      checkpoint: unit13Test,
    },
    {
      id: 'xl.u4',
      title: 'Put It to Work',
      summary: 'Two projects away from the farm, then the farm’s season report and harvest board.',
      stage: 'fruit',
      lessons: lessons(cafeWeek, markTheClass, seasonReport, harvestBoard),
    },
  ],
};
