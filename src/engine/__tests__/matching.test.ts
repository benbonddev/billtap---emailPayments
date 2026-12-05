// Group B scenarios S-60 and S-61: matching a receipt's amount (03 "Matching rules"; S3 notes section 4) through
// `usualRange`, `matchAmount` and `decide`. Every expected value is the settled scenario's
// (items/FEAT-001-S3/scenarios/S-60.md, S-61.md); nothing marked open, removed or "pin removed" is asserted.

import { decide } from '../decide';
import { matchAmount, usualRange } from '../relate';
import { applyChanges } from '../state';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { CycleState } from '../../records/records';
import type { ReceivedMatch } from '../facts';
import type { DecisionProposal, EngineState } from '../types';
import {
  O1, bindingA, claimOf, cycleState, decideInput, emailPayment, evaluate, eventOf, expectFigures, hostBill, occurrence, pay,
  previousCycle, sorted, world,
} from './fixturesB';
import type { EmailPayment } from './fixturesB';

function only(proposals: readonly DecisionProposal[]): DecisionProposal {
  expect(proposals).toHaveLength(1);
  const p = proposals[0];
  if (p === undefined) throw new Error('no proposal');
  return p;
}

/** Ask with one card of the kind, and (when stated) its actions as a set. */
function expectAskCard(p: DecisionProposal, kind: string, actions?: readonly string[]): void {
  expect(p.outcome).toBe('ask');
  expect(p.cards.map((c) => c.kind)).toEqual([kind]);
  if (actions !== undefined) expect(sorted(p.cards[0]?.actions ?? [])).toEqual(sorted(actions));
}

// ---------------------------------------------------------------------------------------------
// S-60: +-15% of the last paid amount, inclusive in integer cents; the usual-range setting (MN-61)

interface S60Case {
  readonly n: number;
  /** Last paid amount; null: no last paid and no range (case 13). */
  readonly L: number | null;
  readonly A: number;
  /** The "In range?" column: null is "no basis". */
  readonly inRange: boolean | null;
  readonly settings: readonly ('on' | 'off')[];
}

const S60_CASES: readonly S60Case[] = [
  { n: 1, L: 10000, A: 11300, inRange: true, settings: ['on', 'off'] },
  { n: 2, L: 10000, A: 9000, inRange: true, settings: ['on', 'off'] },
  { n: 3, L: 10000, A: 12100, inRange: false, settings: ['on', 'off'] },
  { n: 4, L: 10000, A: 8000, inRange: false, settings: ['on', 'off'] },
  { n: 5, L: 10000, A: 8500, inRange: true, settings: ['on', 'off'] },
  { n: 6, L: 10000, A: 11500, inRange: true, settings: ['on', 'off'] },
  { n: 7, L: 10000, A: 8499, inRange: false, settings: ['on', 'off'] },
  { n: 8, L: 10000, A: 11501, inRange: false, settings: ['on', 'off'] },
  { n: 9, L: 3333, A: 2833, inRange: false, settings: ['on'] },
  { n: 10, L: 3333, A: 2834, inRange: true, settings: ['on'] },
  { n: 11, L: 3333, A: 3832, inRange: true, settings: ['on'] },
  { n: 12, L: 3333, A: 3833, inRange: false, settings: ['on'] },
  { n: 13, L: null, A: 10000, inRange: null, settings: ['on'] },
];

function s60(c: S60Case, setting: 'on' | 'off') {
  const o1 = occurrence(O1, { owedCents: 10000, remainingCents: 10000 });
  // Case 13 (Review B): no earlier occurrence of bill-A was ever paid, on either side; autoLevel ask.
  const bill = hostBill(c.L === null ? [o1] : [previousCycle(c.L), o1], {
    amount: { kind: 'varies' }, lastPaid: c.L === null ? null : { amountCents: c.L, paidOn: '2026-09-10' },
  });
  const binding = bindingA({ rangeIsWholeBill: setting === 'on', autoLevel: c.L === null ? 'ask' : 'auto', statementSeen: false });
  const state = world({ host: [bill], bindings: [binding] });
  const claim = claimOf('received', { amountCents: c.A, meaning: 'paid' }, '2026-10-06', 'payment');
  return { bill, binding, state, input: decideInput(state, [eventOf([claim])]) };
}

function s60Match(c: S60Case, setting: 'on' | 'off'): ReceivedMatch {
  if (c.inRange === null) return 'no_basis';
  if (!c.inRange) return 'out_of_range';
  return setting === 'on' ? 'in_range_on' : 'in_range_off';
}

