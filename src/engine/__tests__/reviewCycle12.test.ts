// Regression tests for code review cycle 12 (build/S3-REVIEW.md; S3 notes, A26). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import { alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, only, openOcc, run, settledOcc, verified } from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function combined(s: EngineState, key: string): ReturnType<typeof combineFacts> {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s));
}

const OCT15 = 'bill-A@2026-10-15';
const NOV15 = 'bill-A@2026-11-15';
const DEC15 = 'bill-A@2026-12-15';
const scheduled = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-10-10', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1', confirmationNumber: 'C-1' });
const receipt = (date: string) => ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], date, { conf: 'C-1' })]));

describe('[logic] code review cycle 12: a receipt for a scheduled payment that is not on a cycle', () => {
  it('[DD-09; 03 "two emails about one payment never count twice"] a displaced payment is left to its picker, never placed twice', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(OCT15), cycle(NOV15)], attempts: [scheduled],
      allocations: [{ ...alloc('al-s', 'att-s', OCT15, 10000), suspendedAt: at('2026-10-05') }],
      verdict: verified(at('2026-10-10')), now: at('2026-10-10'), events: [receipt('2026-10-10')],
    })));
    expect(kinds(p)).not.toContain('allocate');
  });

  it('[03 "How emails relate": "a receipt for a cycle that already has an accepted payment ... always goes to Ask"] placed on a paid cycle, it asks', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-15', 10000, 'p-oct', '2026-10-12'), openOcc('bill-A', '2026-11-15', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT15), cycle(NOV15)], attempts: [scheduled],
      allocations: [alloc('al-s', 'att-s', OCT15, 10000, at('2026-10-09'))],
      verdict: verified(at('2026-10-18')), now: at('2026-10-18'), events: [receipt('2026-10-18')],
    })));
    expect(p.outcome).toBe('ask');
    expect(kinds(p)).not.toContain('allocate');
  });

  it('[03 "Oldest open cycle first": "Ask which cycle it belongs to"] with two cycles to choose from, the card names the payment to place', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(OCT15), cycle(NOV15)], attempts: [scheduled], allocations: [alloc('al-s', 'att-s', OCT15, 10000, at('2026-10-09'))],
      verdict: verified(at('2026-10-28')), now: at('2026-10-28'), events: [receipt('2026-10-28')],
    })));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.attempts ?? []).toContainEqual({ id: 'att-s' });
  });
});

describe('[logic] code review cycle 12: a second reschedule', () => {
  it('[03 "Closing a cycle ... ends every hold"; "Still current"] the hold ends on the cycle the payment leaves', () => {
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-15', 10000, 'p-oct', '2026-10-12'), openOcc('bill-A', '2026-11-15', 10000), openOcc('bill-A', '2026-12-15', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT15), cycle(NOV15, { holdEndsAt: '2026-11-12T04:59:59.999Z' }), cycle(DEC15)],
      attempts: [{ ...scheduled, effectiveDate: '2026-11-10' }],
      allocations: [alloc('al-1', 'att-s', OCT15, 10000, at('2026-10-05')), alloc('al-2', 'att-s', NOV15, 10000)],
      verdict: verified(at('2026-11-05')), now: at('2026-11-05'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-12-10', { scheduleId: 'SCH-1' })]))],
    });
    const p = only(run(i));
    expect(p.changes).toContainEqual({ kind: 'end_hold', occurrence: NOV15 });
  });
});

describe('[logic] code review cycle 12: a statement whose date cannot be read, after a dated one', () => {
  it('[03 "When the dates can\'t be read"; principle 7] it never closes the cycle nor replaces the dated statement\'s amount', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 12000)] })], bindings: [binding()],
      cycles: [cycle(NOV15, { statementDate: '2026-10-25', expected: { amountCents: 12000, basis: 'statement', decisionId: null } })],
      verdict: verified(at('2026-10-28')), now: at('2026-10-28'),
      events: [ev(0, interp('bnd-A1', [claim('statement', [loc(0, 'due')], '2026-11-15', { dateMeaning: 'due' })]))],
    });
    const ps = run(i);
    expect(ps.flatMap((p) => p.changes).some((c) => c.kind === 'set_closure')).toBe(false);
    expect(combined(after(i, ps), NOV15).remainingCents).toBe(12000);
  });
});
