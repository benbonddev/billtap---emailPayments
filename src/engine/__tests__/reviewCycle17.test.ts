// Regression tests for code review cycle 17 (build/S3-REVIEW.md; S3 notes, A31). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import type { HostOccurrence } from '../../ports/host';
import type { Overlay } from '../../records/records';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, loc, occ, only, openOcc, run, verified,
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

function next(s: EngineState, on: string, events: DecideInput['events']): DecideInput {
  return { ...(s as DecideInput), events, observation: { ...(s as DecideInput).observation, verdict: verified(at(on)) }, now: { device: at(on), anchored: (s as DecideInput).now.anchored } };
}

const NOV = 'bill-A@2026-11-15';

describe('[logic] code review cycle 17: a cancellation of an accepted payment is that payment\'s failure for the date test', () => {
  // As cycle 16's case: a $100.00 fixed bill due Nov 15, a verified $100.00 receipt of Oct 26 recorded, then a verified
  // statement of Oct 28 saying $0.00 due closes the cycle as nothing due.
  const paidThenClosed = (statementMeaning: 'statement' | 'due'): EngineState => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()], cycles: [cycle(NOV)],
      verdict: verified(at('2026-10-26')), now: at('2026-10-26'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-26')]))],
    });
    const s1 = after(i, [only(run(i))]);
    const stmt = next(s1, '2026-10-28', [ev(0, interp('bnd-A1', [claim('statement', [loc(0, 'due')], '2026-10-28', { dateMeaning: statementMeaning })]))]);
    return after(stmt, [only(run(stmt))]);
  };
  const cancel = (s: EngineState, dateMeaning?: 'sent'): DecisionProposal =>
    only(run(next(s, '2026-11-02', [ev(0, interp('bnd-A1', [claim('cancelled', [loc(10000, 'paid')], '2026-11-02', dateMeaning === undefined ? {} : { dateMeaning })]))])));

  it('[03 "Balance as of the statement": a date that can\'t be told goes to Reconcile; E5; principle 7] on a cycle a $0.00 statement closed without a readable date, it reconciles and never leaves the cycle paid unasked', () => {
    const s = paidThenClosed('due');
    const p = cancel(s);
    expect(p.outcome).toBe('reconcile');
  });

  it('[03 "Balance as of the statement": "sent later, its date can\'t be told, and it goes to Reconcile"; E5] dated only by a sent time after the statement, it reconciles as a return would', () => {
    expect(cancel(paidThenClosed('statement'), 'sent').outcome).toBe('reconcile');
  });

  it('[03 Reopen row: "a cancellation of a scheduled or assumed payment on a closed cycle"] a cancellation of a scheduled payment, which never went out, is not sent to the date test', () => {
    // The cycle is closed by an undated $0.00 statement; a $100.00 payment scheduled for Nov 10 is cancelled on Nov 5,
    // the cancellation dated only by when it was sent.
    const scheduled = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-10', source: 'scheduled', lifecycle: 'scheduled' });
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(NOV, { closedBy: 'nothing_due', statementDate: '2026-10-28' })], attempts: [scheduled],
      allocations: [alloc('al-s', 'att-s', NOV, 10000)], verdict: verified(at('2026-11-05')), now: at('2026-11-05'),
      events: [ev(0, interp('bnd-A1', [claim('cancelled', [loc(10000, 'scheduled')], '2026-11-05', { dateMeaning: 'sent' })]))],
    });
    const p = only(run(i));
    expect(p.ruleId).not.toBe('R6.date_unknown');
  });
});

