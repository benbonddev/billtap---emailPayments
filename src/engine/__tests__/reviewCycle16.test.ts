// Regression tests for code review cycle 16 (build/S3-REVIEW.md; S3 notes, A30). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, loc, occ, only, openOcc, run, settledOcc, verified,
} from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function view(s: EngineState, key: string): { settled: boolean; remainingCents: number } {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  const r = combineFacts(found.occurrence, cycleFacts(key, s));
  return { settled: r.settled, remainingCents: r.remainingCents };
}

/** The next email, read against the state the earlier ones left. */
function next(s: EngineState, on: string, events: DecideInput['events']): DecideInput {
  return { ...(s as DecideInput), events, observation: { ...(s as DecideInput).observation, verdict: verified(at(on)) }, now: { device: at(on), anchored: (s as DecideInput).now.anchored } };
}

const NOV = 'bill-A@2026-11-15';

describe('[logic] code review cycle 16: a payment returned after a $0.00 statement closed its cycle', () => {
  // A $100.00 fixed bill due Nov 15. A verified $100.00 receipt of Oct 26 is recorded; a verified statement of Oct 28
  // says $0.00 due, closing the cycle as nothing due.
  const paidThenClosed = (statementMeaning: 'statement' | 'due' = 'statement'): EngineState => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()], cycles: [cycle(NOV)],
      verdict: verified(at('2026-10-26')), now: at('2026-10-26'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-26')]))],
    });
    const paid = only(run(i));
    expect(paid.outcome).toBe('auto');
    const s1 = after(i, [paid]);
    const stmt = next(s1, '2026-10-28', [ev(0, interp('bnd-A1', [claim('statement', [loc(0, 'due')], '2026-10-28', { dateMeaning: statementMeaning })]))]);
    const closing = only(run(stmt));
    expect(closing.changes.some((c) => c.kind === 'set_closure' && c.closedBy === 'nothing_due')).toBe(true);
    const s2 = after(stmt, [closing]);
    expect(view(s2, NOV).settled).toBe(true);
    return s2;
  };
  const correction = (s: EngineState, kind: 'returned' | 'cancelled', date: string, dateMeaning?: 'sent'): DecisionProposal =>
    only(run(next(s, date, [ev(0, interp('bnd-A1', [claim(kind, [loc(10000, 'paid')], date, dateMeaning === undefined ? {} : { dateMeaning })]))])));

  it('[03 "Balance as of the statement": "a return dated after the statement adds its amount back"; Reopen row] a return dated after the statement reopens the cycle for its amount', () => {
    // 03: the $0.00 is the balance as of Oct 28; the Oct 26 payment is in it, and its return on Nov 2 adds $100.00 back.
    const s = paidThenClosed();
    const p = correction(s, 'returned', '2026-11-02');
    expect(p.outcome).toBe('reopen');
    expect(view(after(s, [p]), NOV)).toEqual({ settled: false, remainingCents: 10000 });
  });

  it('[03 "Balance as of the statement": "one dated on or before it is already in the balance"] a return dated on or before the statement leaves the cycle closed', () => {
    const s = paidThenClosed();
    const p = correction(s, 'returned', '2026-10-28');
    expect(p.outcome).toBe('correct');
    expect(view(after(s, [p]), NOV)).toEqual({ settled: true, remainingCents: 0 });
  });

  it('[03 "Balance as of the statement": "sent later, its date can\'t be told, and it goes to Reconcile"] a return dated only by when it was sent, after the statement, reconciles', () => {
    const s = paidThenClosed();
    expect(correction(s, 'returned', '2026-11-02', 'sent').outcome).toBe('reconcile');
  });

  it('[03 "Failed and cancelled are final"; E5; Reopen row] a cancellation of the accepted payment after the statement reopens the cycle for its amount', () => {
    const s = paidThenClosed();
    const p = correction(s, 'cancelled', '2026-11-02');
    expect(p.outcome).toBe('reopen');
    expect(view(after(s, [p]), NOV)).toEqual({ settled: false, remainingCents: 10000 });
  });

  it('[03 "Balance as of the statement": a date that can\'t be told goes to Reconcile; principle 7] a return on a cycle a $0.00 statement closed without a readable date reconciles', () => {
    // The statement is dated only by its due date, so the $0.00 it closed the cycle with has no date to compare with.
    const s = paidThenClosed('due');
    expect(correction(s, 'returned', '2026-11-02').outcome).toBe('reconcile');
  });
});

