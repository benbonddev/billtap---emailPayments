// Group A scenarios about receipts, scheduled notices and credits on one binding (S-01 to S-05, S-13,
// S-20, S-22, S-23, S-26, S-27, S-29 to S-31, S-33, S-34, S-39). Every expected value comes from the settled
// `items/FEAT-001-S3/scenarios/S-nn.md`; inputs are as each `S-nn.inputs.md` states them.

import {
  alloc, at, attempt, bill, binding, claim, creditNote, cycle, effectsOf, ev, expectAcceptedSigner, expectCandidatesOwner, expectCard,
  expectChangeKinds, expectDecision, expectNoChangeOfKind, expectNotNamed, expectRefToNewAttempt, gen, input, interp, loc,
  occ, only, openOcc, options, ownerOne, run, settledOcc, theChange, tpl, unsigned, verified,
} from './fixturesA';
import type { BindingRevisionView } from '../types';

const ASK_VARIABLE = ['record', 'whole_bill', 'record_partial', 'reject'] as const;

describe('[logic] S-01 CYC-01: a seasonal bill, statement-backed receipt', () => {
  const sep = settledOcc('bill-A', '2026-09-07', 11000, 'p-sep', '2026-09-04');
  const oct = occ('bill-A', '2026-10-07', { owed: 11000 });
  const billA = bill({ kind: 'varies', lastPaid: { amountCents: 11000, paidOn: '2026-09-04' }, occurrences: [sep, oct] });
  const OCT = 'bill-A@2026-10-07';
  const now = at('2026-09-25');
  const base = binding({ statementSeen: true });
  const make = (b: BindingRevisionView, amounts: Parameters<typeof claim>[1]) => input({
    bills: [billA], bindings: [b],
    cycles: [cycle(OCT, { statementDate: '2026-09-20', expected: { amountCents: 19420, basis: 'statement', decisionId: 'dec-0' } })],
    verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [claim('received', amounts, '2026-09-25', { conf: 'C-701' })]))],
  });

  it('[S-01][CYC-01][MN-54] A: a label receipt equal to the statement amount is Auto, one payment allocated to October', () => {
    const p = only(run(make(base, [loc(19420, 'paid')])));
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.auto' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 19420, effectiveDate: '2026-09-25', source: 'reported', lifecycle: 'accepted',
      bindingRevision: 1, confirmationNumber: 'C-701', evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: 19420 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expectCard(only(p.cards), {
      kind: 'payment_row', actions: ['undo', 'remove'], priority: 'low', verified: true, billIds: ['bill-A'], occurrences: [OCT],
      amountCents: 19420, paidOn: '2026-09-25',
    });
  });

  it('[S-01][CYC-01][MN-18] B: a generic-extraction amount asks', () => {
    const p = only(run(make(base, [gen(19420, 'paid')])));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), { kind: 'ask', actions: ['record', 'reject'], priority: 'medium', verified: true });
  });

  it('[S-01][CYC-01][MN-19] C: a binding with no recorded payment asks', () => {
    const p = only(run(make(binding({ statementSeen: true, autoLevel: 'ask' }), [loc(19420, 'paid')])));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), { kind: 'ask', actions: ['record', 'reject'], priority: 'medium', verified: true });
  });

  it('[S-01][CYC-01][MN-19] D: an unqualified directory template asks and proposes no hold or payment', () => {
    const b = binding({ statementSeen: true, autoLevel: 'ask', directoryEntryId: 'dir-acme' }, ['amountLocator']);
    const p = only(run(make(b, [tpl(19420, 'paid', 'D9', 'loc-tpl-paid')])));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), { kind: 'ask', actions: ['record', 'reject'], priority: 'medium', verified: true });
  });

  it('[S-01][CYC-01][MN-27] E: a receipt with no paid amount asks with nothing pre-filled and changes nothing', () => {
    const p = only(run(make(base, [loc(undefined, 'paid')])));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    const card = only(p.cards);
    expect(card.verified).toBe(true);
    expect(card.amountCents).toBeUndefined();
  });
});

