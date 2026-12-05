// Group A scenarios about several bindings on one sender: twin bindings, the suffix rule, discovery order
// and DD-47's `eventIndex:owner` decision (S-06, S-18, S-19, S-37, S-38). Every expected value comes from the
// settled `items/FEAT-001-S3/scenarios/S-nn.md`; inputs are as each `S-nn.inputs.md` states them.

import type { Claim } from '../../records/records';
import type { BindingRevisionView, DecisionProposal } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, effectsOf, ev, expectAcceptedSigner, expectCandidatesOwner, expectCard,
  expectChangeKinds, expectDecision, expectNotNamed, expectRefToNewAttempt, input, interp, loc, only, openOcc, options, ownerOne,
  run, settledOcc, theChange, verified,
} from './fixturesA';

const A_OCT = 'bill-A@2026-10-05';
const B_OCT = 'bill-B@2026-10-05';

/** `bill-A` ("Acme Power") and `bill-B` ("Acme Water"): fixed $75.00, September settled, October open. */
const twinBills = [
  bill({
    lastPaid: { amountCents: 7500, paidOn: '2026-09-03' },
    occurrences: [settledOcc('bill-A', '2026-09-05', 7500, 'p-asep', '2026-09-03'), openOcc('bill-A', '2026-10-05', 7500)],
  }),
  bill({
    billId: 'bill-B', name: 'Acme Water', lastPaid: { amountCents: 7500, paidOn: '2026-09-03' },
    occurrences: [settledOcc('bill-B', '2026-09-05', 7500, 'p-bsep', '2026-09-03'), openOcc('bill-B', '2026-10-05', 7500)],
  }),
];

/** Every effect of a several-candidate Notice is the silent `payment_scheduled`; their number is not asserted. */
function expectScheduledNoticeEffects(p: DecisionProposal): void {
  const effects = effectsOf(p);
  expect(effects.length).toBeGreaterThanOrEqual(1);
  for (const e of effects) expect(e).toEqual(['payment_scheduled', 'silent']);
}

