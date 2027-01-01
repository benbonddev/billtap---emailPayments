// Group A scenarios about statements and past-due statements (S-12, S-14, S-15, S-28, S-32, S-36). Every
// expected value comes from the settled `items/FEAT-001-S3/scenarios/S-nn.md`; inputs are as each
// `S-nn.inputs.md` states them.

import { combinedOf } from '../combine';
import { windowOpens } from '../relate';
import { applyChanges } from '../state';
import type { DecisionProposal } from '../types';
import {
  alloc, at, attempt, bill, binding, changesOf, claim, cycle, effectsOf, ev, expectAcceptedSigner, expectCard, expectChangeKinds, expectDecision,
  expectNoChangeOfKind, gen, input, interp, loc, only, openOcc, occ, ownerOne, run, settledOcc, theChange, tpl, verified,
} from './fixturesA';

const PAYMENT_CHANGES = ['create_attempt', 'allocate', 'set_settled_amount', 'set_attempt_status', 'reverse_allocation'] as const;

describe('[logic] S-12 CYC-18: a verified statement showing $0.00 due', () => {
  const OCT = 'bill-A@2026-10-07';
  const now = at('2026-09-20');
  const billA = bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-04'), openOcc('bill-A', '2026-10-07', 10000)] });
  const labelBinding = binding({ statementLabel: { label: 'Amount due', meaning: 'due', confirmed: true } });
  const make = (b: ReturnType<typeof binding>, amount: ReturnType<typeof loc>, fresh: boolean) => input({
    bills: [billA], bindings: [b], cycles: [cycle(OCT)], verdict: verified(now), now, freshness: { sequence: 7, fresh },
    events: [ev(0, interp('bnd-A1', [claim('statement', [amount], '2026-09-20')]))],
  });

  it('[S-12][CYC-18][MN-01] A: an explicit $0.00 from the captured label closes October as nothing due, with no payment', () => {
    const p = only(run(make(labelBinding, loc(0, 'due'), true)));
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['apply_statement', 'set_closure', 'update_binding']);
    expect(theChange(p, 'apply_statement')).toMatchObject({
      occurrence: OCT, statementDate: '2026-09-20', expected: { amountCents: 0, basis: 'statement' },
    });
    expect(theChange(p, 'set_closure')).toMatchObject({ occurrence: OCT, closedBy: 'nothing_due' });
    expect(theChange(p, 'update_binding')).toMatchObject({ bindingId: 'bnd-A1', set: { statementSeen: true } });
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-12][CYC-18][MN-40] B: a generic $0.00 only opens the window', () => {
    const p = only(run(make(labelBinding, gen(0, 'due'), true)));
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['apply_statement', 'update_binding']);
    const s = theChange(p, 'apply_statement');
    expect(s).toMatchObject({ occurrence: OCT, statementDate: '2026-09-20' });
    expect(s.expected).toBeUndefined();
    expect(s.minimumDueCents).toBeUndefined();
    expect(theChange(p, 'update_binding')).toMatchObject({ bindingId: 'bnd-A1', set: { statementSeen: true } });
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-12][CYC-18][MN-40][MN-44] C: a template $0.00 under a stale stamp only opens the window', () => {
    const b = binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator']);
    const p = only(run(make(b, tpl(0, 'due', 'D1', 'loc-due'), false)));
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT));
    expectAcceptedSigner(p);
    expect(p.templateDigest).toBe('D1');
    expectChangeKinds(p, ['apply_statement', 'update_binding']);
    const s = theChange(p, 'apply_statement');
    expect(s).toMatchObject({ occurrence: OCT, statementDate: '2026-09-20' });
    expect(s.expected).toBeUndefined();
    expect(theChange(p, 'update_binding')).toMatchObject({ bindingId: 'bnd-A1', set: { statementSeen: true } });
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});

const SEP = 'bill-A@2026-09-07';
const OCT15 = 'bill-A@2026-10-15';
const templateBillA = bill({
  lastPaid: { amountCents: 10000, paidOn: '2026-08-05' },
  occurrences: [
    settledOcc('bill-A', '2026-08-07', 10000, 'p-aug', '2026-08-05'), openOcc('bill-A', '2026-09-07', 10000),
    openOcc('bill-A', '2026-10-15', 10000),
  ],
});
const templateBinding = binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator']);
const templateStatement = (date: string, amounts: Parameters<typeof claim>[1]) => input({
  bills: [templateBillA], bindings: [templateBinding], cycles: [cycle(SEP), cycle(OCT15)], verdict: verified(at(date)), now: at(date),
  events: [ev(0, interp('bnd-A1', [claim('statement', amounts, date)]))],
});

