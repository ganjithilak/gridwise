/** @jest-environment node */
import { a1, Sheet, type SheetSpec } from '@/engine';

import { runChecks, shapesText, valuesEqual } from '../checks';
import type { Check } from '../types';

/**
 * Tasks that shape text (join it, cut it, tidy it, change its capitals) are about the
 * spaces and capitals, so their answers are compared exactly, and the hidden datasets
 * change the text as well as the numbers.
 */

const spec: SheetSpec = {
  cols: 3,
  rows: 4,
  grid: [
    ['First', 'Last', 'Name'],
    ['Ana', 'Reyes'],
    ['  Pears', 'apl-0412'],
    ['Cy', 'Moana'],
  ],
};

const attempt = (reference: string, cell: string, typed: string) => {
  const sheet = Sheet.fromSpec(spec);
  sheet.setRaw(a1(cell), typed);
  const checks: Check[] = [{ type: 'outcome', cell, reference }];
  return runChecks(checks, sheet);
};

describe('text that is being shaped', () => {
  it('knows which formulas shape text', () => {
    expect(shapesText('=A2&" "&B2')).toBe(true);
    expect(shapesText('=TRIM(A3)')).toBe(true);
    expect(shapesText('=UPPER(TRIM(A2))')).toBe(true);
    expect(shapesText('=IF(B2>5,"A&B","C")')).toBe(false);
    expect(shapesText('=XLOOKUP(D2,A2:A5,B2:B5)')).toBe(false);
  });

  it('compares exactly only when asked', () => {
    expect(valuesEqual('Pears', '  pears ')).toBe(true);
    expect(valuesEqual('Pears', '  pears ', true)).toBe(false);
    expect(valuesEqual('Pears', 'Pears', true)).toBe(true);
  });

  it('passes the right join, and says when only the spaces are wrong', () => {
    expect(attempt('=A2&" "&B2', 'C2', '=A2&" "&B2')).toEqual({ status: 'pass' });
    expect(attempt('=A2&" "&B2', 'C2', '=CONCAT(A2," ",B2)')).toEqual({ status: 'pass' });
    const runTogether = attempt('=A2&" "&B2', 'C2', '=A2&B2');
    expect(runTogether).toMatchObject({ status: 'fail' });
    expect(runTogether.status !== 'pass' && runTogether.message).toContain('spaces');
  });

  it('does not let an untidied cell pass for a tidied one', () => {
    expect(attempt('=TRIM(A3)', 'C3', '=TRIM(A3)')).toEqual({ status: 'pass' });
    expect(attempt('=TRIM(A3)', 'C3', '=A3')).toMatchObject({ status: 'fail' });
  });

  it('says when only the capitals are wrong', () => {
    // The wrong function is named by the mistake detectors; a missing one leaves the capitals.
    expect(attempt('=UPPER(B3)', 'C3', '=LOWER(B3)')).toMatchObject({ status: 'fail' });
    const result = attempt('=UPPER(B3)', 'C3', '=B3');
    expect(result).toMatchObject({ status: 'fail' });
    expect(result.status !== 'pass' && result.message).toContain('capitals');
  });

  it('catches text typed into the formula instead of taken from the cells', () => {
    expect(attempt('=A2&" "&B2', 'C2', '="Ana Reyes"')).toMatchObject({ status: 'fail', code: 'not-general' });
    expect(attempt('=LEFT(B3,3)', 'C3', '="apl"')).toMatchObject({ status: 'fail', code: 'not-general' });
  });
});