describe('[logic] S-02 CYC-02: a variable bill with no statement history and the usual range', () => {
  const sep = settledOcc('bill-A', '2026-09-05', 10000, 'p-sep', '2026-09-03');
  const oct = openOcc('bill-A', '2026-10-05', 10000);
  const billA = bill({ kind: 'varies', lastPaid: { amountCents: 10000, paidOn: '2026-09-03' }, occurrences: [sep, oct] });
  const OCT = 'bill-A@2026-10-05';
  const now = at('2026-10-03');
  const make = (cents: number, rangeIsWholeBill: boolean) => input({
    bills: [billA], bindings: [binding({ rangeIsWholeBill })], cycles: [cycle(OCT)], verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(cents, 'paid')], '2026-10-03')]))],
  });

  it.each([
    ['A', 11300],
    ['B', 9000],
  ])('[S-02][CYC-02][MN-54] %s: %i in range with the setting on is Auto, closed as assumed from the usual range', (_case, cents) => {
    const p = only(run(make(cents, true)));
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.auto' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate', 'set_settled_amount']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: cents, effectiveDate: '2026-10-03', source: 'reported', lifecycle: 'accepted',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: cents });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expect(theChange(p, 'set_settled_amount')).toMatchObject({
      occurrence: OCT, amountCents: cents, basis: 'assumed_from_range', replacedCents: 10000,
    });
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expectCard(only(p.cards), {
      kind: 'payment_row', actions: ['undo', 'remove'], priority: 'low', verified: true, amountCents: cents, paidOn: '2026-10-03',
    });
  });

  it.each([
    ['C', 11300],
    ['D', 9000],
  ])('[S-02][CYC-02][MN-61] %s: %i in range with the setting off asks, Whole bill pre-filled, and changes nothing', (_case, cents) => {
    const p = only(run(make(cents, false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'ask', actions: ASK_VARIABLE, priority: 'medium', verified: true, amountCents: cents, paidOn: '2026-10-03',
      reasonCode: 'whole_bill_prefilled',
    });
  });

  it.each([
    ['E', 12100, true],
    ['F', 8000, false],
  ])('[S-02][CYC-02] %s: %i out of range asks without the pre-filled reason and raises no amount_changed', (_case, cents, on) => {
    const p = only(run(make(cents, on)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    const card = only(p.cards);
    expectCard(card, { kind: 'ask', actions: ASK_VARIABLE, priority: 'medium', verified: true });
    expect(card.wording.reasonCode).not.toBe('whole_bill_prefilled');
  });
});

describe('[logic] S-03 CYC-03: a partial payment and a card payment at the minimum', () => {
  it('[S-03][CYC-03] A: $50.00 on a fixed $89.99 bill asks as a partial', () => {
    const now = at('2026-10-02');
    const OCT = 'bill-A@2026-10-07';
    const billA = bill({
      lastPaid: { amountCents: 8999, paidOn: '2026-09-04' },
      occurrences: [settledOcc('bill-A', '2026-09-07', 8999, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 8999)],
    });
    const p = only(run(input({
      bills: [billA], bindings: [binding()], verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-02')]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'partial', actions: ['record_partial', 'whole_bill'], priority: 'medium', verified: true, amountCents: 5000, paidOn: '2026-10-02',
    });
  });

  const OCT_C = 'bill-C@2026-10-10';
  const card = (cents: number) => {
    const now = at('2026-10-02');
    const billC = bill({
      billId: 'bill-C', name: 'Acme Card', kind: 'varies', cardTarget: 'statement_balance',
      lastPaid: { amountCents: 40000, paidOn: '2026-09-10' },
      debt: { debtId: 'd-1', kind: 'card', balanceCents: 50000, balanceRevision: 3, balanceAsOf: '2026-09-20' },
      occurrences: [settledOcc('bill-C', '2026-09-10', 40000, 'p-csep', '2026-09-10'), openOcc('bill-C', '2026-10-10', 40000)],
    });
    const bndC1 = binding({
      bindingId: 'bnd-C1', billId: 'bill-C', senderDomain: 'acmecard.example', signingDomains: ['acmecard.example'],
      statementLabel: { label: 'Statement balance', meaning: 'statement_balance', confirmed: true }, statementSeen: true,
    });
    return input({
      bills: [billC], bindings: [bndC1],
      cycles: [cycle(OCT_C, {
        statementDate: '2026-09-20', expected: { amountCents: 50000, basis: 'statement', decisionId: 'dec-0' },
        minimumDue: { amountCents: 3500, decisionId: 'dec-0' },
      })],
      verdict: verified(now, 'acmecard.example'), now,
      events: [ev(0, interp('bnd-C1', [claim('received', [loc(cents, 'paid')], '2026-10-02')]))],
    });
  };

  it('[S-03][CYC-03] B: $35.00 at the card minimum below the $500.00 balance asks with Paid minimum', () => {
    const p = only(run(card(3500)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-C1', OCT_C));
    expectAcceptedSigner(p, 'acmecard.example');
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'card_below_balance', actions: ['paid_minimum', 'record_partial', 'whole_bill'], priority: 'medium', verified: true,
      amountCents: 3500, paidOn: '2026-10-02',
    });
  });

  it('[S-03][CYC-03] C: $20.00 below the card minimum asks as a partial', () => {
    const p = only(run(card(2000)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-C1', OCT_C));
    expectAcceptedSigner(p, 'acmecard.example');
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'partial', actions: ['record_partial', 'whole_bill'], priority: 'medium', verified: true, amountCents: 2000,
    });
  });
});

describe('[logic] S-04 CYC-05: a late payment for the previous cycle', () => {
  const SEP = 'bill-A@2026-09-07';
  const OCT = 'bill-A@2026-10-07';
  const billA = bill({
    lastPaid: { amountCents: 10000, paidOn: '2026-08-05' },
    occurrences: [
      settledOcc('bill-A', '2026-08-07', 10000, 'p-aug', '2026-08-05'), openOcc('bill-A', '2026-09-07', 10000),
      openOcc('bill-A', '2026-10-07', 10000),
    ],
  });
  const make = (date: string) => input({
    bills: [billA], bindings: [binding()], verdict: verified(at(date)), now: at(date),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], date)]))],
  });

  it('[S-04][CYC-05][MN-15] A: September and October both open asks which cycle and allocates nothing', () => {
    const p = only(run(make('2026-10-02')));
    expectDecision(p, { eventKey: '0:owner', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expectCandidatesOwner(p, options(['bnd-A1', SEP], ['bnd-A1', OCT]));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'two_cycles', actions: ['pick', 'reject'], priority: 'medium', verified: true, billIds: ['bill-A'],
      occurrences: [SEP, OCT], amountCents: 10000, paidOn: '2026-10-02',
    });
  });

  it('[S-04][CYC-05][MN-15] B: only September\'s window open is Auto on September and never names October', () => {
    const ps = run(make('2026-09-10'));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.auto' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', SEP));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 10000, effectiveDate: '2026-09-10', source: 'reported', lifecycle: 'accepted',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: SEP, amountCents: 10000 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expectNotNamed(ps, OCT);
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expectCard(only(p.cards), { kind: 'payment_row', actions: ['undo', 'remove'], priority: 'low', verified: true, occurrences: [SEP] });
  });
});

