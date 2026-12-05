// Group A scenarios about failures, returns, cancellations and copies (S-07 to S-11, S-16, S-17, S-21,
// S-24, S-25, S-35). Every expected value comes from the settled `items/FEAT-001-S3/scenarios/S-nn.md`. A
// correction's change list (Reopen, Correct, Alert) is asserted to contain the changes the scenario lists;
// whether it also attaches the correcting email is not asserted either way (FIXTURES-A section 1).

import { firstMatch, resultOf } from '../rules';
import type { OutcomeFacts } from '../facts';
import type { DecisionProposal } from '../types';
import {
  alloc, at, attempt, bill, binding, changesOf, claim, cycle, effectsOf, ev, existingAttempt, expectAcceptedSigner, expectCard,
  expectChangeKinds, expectDecision, expectNoChangeOfKind, expectNotNamed, expectRefToNewAttempt, input, interp, loc, only,
  openOcc, ownerOne, run, settledOcc, theChange, unsigned, verified,
} from './fixturesA';

const OCT = 'bill-A@2026-10-07';
const NOV = 'bill-A@2026-11-07';
const SEP_SETTLED = settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04');

/** The correction's tied payment is marked failed or cancelled on `endedOn`, and `allocationId` reversed at `now`. */
function expectEnded(p: DecisionProposal, attemptId: string, lifecycle: 'failed' | 'cancelled', endedOn: string, allocationId: string, now: string): void {
  expect(changesOf(p, 'set_attempt_status')).toContainEqual(expect.objectContaining({ attempt: { id: attemptId }, lifecycle, endedOn }));
  expect(changesOf(p, 'reverse_allocation')).toContainEqual(expect.objectContaining({ allocationId, at: now }));
}

/** No change names an occurrence other than `occurrence`. */
function expectOnlyCycle(p: DecisionProposal, occurrence: string): void {
  for (const c of p.changes) {
    const o = (c as unknown as Record<string, unknown>).occurrence;
    if (typeof o === 'string') expect(o).toBe(occurrence);
  }
}

describe('[logic] S-07 CYC-13: a verified bounce in spam after an Auto close', () => {
  it('[S-07][CYC-13][MN-57][MN-03] a verified return in spam tied by C-101 reopens October', () => {
    const now = at('2026-10-09');
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-101' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
      location: 'spam', verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-09', { conf: 'C-101' })]))],
    })));
    expectDecision(p, { eventKey: '0:returned', outcome: 'reopen', result: 'applied', ruleId: 'R6.failed.reopen' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-1', 'failed', '2026-10-09', 'alloc-1', now);
    expectNoChangeOfKind(p, 'create_attempt');
    expectOnlyCycle(p, OCT);
    expect(effectsOf(p)).toEqual([['payment_reopened', 'high']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-08 CYC-14: a verified bounce in spam while autopay is Pending', () => {
  it('[S-08][CYC-14][MN-01][MN-57] a verified failure of the scheduled payment alerts and ends the hold', () => {
    const now = at('2026-10-06');
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({
        id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-05', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1',
      })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)],
      cycles: [cycle(OCT, { holdEndsAt: '2026-10-09T03:59:59.999Z', backupReminderAt: '2026-10-09T16:00:00.000Z' })],
      location: 'spam', verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('failed', [loc(10000, 'paid')], '2026-10-06')]))],
    })));
    expectDecision(p, { eventKey: '0:failed', outcome: 'alert', result: 'applied', ruleId: 'R6.open.alert' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expect(changesOf(p, 'end_hold')).toContainEqual(expect.objectContaining({ occurrence: OCT }));
    expectEnded(p, 'att-1', 'failed', '2026-10-06', 'alloc-1', now);
    expect(effectsOf(p)).toEqual([['payment_failed', 'high']]);
    // Cards: pin removed by the comparing review (07 "Reminders" against section 6 item 18).
  });
});