describe('[logic] code review cycle 17: a receipt that matches a failed entry and a standing one', () => {
  // A $100.00 bill due Nov 15. The user's $50.00 entry of Nov 3 failed on Nov 6; their $50.00 entry of Nov 8 stands.
  // A verified $50.00 receipt of Nov 5 is within 5 days of both.
  const failedOverlay: Overlay = { id: 'ov-1', billId: 'bill-A', paymentId: 'p-1', evidenceIds: [], status: 'failed', failedOn: '2026-11-06', decisionId: 'dec-0' };
  const p1 = { paymentId: 'p-1', amountCents: 5000, paidOn: '2026-11-03', intent: 'partial' as const };
  const p2 = { paymentId: 'p-2', amountCents: 5000, paidOn: '2026-11-08', intent: 'partial' as const };
  const decideWith = (payments: HostOccurrence['payments']): DecisionProposal => only(run(input({
    bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 10000, remaining: 5000, payments })] })],
    bindings: [binding()], cycles: [cycle(NOV)], overlays: [failedOverlay],
    verdict: verified(at('2026-11-05')), now: at('2026-11-05'),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-11-05')]))],
  })));

  it('[03 "Possible match": "Ask when it could belong to more than one payment"] it asks, naming both entries, and confirms neither', () => {
    const p = decideWith([p1, p2]);
    expect(p.outcome).toBe('ask');
    expect(p.changes.some((c) => c.kind === 'put_overlay')).toBe(false);
    expect([...(p.cards[0]?.payments ?? [])].sort()).toEqual(['p-1', 'p-2']);
  });

  it('[principle 3: "The same email, rules and stored verdict always give the same result"] the order the host lists the entries in changes nothing', () => {
    const a = decideWith([p1, p2]);
    const b = decideWith([p2, p1]);
    expect({ outcome: b.outcome, ruleId: b.ruleId, changes: b.changes, cards: b.cards }).toEqual({ outcome: a.outcome, ruleId: a.ruleId, changes: a.changes, cards: a.cards });
  });

  it('[03 "Watch period": a receipt dated on or before the failure is kept as evidence] with the failed entry alone within 5 days, the receipt is that payment\'s evidence', () => {
    const p = decideWith([p1, { ...p2, paidOn: '2026-11-12' }]);
    expect(p.outcome).toBe('ignore');
    expect(p.ruleId).toBe('R9.kept_as_evidence');
  });
});

describe('[logic] code review cycle 17: the balance after a reconciled cancellation is unchanged until the user answers', () => {
  it('[03 Reconcile row: "nothing changes until answered"] a cancellation sent to Reconcile changes no payment', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(NOV, { closedBy: 'nothing_due', statementDate: '2026-10-28' })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)],
      verdict: verified(at('2026-11-02')), now: at('2026-11-02'),
      events: [ev(0, interp('bnd-A1', [claim('cancelled', [loc(10000, 'paid')], '2026-11-02')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('reconcile');
    expect(p.changes.some((c) => c.kind === 'set_attempt_status')).toBe(false);
    expect(view(after(i, [p]), NOV).settled).toBe(true);
  });
});

describe('[logic] code review cycle 17, re-grounded: the host\'s order of the user\'s entries decides nothing', () => {
  // A $100.00 bill due Nov 15 the user paid in two standing $50.00 entries, Nov 3 and Nov 8.
  const p1 = { paymentId: 'p-1', amountCents: 5000, paidOn: '2026-11-03', intent: 'partial' as const };
  const p2 = { paymentId: 'p-2', amountCents: 5000, paidOn: '2026-11-08', intent: 'partial' as const };
  const decideWith = (payments: HostOccurrence['payments'], c: ReturnType<typeof claim>, on: string): DecisionProposal => only(run(input({
    bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 10000, state: 'settled', payments })] })],
    bindings: [binding()], cycles: [cycle(NOV)], verdict: verified(at(on)), now: at(on),
    events: [ev(0, interp('bnd-A1', [c]))],
  })));
  const same = (c: ReturnType<typeof claim>, on: string): void => {
    const a = decideWith([p1, p2], c, on);
    const b = decideWith([p2, p1], c, on);
    expect({ outcome: b.outcome, ruleId: b.ruleId, changes: b.changes, cards: b.cards }).toEqual({ outcome: a.outcome, ruleId: a.ruleId, changes: a.changes, cards: a.cards });
  };

  it('[principle 3] a notice within 5 days of both entries is decided the same in either order', () => {
    same(claim('scheduled', [loc(5000, 'scheduled')], '2026-11-06'), '2026-11-05');
  });

  it('[principle 3] a receipt that differs from both entries is decided the same in either order', () => {
    same(claim('received', [loc(7000, 'paid')], '2026-11-10'), '2026-11-10');
  });

  it('[principle 3] a credit that could refund either entry is decided the same in either order', () => {
    same(claim('credit', [loc(5000, 'credit')], '2026-11-12'), '2026-11-12');
  });

  it('[03 rule 4: a verified credit matching a payment asks; "Possible match"] a credit that could refund either entry asks, naming both', () => {
    const p = decideWith([p1, p2], claim('credit', [loc(5000, 'credit')], '2026-11-12'), '2026-11-12');
    expect(p.outcome).toBe('ask');
    expect([...(p.cards[0]?.payments ?? [])].sort()).toEqual(['p-1', 'p-2']);
  });

  it('[03 rule 4] a credit that could refund one entry only asks about that one', () => {
    const p = decideWith([p1, { ...p2, amountCents: 5000, paidOn: '2026-10-01' }], claim('credit', [loc(5000, 'credit')], '2026-11-12'), '2026-11-12');
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.payments).toEqual(['p-1']);
  });
});