describe('[logic] S-05 CYC-06: duplicate confirmations, "received" then "posted"', () => {
  const OCT = 'bill-A@2026-10-07';
  const NOV = 'bill-A@2026-11-07';
  const now = at('2026-10-05');
  const make = (conf: string | undefined) => input({
    bills: [bill({
      occurrences: [
        openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000),
        settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'),
      ],
    })],
    bindings: [binding()],
    attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-100' })],
    allocations: [alloc('alloc-1', 'att-1', OCT, 10000)],
    cycles: [cycle(OCT), cycle(NOV)],
    verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-04', conf === undefined ? {} : { conf })]))],
  });

  it.each([
    ['A', 'C-100'],
    ['B', undefined],
  ])('[S-05][CYC-06][MN-16][MN-57] %s: the "posted" email attaches to att-1 with no second payment', (_case, conf) => {
    const ps = run(make(conf));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.same_payment' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['attach_evidence']);
    const c = theChange(p, 'attach_evidence');
    expect(c.attempt).toEqual({ id: 'att-1' });
    expect(c.observationId).toBe('obs-1');
    expect(c.upgrade).toBeUndefined();
    expectNotNamed(ps, NOV);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-13 CYC-26: a variable bill with statement history, no statement this cycle', () => {
  it('[S-13][CYC-26][MN-61] a receipt in the usual range asks, pre-filled, with the setting on', () => {
    const now = at('2026-10-03');
    const OCT = 'bill-A@2026-10-07';
    const p = only(run(input({
      bills: [bill({
        kind: 'varies', lastPaid: { amountCents: 10000, paidOn: '2026-09-04' },
        occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)],
      })],
      bindings: [binding({ statementSeen: true, rangeIsWholeBill: true })],
      cycles: [cycle(OCT)], verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10500, 'paid')], '2026-10-03')]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'ask', actions: ASK_VARIABLE, priority: 'medium', verified: true, amountCents: 10500, paidOn: '2026-10-03',
      reasonCode: 'whole_bill_prefilled',
    });
  });
});

