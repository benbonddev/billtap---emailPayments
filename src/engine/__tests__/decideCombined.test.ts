// Group B scenarios S-67 and S-68: `decide` over the combined view. S-67 is DD-30 in rule 6's coverage test (a
// linked pair counted once and taken out together); S-68 is "not yet scheduled" and a notice several bills could
// own. Every expected value is the settled scenario's (items/FEAT-001-S3/scenarios/S-67.md, S-68.md); B's overlay
// "replaced" (pin removed) and the hold's instants are not asserted.

import { decide } from '../decide';
import { applyChanges } from '../state';
import type { DecisionProposal, EngineState } from '../types';
import {
  O1, bindingA, claimOf, decideInput, emailPayment, evaluate, eventOf, expectFigures, figuresOf, hostBill, occurrence, overlay,
  pay, pendingPayment, previousCycle, world,
} from './fixturesB';

function only(proposals: readonly DecisionProposal[]): DecisionProposal {
  expect(proposals).toHaveLength(1);
  const p = proposals[0];
  if (p === undefined) throw new Error('no proposal');
  return p;
}

// ---------------------------------------------------------------------------------------------
// S-67

type S67Case = 'A' | 'B' | 'C-A' | 'C-B' | 'D';

function s67(c: S67Case): EngineState {
  const linked = c === 'B' || c === 'C-B';
  const emails = [
    emailPayment('att-1', 4000, '2026-10-11', { confirmationNumber: 'C-1001', ...(linked ? { linkedPaymentId: 'pay-1' } : {}) },
      linked ? { mergedAt: '2026-10-12T09:00:00.000Z' } : {}),
    emailPayment('att-2', 6000, '2026-10-12', { confirmationNumber: 'C-1002' }),
  ];
  if (c === 'C-A' || c === 'C-B') emails.push(emailPayment('att-3', 4500, '2026-10-14', { confirmationNumber: 'C-1003' }));
  return world({
    host: [hostBill([
      previousCycle(10000),
      occurrence(O1, { owedCents: 10000, remainingCents: 6000, state: 'settled', payments: [pay('pay-1', 4000, '2026-10-10', 'partial')] }),
    ])],
    bindings: [bindingA()],
    emails,
    overlays: linked ? [overlay('ov-1', 'pay-1', { status: 'confirmed', evidenceIds: ['obs-0'] })] : [],
    pending: c === 'D'
      ? [pendingPayment('op-1', {
        amountCents: 4000, paidOn: '2026-10-10', countedEmailPayments: ['att-1'], settlementIntent: 'partial', state: 'recorded',
        result: { paymentId: 'pay-1' },
      })]
      : [],
  });
}

const returnClaim = () => claimOf('returned', { amountCents: 4000, meaning: 'paid' }, '2026-10-20', 'payment', { confirmationNumber: 'C-1001' });
const decide67 = (c: S67Case) => {
  const state = s67(c);
  return { state, p: only(decide(decideInput(state, [eventOf([returnClaim()])]))) };
};

const S67: Record<S67Case, {
  before: number; outcome: 'reopen' | 'correct'; ruleId: string; coverage: 'covered' | 'uncovered';
  after: { rem: number; settled: boolean; counted: Record<string, number>; totals: number };
}> = {
  A: { before: 10000, outcome: 'reopen', ruleId: 'R6.failed.reopen', coverage: 'uncovered', after: { rem: 4000, settled: false, counted: { 'att-2': 6000 }, totals: 6000 } },
  B: { before: 10000, outcome: 'reopen', ruleId: 'R6.failed.reopen', coverage: 'uncovered', after: { rem: 4000, settled: false, counted: { 'att-2': 6000 }, totals: 6000 } },
  'C-A': {
    before: 14500, outcome: 'correct', ruleId: 'R6.failed.correct', coverage: 'covered',
    after: { rem: 0, settled: true, counted: { 'att-2': 6000, 'att-3': 4500 }, totals: 10500 },
  },
  'C-B': {
    before: 14500, outcome: 'correct', ruleId: 'R6.failed.correct', coverage: 'covered',
    after: { rem: 0, settled: true, counted: { 'att-2': 6000, 'att-3': 4500 }, totals: 10500 },
  },
  D: {
    before: 14000, outcome: 'correct', ruleId: 'R6.failed.correct', coverage: 'covered',
    after: { rem: 0, settled: true, counted: { 'pay-1': 4000, 'att-2': 6000 }, totals: 10000 },
  },
};

