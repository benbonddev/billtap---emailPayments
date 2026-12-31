// Regression tests for code review cycle 5 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { combineFacts } from '../combine';
import type { DecideInput } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, settledOcc, verified,
} from './fixturesA';

const OCT = 'bill-A@2026-10-07';
const NOV = 'bill-A@2026-11-07';

describe('[logic] code review cycle 5: a scheduled payment cancelled or changed', () => {
  // A Pending $100.00 payment for Nov 3, allocated to November; October is paid.
  const pending = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-03', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1' });
  const make = (c: ReturnType<typeof claim>, date: string): DecideInput => input({
    bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-oct', '2026-10-03'), openOcc('bill-A', '2026-11-07', 10000)] })],
    bindings: [binding()], cycles: [cycle(OCT), cycle(NOV, { holdEndsAt: '2026-11-07T04:59:59.999Z', backupReminderAt: '2026-11-07T17:00:00.000Z' })],
    attempts: [pending], allocations: [alloc('al-s', 'att-s', NOV, 10000)],
    verdict: verified(at(date)), now: at(date), events: [ev(0, interp('bnd-A1', [c]))],
  });

  it('[05 ROLE-09][MN-05] a cancellation sent before the scheduled date, with no reference, cancels it and ends its hold', () => {
    const p = only(run(make(claim('cancelled', [loc(10000, 'scheduled')], '2026-10-15'), '2026-10-15')));
    expect(p.changes.some((c) => c.kind === 'set_attempt_status' && c.lifecycle === 'cancelled')).toBe(true);
    expect(kinds(p)).toContain('end_hold');
  });

  it('[03 "Still current": changed] a notice changing a scheduled payment\'s amount never leaves the old hold standing', () => {
    const p = only(run(make(claim('scheduled', [loc(5000, 'scheduled')], '2026-11-03', { scheduleId: 'SCH-1' }), '2026-10-20')));
    expect(p.outcome).not.toBe('ignore');
    // The payment is changed (its state follows its latest claim; cycle 9 re-grounded the mechanism, A23) and the old
    // hold ends.
    expect(p.changes.some((c) => c.kind === 'reschedule_attempt' && 'id' in c.attempt && c.attempt.id === 'att-s' && c.amountCents === 5000)).toBe(true);
    expect(kinds(p)).toContain('end_hold');
  });
});

describe('[logic] code review cycle 5: dates, overlays, refunds and replay', () => {
  it('[03 "Statements": "When the dates can\'t be read, Ask"] a past due dated only by its due date never reopens by itself', () => {
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-20' }] }),
        openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      verdict: verified(at('2026-11-02')), now: at('2026-11-02'),
      events: [ev(0, interp('bnd-A1', [
        claim('statement', [loc(10000, 'due')], '2026-11-07', { dateMeaning: 'due' }),
        claim('past_due', [loc(10000, 'past_due')], '2026-11-07', { dateMeaning: 'due' }),
      ]))],
    });
    const ps = run(i);
    expect(ps.map((p) => p.outcome)).not.toContain('reopen');
    const stmt = ps.find((p) => p.outcome === 'statement');
    expect(stmt?.changes.some((c) => c.kind === 'apply_statement' && c.statementDate !== undefined)).toBe(false);
  });

  it('[03 "Failed is final"] a failed overlay counts the entry for nothing whatever the overlays\' order', () => {
    const host = occ('bill-A', '2026-10-07', { owed: 10000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-03' }] });
    const failed = { paymentId: 'p-1', status: 'failed' as const, failedOn: '2026-10-08' };
    const confirmed = { paymentId: 'p-1', status: 'confirmed' as const };
    for (const overlays of [[failed, confirmed], [confirmed, failed]]) {
      const r = combineFacts(host, { emailPayments: [], overlays, toCheck: [], revision: 1, amountKind: 'fixed', figuresShown: [] });
      expect(r.countedPayments).toEqual([]);
    }
  });

  it('[03 rule 4][05 ROLE-14] a verified refund equal to the user\'s own payment asks', () => {
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 8999, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 8999, paidOn: '2026-10-03' }] })] })],
      bindings: [binding()], cycles: [cycle(OCT)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [ev(0, interp('bnd-A1', [claim('credit', [loc(8999, 'credit')], '2026-10-06')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.kind).toBe('refund_matches');
  });

  it('[04 "Three replay promises"] an earlier sender\'s event with two corrections decides and replays alike', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding({ revision: 2 })], cycles: [cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', bindingRevision: 1 })],
      allocations: [alloc('al-1', 'att-1', OCT, 10000)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [ev(0, interp('bnd-A1', [
        claim('returned', [loc(10000, 'paid')], '2026-10-06'),
        claim('cancelled', [loc(10000, 'paid')], '2026-10-06'),
      ], 1))],
    });
    expect(() => run(i)).not.toThrow();   // run() replays every proposal after the test
  });
});