describe('[logic] S-20 CYC-37: a $70.00 receipt on a variable bill last paid $75.00, with controls', () => {
  const OCT = 'bill-A@2026-10-05';
  const now = at('2026-10-03');
  const billA = bill({
    kind: 'varies', lastPaid: { amountCents: 7500, paidOn: '2026-09-03' },
    occurrences: [settledOcc('bill-A', '2026-09-05', 7500, 'p-sep', '2026-09-03'), openOcc('bill-A', '2026-10-05', 7500)],
  });
  const make = (statementSeen: boolean, rangeIsWholeBill: boolean, statement: boolean) => input({
    bills: [billA], bindings: [binding({ statementSeen, rangeIsWholeBill })],
    cycles: [statement
      ? cycle(OCT, { statementDate: '2026-09-18', expected: { amountCents: 7500, basis: 'statement', decisionId: 'dec-0' } })
      : cycle(OCT)],
    verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(7000, 'paid')], '2026-10-03')]))],
  });

  it('[S-20][CYC-37][MN-61] A: no statement history, setting off: Ask, Whole bill pre-filled', () => {
    const p = only(run(make(false, false, false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'ask', actions: ASK_VARIABLE, priority: 'medium', verified: true, amountCents: 7000, paidOn: '2026-10-03',
      reasonCode: 'whole_bill_prefilled',
    });
  });

  it('[S-20][CYC-37][MN-54] B: no statement history, setting on: Auto, closed at $70.00 with the $75.00 estimate kept', () => {
    const p = only(run(make(false, true, false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.auto' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate', 'set_settled_amount']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 7000, effectiveDate: '2026-10-03', source: 'reported', lifecycle: 'accepted',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: 7000 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expect(theChange(p, 'set_settled_amount')).toMatchObject({
      occurrence: OCT, amountCents: 7000, basis: 'assumed_from_range', replacedCents: 7500,
    });
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expectCard(only(p.cards), { kind: 'payment_row', actions: ['undo', 'remove'], priority: 'low', verified: true, amountCents: 7000 });
  });

  it('[S-20][CYC-37] C: a verified $75.00 statement this cycle: Ask as a partial', () => {
    const p = only(run(make(true, true, true)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'partial', actions: ['record_partial', 'whole_bill'], priority: 'medium', verified: true, amountCents: 7000,
    });
  });

  it('[S-20][CYC-37][CYC-26][MN-61] D: statement history, no statement this cycle: Ask, pre-filled', () => {
    const p = only(run(make(true, true, false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'ask', actions: ASK_VARIABLE, priority: 'medium', verified: true, reasonCode: 'whole_bill_prefilled',
    });
  });
});

describe('[logic] S-22 CYC-39: a receipt for October\'s autopay after it closed as assumed paid', () => {
  it('[S-22][CYC-39][MN-16][MN-57] the receipt upgrades the assumed payment in place, November untouched', () => {
    const OCT = 'bill-A@2026-10-07';
    const NOV = 'bill-A@2026-11-07';
    const now = at('2026-10-09');
    const ps = run(input({
      bills: [bill({
        occurrences: [
          settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000),
          openOcc('bill-A', '2026-11-07', 10000),
        ],
      })],
      bindings: [binding({ assumeAutopay: true, statementSeen: true })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-05', source: 'assumed', lifecycle: 'accepted', scheduleId: 'SCH-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000)],
      cycles: [cycle(OCT), cycle(NOV, { statementDate: '2026-10-06' })],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-09', { conf: 'TXN-9' })]))],
    }));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.same_payment' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['attach_evidence']);
    const c = theChange(p, 'attach_evidence');
    expect(c.attempt).toEqual({ id: 'att-1' });
    expect(c.observationId).toBe('obs-1');
    expect(c.upgrade?.source).toBe('reported');
    expectNotNamed(ps, NOV);
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-23 CYC-44: a fixed bill paid early with no statement', () => {
  const OCT = 'bill-A@2026-10-30';
  const now = at('2026-10-06');
  const make = (c: Parameters<typeof interp>[1][number]) => input({
    bills: [bill({
      lastPaid: { amountCents: 8999, paidOn: '2026-09-28' },
      occurrences: [settledOcc('bill-A', '2026-09-30', 8999, 'p-sep', '2026-09-28'), openOcc('bill-A', '2026-10-30', 8999)],
    })],
    bindings: [binding()], cycles: [cycle(OCT)], verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [c]))],
  });

  it('[S-23][CYC-44][MN-15][MN-68] A: an early receipt asks as an early payment naming October 30', () => {
    const p = only(run(make(claim('received', [loc(8999, 'paid')], '2026-10-06'))));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT, true));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'early_payment', actions: ['record', 'reject'], priority: 'medium', verified: true, occurrences: [OCT],
      amountCents: 8999, paidOn: '2026-10-06',
    });
  });

  it('[S-23][CYC-44][MN-27] B: an early scheduled notice is a Notice recording the scheduled payment, with no hold', () => {
    const p = only(run(make(claim('scheduled', [loc(8999, 'scheduled')], '2026-10-06'))));
    expectDecision(p, { eventKey: '0:scheduled', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT, true));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 8999, effectiveDate: '2026-10-06', source: 'scheduled', lifecycle: 'scheduled',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: 8999 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expectNoChangeOfKind(p, 'set_hold', 'set_settled_amount');
    expect(effectsOf(p)).toEqual([['payment_scheduled', 'silent']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-26 SEQ-03: a $10 payment scheduled against a $100 bill', () => {
  const OCT = 'bill-A@2026-10-07';
  const now = at('2026-10-01');
  const make = (verdict: ReturnType<typeof verified>, cents: number) => input({
    bills: [bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)] })],
    bindings: [binding()], cycles: [cycle(OCT)], verdict, now,
    events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(cents, 'scheduled')], '2026-10-05')]))],
  });

  it('[S-26][SEQ-03][MN-05] A: a verified $10.00 scheduled is a Notice that records and allocates it, with no hold', () => {
    const p = only(run(make(verified(now), 1000)));
    expectDecision(p, { eventKey: '0:scheduled', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-A', amountCents: 1000, effectiveDate: '2026-10-05', source: 'scheduled', lifecycle: 'scheduled',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: OCT, amountCents: 1000 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    expect(effectsOf(p)).toEqual([['payment_scheduled', 'silent']]);
    expect(p.cards).toEqual([]);
  });

  it('[S-26][SEQ-03][MN-02] B: an unverified $100.00 scheduled is a Notice that records nothing', () => {
    const p = only(run(make(unsigned(now), 10000)));
    expectDecision(p, { eventKey: '0:scheduled', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expect(p.changes).toEqual([]);
    expect(effectsOf(p)).toEqual([['payment_scheduled', 'silent']]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-27 SEQ-10: the user marks the bill paid, then the matching receipt arrives', () => {
  const OCT = 'bill-A@2026-10-07';
  const now = at('2026-10-04');
  const make = (verdict: ReturnType<typeof verified>) => input({
    bills: [bill({
      occurrences: [
        settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'),
        settledOcc('bill-A', '2026-10-07', 10000, 'p-1', '2026-10-03'),
      ],
    })],
    bindings: [binding()], cycles: [cycle(OCT)], verdict, now,
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-04')]))],
  });

  it('[S-27][SEQ-10][MN-16] A: a verified receipt attaches to the payment the user marked through a confirming overlay', () => {
    const p = only(run(make(verified(now))));
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.user_payment' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['put_overlay']);
    const o = theChange(p, 'put_overlay');
    expect(o).toMatchObject({ billId: 'bill-A', paymentId: 'p-1', status: 'confirmed', evidenceIds: ['obs-1'] });
    expect(Object.keys(o)).not.toContain('amountCents');
    expect(Object.keys(o)).not.toContain('effectiveDate');
    expect(p.cards).toEqual([]);
  });

  it('[S-27][SEQ-10][MN-02] B: an unverified receipt is kept as evidence and changes nothing', () => {
    const p = only(run(make(unsigned(now))));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R9.unverified_evidence' });
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-29 SEQ-14: two separate $50 payments on a $100 bill', () => {
  const OCT = 'bill-A@2026-10-07';
  const billA = bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)] });
  const att1 = attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-01', source: 'recorded', confirmationNumber: 'R-1' });

  it('[S-29][SEQ-14][MN-33] A: a second $50 receipt 8 days after the first asks same payment or a second one', () => {
    const now = at('2026-10-09');
    const p = only(run(input({
      bills: [billA], bindings: [binding()], attempts: [att1], allocations: [alloc('alloc-1', 'att-1', OCT, 5000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-09')]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'another_payment_email', actions: ['same_payment', 'separate_payment'], priority: 'medium', verified: true,
      amountCents: 5000, paidOn: '2026-10-09',
    });
  });

  it('[S-29][SEQ-14][MN-16] B: an extra email naming R-1 attaches to the first payment and counts once', () => {
    const now = at('2026-10-10');
    const p = only(run(input({
      bills: [billA], bindings: [binding()],
      attempts: [att1, attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-09', source: 'recorded' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 5000), alloc('alloc-2', 'att-2', OCT, 5000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-02', { conf: 'R-1' })]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.same_payment' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['attach_evidence']);
    const c = theChange(p, 'attach_evidence');
    expect(c.attempt).toEqual({ id: 'att-1' });
    expect(c.observationId).toBe('obs-1');
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-30 SEQ-19: a $50 partial REF-1, then a "posted" $50 email REF-9', () => {
  it('[S-30][SEQ-19][MN-33] conflicting confirmation numbers ask, never Auto', () => {
    const OCT = 'bill-A@2026-10-07';
    const now = at('2026-10-03');
    const p = only(run(input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-01', source: 'recorded', confirmationNumber: 'REF-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 5000)], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-03', { conf: 'REF-9' })]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'another_payment_email', actions: ['same_payment', 'separate_payment'], priority: 'medium', verified: true,
      amountCents: 5000, paidOn: '2026-10-03',
    });
  });
});

describe('[logic] S-31 SEQ-21: a hand-marked $100 payment, then a receipt that differs', () => {
  const OCT = 'bill-A@2026-10-07';
  const NOV = 'bill-A@2026-11-07';
  const sep = settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04');
  const oct = settledOcc('bill-A', '2026-10-07', 10000, 'p-1', '2026-09-29');   // Dispute 1 (REVIEW-A): p-1 dated 09-29
  const make = (cents: number, date: string, withNov: boolean) => input({
    bills: [bill({ occurrences: withNov ? [sep, oct, openOcc('bill-A', '2026-11-07', 10000)] : [sep, oct] })],
    bindings: [binding()], cycles: [cycle(OCT)], verdict: verified(at(date)), now: at(date),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(cents, 'paid')], date)]))],
  });

  it('[S-31][SEQ-21] A: a $90.00 receipt asks to update the $100.00 entry', () => {
    const p = only(run(make(9000, '2026-10-03', false)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'receipt_differs', actions: ['update_entry', 'separate_payment', 'reject'], priority: 'medium', verified: true,
      amountCents: 9000, paidOn: '2026-10-03',
    });
  });

  it('[S-31][SEQ-21] B: a $100.00 receipt 12 days after the mark asks to update the entry and never names November', () => {
    const ps = run(make(10000, '2026-10-11', true));   // Dispute 1 (REVIEW-A): receipt dated 10-11
    const p = only(ps);
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'receipt_differs', actions: ['update_entry', 'separate_payment', 'reject'], priority: 'medium', verified: true,
      amountCents: 10000, paidOn: '2026-10-11',
    });
    expectNotNamed(ps, NOV);
  });
});

describe('[logic] S-33 SEQ-35: a receipt and a return share a date, the receipt last', () => {
  it('[S-33][SEQ-35][MN-67] the late receipt is kept as evidence and writes no change', () => {
    const OCT = 'bill-A@2026-10-07';
    const now = at('2026-10-02');
    const p = only(run(input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-01', lifecycle: 'failed', endedOn: '2026-10-01', confirmationNumber: 'C-1' })],
      allocations: [alloc('alloc-1', 'att-1', OCT, 10000, '2026-10-02T09:00:00.000Z')], cycles: [cycle(OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-01', { conf: 'C-1' })]))],
    })));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R9.kept_as_evidence' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-34 SEQ-39: a returned $89.99 payment and three late receipts', () => {
  const OCT = 'bill-A@2026-10-07';
  const make = (date: string, conf: string | undefined) => input({
    bills: [bill({
      lastPaid: { amountCents: 8999, paidOn: '2026-09-04' },
      occurrences: [settledOcc('bill-A', '2026-09-07', 8999, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 8999)],
    })],
    bindings: [binding()],
    attempts: [attempt({ id: 'att-1', amountCents: 8999, effectiveDate: '2026-10-01', lifecycle: 'failed', endedOn: '2026-10-08', confirmationNumber: 'C-1' })],
    allocations: [alloc('alloc-1', 'att-1', OCT, 8999, '2026-10-08T15:00:00.000Z')], cycles: [cycle(OCT)],
    verdict: verified(at(date)), now: at(date),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(8999, 'paid')], date, conf === undefined ? {} : { conf })]))],
  });

  it.each([
    ['A', '2026-10-01', 'C-1'],
    ['B', '2026-10-03', undefined],
  ])('[S-34][SEQ-39][MN-67] %s: a receipt dated %s, on or before the failure, is kept as evidence with no change', (_case, date, conf) => {
    const p = only(run(make(date, conf)));
    expectDecision(p, { eventKey: '0:received', outcome: 'ignore', result: 'ignored', ruleId: 'R9.kept_as_evidence' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-34][SEQ-39][MN-67] C: a receipt naming C-1 dated after the failure asks whether it is a new payment', () => {
    const p = only(run(make('2026-10-12', 'C-1')));
    expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'receipt_after_return', actions: ['record', 'reject'], priority: 'medium', verified: true, amountCents: 8999, paidOn: '2026-10-12',
    });
  });
});