describe('[logic] S-09 CYC-15: an unverified bounce in spam, anything in trash', () => {
  const now = at('2026-10-09');
  const make = (location: 'inbox' | 'spam', verdict: ReturnType<typeof verified>, c: ReturnType<typeof claim>, withNov: boolean) => input({
    bills: [bill({
      occurrences: withNov
        ? [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)]
        : [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)],
    })],
    bindings: [binding()],
    attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-101' })],
    allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
    location, verdict, now, events: [ev(0, interp('bnd-A1', [c]))],
  });
  const returned = claim('returned', [loc(10000, 'paid')], '2026-10-09', { conf: 'C-101' });

  it('[S-09][CYC-15][MN-07][MN-02] A: an unverified return in spam is ignored and changes nothing', () => {
    const p = only(run(make('spam', unsigned(now), returned, false)));
    expectDecision(p, { outcome: 'ignore', result: 'ignored', ruleId: 'R2.spam' });
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-09][CYC-15] B: a verified return in trash is ignored by the table (facts layer)', () => {
    const facts: OutcomeFacts = {
      trigger: 'claim', role: 'returned', trust: 'verified_accepted', mail: 'trash', bound: true, revision: 'current', owner: 'one',
      uncertain: false, agrees: true, probation: false, link: 'one', cycle: 'closed', coverage: 'uncovered', target: 'accepted',
      dateKnown: true,
      ended: false,   // the facts gained `ended` in code review cycle 1
    };
    const rule = firstMatch(facts);
    expect({ outcome: rule.outcome, ruleId: rule.ruleId, result: resultOf(rule.outcome) }).toEqual({
      outcome: 'ignore', ruleId: 'R1.trash', result: 'ignored',
    });
  });

  it('[S-09][CYC-15][MN-02] C: an unverified return in the inbox goes to Review with an unverified card and no change', () => {
    const p = only(run(make('inbox', unsigned(now), returned, false)));
    expectDecision(p, { outcome: 'review', result: 'reviewed', ruleId: 'R5.review' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expect(p.changes).toEqual([]);
    expect(effectsOf(p)).toEqual([['payment_needs_review', 'medium']]);
    expectCard(only(p.cards), { kind: 'failure_unverified', actions: ['didnt_go_through', 'did_pay'], priority: 'medium', verified: false });
  });

  it('[S-09][CYC-15][MN-07] D: an unverified receipt in spam is ignored and creates no payment', () => {
    const p = only(run(make('spam', unsigned(now), claim('received', [loc(10000, 'paid')], '2026-10-08'), true)));
    expectDecision(p, { outcome: 'ignore', result: 'ignored', ruleId: 'R2.spam' });
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-10 CYC-16: a payment returned 12 days after an Auto close', () => {
  it('[S-10][CYC-16][MN-57] a verified return reopens October and demotes nothing', () => {
    const now = at('2026-10-15');
    const ps = run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-15')]))],
    }));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:returned', outcome: 'reopen', result: 'applied', ruleId: 'R6.failed.reopen' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-1', 'failed', '2026-10-15', 'alloc-1', now);
    expectNoChangeOfKind(p, 'update_binding');
    expectOnlyCycle(p, OCT);
    expect(effectsOf(p)).toEqual([['payment_reopened', 'high']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-11 CYC-17: Undo, then the same receipt is moved, restored or re-imported', () => {
  const now = at('2026-10-08');
  const make = (location: 'inbox' | 'spam', rejected: boolean) => input({
    bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
    bindings: [binding()],
    attempts: [attempt({
      id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', lifecycle: 'withdrawn', withdrawnBy: 'undo', confirmationNumber: 'C-300',
    })],
    allocations: [alloc('alloc-1', 'att-1', OCT, 10000, '2026-10-04T10:00:00.000Z')],
    location, verdict: verified(now), now, copyOf: { rejected },
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-03', { conf: 'C-300' })]))],
  });

  it.each([
    ['A', 'inbox'],
    ['C', 'spam'],
  ] as const)('[S-11][CYC-17][MN-38] %s: a copy of the undone receipt in the %s is ignored and inherits the rejection', (_case, location) => {
    const p = only(run(make(location, true)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R1.copy' });
    expectAcceptedSigner(p);
    const copy = p.reasons.find((r) => r.code === 'copy');
    expect(copy).toBeDefined();
    expect(Object.keys(copy?.params ?? {})).toContain('inherits_rejection');
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-11][CYC-17][MN-38] B: a copy of a receipt that was not rejected is ignored without inheriting a rejection', () => {
    const p = only(run(make('inbox', false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R1.copy' });
    expectAcceptedSigner(p);
    const copy = p.reasons.find((r) => r.code === 'copy');
    expect(copy).toBeDefined();
    expect(Object.keys(copy?.params ?? {})).not.toContain('inherits_rejection');
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-16 CYC-31: a verified cancellation after an assumed-paid close', () => {
  it('[S-16][CYC-31][MN-57] cancelling the assumed payment by schedule ID reopens October', () => {
    const now = at('2026-10-12');
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding({ assumeAutopay: true })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-05', source: 'assumed', lifecycle: 'accepted', scheduleId: 'SCH-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('cancelled', [loc(10000, 'scheduled')], '2026-10-12', { scheduleId: 'SCH-1' })]))],
    })));
    expectDecision(p, { eventKey: '0:cancelled', outcome: 'reopen', result: 'applied', ruleId: 'R6.cancelled.reopen' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-1', 'cancelled', '2026-10-12', 'alloc-1', now);
    expectNoChangeOfKind(p, 'create_attempt');
    expect(effectsOf(p)).toEqual([['payment_reopened', 'high']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-17 CYC-33: a $75.00 return against a closed cycle paid $89.99', () => {
  it('[S-17][CYC-33][MN-57] a return tied to no payment on a closed cycle reconciles and changes nothing', () => {
    const now = at('2026-10-10');
    const p = only(run(input({
      bills: [bill({
        lastPaid: { amountCents: 8999, paidOn: '2026-09-04' },
        occurrences: [settledOcc('bill-A', '2026-09-07', 8999, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 8999)],
      })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 8999, effectiveDate: '2026-10-02', confirmationNumber: 'C-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 8999)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(7500, 'paid')], '2026-10-10')]))],
    })));
    expectDecision(p, { eventKey: '0:returned', outcome: 'reconcile', result: 'asked', ruleId: 'R6.failed.reconcile' });
    expect(p.owner).toMatchObject({ kind: 'owner', binding: { bindingId: 'bnd-A1', revision: 1 }, occurrence: OCT });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(effectsOf(p)).toEqual([['payment_needs_review', 'medium']]);
    const card = only(p.cards);
    expectCard(card, {
      kind: 'which_payment_failed', actions: ['didnt_go_through', 'reject'], priority: 'medium', verified: true,
      billIds: ['bill-A'], occurrences: [OCT],
    });
    expect(card.attempts).toEqual([{ id: 'att-1' }]);
  });
});

describe('[logic] S-21 CYC-38: a return names October\'s confirmation after November opens; an earlier sender', () => {
  it('[S-21][CYC-38][MN-57] A: the return reopens October and leaves November untouched', () => {
    const now = at('2026-10-16');
    const ps = run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding({ statementSeen: true })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-500' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)],
      cycles: [cycle(OCT), cycle(NOV, { statementDate: '2026-10-10' })],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-15', { conf: 'C-500' })]))],
    }));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:returned', outcome: 'reopen', result: 'applied', ruleId: 'R6.failed.reopen' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-1', 'failed', '2026-10-15', 'alloc-1', now);
    expectNoChangeOfKind(p, 'create_attempt');
    expectNotNamed(ps, NOV);
    expect(effectsOf(p)).toEqual([['payment_reopened', 'high']]);
    expect(p.cards).toEqual([]);
  });

  it('[S-21][CYC-38][MN-51] B: a new receipt from the earlier sender creates nothing', () => {
    const now = at('2026-10-20');
    const rev1 = binding({ current: false, statementSeen: true });
    const rev2 = binding({
      revision: 2, current: true, senderDomain: 'newbill.example', signingDomains: ['newbill.example'], probation: true,
      autoLevel: 'ask', statementSeen: false,
    });
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [rev1, rev2],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-500' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)],
      cycles: [cycle(OCT), cycle(NOV, { statementDate: '2026-10-10' })],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-19', { conf: 'C-600' })], 1))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R4.earlier_sender' });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-24 SEQ-01: receipt 123456 closes the bill, a return of 123456 follows', () => {
  const now = at('2026-10-06');
  const returned = claim('returned', [loc(10000, 'paid')], '2026-10-06', { conf: '123456' });

  it('[S-24][SEQ-01][MN-03][MN-57] A: the return is evaluated on its own and reopens October', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: '123456' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
      verdict: verified(now), now, events: [ev(0, interp('bnd-A1', [returned]))],
    })));
    expectDecision(p, { eventKey: '0:returned', outcome: 'reopen', result: 'applied', ruleId: 'R6.failed.reopen' });
    expect(p.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-1', 'failed', '2026-10-06', 'alloc-1', now);
    expectNoChangeOfKind(p, 'create_attempt');
    expect(effectsOf(p)).toEqual([['payment_reopened', 'high']]);
    expect(p.cards).toEqual([]);
  });

  it('[S-24][SEQ-01] B: the same return email seen again is a copy and changes nothing', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({
        id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', lifecycle: 'failed', endedOn: '2026-10-06', confirmationNumber: '123456',
      })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000, '2026-10-06T15:00:00.000Z')], cycles: [cycle(OCT)],
      verdict: verified(now), now, copyOf: { rejected: false }, events: [ev(0, interp('bnd-A1', [returned]))],
    })));
    expectDecision(p, { outcome: 'ignore', result: 'ignored', ruleId: 'R1.copy' });
    expectAcceptedSigner(p);
    const copy = p.reasons.find((r) => r.code === 'copy');
    expect(copy).toBeDefined();
    expect(Object.keys(copy?.params ?? {})).not.toContain('inherits_rejection');
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-25 SEQ-02: payment A fails, retry B covers the bill, A\'s late failure arrives', () => {
  it('[S-25][SEQ-02][MN-04][MN-57] the late failure corrects A and the bill stays paid by B', () => {
    const now = at('2026-10-06');
    const p = only(run(input({
      bills: [bill({ occurrences: [SEP_SETTLED, openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [
        attempt({ id: 'att-A', amountCents: 10000, effectiveDate: '2026-10-01', confirmationNumber: 'C-A' }),
        attempt({ id: 'att-B', amountCents: 10000, effectiveDate: '2026-10-04', source: 'recorded', confirmationNumber: 'C-B' }),
      ],
      allocations: [alloc('alloc-A', 'att-A', OCT, 10000), alloc('alloc-B', 'att-B', OCT, 10000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('failed', [loc(10000, 'paid')], '2026-10-06', { conf: 'C-A' })]))],
    })));
    expectDecision(p, { eventKey: '0:failed', outcome: 'correct', result: 'applied', ruleId: 'R6.failed.correct' });
    expect(p.owner).toEqual(existingAttempt('att-A'));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectEnded(p, 'att-A', 'failed', '2026-10-06', 'alloc-A', now);
    for (const c of p.changes) {
      const r = c as unknown as Record<string, unknown>;
      expect(r.attempt).not.toEqual({ id: 'att-B' });
      expect(r.allocationId).not.toBe('alloc-B');
    }
    expectNoChangeOfKind(p, 'create_attempt');
    expect(effectsOf(p)).toEqual([['payment_corrected', 'medium']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-35 SEQ-40: one email, a return of C-1 and a new payment C-2', () => {
  it('[S-35][SEQ-40][MN-57] the return is decided first and reopens October; the new receipt then pays it', () => {
    const now = at('2026-10-07');
    const ps = run(input({
      bills: [bill({
        lastPaid: { amountCents: 8999, paidOn: '2026-09-04' },
        occurrences: [settledOcc('bill-A', '2026-09-07', 8999, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 8999)],
      })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 8999, effectiveDate: '2026-10-01', confirmationNumber: 'C-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 8999)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [
        ev(0, interp('bnd-A1', [claim('received', [loc(8999, 'paid')], '2026-10-07', { conf: 'C-2' })])),
        ev(1, interp('bnd-A1', [claim('returned', [loc(8999, 'paid')], '2026-10-06', { conf: 'C-1' })])),
      ],
    }));
    expect(ps).toHaveLength(2);
    const [ret, rec] = ps as [DecisionProposal, DecisionProposal];

    expectDecision(ret, { eventKey: '1:returned', outcome: 'reopen', result: 'applied', ruleId: 'R6.failed.reopen' });
    expect(ret.owner).toEqual(existingAttempt('att-1'));
    expect({ billId: ret.billId, occurrence: ret.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(ret);
    expectEnded(ret, 'att-1', 'failed', '2026-10-06', 'alloc-1', now);
    expect(effectsOf(ret)).toEqual([['payment_reopened', 'high']]);
    expect(ret.cards).toEqual([]);

    expectDecision(rec, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.auto' });
    expect(rec.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(rec);
    expectChangeKinds(rec, ['create_attempt', 'allocate']);
    expect(theChange(rec, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 8999, effectiveDate: '2026-10-07', source: 'reported', lifecycle: 'accepted',
      bindingRevision: 1, confirmationNumber: 'C-2', evidenceIds: ['obs-1'],
    });
    const a = theChange(rec, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: 8999 });
    expectRefToNewAttempt(rec, 1, a, a.attempt);
    expect(effectsOf(rec)).toEqual([['payment_confirmed', 'silent']]);
    expectCard(only(rec.cards), { kind: 'payment_row', actions: ['undo', 'remove'], priority: 'low', verified: true });
  });
});