describe('[logic] S-60 matching bounds: +-15% inclusive in integer cents; outcomes with the setting on and off (MN-61)', () => {
  for (const c of S60_CASES) {
    for (const setting of c.settings) {
      const match = s60Match(c, setting);
      const lp = c.L === null ? 'no last paid' : `last paid ${c.L}`;
      it(`[S-60][MN-61][CYC-02] case ${c.n} (${c.A} against ${lp}), setting ${setting}: ${match}`, () => {
        const { bill, binding, state, input } = s60(c, setting);
        expect(usualRange(bill, c.A)).toBe(c.inRange);
        expect(matchAmount(state, bill, O1, binding, c.A)).toBe(match);

        const p = only(decide(input));
        expect(p.inputs.facts).toMatchObject({ role: 'received', relation: 'new', owner: 'one', match });
        // No hold in any case.
        expect(p.changes.filter((ch) => ch.kind === 'set_hold')).toEqual([]);
        if (match === 'in_range_on') {
          expect(p.outcome).toBe('auto');
          expect(p.ruleId).toBe('R9.auto');
          // The resulting figures only (notes A3 names the write): owed A, rem 0, basis expected; one email payment of A.
          const after = evaluate(applyChanges(state, p.changes, 0), O1).combined;
          expectFigures(after, { owed: c.A, rem: 0, basis: 'expected' });
          expect(after.countedPayments.filter((x) => x.side === 'email').map((x) => x.amountCents)).toEqual([c.A]);
          return;
        }
        // Ask: no payment recorded, nothing written (MN-61).
        expect(p.ruleId).toBe('R9.ask');
        expect(p.changes).toEqual([]);
        if (match === 'no_basis') {
          expectAskCard(p, 'ask');
          expect(p.cards[0]?.wording.reasonCode).toBe('whole_bill_prefilled');
          return;
        }
        expectAskCard(p, 'ask', ['record', 'whole_bill', 'record_partial', 'reject']);
        if (match === 'in_range_off') expect(p.cards[0]?.wording.reasonCode).toBe('whole_bill_prefilled');
        else expect(p.cards[0]?.wording.reasonCode).not.toBe('whole_bill_prefilled');
      });
    }
  }
});

// ---------------------------------------------------------------------------------------------
// S-61: the user's range; a statement-backed amount; the combined remaining; card bills

interface S61Setup {
  readonly amount: HostBill['amount'];
  readonly A: number;
  readonly owedCents?: number;
  readonly o1?: Partial<HostOccurrence>;
  readonly cycles?: readonly CycleState[];
  readonly emails?: readonly EmailPayment[];
  readonly bill?: Partial<HostBill>;
  readonly rangeIsWholeBill?: boolean;
}

function s61(o: S61Setup) {
  const owed = o.owedCents ?? 10000;
  const o1 = occurrence(O1, { owedCents: owed, remainingCents: owed, ...o.o1 });
  const bill = hostBill([previousCycle(10000), o1], {
    amount: o.amount, lastPaid: { amountCents: 10000, paidOn: '2026-09-10' }, ...o.bill,
  });
  const binding = bindingA({ autoLevel: 'auto', probation: false, statementSeen: false, rangeIsWholeBill: o.rangeIsWholeBill ?? false });
  const state: EngineState = world({ host: [bill], bindings: [binding], cycles: o.cycles ?? [], emails: o.emails ?? [] });
  const claim = claimOf('received', { amountCents: o.A, meaning: 'paid' }, '2026-10-06', 'payment');
  return { bill, binding, state, p: only(decide(decideInput(state, [eventOf([claim])]))) };
}

describe('[logic] S-61 part A: the user\'s range takes precedence over +-15%', () => {
  const run = (min: number, max: number, A: number) => s61({ amount: { kind: 'varies', rangeCents: { min, max } }, A, rangeIsWholeBill: true });

  it('[S-61] A1: 11800 within the user\'s 8000 to 12000 (outside +-15%): in_range_on, Auto', () => {
    const { bill, p } = run(8000, 12000, 11800);
    expect(usualRange(bill, 11800)).toBe(true);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'in_range_on' });
    expect(p.outcome).toBe('auto');
    expect(p.ruleId).toBe('R9.auto');
  });

  it('[S-61] A2: 9000 below the user\'s 9500 to 10500 (inside +-15%): out_of_range, Ask', () => {
    const { bill, p } = run(9500, 10500, 9000);
    expect(usualRange(bill, 9000)).toBe(false);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'out_of_range' });
    expect(p.ruleId).toBe('R9.ask');
    expectAskCard(p, 'ask');
  });

  it('[S-61] A3: 12500 above the user\'s 8000 to 12000: out_of_range, Ask', () => {
    const { bill, p } = run(8000, 12000, 12500);
    expect(usualRange(bill, 12500)).toBe(false);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'out_of_range' });
    expect(p.ruleId).toBe('R9.ask');
    expectAskCard(p, 'ask');
  });
});