describe('[logic] S-39 MN-13: credits and refunds never change a bill by themselves', () => {
  const OCT = 'bill-A@2026-10-07';
  const make = (cents: number, date: string, trusted: boolean, conf?: string) => input({
    bills: [bill({
      occurrences: [
        settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000),
        openOcc('bill-A', '2026-11-07', 10000),
      ],
    })],
    bindings: [binding()],
    attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-03', confirmationNumber: 'C-100' })],
    allocations: [alloc('alloc-1', 'att-1', OCT, 10000)], cycles: [cycle(OCT)],
    verdict: trusted ? verified(at(date)) : unsigned(at(date)), now: at(date),
    events: [ev(0, interp('bnd-A1', [claim('credit', [loc(cents, 'credit')], date, conf === undefined ? {} : { conf })]))],
  });

  it.each([
    ['A', 10000, undefined],
    ['D', 2500, 'C-100'],
  ])('[S-39][MN-13][MN-01] %s: a verified credit matching att-1 asks whether October is still paid', (_case, cents, conf) => {
    const p = only(run(make(cents, '2026-10-06', true, conf)));
    expectDecision(p, { eventKey: '0:credit', outcome: 'ask', result: 'asked', ruleId: 'R4.credit.ask' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(p);
    expect(p.changes).toEqual([creditNote(OCT, '2026-10-06', cents, conf)]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), { kind: 'refund_matches', actions: ['still_paid', 'not_paid'], priority: 'medium', verified: true });
  });

  it.each([
    ['B', 2500, '2026-10-06', true],
    ['C', 10000, '2026-10-06', false],
    ['E', 10000, '2026-10-20', true],
  ])('[S-39][MN-13][MN-01][MN-02] %s: a credit that does not match, or is not verified, is ignored', (_case, cents, date, trusted) => {
    const p = only(run(make(cents, date, trusted)));
    expectDecision(p, { eventKey: '0:credit', outcome: 'ignore', result: 'ignored', ruleId: 'R4.credit.ignore' });
    if (trusted) expectAcceptedSigner(p);
    // A verified refund is kept even where it matches no payment; an unverified one is not.
    expect(p.changes).toEqual(trusted ? [creditNote(p.occurrence!, date, cents)] : []);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});
