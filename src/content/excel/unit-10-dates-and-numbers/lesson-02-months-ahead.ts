import type { Lesson } from '@/lessons/types';

import { demo, fix, predict, task, typing } from '../build';
import { FORMULAS, tipsFor } from '../tips';
import { dated } from './sheets';

const EDATE = 'xl.edate';
const END = 'xl.monthend';

/** When each machine was bought, and how many months its warranty runs. */
const warranty = dated(
  ['Machine', 'Bought', 'Months', 'Ends'],
  [
    ['Tractor', 45838, 24],
    ['Mower', 45601, 12],
    ['Pump', 46063, 6],
  ],
  'BD',
);

/** Invoices to customers, due at the end of the month they were sent. */
const invoices = dated(
  ['Invoice', 'Sent', 'Due'],
  [
    ['Inv 1', 46099],
    ['Inv 2', 46058],
    ['Inv 3', 46127],
  ],
  'BC',
);

/** Bills from suppliers, who give until the end of the next month. */
const bills = dated(
  ['Bill', 'Got', 'Pay by'],
  [
    ['Grain Co', 46099],
    ['Mill St', 46042],
    ['Bay Feed', 46112],
  ],
  'BC',
);

/** Hired gear, and a reminder a month before each lease ends. */
const leases = dated(
  ['Lease', 'Ends', 'Remind'],
  [
    ['Shed', 46265],
    ['Trailer', 46341],
  ],
  'BC',
);

/** New pickers start on the payroll on the 1st of the month after they join. */
const joiners = dated(
  ['Joined', 'Name', 'Paid from'],
  [
    [46099, 'Cy'],
    [46080, 'Ben'],
  ],
  'AC',
);

/** How many days are left in the month. */
const daysLeft = dated(['Today', 'Days left'], [[46097]], 'A');

/** When each machine was last serviced. */
const service = dated(
  ['Machine', 'Serviced', 'Next'],
  [
    ['Tractor', 46083],
    ['Pump', 46053],
  ],
  'BC',
);