describe('[logic] S-61 part B: a statement-backed amount against the combined remaining ($80.00)', () => {
  const run = (A: number) => s61({
    amount: { kind: 'fixed' }, A, cycles: [cycleState(O1, { expected: { amountCents: 8000, basis: 'statement', decisionId: 'd-1' } })],
  });

  it('[S-61] B1: 8000 equals the remaining: Auto', () => {
    const { p } = run(8000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'equal' });
    expect(p.outcome).toBe('auto');
    expect(p.ruleId).toBe('R9.auto');
  });

  it('[S-61] B2: 10000 is above: Ask with record, reject', () => {
    const { p } = run(10000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'above' });
    expectAskCard(p, 'ask', ['record', 'reject']);
  });

  it('[S-61] B3: 5000 is below: Ask, partial card', () => {
    const { p } = run(5000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'below' });
    expectAskCard(p, 'partial', ['record_partial', 'whole_bill']);
  });

  it('[S-61] B4: 7999 is below: Ask, partial card', () => {
    const { p } = run(7999);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'below' });
    expectAskCard(p, 'partial');
  });

  it('[S-61] B5: 8001 is above: Ask, ask card', () => {
    const { p } = run(8001);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'above' });
    expectAskCard(p, 'ask');
  });
});

describe('[logic] S-61 part C: the combined remaining, not BillTap\'s', () => {
  const c12 = (A: number) => s61({ amount: { kind: 'fixed' }, A, emails: [emailPayment('att-1', 4000, '2026-09-28')] });

  it('[S-61] C1: R = 6000 with a $40.00 email payment; claim 6000: equal, other_accepted, Ask', () => {
    const { state, p } = c12(6000);
    expect(evaluate(state, O1).combined.remainingCents).toBe(6000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'equal', relation: 'other_accepted' });
    expect(p.ruleId).toBe('R9.ask');
    expectAskCard(p, 'another_payment_email');
  });

  it('[S-61] C2: claim 10000 against R = 6000: above, other_accepted, Ask', () => {
    const { p } = c12(10000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'above', relation: 'other_accepted' });
    expectAskCard(p, 'another_payment_email');
  });

  it('[S-61] C3: R = 5000 (not BillTap\'s 7500); claim 5000: equal, user_payment_differs, Ask', () => {
    const { state, p } = s61({
      amount: { kind: 'fixed' }, A: 5000,
      o1: { remainingCents: 7500, payments: [pay('pay-1', 2500, '2026-09-25', 'partial')] },
      emails: [emailPayment('att-1', 2500, '2026-10-02')],
    });
    expect(evaluate(state, O1).combined.remainingCents).toBe(5000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'equal', relation: 'user_payment_differs' });
    expectAskCard(p, 'receipt_differs');
  });
});

describe('[logic] S-61 part D: card bills, the minimum due beside the statement balance', () => {
  const card = (A: number, target: 'statement_balance' | 'minimum_due' = 'statement_balance') => s61({
    amount: { kind: 'fixed' }, A, owedCents: 50000,
    bill: {
      cardTarget: target,
      debt: { debtId: 'debt-A', kind: 'card', balanceCents: 50000, balanceRevision: 1, balanceAsOf: null },
    },
    cycles: [cycleState(O1, {
      expected: target === 'minimum_due'
        ? { amountCents: 3500, basis: 'minimum_due', decisionId: 'd-1' }
        : { amountCents: 50000, basis: 'statement', decisionId: 'd-1' },
      minimumDue: { amountCents: 3500, decisionId: 'd-1' },
    })],
  });
  /** "card: none": no question card (an Auto's own payment row is notes section 6 item 18's, not a question). */
  const noQuestionCard = (p: DecisionProposal) => expect(p.cards.filter((c) => c.kind !== 'payment_row')).toEqual([]);

  it('[S-61][EX-39] D1: the statement balance paid: equal, Auto', () => {
    const { p } = card(50000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'equal' });
    expect(p.outcome).toBe('auto');
    expect(p.ruleId).toBe('R9.auto');
    noQuestionCard(p);
  });

  it('[S-61][EX-39] D2: the minimum paid: below, Ask with "Paid minimum"', () => {
    const { p } = card(3500);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'below' });
    expectAskCard(p, 'card_below_balance', ['paid_minimum', 'record_partial', 'whole_bill']);
  });

  it('[S-61][EX-39] D3: below the minimum: Ask, partial card', () => {
    const { p } = card(3499);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'below' });
    expectAskCard(p, 'partial', ['record_partial', 'whole_bill']);
  });

  it('[S-61][EX-39] D4: above the minimum, below the balance: Ask with "Paid minimum"', () => {
    const { p } = card(10000);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'below' });
    expectAskCard(p, 'card_below_balance');
  });

  it('[S-61][EX-39] D5: above the balance: Ask with record, reject', () => {
    const { p } = card(50001);
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'above' });
    expectAskCard(p, 'ask', ['record', 'reject']);
  });

  it('[S-61][EX-39] D6: target minimum_due, the minimum paid: equal, Auto', () => {
    const { p } = card(3500, 'minimum_due');
    expect(p.inputs.facts).toMatchObject({ role: 'received', match: 'equal' });
    expect(p.outcome).toBe('auto');
    expect(p.ruleId).toBe('R9.auto');
    noQuestionCard(p);
  });
});