describe('[logic] code review cycle 16: a receipt that matches two of the user\'s entries', () => {
  const weekly = (b: HostBill): HostBill => ({ ...b, recurrence: { frequency: 'weekly', cycleDays: 7 } });

  it('[03 "Possible match": "Ask when it could belong to more than one payment"] within 5 days of two entries on two cycles, it asks and confirms neither', () => {
    // A weekly $50.00 bill: $50.00 marked paid Nov 3 (cycle due Nov 4) and Nov 8 (cycle due Nov 11); a $50.00 receipt of Nov 7.
    const i = input({
      bills: [weekly(bill({ occurrences: [settledOcc('bill-A', '2026-11-04', 5000, 'p-1', '2026-11-03'), settledOcc('bill-A', '2026-11-11', 5000, 'p-2', '2026-11-08')] }))],
      bindings: [binding()], cycles: [cycle('bill-A@2026-11-04'), cycle('bill-A@2026-11-11')],
      verdict: verified(at('2026-11-07')), now: at('2026-11-07'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-11-07')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.changes.some((c) => c.kind === 'put_overlay')).toBe(false);
    expect([...(p.cards[0]?.payments ?? [])].sort()).toEqual(['p-1', 'p-2']);
  });

  it('[03 "Possible match"] within 5 days of two equal entries on one cycle, it asks', () => {
    // A $100.00 bill the user paid in two $50.00 entries, Nov 1 and Nov 3; a $50.00 receipt of Nov 2.
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 10000, state: 'settled', payments: [
        { paymentId: 'p-1', amountCents: 5000, paidOn: '2026-11-01' }, { paymentId: 'p-2', amountCents: 5000, paidOn: '2026-11-03' },
      ] })] })],
      bindings: [binding()], cycles: [cycle(NOV)], verdict: verified(at('2026-11-02')), now: at('2026-11-02'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-11-02')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.changes.some((c) => c.kind === 'put_overlay')).toBe(false);
  });

  it('[03 "How emails relate": a verified receipt for the same cycle and amount attaches] within 5 days of one entry only, it is that entry\'s evidence', () => {
    // As the first case, the receipt dated Nov 9: 1 day from the Nov 8 entry, 6 from the Nov 3 one.
    const i = input({
      bills: [weekly(bill({ occurrences: [settledOcc('bill-A', '2026-11-04', 5000, 'p-1', '2026-11-03'), settledOcc('bill-A', '2026-11-11', 5000, 'p-2', '2026-11-08')] }))],
      bindings: [binding()], cycles: [cycle('bill-A@2026-11-04'), cycle('bill-A@2026-11-11')],
      verdict: verified(at('2026-11-09')), now: at('2026-11-09'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-11-09')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('auto');
    expect(p.changes.filter((c) => c.kind === 'put_overlay').map((c) => (c.kind === 'put_overlay' ? c.paymentId : ''))).toEqual(['p-2']);
  });
});

describe('[logic] code review cycle 16: a failed payment that moved between cycles', () => {
  it('[03 "Balance as of the statement"; DD-06: one row per payment] it is one row, on the cycle that last held it, and adds nothing back to the cycle it left', () => {
    // A $100.00 payment rescheduled from the Dec cycle to the Nov one (its Dec allocation reversed Nov 5), then returned
    // on Nov 25 (its Nov allocation reversed then). Dec carries a $100.00 balance as of Nov 20: the payment was never
    // Dec's, so Dec still owes $100.00, and Nov is where its failure shows.
    const DEC = 'bill-A@2026-12-15';
    const failed = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-10', lifecycle: 'failed', endedOn: '2026-11-25' });
    const s = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000), openOcc('bill-A', '2026-12-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(NOV), cycle(DEC, { balanceAssertion: { amountCents: 10000, statementDate: '2026-11-20', decisionId: 'd-1' } })],
      attempts: [failed],
      allocations: [alloc('al-1', 'att-s', DEC, 10000, '2026-11-05T15:00:00.000Z'), alloc('al-2', 'att-s', NOV, 10000, '2026-11-25T15:00:00.000Z')],
      verdict: verified(at('2026-11-26')), now: at('2026-11-26'), events: [],
    });
    expect(cycleFacts(DEC, s).emailPayments.filter((e) => e.ref === 'att-s')).toHaveLength(0);
    expect(cycleFacts(NOV, s).emailPayments.filter((e) => e.ref === 'att-s')).toHaveLength(1);
    expect(view(s, DEC).remainingCents).toBe(10000);
  });
});