export const monthsAhead: Lesson = {
  id: 'xl.u10.l2',
  title: 'Months Ahead',
  summary: 'Move a date by whole months with EDATE, and find the end of a month with EOMONTH.',
  recap: [
    'EDATE(date, months) gives the same day some months later, or earlier.',
    'EOMONTH(date, months) gives the last day of a month: 0 is this month.',
    'Both handle short months for you, so 31 Jan plus a month is 28 Feb.',
  ],
  newSkills: [EDATE, END],
  hideKeys: ['$'],
  exercises: [
    demo({
      id: 'xl.u10.l2.e1',
      skill: EDATE,
      sheet: warranty,
      script: typing('D2', '=EDATE(B2,C2)', {
        says: [
          'When does each warranty run out? Select D2.',
          'EDATE moves a date by whole months.',
          'Start from the day it was bought...',
          '...and move on this many months.',
          'Enter. Bought 30 Jun 2025, so it ends 30 Jun 2027.',
        ],
      }),
      prompt: 'Your turn. When does the mower’s warranty end? Use D3.',
      cell: 'D3',
      formula: '=EDATE(B3,C3)',
      uses: 'EDATE',
      hints: ['The date first, then the months.', 'EDATE , B3 , C3'],
      explain: 'Bought 5 Nov 2024, plus 12 months: 5 Nov 2025.',
      tips: ['EDATE keeps the day and moves the month.', 'Counting months beats adding 30 days at a time.'],
    }),
    task({
      id: 'xl.u10.l2.e2',
      skill: EDATE,
      sheet: service,
      prompt: 'Machines get serviced every 3 months. When is the tractor next due? C2.',
      cell: 'C2',
      formula: '=EDATE(B2,3)',
      uses: 'EDATE',
      hints: ['The months can be a plain number.', 'EDATE , B2 , 3'],
      explain: 'Serviced 2 Mar 2026, plus 3 months: 2 Jun 2026.',
      tips: ['The months can come from a cell or be typed in.', FORMULAS.tapCell],
    }),
    predict({
      id: 'xl.u10.l2.e3',
      skill: EDATE,
      sheet: dated(['Paid', 'Next'], [[46053]], 'AB'),
      prompt: 'Rent was paid on 31 Jan. What will B2 show, a month on?',
      cell: 'B2',
      formula: '=EDATE(A2,1)',
      options: ['28 Feb 2026', '3 Mar 2026', '1 Mar 2026', '#NUM!'],
      hints: ['February has no 31st.', 'EDATE stays inside the month it lands in.', 'It takes the last day that month has.'],
      explain: 'February 2026 has 28 days, so EDATE stops at 28 Feb. Adding 31 days would overshoot.',
      tips: ['A day the month lacks becomes its last day.', FORMULAS.shows],
    }),
    demo({
      id: 'xl.u10.l2.e4',
      skill: END,
      sheet: invoices,
      script: typing('C2', '=EOMONTH(B2,0)', {
        says: [
          'Invoices are due at the end of the month. Select C2.',
          'EOMONTH finds the last day of a month.',
          'Start from the date sent. 0 means this same month.',
          'Enter. Sent 18 Mar, so it is due 31 Mar 2026.',
        ],
      }),
      prompt: 'Your turn. When is Inv 2 due? Use C3.',
      cell: 'C3',
      formula: '=EOMONTH(B3,0)',
      uses: 'EOMONTH',
      hints: ['The date, then 0 for this month.', 'EOMONTH , B3 , 0'],
      explain: 'Sent 5 Feb 2026, so it is due on the last day of February: 28 Feb 2026.',
      tips: ['EOMONTH knows how long every month is.', 'Leap years too.'],
    }),
    task({
      id: 'xl.u10.l2.e5',
      skill: END,
      sheet: bills,
      prompt: 'Grain Co gives until the end of next month. When is that? Use C2.',
      cell: 'C2',
      formula: '=EOMONTH(B2,1)',
      uses: 'EOMONTH',
      hints: ['1 means one month on.', 'EOMONTH , B2 , 1'],
      explain: 'The bill came 18 Mar 2026, so pay by the end of April: 30 Apr 2026.',
      tips: ['0 is this month, 1 is next month.', '-1 is the end of last month.'],
    }),
    fix({
      id: 'xl.u10.l2.e6',
      skill: END,
      sheet: invoices,
      prompt: 'Inv 1 is due at the end of March, but C2 says April. Correct it.',
      cell: 'C2',
      broken: '=EOMONTH(B2,1)',
      formula: '=EOMONTH(B2,0)',
      uses: 'EOMONTH',
      hints: ['How many months on is the same month?', 'EOMONTH , B2 , 0'],
      explain: 'With 0 it stays in March: due 31 Mar 2026.',
      tips: ['Check the months part first when a due date is off.', FORMULAS.check],
    }),
    task({
      id: 'xl.u10.l2.e7',
      skill: EDATE,
      apply: true,
      sheet: leases,
      prompt: 'Send a reminder a month before the shed lease ends. Date it in C2.',
      cell: 'C2',
      formula: '=EDATE(B2,-1)',
      uses: 'EDATE',
      hints: ['Months can go back as well as forward.', 'EDATE , B2 , - 1'],
      explain: 'The lease ends 31 Aug 2026, so remind on 31 Jul 2026.',
      tips: ['A minus number of months goes back in time.', 'Reminders, notice dates and renewals all work this way.'],
    }),
    task({
      id: 'xl.u10.l2.e8',
      skill: END,
      apply: true,
      sheet: joiners,
      prompt: 'Cy is paid from the 1st of the month after joining. Which date? C2.',
      cell: 'C2',
      formula: '=EOMONTH(A2,0)+1',
      uses: 'EOMONTH',
      hints: ['The day after the end of this month is the 1st of the next.', 'EOMONTH , A2 , 0 , ) , + 1'],
      explain: 'Cy joined 18 Mar 2026. The month ends 31 Mar, so pay starts 1 Apr 2026.',
      tips: ['A date plus 1 is the next day.', 'End of month plus 1 is the 1st of the next.'],
    }),
    task({
      id: 'xl.u10.l2.e9',
      skill: END,
      apply: true,
      sheet: daysLeft,
      prompt: 'How many days are left in the month after the date in A2? Use B2.',
      cell: 'B2',
      formula: '=EOMONTH(A2,0)-A2',
      uses: 'EOMONTH',
      hints: ['Take the date away from the end of its month.', 'EOMONTH , A2 , 0 , ) , - A2'],
      explain: '31 Mar take away 16 Mar leaves 15 days.',
      tips: ['One date minus another gives the days between.', 'Handy for a countdown to a month’s close.'],
    }),
  ],
  practice: [
    task({
      id: 'xl.u10.l2.p1',
      skill: EDATE,
      sheet: warranty,
      prompt: 'When does the pump’s warranty end? Use D4.',
      cell: 'D4',
      formula: '=EDATE(B4,C4)',
      uses: 'EDATE',
      hints: ['The date first, then the months.', 'EDATE , B4 , C4'],
      explain: 'Bought 10 Feb 2026, plus 6 months: 10 Aug 2026.',
      tips: tipsFor(EDATE),
    }),
    task({
      id: 'xl.u10.l2.p2',
      skill: EDATE,
      sheet: leases,
      prompt: 'Remind a month before the trailer lease ends. Date it in C3.',
      cell: 'C3',
      formula: '=EDATE(B3,-1)',
      uses: 'EDATE',
      hints: ['Go back one month.', 'EDATE , B3 , - 1'],
      explain: 'The lease ends 15 Nov 2026, so remind on 15 Oct 2026.',
      tips: tipsFor(EDATE),
    }),
    task({
      id: 'xl.u10.l2.p3',
      skill: EDATE,
      sheet: service,
      prompt: 'Service every 3 months. When is the pump next due? Use C3.',
      cell: 'C3',
      formula: '=EDATE(B3,3)',
      uses: 'EDATE',
      hints: ['Three months on from B3.', 'EDATE , B3 , 3'],
      explain: 'Serviced 31 Jan 2026. April has 30 days, so it is due 30 Apr 2026.',
      tips: tipsFor(EDATE),
    }),
    task({
      id: 'xl.u10.l2.p4',
      skill: END,
      sheet: invoices,
      prompt: 'When is Inv 3 due, at the end of its month? Use C4.',
      cell: 'C4',
      formula: '=EOMONTH(B4,0)',
      uses: 'EOMONTH',
      hints: ['The date, then 0 for this month.', 'EOMONTH , B4 , 0'],
      explain: 'Sent 15 Apr 2026, so it is due 30 Apr 2026.',
      tips: tipsFor(END),
    }),
    task({
      id: 'xl.u10.l2.p5',
      skill: END,
      sheet: bills,
      prompt: 'Mill St gives until the end of next month. When is that? Use C3.',
      cell: 'C3',
      formula: '=EOMONTH(B3,1)',
      uses: 'EOMONTH',
      hints: ['1 means one month on.', 'EOMONTH , B3 , 1'],
      explain: 'The bill came 20 Jan 2026, so pay by 28 Feb 2026.',
      tips: tipsFor(END),
    }),
    task({
      id: 'xl.u10.l2.p6',
      skill: END,
      sheet: joiners,
      prompt: 'Ben is paid from the 1st of the month after joining. Which date? C3.',
      cell: 'C3',
      formula: '=EOMONTH(A3,0)+1',
      uses: 'EOMONTH',
      hints: ['End of this month, plus 1.', 'EOMONTH , A3 , 0 , ) , + 1'],
      explain: 'Ben joined 27 Feb 2026, so pay starts 1 Mar 2026.',
      tips: tipsFor(END),
    }),
  ],
};