describe('[logic] S-67 DD-30 in rule 6\'s coverage test: a linked pair counted once and taken out together', () => {
  for (const c of ['A', 'B', 'C-A', 'C-B', 'D'] as const) {
    const e = S67[c];
    it(`[S-67][DD-30] ${c}: the cycle is closed before the claim, counting ${e.before}`, () => {
      expectFigures(evaluate(s67(c), O1).combined, { rem: 0, settled: true, totals: e.before });
    });

    it(`[S-67][DD-30] ${c}: the return of att-1 is ${e.outcome} (${e.ruleId}), coverage ${e.coverage}`, () => {
      const { p } = decide67(c);
      expect(p.inputs.facts).toMatchObject({
        role: 'returned', link: 'one', cycle: 'closed', dateKnown: true, trust: 'verified_accepted', probation: false, owner: 'one',
        target: 'accepted', coverage: e.coverage,
      });
      expect(p.outcome).toBe(e.outcome);
      expect(p.ruleId).toBe(e.ruleId);
      expect(p.result).toBe('applied');
      expect(p.cards).toEqual([]);
      expect(p.effects.map((x) => [x.event, x.priority])).toEqual(
        [e.outcome === 'reopen' ? ['payment_reopened', 'high'] : ['payment_corrected', 'medium']],
      );
    });

    it(`[S-67][DD-30] ${c}: att-1 failed on Oct 20, al-1 reversed; ${c === 'D' ? 'no overlay on pay-1 (never linked)' : 'pay-1\'s overlay reads failed on Oct 20'}`, () => {
      const { p } = decide67(c);
      expect(p.changes).toContainEqual(expect.objectContaining({
        kind: 'set_attempt_status', attempt: { id: 'att-1' }, lifecycle: 'failed', endedOn: '2026-10-20',
      }));
      expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'reverse_allocation', allocationId: 'al-1' }));
      const pay1Overlays = p.changes.filter((x) => x.kind === 'put_overlay' && x.paymentId === 'pay-1');
      if (c === 'D') expect(pay1Overlays).toEqual([]);
      else expect(pay1Overlays).toContainEqual(expect.objectContaining({ status: 'failed', failedOn: '2026-10-20' }));
    });

    it(`[S-67][DD-30] ${c}: the combined view after owes ${e.after.rem}`, () => {
      const { state, p } = decide67(c);
      expectFigures(evaluate(applyChanges(state, p.changes, 0), O1).combined, e.after);
    });
  }

  for (const [x, y] of [['A', 'B'], ['C-A', 'C-B']] as const) {
    it(`[S-67][DD-30] ${x} and ${y}: the same outcome and post-state figures with or without the link recorded`, () => {
      const run = (c: S67Case) => {
        const { state, p } = decide67(c);
        const after = evaluate(applyChanges(state, p.changes, 0), O1).combined;
        return { outcome: p.outcome, ruleId: p.ruleId, figures: figuresOf(after, { rem: 0, settled: true, counted: {}, totals: 0 }) };
      };
      expect(run(y)).toEqual(run(x));
    });
  }
});

// ---------------------------------------------------------------------------------------------
// S-68

const O1B = 'bill-B@2026-10-15';

