// Regression tests for code review cycle 3 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, verified,
} from './fixturesA';

const OCT = 'bill-A@2026-10-07';
const SEP = 'bill-A@2026-09-07';

function after(i: DecideInput, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function remaining(s: EngineState, key: string): number {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s)).remainingCents;
}

describe('[logic] code review cycle 3: an email that schedules and cancels the same payment', () => {
  const sched = claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05', { scheduleId: 'S-1' });
  const cancel = claim('cancelled', [loc(10000, 'scheduled')], '2026-10-03', { scheduleId: 'S-1' });
  const make = (events: DecideInput['events']): DecideInput => input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })], bindings: [binding()], cycles: [cycle(OCT)],
    verdict: verified(at('2026-10-03')), now: at('2026-10-03'), events,
  });
  const expectNothingHeld = (ps: readonly DecisionProposal[]): void => {
    const all = ps.flatMap(kinds);
    expect(all).not.toContain('set_hold');                       // 03 "Still current": a cancelled payment holds nothing
    expect(all).not.toContain('create_attempt');                 // and is never recorded as scheduled
    expect(ps.flatMap((p) => p.effects).filter((e) => e.priority === 'high')).toEqual([]);   // nothing failed
  };
  it('[03 "The reminder-hold rule": still current] in two events', () => {
    expectNothingHeld(run(make([ev(0, interp('bnd-A1', [cancel])), ev(1, interp('bnd-A1', [sched]))])));
  });
  it('[03 "The reminder-hold rule": still current] in one event', () => {
    expectNothingHeld(run(make([ev(0, interp('bnd-A1', [sched, cancel]))])));
  });
});

describe('[logic] code review cycle 3: statements, closures and cancelled occurrences', () => {
  it('[03 "A newer statement replaces the assertion"] a statement-settled cycle stays covered for a return its statement reflects', () => {
    // An older $50.00 past-due balance (Sep 10), then a $0.00 past due on Oct 1 settled September; a $30.00 payment
    // returned on Sep 25, before the newer statement, is already in its balance.
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-09-07', 10000), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      cycles: [cycle(SEP, {
        closedBy: 'settled_per_statement', closedAsOf: '2026-10-01',
        balanceAssertion: { amountCents: 5000, statementDate: '2026-09-10', decisionId: 'd-pd' },
      }), cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 3000, effectiveDate: '2026-09-05', confirmationNumber: 'C1' })],
      allocations: [alloc('al-1', 'att-1', SEP, 3000)],
      verdict: verified(at('2026-10-02')), now: at('2026-10-02'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(3000, 'paid')], '2026-09-25', { conf: 'C1' })]))],
    });
    const ps = run(i);
    expect(ps[0]?.outcome).not.toBe('reopen');
    expect(remaining(after(i, ps), SEP)).toBe(0);
  });

  it('[03 "Bill edits": cancelled occurrences] a receipt is never recorded against an occurrence BillTap cancelled', () => {
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-09-07', { owed: 10000, state: 'canceled' }), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(SEP), cycle(OCT)],
      verdict: verified(at('2026-09-08')), now: at('2026-09-08'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-09-08')]))],
    });
    const p = only(run(i));
    expect(p.changes.some((c) => c.kind === 'allocate' && c.occurrence === SEP)).toBe(false);
  });

  it('[03 "Undo and demotion"] a different email about a payment the user undid never records it again by itself', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })], bindings: [binding()], cycles: [cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-02', confirmationNumber: 'C1', lifecycle: 'withdrawn', withdrawnBy: 'undo' })],
      allocations: [alloc('al-1', 'att-1', OCT, 10000, at('2026-10-03'))],
      verdict: verified(at('2026-10-04')), now: at('2026-10-04'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-04', { conf: 'C1' })]))],
    });
    const p = only(run(i));
    expect(p.outcome).not.toBe('auto');
    expect(kinds(p)).not.toContain('create_attempt');
  });

  it('[03 "Old open cycles": Skip] cancelling a scheduled payment keeps the user\'s skip', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })], bindings: [binding()],
      cycles: [cycle(OCT, { closedBy: 'skipped' })],
      attempts: [attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-10-05', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'S-1' })],
      allocations: [alloc('al-s', 'att-s', OCT, 10000)],
      verdict: verified(at('2026-10-04')), now: at('2026-10-04'),
      events: [ev(0, interp('bnd-A1', [claim('cancelled', [loc(10000, 'scheduled')], '2026-10-04', { scheduleId: 'S-1' })]))],
    });
    const p = only(run(i));
    expect(kinds(p)).not.toContain('clear_closure');
    expect(p.effects.filter((e) => e.event === 'payment_reopened')).toEqual([]);
  });
});

describe('[logic] code review cycle 3: a merged allocation', () => {
  it('[DD-27] an email payment merged into an entry never counts on its own', () => {
    const s: EngineState = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })], bindings: [binding()], cycles: [cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-02' })],
      allocations: [{ id: 'al-1', billId: 'bill-A', attemptId: 'att-1', occurrence: OCT, amountCents: 10000, mergedAt: at('2026-10-03') }],
      verdict: verified(at('2026-10-04')), now: at('2026-10-04'), events: [],
    });
    const found = findOccurrence(s, OCT);
    expect(combineFacts(found!.occurrence, cycleFacts(OCT, s)).countedPayments).toEqual([]);
  });
});