describe('[logic] S-06 CYC-07: two bindings on one sender, same amount, no suffix', () => {
  const now = at('2026-10-03');
  const bindings = [binding(), binding({ bindingId: 'bnd-B1', billId: 'bill-B' })];
  const make = (c: ReturnType<typeof claim>) => input({
    bills: twinBills, bindings, verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [c]), interp('bnd-B1', [c]))],
  });

  it('[S-06][CYC-07][MN-17][MN-50] A: a receipt is one Ask with a bill picker, recording nothing on either bill', () => {
    const p = only(run(make(claim('received', [loc(7500, 'paid')], '2026-10-03'))));
    expectDecision(p, { eventKey: '0:owner', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
    const both = options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]);
    expectCandidatesOwner(p, both);
    expect(p.candidates.length).toBe(2);
    expect(p.candidates).toEqual(expect.arrayContaining(both));
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual([]);
    expectCard(only(p.cards), {
      kind: 'two_bills', actions: ['pick', 'reject'], priority: 'medium', verified: true, billIds: ['bill-A', 'bill-B'],
      occurrences: [A_OCT, B_OCT], amountCents: 7500, paidOn: '2026-10-03',
    });
  });

  it('[S-06][CYC-07][MN-17][MN-50] B: a scheduled notice is one Notice that schedules nothing on either bill', () => {
    const p = only(run(make(claim('scheduled', [loc(7500, 'scheduled')], '2026-10-05'))));
    expectDecision(p, { eventKey: '0:owner', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expectCandidatesOwner(p, options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]));
    expect(p.changes).toEqual([]);
    expectScheduledNoticeEffects(p);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-18 CYC-34: two $75.00 bills on one sender, suffixes 1111 and 2222', () => {
  const bindings: BindingRevisionView[] = [
    binding({ accountSuffix: '1111', assumeAutopay: true }),
    binding({ bindingId: 'bnd-B1', billId: 'bill-B', accountSuffix: '2222', assumeAutopay: true }),
  ];
  const notice = (identifiers: Claim['identifiers']) => {
    const now = at('2026-10-01');
    const c = claim('scheduled', [loc(7500, 'scheduled')], '2026-10-05', { identifiers });
    return input({
      bills: twinBills, bindings, verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [c]), interp('bnd-B1', [c]))],
    });
  };

  it('[S-18][CYC-34][MN-50] A: a biller account 2222 rules out bill-A; Pending on bill-B only', () => {
    const ps = run(notice([{ value: '2222', meaning: 'biller_account' }]));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:scheduled', outcome: 'pending', result: 'held', ruleId: 'R8.pending' });
    expect(p.owner).toEqual(ownerOne('bnd-B1', B_OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['create_attempt', 'allocate', 'set_hold']);
    expect(theChange(p, 'create_attempt')).toMatchObject({
      billId: 'bill-B', amountCents: 7500, effectiveDate: '2026-10-05', source: 'scheduled', lifecycle: 'scheduled',
      bindingRevision: 1, evidenceIds: ['obs-1'],
    });
    const a = theChange(p, 'allocate');
    expect(a).toMatchObject({ occurrence: B_OCT, amountCents: 7500 });
    expectRefToNewAttempt(p, 0, a, a.attempt);
    const h = theChange(p, 'set_hold');
    expect(h).toMatchObject({ occurrence: B_OCT, scheduledOn: '2026-10-05' });
    expectRefToNewAttempt(p, 0, h, h.attempt);
    expect(effectsOf(p)).toEqual([['payment_scheduled', 'silent']]);
    expect(p.cards).toEqual([]);
    expectNotNamed(ps, 'bill-A', A_OCT);
  });

  it.each([
    ['B', 'a funding suffix', [{ value: '1111', meaning: 'funding' }]],
    ['C', 'two conflicting biller accounts', [{ value: '1111', meaning: 'biller_account' }, { value: '2222', meaning: 'biller_account' }]],
    ['D', 'a suffix of unknown meaning', [{ value: '2222', meaning: 'unknown' }]],
  ] as const)('[S-18][CYC-34][MN-58][MN-50] %s: %s rules nothing out: one Notice, nothing on either bill', (_case, _what, ids) => {
    const p = only(run(notice(ids.map((i) => ({ value: i.value, meaning: i.meaning })))));
    expectDecision(p, { eventKey: '0:owner', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expectCandidatesOwner(p, options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]));
    expect(p.changes).toEqual([]);
    expectScheduledNoticeEffects(p);
    expect(p.cards).toEqual([]);
  });

  it('[S-18][CYC-34][MN-50] E: a receipt naming 2222 upgrades bill-B\'s assumed payment in place; bill-A sees nothing', () => {
    const now = at('2026-10-08');
    const c = claim('received', [loc(7500, 'paid')], '2026-10-08', { identifiers: [{ value: '2222', meaning: 'biller_account' }] });
    const ps = run(input({
      bills: twinBills, bindings,
      attempts: [attempt({ id: 'att-1', billId: 'bill-B', amountCents: 7500, effectiveDate: '2026-10-05', source: 'assumed', lifecycle: 'accepted' })],
      allocations: [alloc('alloc-1', 'att-1', B_OCT, 7500)], cycles: [cycle(B_OCT)],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [c]), interp('bnd-B1', [c]))],
    }));
    const p = only(ps);
    expectDecision(p, { eventKey: '0:received', outcome: 'auto', result: 'applied', ruleId: 'R9.same_payment' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-B', occurrence: B_OCT });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['attach_evidence']);
    const at1 = theChange(p, 'attach_evidence');
    expect(at1.attempt).toEqual({ id: 'att-1' });
    expect(at1.observationId).toBe('obs-1');
    expect(at1.upgrade?.source).toBe('reported');
    expect(effectsOf(p)).toEqual([['payment_confirmed', 'silent']]);
    expect(p.cards).toEqual([]);
    expectNotNamed(ps, 'bill-A', A_OCT);
  });
});