describe('[logic] S-14 CYC-29: an explicit $0.00 past due settles an earlier open cycle', () => {
  it('[S-14][CYC-29][MN-01][C18-10t] the October 1 statement retains August’s zero and closes September with no payment', () => {
    // S-14-C18 keeps the original inputs. REVIEW-C18-S-14-C18 fixes the proposal and applied records.
    const AUG = 'bill-A@2026-08-07';
    const statementDate = '2026-10-01';
    const original = templateStatement(statementDate, [tpl(10000, 'due', 'D1', 'loc-due'), tpl(0, 'past_due', 'D1', 'loc-pastdue')]);
    const p = only(run(original));
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect(p.owner).toEqual(ownerOne('bnd-A1', OCT15));
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT15 });
    expect(p.inputs.facts).toMatchObject({ role: 'statement', trust: 'verified_accepted' });
    expect(p.templateDigest).toBe('D1');
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['set_balance_assertion', 'set_closure', 'note_owed', 'apply_statement', 'update_binding']);
    expect(theChange(p, 'set_balance_assertion')).toStrictEqual({
      kind: 'set_balance_assertion', occurrence: AUG, amountCents: 0, statementDate,
    });
    // The $0.00 is kept with its day on September, the newest month it clears; August reads it there.
    expect(theChange(p, 'note_owed')).toStrictEqual({ kind: 'note_owed', occurrence: SEP, amountCents: 0, statementDate });
    expect(theChange(p, 'set_closure')).toStrictEqual({
      kind: 'set_closure', occurrence: SEP, closedBy: 'settled_per_statement', asOf: statementDate,
    });
    expect(theChange(p, 'apply_statement')).toStrictEqual({
      kind: 'apply_statement', occurrence: OCT15, statementDate, expected: { amountCents: 10000, basis: 'statement' },
    });
    expect(theChange(p, 'update_binding')).toStrictEqual({
      kind: 'update_binding', bindingId: 'bnd-A1', set: { statementSeen: true },
    });
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);

    const applied = applyChanges(original, p.changes, 0);
    // September's trial zero authorizes the closure. Only August stores a balance assertion.
    const records = applied.cycles.map(({ cycleRevision, planRevision, planDigest, ...record }) => record)
      .sort((a, b) => a.occurrence.localeCompare(b.occurrence));
    const base = { billId: 'bill-A', closedRedacted: false };
    expect(records).toStrictEqual([
      { ...base, occurrence: AUG, dueDate: '2026-08-07', balanceAssertion: { amountCents: 0, statementDate, decisionId: null } },
      { ...base, occurrence: SEP, dueDate: '2026-09-07', closedBy: 'settled_per_statement', closedAsOf: statementDate, shownOwed: [{ amountCents: 0, asOf: statementDate }] },
      { ...base, occurrence: OCT15, dueDate: '2026-10-15', statementDate, expected: { amountCents: 10000, basis: 'statement', decisionId: null } },
    ]);
    expect(applied.bindings).toEqual([{ ...templateBinding, statementSeen: true }]);
    expect(applied.host).toEqual([templateBillA]);
    expect(applied.attempts).toEqual([]);
    expect(applied.allocations).toEqual([]);
    expect(applied.overlays).toEqual([]);
    expect(applied.pending).toEqual([]);

    expect(combinedOf(AUG, applied)).toMatchObject({
      remainingCents: 0, totalsCents: 10000, settled: true, basis: 'balance', notYetScheduledCents: 0,
      countedPayments: [{ side: 'billtap', id: 'p-aug', amountCents: 10000, paidOn: '2026-08-05' }],
    });
    expect(combinedOf(SEP, applied)).toMatchObject({
      remainingCents: 0, totalsCents: 0, settled: true, basis: 'closed', notYetScheduledCents: 0, countedPayments: [],
    });
    expect(combinedOf(OCT15, applied)).toMatchObject({
      remainingCents: 10000, totalsCents: 0, settled: false, basis: 'expected', notYetScheduledCents: 10000, countedPayments: [],
    });
    const host = only(applied.host);
    expect(windowOpens(applied, host, only(host.occurrences.filter((o) => o.key === SEP)))).toBe('2026-08-17');
    expect(windowOpens(applied, host, only(host.occurrences.filter((o) => o.key === OCT15)))).toBe(statementDate);
  });
});