function s68(c: 'A' | 'B' | 'C'): { state: EngineState; p: DecisionProposal } {
  const twin = c === 'B';
  const state = world({
    host: [
      hostBill([
        previousCycle(10000),
        occurrence(O1, { owedCents: 10000, remainingCents: 6000, payments: [pay('pay-1', 4000, '2026-10-08', 'partial')] }),
      ]),
      ...(twin
        ? [hostBill([occurrence(O1B, { owedCents: 10000, remainingCents: 6000, payments: [pay('pay-b1', 4000, '2026-10-08', 'partial')] })], {
          billId: 'bill-B', billName: 'Water (second)',
        })]
        : []),
    ],
    bindings: [bindingA(), ...(twin ? [bindingA({ bindingId: 'bnd-B', billId: 'bill-B' })] : [])],
  });
  const claim = claimOf('scheduled', { amountCents: c === 'C' ? 7000 : 6000, meaning: 'scheduled' }, '2026-10-20', 'scheduled');
  const bindings = twin ? [{ bindingId: 'bnd-A', revision: 1 }, { bindingId: 'bnd-B', revision: 1 }] : [{ bindingId: 'bnd-A', revision: 1 }];
  return { state, p: only(decide(decideInput(state, [eventOf([claim], bindings)]))) };
}

const kinds = (p: DecisionProposal) => p.changes.map((x) => x.kind);
const common68 = { owed: 10000, settled: false, flagged: [], basis: 'billtap' as const };

describe('[logic] S-68 not yet scheduled; a notice several bills could own schedules nothing', () => {
  it('[S-68][R8.pending] A: one owner, $60.00 scheduled equals the remaining: Pending, held', () => {
    const { p } = s68('A');
    expect(p.outcome).toBe('pending');
    expect(p.ruleId).toBe('R8.pending');
    expect(p.result).toBe('held');
    expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'create_attempt', amountCents: 6000, lifecycle: 'scheduled' }));
    expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'allocate', amountCents: 6000, occurrence: O1 }));
    expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'set_hold', occurrence: O1, scheduledOn: '2026-10-20' }));
  });

  it('[S-68][R8.pending] A: the combined view after: $60.00 remaining, scheduled $60.00 on Oct 20, not yet scheduled $0.00', () => {
    const { state, p } = s68('A');
    const { view, combined } = evaluate(applyChanges(state, p.changes, 0), O1);
    expect(view.scheduled).toEqual({ amountCents: 6000, on: '2026-10-20' });
    expectFigures(combined, { ...common68, rem: 6000, notYet: 0, totals: 4000, counted: { 'pay-1': 4000 } });
  });

  it('[S-68][R8.notice] B: twin bindings: one notice keyed eventIndex:owner, asked; no attempt, allocation or hold', () => {
    const { p } = s68('B');
    expect(p.subject).toMatchObject({ kind: 'claim', eventKey: '0:owner' });
    expect(p.outcome).toBe('notice');
    expect(p.ruleId).toBe('R8.notice');
    expect(p.result).toBe('asked');
    expect(kinds(p).filter((k) => k === 'create_attempt' || k === 'allocate' || k === 'set_hold')).toEqual([]);
  });

  for (const key of [O1, O1B]) {
    it(`[S-68][R8.notice] B: ${key} keeps $60.00 remaining, nothing scheduled, $60.00 not yet scheduled`, () => {
      const { state, p } = s68('B');
      const { view, combined } = evaluate(applyChanges(state, p.changes, 0), key);
      expect(view.scheduled).toBeUndefined();
      expectFigures(combined, { ...common68, rem: 6000, notYet: 6000 });
    });
  }

  it('[S-68][R8.notice] C: $70.00 scheduled is above the remaining: Notice, asked; allocated, no hold', () => {
    const { p } = s68('C');
    expect(p.outcome).toBe('notice');
    expect(p.ruleId).toBe('R8.notice');
    expect(p.result).toBe('asked');
    expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'create_attempt', amountCents: 7000, lifecycle: 'scheduled' }));
    expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'allocate', amountCents: 7000, occurrence: O1 }));
    expect(kinds(p)).not.toContain('set_hold');
  });

  it('[S-68][R8.notice] C: the combined view after: $60.00 remaining, scheduled $70.00, not yet scheduled floored at $0.00', () => {
    const { state, p } = s68('C');
    const { view, combined } = evaluate(applyChanges(state, p.changes, 0), O1);
    expect(view.scheduled).toEqual({ amountCents: 7000, on: '2026-10-20' });
    expectFigures(combined, { ...common68, rem: 6000, notYet: 0 });
  });
});