describe('[logic] S-19 CYC-35: the same notice with no suffix', () => {
  it('[S-19][CYC-35][MN-50][MN-17] one Notice, nothing scheduled on either bill, whichever binding found it', () => {
    const now = at('2026-10-01');
    const c = claim('scheduled', [loc(7500, 'scheduled')], '2026-10-05');
    const p = only(run(input({
      bills: twinBills,
      bindings: [
        binding({ accountSuffix: '1111', assumeAutopay: true }),
        binding({ bindingId: 'bnd-B1', billId: 'bill-B', accountSuffix: '2222', assumeAutopay: true }),
      ],
      verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [c]), interp('bnd-B1', [c]))],
    })));
    expectDecision(p, { eventKey: '0:owner', outcome: 'notice', result: 'asked', ruleId: 'R8.notice' });
    expectCandidatesOwner(p, options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]));
    expect(p.changes).toEqual([]);
    expectScheduledNoticeEffects(p);
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] S-37 one email, two candidate interpretations, both discovery orders', () => {
  const now = at('2026-10-03');
  const bindings = [
    binding({ signingDomains: ['mail.acmepower.example'], accountSuffix: '1111' }),
    binding({ bindingId: 'bnd-B1', billId: 'bill-B', accountSuffix: '2222', amountLocator: 'Amount paid' }),
  ];
  const make = (identifiers: Claim['identifiers'], order: 1 | 2) => {
    const a = interp('bnd-A1', [claim('received', [loc(7500, 'paid', 'loc-paid-A')], '2026-10-03', { identifiers })]);
    const b = interp('bnd-B1', [claim('received', [loc(7500, 'paid', 'loc-paid-B')], '2026-10-03', { identifiers })]);
    return input({
      bills: twinBills, bindings, verdict: verified(now, 'mail.acmepower.example'), now,
      events: [ev(0, ...(order === 1 ? [a, b] : [b, a]))],
    });
  };
  /** The parts that must be equal across discovery orders (S-37 "Order independence"). */
  const decisionOf = (p: DecisionProposal) => ({
    outcome: p.outcome, ruleId: p.ruleId, result: p.result, owner: p.owner, candidates: p.candidates, changes: p.changes,
    effects: p.effects, cards: p.cards, facts: p.inputs.facts,
  });

  it('[S-37][BND-19][MN-59][MN-58] A: account 2222 leaves bnd-B1, which does not accept the signer: Ask, unverified, in both orders', () => {
    const ids = [{ value: '2222', meaning: 'biller_account' as const }];
    const one = run(make(ids, 1));
    const two = run(make(ids, 2));
    for (const ps of [one, two]) {
      const p = only(ps);
      expectDecision(p, { eventKey: '0:received', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
      expect(p.owner).toEqual(ownerOne('bnd-B1', B_OCT));
      expect(p.acceptedSigner).toBeUndefined();
      expect(p.changes).toEqual([]);
      expect(p.effects).toEqual([]);
      expectCard(only(p.cards), { kind: 'ask', actions: ['record', 'reject'], priority: 'medium', verified: false });
      expectNotNamed(ps, 'bill-A', A_OCT);
    }
    expect(decisionOf(only(two))).toEqual(decisionOf(only(one)));
  });

  it('[S-37][BND-19][MN-59][MN-50] B: no account named: one Ask with a bill picker, unverified, in both orders', () => {
    const one = run(make([], 1));
    const two = run(make([], 2));
    for (const ps of [one, two]) {
      const p = only(ps);
      expectDecision(p, { eventKey: '0:owner', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
      expectCandidatesOwner(p, options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]));
      expect(p.changes).toEqual([]);
      expect(p.effects).toEqual([]);
      expectCard(only(p.cards), { kind: 'two_bills', actions: ['pick', 'reject'], priority: 'medium', verified: false });
    }
    expect(decisionOf(only(two))).toEqual(decisionOf(only(one)));
  });
});

describe('[logic] S-38 DD-47: one event read as received by one binding and as scheduled by the other', () => {
  const now = at('2026-10-03');
  const bindings = [binding({ assumeAutopay: true }), binding({ bindingId: 'bnd-B1', billId: 'bill-B', assumeAutopay: true })];
  const received = claim('received', [loc(7500, 'paid')], '2026-10-03');
  const scheduled = claim('scheduled', [loc(7500, 'scheduled')], '2026-10-05');
  const make = (a: ReturnType<typeof claim>, b: ReturnType<typeof claim>) => input({
    bills: twinBills, bindings, verdict: verified(now), now,
    events: [ev(0, interp('bnd-A1', [a]), interp('bnd-B1', [b]))],
  });

  it('[S-38][DD-47][MN-50][MN-17] A and B: one eventIndex:owner Ask, no payment and no hold, whichever binding reads which', () => {
    const results = [run(make(received, scheduled)), run(make(scheduled, received))];
    for (const ps of results) {
      const p = only(ps);
      expectDecision(p, { eventKey: '0:owner', outcome: 'ask', result: 'asked', ruleId: 'R9.ask' });
      expectCandidatesOwner(p, options(['bnd-A1', A_OCT], ['bnd-B1', B_OCT]));
      expect(p.changes).toEqual([]);
      expect(p.effects).toEqual([]);
      expectCard(only(p.cards), {
        kind: 'two_bills', actions: ['pick', 'reject'], priority: 'medium', verified: true, billIds: ['bill-A', 'bill-B'],
      });
    }
    // Identical across A and B in what the scenario lists: key, outcome, result, rule, owner, changes, effects, card.
    const [a, b] = results.map((ps) => only(ps)) as [DecisionProposal, DecisionProposal];
    const same = (p: DecisionProposal) => ({
      subject: p.subject, outcome: p.outcome, ruleId: p.ruleId, result: p.result, owner: p.owner, changes: p.changes, effects: p.effects,
      cards: p.cards.map((c) => ({
        kind: c.kind, actions: c.actions.slice().sort(), priority: c.priority, verified: c.verified, billIds: c.billIds.slice().sort(),
      })),
    });
    expect(same(b)).toEqual(same(a));
  });
});
