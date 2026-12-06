// Regression tests for code review cycle 15 (build/S3-REVIEW.md; S3 notes, A29). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecisionProposal, EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import type { Overlay } from '../../records/records';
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

const NOV = 'bill-A@2026-11-15';
const scheduled = (amountCents: number) => attempt({ id: 'att-s', amountCents, effectiveDate: '2026-11-10', source: 'scheduled', lifecycle: 'scheduled' });

describe('[logic] code review cycle 15: a confirmed payment on a variable bill', () => {
  const confirm = (amountCents: number, rangeIsWholeBill: boolean) => input({
    bills: [bill({ kind: 'varies', occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding({ rangeIsWholeBill })],
    cycles: [cycle(NOV)], attempts: [scheduled(amountCents)], allocations: [alloc('al-s', 'att-s', NOV, amountCents)],
    verdict: verified(at('2026-11-10')), now: at('2026-11-10'),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(amountCents, 'paid')], '2026-11-10')]))],
  });
  const settlesFromRange = (p: DecisionProposal): boolean => p.changes.some((c) => c.kind === 'set_settled_amount');

  it('[03 "Variable bills": "It stays off unless the user turns it on"] with the setting off, a confirmed payment counts and never settles the bill', () => {
    // $40.00 of a bill last paid $100.00: 03 counts the payment toward the balance, so $60.00 is still owed.
    const i = confirm(4000, false);
    const ps = run(i);
    expect(ps.some(settlesFromRange)).toBe(false);
    expect(view(after(i, ps), NOV)).toEqual({ settled: false, remainingCents: 6000 });
  });

  it('[03 Auto row: "within ±15% of the last paid amount … whose usual-range setting is on"] out of the usual range, a confirmed payment never settles the bill', () => {
    expect(run(confirm(20000, true)).some(settlesFromRange)).toBe(false);
  });
});

describe('[logic] code review cycle 15: a statement and its past due on the last cycle in the read', () => {
  it('[03 "No owner" is for claims no bill could own; principle 7] the past due a statement carries reopens a settled one-time cycle', () => {
    // A one-time bill due Nov 15, marked paid $100.00 on Nov 10; a statement of Nov 24 carrying $100.00 past due.
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-11-15', 10000, 'p-1', '2026-11-10')] })], bindings: [binding()],
      cycles: [cycle(NOV)], verdict: verified(at('2026-11-24')), now: at('2026-11-24'),
      events: [ev(0, interp('bnd-A1', [
        claim('statement', [loc(10000, 'due')], '2026-11-24'), claim('past_due', [loc(10000, 'past_due')], '2026-11-24'),
      ]))],
    });
    const ps = run(i);
    const pastDue = ps.find((p) => p.subject.kind === 'claim' && p.subject.eventKey.endsWith(':past_due'));
    expect(pastDue?.outcome).not.toBe('ignore');
    expect(view(after(i, ps), NOV)).toEqual({ settled: false, remainingCents: 10000 });
  });
});

describe('[logic] code review cycle 15: a failed payment that had two allocations on its cycle', () => {
  it('[03 "Balance as of the statement": "a return dated after the statement adds its amount back"] its amount is added back once', () => {
    // Balance $100.00 as of Nov 20; the $100.00 payment of Nov 12 (moved there from Nov 10 within the cycle) is
    // returned on Nov 25. 03: $100.00 + $100.00 added back = $200.00 owed.
    const failed = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-12', lifecycle: 'failed', endedOn: '2026-11-25' });
    const s = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(NOV, { balanceAssertion: { amountCents: 10000, statementDate: '2026-11-20', decisionId: 'd-1' } })],
      attempts: [failed], allocations: [alloc('al-1', 'att-s', NOV, 10000, '2026-11-01T15:00:00.000Z'), alloc('al-2', 'att-s', NOV, 10000)],
      verdict: verified(at('2026-11-26')), now: at('2026-11-26'), events: [],
    });
    expect(cycleFacts(NOV, s).emailPayments.filter((e) => e.ref === 'att-s')).toHaveLength(1);
    expect(view(s, NOV).remainingCents).toBe(20000);
  });
});

describe('[logic] code review cycle 15: the same payment is for the same cycle', () => {
  const weekly = (b: HostBill): HostBill => ({ ...b, recurrence: { frequency: 'weekly', cycleDays: 7 } });

  it('[03 "Same payment": "for the same cycle and amount"; "Possible match": Ask] a receipt for the next weekly cycle, within 5 days of the last one\'s payment, asks', () => {
    // A weekly $50.00 bill: the user marked $50.00 paid on Nov 3 for the cycle due Nov 4; the next is due Nov 11.
    const i = input({
      bills: [weekly(bill({ occurrences: [settledOcc('bill-A', '2026-11-04', 5000, 'p-1', '2026-11-03'), openOcc('bill-A', '2026-11-11', 5000)] }))],
      bindings: [binding()], cycles: [cycle('bill-A@2026-11-04'), cycle('bill-A@2026-11-11')],
      verdict: verified(at('2026-11-08')), now: at('2026-11-08'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-11-08')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.changes.some((c) => c.kind === 'put_overlay')).toBe(false);
  });

  it('[03 "Same payment": a "posted" email within 5 days] a monthly payment\'s posted receipt inside its own cycle stays that payment\'s evidence', () => {
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-11-01', 10000, 'p-1', '2026-10-30'), openOcc('bill-A', '2026-12-01', 10000)] })],
      bindings: [binding()], cycles: [cycle('bill-A@2026-11-01'), cycle('bill-A@2026-12-01')],
      verdict: verified(at('2026-11-02')), now: at('2026-11-02'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-02')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('auto');
    expect(p.changes.some((c) => c.kind === 'create_attempt')).toBe(false);
  });
});

describe('[logic] code review cycle 15: a cycle whose only entry failed', () => {
  it('[03 Auto row: "the cycle has no other accepted payment"] a failed entry is no accepted payment: the retry\'s receipt is recorded', () => {
    // A $100.00 fixed bill; the user's $100.00 entry of Nov 1 failed on Nov 4; a verified $100.00 receipt of Nov 12.
    const failedEntry: Overlay = { id: 'ov-1', billId: 'bill-A', paymentId: 'p-1', evidenceIds: [], status: 'failed', failedOn: '2026-11-04', decisionId: 'dec-0' };
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-11-01' }] })] })],
      bindings: [binding()], cycles: [cycle(NOV)], overlays: [failedEntry],
      verdict: verified(at('2026-11-12')), now: at('2026-11-12'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-12')]))],
    });
    const p = only(run(i));
    expect(p.cards.some((c) => c.actions.includes('update_entry'))).toBe(false);
    expect(view(after(i, [p]), NOV).settled).toBe(true);
  });
});
