// Regression tests for code review cycle 9 (build/S3-REVIEW.md; S3 notes, A23). Each asserts what the specs require of
// the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { Overlay } from '../../records/records';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, verified,
} from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

/** The next email, read against the state the previous one left. */
function next(s: EngineState, c: ReturnType<typeof claim>, date: string): DecideInput {
  const base = input({ bills: s.host, bindings: s.bindings, verdict: verified(at(date)), now: at(date), events: [ev(0, interp('bnd-A1', [c]))] });
  return { ...base, cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays, pending: s.pending };
}

function combined(s: EngineState, key: string): ReturnType<typeof combineFacts> {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s));
}

const NOV7 = 'bill-A@2026-11-07';

describe('[logic] code review cycle 9: a schedule the biller changed', () => {
  const start = (): EngineState => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-07', 10000)] })], bindings: [binding()],
      cycles: [cycle(NOV7, { holdEndsAt: '2026-11-07T04:59:59.999Z' })],
      attempts: [attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-05', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1', confirmationNumber: 'C-1' })],
      allocations: [alloc('al-s', 'att-s', NOV7, 10000)],
      verdict: verified(at('2026-10-25')), now: at('2026-10-25'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(12000, 'scheduled')], '2026-11-10', { scheduleId: 'SCH-1', conf: 'C-1' })]))],
    });
    return after(i, run(i));
  };

  it('[03 "Same payment": "Claims attach to one payment attempt, whose status follows its latest effective claim"] the change leaves one payment for the schedule', () => {
    expect(start().attempts.filter((a) => a.scheduleId === 'SCH-1').length).toBe(1);
  });

  it('[03 Autopay: "Verified receipt for the payment"] the biller\'s receipt of the changed payment is never set aside', () => {
    const p = only(run(next(start(), claim('received', [loc(12000, 'paid')], '2026-11-10', { conf: 'C-1' }), '2026-11-10')));
    expect(p.outcome).not.toBe('ignore');
  });

  it('[03 "Still current": "changed it"] a second change changes it again', () => {
    const p = only(run(next(start(), claim('scheduled', [loc(13000, 'scheduled')], '2026-11-12', { scheduleId: 'SCH-1' }), '2026-10-30')));
    expect(p.outcome).not.toBe('ignore');
    expect(kinds(p)).toContain('reschedule_attempt');
  });

  it('[03 rule 6: a cancellation tied to exactly one payment] a cancellation of it cancels the live payment, never asks which', () => {
    const p = only(run(next(start(), claim('cancelled', [], '2026-11-01', { scheduleId: 'SCH-1' }), '2026-11-01')));
    expect(p.outcome).not.toBe('reconcile');
    expect(p.changes.some((c) => c.kind === 'set_attempt_status' && c.lifecycle === 'cancelled')).toBe(true);
  });
});

describe('[logic] code review cycle 9: a return and a payment not yet made', () => {
  it('[03 "A failure tied to a payment"; principle 7] a return never marks failed a payment whose date has not come', () => {
    const OCT7 = 'bill-A@2026-10-07';
    const p = only(run(input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })], bindings: [binding()],
      cycles: [cycle(OCT7), cycle(NOV7, { holdEndsAt: '2026-11-04T04:59:59.999Z' })],
      attempts: [
        attempt({ id: 'att-oct', amountCents: 10000, effectiveDate: '2026-10-03' }),
        attempt({ id: 'att-nov', amountCents: 10000, effectiveDate: '2026-11-03', source: 'scheduled', lifecycle: 'scheduled' }),
      ],
      allocations: [alloc('al-oct', 'att-oct', OCT7, 10000), alloc('al-nov', 'att-nov', NOV7, 10000)],
      verdict: verified(at('2026-10-28')), now: at('2026-10-28'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-28')]))],
    })));
    expect(p.changes.some((c) => c.kind === 'set_attempt_status' && 'id' in c.attempt && c.attempt.id === 'att-nov')).toBe(false);
  });
});

describe('[logic] code review cycle 9: a failure read before an earlier cycle\'s receipt', () => {
  it('[03 "Arrival order never decides what happened to the money"; "Watch period"] the earlier receipt is recorded either way', () => {
    const i: DecideInput = {
      ...input({
        bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })], bindings: [binding()],
        cycles: [cycle('bill-A@2026-10-07'), cycle(NOV7)], verdict: verified(at('2026-11-05')), now: at('2026-11-05'),
        events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-03')]))],
      }),
      reportedFailures: [{ billId: 'bill-A', claim: claim('returned', [loc(10000, 'paid')], '2026-11-04'), observationId: 'obs-0' }],
    };
    const p = only(run(i));
    expect(p.outcome).not.toBe('ignore');
    expect(kinds(p)).toContain('create_attempt');
  });
});

describe('[logic] code review cycle 9: the user\'s entry as the user corrected it', () => {
  const NOV15 = 'bill-A@2026-11-15';
  const corrected: Overlay = { id: 'ov-1', billId: 'bill-A', paymentId: 'p-1', evidenceIds: [], amountCents: 9500, status: 'confirmed', decisionId: 'dec-0' };
  const make = (c: ReturnType<typeof claim>, date: string): DecideInput => input({
    bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 9500, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-11-10' }] })] })],
    bindings: [binding()], cycles: [cycle(NOV15)], overlays: [corrected],
    verdict: verified(at(date)), now: at(date), events: [ev(0, interp('bnd-A1', [c]))],
  });

  it('[03 "How emails relate": a receipt for the same amount as the user\'s payment attaches to it] the corrected amount is the one matched, and kept', () => {
    const i = make(claim('received', [loc(9500, 'paid')], '2026-11-10'), '2026-11-11');
    const p = only(run(i));
    expect(p.cards.some((c) => c.kind === 'receipt_differs')).toBe(false);
    const counted = combined(after(i, [p]), NOV15).countedPayments.find((x) => x.side === 'billtap' && x.id === 'p-1');
    expect(counted?.amountCents).toBe(9500);
  });

  it('[03 "A failure tied to a payment"] a return of the corrected amount ties to the entry', () => {
    const i = make(claim('returned', [loc(9500, 'paid')], '2026-11-14'), '2026-11-14');
    expect(combined(i, NOV15).settled).toBe(true);
    const p = only(run(i));
    expect(p.outcome).not.toBe('reconcile');
    expect(p.occurrence).toBe(NOV15);
    expect(combined(after(i, [p]), NOV15).settled).toBe(false);
  });
});