describe('[logic] S-15 CYC-30: the same statement where September must stay open', () => {
  it('[S-15][CYC-30] A: a statement dated before September\'s due date closes nothing and belongs to September', () => {
    const p = only(run(templateStatement('2026-09-05', [tpl(10000, 'due', 'D1', 'loc-due'), tpl(0, 'past_due', 'D1', 'loc-pastdue')])));
    expectDecision(p, { outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: SEP });
    expectAcceptedSigner(p);
    expectNoChangeOfKind(p, 'set_closure', ...PAYMENT_CHANGES);
    expect(changesOf(p, 'apply_statement')).toContainEqual(expect.objectContaining({
      occurrence: SEP, statementDate: '2026-09-05', expected: { amountCents: 10000, basis: 'statement' },
    }));
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-15][CYC-30] B: a template with no past-due locator closes nothing', () => {
    const p = only(run(templateStatement('2026-10-01', [tpl(10000, 'due', 'D1', 'loc-due')])));
    expectDecision(p, { outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT15 });
    expectAcceptedSigner(p);
    expectNoChangeOfKind(p, 'set_closure');
    expect(changesOf(p, 'apply_statement')).toContainEqual(expect.objectContaining({
      occurrence: OCT15, statementDate: '2026-10-01', expected: { amountCents: 10000, basis: 'statement' },
    }));
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });

  it('[S-15][CYC-30] C: a card tracking the statement balance asks about September instead of closing it', () => {
    const SEP_C = 'bill-C@2026-09-10';
    const OCT_C = 'bill-C@2026-10-18';
    const now = at('2026-10-01');
    const p = only(run(input({
      bills: [bill({
        billId: 'bill-C', name: 'Acme Card', kind: 'varies', cardTarget: 'statement_balance',
        lastPaid: { amountCents: 40000, paidOn: '2026-08-10' },
        debt: { debtId: 'd-1', kind: 'card', balanceCents: 50000, balanceRevision: 3, balanceAsOf: '2026-09-20' },
        occurrences: [
          settledOcc('bill-C', '2026-08-10', 40000, 'p-caug', '2026-08-10'), openOcc('bill-C', '2026-09-10', 40000),
          openOcc('bill-C', '2026-10-18', 40000),
        ],
      })],
      bindings: [binding({
        bindingId: 'bnd-C1', billId: 'bill-C', senderDomain: 'acmecard.example', signingDomains: ['acmecard.example'],
        directoryEntryId: 'dir-acmecard', autoBasis: { templateId: 't-acmecard', digest: 'D2' }, statementSeen: true,
      })],
      cycles: [cycle(SEP_C), cycle(OCT_C)],
      verdict: verified(now, 'acmecard.example'), now,
      events: [ev(0, interp('bnd-C1', [claim('statement', [
        tpl(50000, 'statement_balance', 'D2', 'loc-sb'), tpl(0, 'past_due', 'D2', 'loc-pastdue'),
      ], '2026-10-01')]))],
    })));
    expectDecision(p, { outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-C', occurrence: OCT_C });
    expectAcceptedSigner(p, 'acmecard.example');
    expect(changesOf(p, 'set_closure').filter((c) => c.occurrence === SEP_C)).toEqual([]);
    expect(changesOf(p, 'apply_statement')).toContainEqual(expect.objectContaining({
      occurrence: OCT_C, statementDate: '2026-10-01', expected: { amountCents: 50000, basis: 'statement' },
    }));
    expectCard(only(p.cards), {
      kind: 'earlier_open', actions: ['i_paid', 'not_yet', 'skip'], priority: 'medium', verified: true, billIds: ['bill-C'], occurrences: [SEP_C],
    });
  });
});

describe('[logic] S-28 SEQ-13: a past-due statement dated Monday, arriving Wednesday, after a Tuesday payment', () => {
  const OCT = 'bill-A@2026-10-15';
  const NOV = 'bill-A@2026-11-15';
  const make = (date: string, observedAt: string) => input({
      bills: [bill({
        occurrences: [
          settledOcc('bill-A', '2026-09-15', 10000, 'p-sep', '2026-09-12'), settledOcc('bill-A', '2026-10-15', 10000, 'p-1', '2026-10-20'),
          openOcc('bill-A', '2026-11-15', 10000),
        ],
      })],
      bindings: [binding({ statementLabel: { label: 'Amount due', meaning: 'due', confirmed: true }, statementSeen: true })],
      cycles: [cycle(OCT), cycle(NOV)], verdict: verified(observedAt), now: observedAt,
    events: [ev(0, interp('bnd-A1', [
      claim('past_due', [loc(10000, 'past_due')], date),
      claim('statement', [loc(10000, 'due')], date),
    ]))],
  });
  const expectStatement = (p: DecisionProposal, date: string): void => {
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-A', occurrence: NOV });
    expectAcceptedSigner(p);
    expectChangeKinds(p, ['apply_statement']);
    expect(theChange(p, 'apply_statement')).toMatchObject({
      occurrence: NOV, statementDate: date, expected: { amountCents: 10000, basis: 'statement' },
    });
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  };

  it('[S-28][SEQ-13][DD-28] A: a statement dated before the Tuesday payment is not contradicted and the bill stays paid', () => {
    const ps = run(make('2026-10-19', at('2026-10-21')));
    expect(ps).toHaveLength(2);
    const [st, pd] = ps as [DecisionProposal, DecisionProposal];
    expectStatement(st, '2026-10-19');
    expectDecision(pd, { eventKey: '0:past_due', outcome: 'ignore', result: 'ignored', ruleId: 'R6.not_contradicted' });
    expect({ billId: pd.billId, occurrence: pd.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(pd);
    expect(pd.reasons.map((r) => r.code)).toContain('not_contradicted');
    expect(pd.changes).toEqual([{ kind: 'note_owed', occurrence: OCT, amountCents: 10000, statementDate: '2026-10-19' }]);
    expect(pd.effects).toEqual([]);
    expect(pd.cards).toEqual([]);
  });

  it('[S-28][SEQ-13][DD-28][MN-34] B: a statement dated after the Tuesday payment reopens October for the past due', () => {
    const ps = run(make('2026-10-21', at('2026-10-21')));
    expect(ps).toHaveLength(2);
    const [st, pd] = ps as [DecisionProposal, DecisionProposal];
    expectStatement(st, '2026-10-21');
    expectDecision(pd, { eventKey: '0:past_due', outcome: 'reopen', result: 'applied', ruleId: 'R6.past_due.reopen' });
    expect({ billId: pd.billId, occurrence: pd.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(pd);
    expect(changesOf(pd, 'set_balance_assertion')).toContainEqual(expect.objectContaining({
      occurrence: OCT, amountCents: 10000, statementDate: '2026-10-21',
    }));
    expect(changesOf(pd, 'note_owed')).toEqual([{ kind: 'note_owed', occurrence: OCT, amountCents: 10000, statementDate: '2026-10-21' }]);
    expectNoChangeOfKind(pd, 'set_attempt_status', 'reverse_allocation');
    expect(effectsOf(pd)).toEqual([['payment_reopened', 'high']]);
    expectCard(only(pd.cards), { kind: 'past_due_after_payments', actions: ['didnt_go_through', 'will_pay'], priority: 'high', verified: true });
  });
});

describe('[logic] S-32 SEQ-22: two $50 payments, then a Nov 1 statement with $20 past due (exercise 20)', () => {
  it('[S-32][SEQ-22][DD-28][MN-34][MN-62] the statement lands on November and the past due reopens October for $20', () => {
    const OCT = 'bill-A@2026-10-15';
    const NOV = 'bill-A@2026-11-15';
    const now = at('2026-11-01');
    const ps = run(input({
      bills: [bill({
        occurrences: [
          settledOcc('bill-A', '2026-09-15', 10000, 'p-sep', '2026-09-10'), openOcc('bill-A', '2026-10-15', 10000),
          openOcc('bill-A', '2026-11-15', 10000),
        ],
      })],
      bindings: [binding({ statementLabel: { label: 'Amount due', meaning: 'due', confirmed: true } })],
      attempts: [
        attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-02', source: 'recorded', confirmationNumber: 'R-1' }),
        attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-05', source: 'recorded', confirmationNumber: 'R-2' }),
      ],
      allocations: [alloc('alloc-1', 'att-1', OCT, 5000), alloc('alloc-2', 'att-2', OCT, 5000)],
      cycles: [cycle(OCT), cycle(NOV)], verdict: verified(now), now,
      events: [ev(0, interp('bnd-A1', [
        claim('past_due', [loc(2000, 'past_due')], '2026-11-01'),
        claim('statement', [loc(10000, 'due')], '2026-11-01'),
      ]))],
    }));
    expect(ps).toHaveLength(2);
    const [st, pd] = ps as [DecisionProposal, DecisionProposal];

    expectDecision(st, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: st.billId, occurrence: st.occurrence }).toEqual({ billId: 'bill-A', occurrence: NOV });
    expectAcceptedSigner(st);
    expectChangeKinds(st, ['apply_statement', 'update_binding']);
    expect(theChange(st, 'apply_statement')).toMatchObject({
      occurrence: NOV, statementDate: '2026-11-01', expected: { amountCents: 10000, basis: 'statement' },
    });
    expect(theChange(st, 'update_binding')).toMatchObject({ bindingId: 'bnd-A1', set: { statementSeen: true } });
    expect(st.effects).toEqual([]);
    expect(st.cards).toEqual([]);

    expectDecision(pd, { eventKey: '0:past_due', outcome: 'reopen', result: 'applied', ruleId: 'R6.past_due.reopen' });
    expect({ billId: pd.billId, occurrence: pd.occurrence }).toEqual({ billId: 'bill-A', occurrence: OCT });
    expectAcceptedSigner(pd);
    expect(changesOf(pd, 'set_balance_assertion')).toContainEqual(expect.objectContaining({
      occurrence: OCT, amountCents: 2000, statementDate: '2026-11-01',
    }));
    expectNoChangeOfKind(pd, 'set_attempt_status', 'reverse_allocation', 'create_attempt');
    expect(effectsOf(pd)).toEqual([['payment_reopened', 'high']]);
    expectCard(only(pd.cards), {
      kind: 'past_due_after_payments', actions: ['didnt_go_through', 'will_pay'], priority: 'high', verified: true,
      occurrences: [OCT], amountCents: 2000,
    });
  });
});

describe('[logic] S-36 a card statement with a statement balance and a minimum due (exercise 39)', () => {
  const OCT = 'bill-C@2026-10-10';
  const now = at('2026-09-20');
  const make = (cardTarget: 'minimum_due' | 'statement_balance') => input({
    bills: [bill({
      billId: 'bill-C', name: 'Acme Card', kind: 'varies', cardTarget, lastPaid: { amountCents: 40000, paidOn: '2026-09-10' },
      debt: { debtId: 'd-1', kind: 'card', balanceCents: 40000, balanceRevision: 3, balanceAsOf: '2026-08-20' },
      occurrences: [settledOcc('bill-C', '2026-09-10', 40000, 'p-csep', '2026-09-10'), occ('bill-C', '2026-10-10', { owed: 40000 })],
    })],
    bindings: [binding({
      bindingId: 'bnd-C1', billId: 'bill-C', senderDomain: 'acmecard.example', signingDomains: ['acmecard.example'],
      directoryEntryId: 'dir-acmecard', autoBasis: { templateId: 't-acmecard', digest: 'D2' },
    }, ['amountLocator'])],
    cycles: [cycle(OCT)], verdict: verified(now, 'acmecard.example'), now,
    events: [ev(0, interp('bnd-C1', [claim('statement', [
      tpl(50000, 'statement_balance', 'D2', 'loc-sb'), tpl(3500, 'minimum_due', 'D2', 'loc-min'),
    ], '2026-09-20')]))],
  });

  it.each([
    ['A', 'minimum_due', { amountCents: 3500, basis: 'minimum_due' }],
    ['B', 'statement_balance', { amountCents: 50000, basis: 'statement' }],
  ] as const)('[S-36][CYC-03][MN-40] %s: target %s sets the expected amount and keeps the minimum due', (_case, target, expected) => {
    const p = only(run(make(target)));
    expectDecision(p, { eventKey: '0:statement', outcome: 'statement', result: 'applied', ruleId: 'R7.statement' });
    expect({ billId: p.billId, occurrence: p.occurrence }).toEqual({ billId: 'bill-C', occurrence: OCT });
    expectAcceptedSigner(p, 'acmecard.example');
    expect(p.templateDigest).toBe('D2');
    expect(changesOf(p, 'update_binding')).toContainEqual(expect.objectContaining({ bindingId: 'bnd-C1', set: { statementSeen: true } }));
    expect(changesOf(p, 'apply_statement')).toContainEqual(expect.objectContaining({
      occurrence: OCT, statementDate: '2026-09-20', expected, minimumDueCents: 3500,
    }));
    expectNoChangeOfKind(p, ...PAYMENT_CHANGES);
    expect(p.effects).toEqual([]);
    expect(p.cards).toEqual([]);
  });
});
