// Group B scenarios S-40 to S-59: `combineCycle` over the records each scenario gives (records -> `cycleFacts` ->
// a boxed view -> `combineCycle`). Every expected figure is the settled scenario's (items/FEAT-001-S3/scenarios/
// S-nn.md); nothing marked open, removed or "pin removed" is asserted.

import { combineFacts, cycleFacts } from '../combine';
import {
  O1, attempt, combineView, cycleState, emailPayment, evaluate, expectFigures, hostBill, hostOccurrenceOf, occurrence,
  overlay, pay, pendingPayment, world,
} from './fixturesB';
import type { EmailPayment } from './fixturesB';
import type { CycleState } from '../../records/records';
import type { EngineState } from '../types';

/** A reversal instant for a payment that ended on a date (the scenarios give the date, not the instant). */
const endedAt = (date: string): string => `${date}T15:00:00.000Z`;

// ---------------------------------------------------------------------------------------------
// S-40, S-41, S-42, S-43: the balance branch (CYC-41, exercises 29 and 33, MN-62)

const H_10000 = () => hostBill([occurrence(O1, { owedCents: 10000, remainingCents: 10000 })]);
const s40Att = {
  1: () => emailPayment('att-1', 5000, '2026-10-05'),
  2: () => emailPayment('att-2', 5000, '2026-10-10'),
  3: () => emailPayment('att-3', 1000, '2026-11-03'),
  4: () => emailPayment('att-4', 1000, '2026-11-05'),
};
const nov1 = (decisionId: string | null = 'd-st1'): CycleState =>
  cycleState(O1, { balanceAssertion: { amountCents: 2000, statementDate: '2026-11-01', decisionId } });

function s40(step: 1 | 2 | 3 | 4 | 5): EngineState {
  const emails = [s40Att[1](), s40Att[2]()];
  if (step >= 3) emails.push(s40Att[3]());
  if (step >= 5) emails.push(s40Att[4]());
  return world({ host: [H_10000()], emails, cycles: step >= 2 ? [nov1()] : [] });
}

describe('[logic] S-40 combineCycle on 07\'s worked example and CYC-41\'s five steps', () => {
  it('[S-40][CYC-41][EX-29] step 1: two accepted $50.00 payments owe $0.00', () => {
    expectFigures(evaluate(s40(1), O1).combined, {
      owed: 10000, rem: 0, settled: true, counted: { 'att-1': 5000, 'att-2': 5000 }, flagged: [], notYet: 0, totals: 10000,
      basis: 'billtap',
    });
  });

  it('[S-40][CYC-41][EX-29] step 2: owes $20.00 after the Nov 1 statement showing $20 past due', () => {
    expectFigures(evaluate(s40(2), O1).combined, {
      owed: 10000, rem: 2000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000 }, flagged: [], notYet: 2000,
      totals: 10000, basis: 'balance',
    });
  });

  it('[S-40][CYC-41][EX-29] step 3: owes $10.00 after $10 on Nov 3', () => {
    expectFigures(evaluate(s40(3), O1).combined, {
      owed: 10000, rem: 1000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, flagged: [],
      notYet: 1000, totals: 11000, basis: 'balance',
    });
  });

  it('[S-40][CYC-41][MN-62] step 4: the same statement processed again still owes $10.00, equal to step 3 in every field', () => {
    const step3 = evaluate(s40(3), O1).combined;
    // The assertion re-applied with the same amount, date and decision (a no-change write).
    const again = world({ host: [H_10000()], emails: [s40Att[1](), s40Att[2](), s40Att[3]()], cycles: [nov1('d-st1')] });
    const step4 = evaluate(again, O1).combined;
    expectFigures(step4, {
      owed: 10000, rem: 1000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, flagged: [],
      notYet: 1000, totals: 11000, basis: 'balance',
    });
    expect(step4).toEqual(step3);
  });

  it('[S-40][CYC-41][EX-29] step 5: owes $0.00 after another $10', () => {
    expectFigures(evaluate(s40(5), O1).combined, {
      owed: 10000, rem: 0, settled: true, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, flagged: [],
      notYet: 0, totals: 12000, basis: 'balance',
    });
  });

  it('[S-40][CYC-41] combineCycle is pure: the same input twice gives equal outputs', () => {
    const state = s40(3);
    const facts = evaluate(state, O1).view;
    const host = hostOccurrenceOf(state, O1);
    expect(combineView(host, facts)).toEqual(combineView(host, facts));
  });
});

describe('[logic] S-41 CYC-41 variants: one $50.00 payment returned, on two base states', () => {
  type Case = 'C1' | 'C2' | 'C3' | 'C4';
  const endedOn: Record<Case, string | null> = { C1: '2026-10-28', C2: '2026-11-04', C3: '2026-11-01', C4: null };
  function base(b: 'X' | 'Y', c: Case): EngineState {
    const end = endedOn[c];
    const att1 = end === null
      ? s40Att[1]()
      : emailPayment('att-1', 5000, '2026-10-05', { lifecycle: 'failed', endedOn: end }, { reversedAt: endedAt(end) });
    const emails: EmailPayment[] = [att1, s40Att[2](), s40Att[3]()];
    if (b === 'Y') emails.push(s40Att[4]());
    return world({ host: [H_10000()], emails, cycles: [nov1()] });
  }
  const expected: Record<'X' | 'Y', Record<Case, { rem: number; settled: boolean; counted: Record<string, number>; totals: number }>> = {
    X: {
      C1: { rem: 1000, settled: false, counted: { 'att-2': 5000, 'att-3': 1000 }, totals: 6000 },
      C2: { rem: 6000, settled: false, counted: { 'att-2': 5000, 'att-3': 1000 }, totals: 6000 },
      C3: { rem: 1000, settled: false, counted: { 'att-2': 5000, 'att-3': 1000 }, totals: 6000 },
      C4: { rem: 1000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, totals: 11000 },
    },
    Y: {
      C1: { rem: 0, settled: true, counted: { 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, totals: 7000 },
      C2: { rem: 5000, settled: false, counted: { 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, totals: 7000 },
      C3: { rem: 0, settled: true, counted: { 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, totals: 7000 },
      C4: { rem: 0, settled: true, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, totals: 12000 },
    },
  };
  const label: Record<Case, string> = {
    C1: 'returned Oct 28 (already in the balance)',
    C2: 'returned Nov 4 (adds $50.00 back)',
    C3: 'returned on the statement date itself',
    C4: 'no readable date: before any Reconcile answer, the records are unchanged',
  };
  for (const b of ['X', 'Y'] as const) {
    for (const c of ['C1', 'C2', 'C3', 'C4'] as const) {
      const e = expected[b][c];
      it(`[S-41][CYC-41][EX-29] base ${b}, ${c} ${label[c]}: owes ${e.rem}`, () => {
        const { view, combined } = evaluate(base(b, c), O1);
        expectFigures(combined, { owed: 10000, rem: e.rem, settled: e.settled, counted: e.counted, flagged: [], notYet: e.rem, totals: e.totals, basis: 'balance' });
        // att-1 stays in history: a failed row with its endedOn in C1 to C3, accepted in C4.
        const row = view.emailPayments.find((r) => r.ref === 'att-1');
        const end = endedOn[c];
        if (end === null) expect(row).toMatchObject({ status: 'accepted' });
        else expect(row).toMatchObject({ status: 'failed', endedOn: end });
      });
    }
  }
});

describe('[logic] S-42 MN-62: a statement\'s balance is never reduced again by payments it reflects', () => {
  const st = (amountCents: number, statementDate: string, decisionId: string): CycleState =>
    cycleState(O1, { balanceAssertion: { amountCents, statementDate, decisionId } });
  const A = () => [s40Att[1](), s40Att[2]()];
  const run = (emails: EmailPayment[], cs: CycleState) => evaluate(world({ host: [H_10000()], emails, cycles: [cs] }), O1).combined;

  it('[S-42][MN-62] A: payments dated before the statement are not subtracted again: $20.00', () => {
    expectFigures(run(A(), st(2000, '2026-11-01', 'd-st1')), {
      owed: 10000, rem: 2000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000 }, totals: 10000, basis: 'balance',
    });
  });

  it('[S-42][MN-62] B: a payment dated on the statement date is already in the balance: $20.00', () => {
    expectFigures(run([...A(), emailPayment('att-3', 1000, '2026-11-01')], st(2000, '2026-11-01', 'd-st1')), {
      owed: 10000, rem: 2000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, totals: 11000, basis: 'balance',
    });
  });

  it('[S-42][MN-62] C: a payment dated the day after the statement is subtracted: $10.00', () => {
    expectFigures(run([...A(), emailPayment('att-3', 1000, '2026-11-02')], st(2000, '2026-11-01', 'd-st1')), {
      owed: 10000, rem: 1000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, totals: 11000, basis: 'balance',
    });
  });

  it('[S-42][MN-62] D: the same statement a second time gives the same output as A', () => {
    const a = run(A(), st(2000, '2026-11-01', 'd-st1'));
    const d = run(A(), st(2000, '2026-11-01', 'd-st1'));
    expectFigures(d, { owed: 10000, rem: 2000, settled: false, counted: { 'att-1': 5000, 'att-2': 5000 }, totals: 10000, basis: 'balance' });
    expect(d).toEqual(a);
  });

  it('[S-42][MN-62] E: a newer statement replaces the assertion: $15.00', () => {
    expectFigures(run([...A(), emailPayment('att-3', 1000, '2026-11-03')], st(1500, '2026-11-10', 'd-st2')), {
      owed: 10000, rem: 1500, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000 }, totals: 11000, basis: 'balance',
    });
  });

  it('[S-42][MN-62] F: a payment after the newer statement is subtracted from it: $5.00', () => {
    const emails = [...A(), emailPayment('att-3', 1000, '2026-11-03'), emailPayment('att-4', 1000, '2026-11-11')];
    expectFigures(run(emails, st(1500, '2026-11-10', 'd-st2')), {
      owed: 10000, rem: 500, settled: false, counted: { 'att-1': 5000, 'att-2': 5000, 'att-3': 1000, 'att-4': 1000 }, totals: 12000,
      basis: 'balance',
    });
  });
});

describe('[logic] S-43 exercise 33: $70.00 due before and after Disconnect', () => {
  function records(after: boolean): EngineState {
    return world({
      host: [H_10000()],
      emails: [
        emailPayment('att-1', 5000, '2026-10-05', { lifecycle: 'failed', endedOn: '2026-11-04', evidenceIds: after ? [] : ['obs-1', 'obs-3'] },
          { reversedAt: endedAt('2026-11-04') }),
        emailPayment('att-2', 5000, '2026-10-10', { evidenceIds: after ? [] : ['obs-2'] }),
      ],
      cycles: [nov1(after ? null : 'd-st1')],
    });
  }
  const figures = {
    owed: 10000, rem: 7000, settled: false, counted: { 'att-2': 5000 }, flagged: [], notYet: 7000, totals: 5000, basis: 'balance' as const,
  };

  it('[S-43][EX-33] before Disconnect: $70.00 due; the failed payment keeps Nov 4 with no link', () => {
    const { view, combined } = evaluate(records(false), O1);
    expectFigures(combined, figures);
    const row = view.emailPayments.find((r) => r.ref === 'att-1');
    expect(row).toMatchObject({ status: 'failed', endedOn: '2026-11-04', amountCents: 5000 });
    expect(row?.linkedTo).toBeUndefined();
  });

  it('[S-43][EX-33] after Disconnect: still $70.00 due, deep-equal to before', () => {
    const before = evaluate(records(false), O1).combined;
    const { view, combined } = evaluate(records(true), O1);
    expectFigures(combined, figures);
    expect(combined).toEqual(before);
    const row = view.emailPayments.find((r) => r.ref === 'att-1');
    expect(row).toMatchObject({ status: 'failed', endedOn: '2026-11-04', amountCents: 5000 });
    expect(row?.linkedTo).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------------------------
// S-44 to S-47: exercises 34 and 37, DD-38's settled-short payment

const S44_HOST = () => hostBill([occurrence(O1, {
  owedCents: 10000, remainingCents: 0, state: 'settled',
  payments: [pay('pay-1', 5000, '2026-10-05', 'partial'), pay('pay-2', 5000, '2026-10-10', 'settled')],
})]);

describe('[logic] S-44 exercise 34 before Delete email data: a verified return reopens the cycle for one $50', () => {
  it('[S-44][EX-34][DD-30] the failed overlay on the user\'s entry leaves $50.00 due, the pair lost once', () => {
    const state = world({
      host: [S44_HOST()],
      emails: [emailPayment('att-1', 5000, '2026-10-10', { lifecycle: 'failed', endedOn: '2026-11-04', linkedPaymentId: 'pay-2' },
        { reversedAt: '2026-11-05T10:00:00.000Z', mergedAt: '2026-10-11T09:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-2', { status: 'failed', failedOn: '2026-11-04', evidenceIds: ['obs-1'], decisionId: 'd-ret' })],
    });
    const { view, combined } = evaluate(state, O1);
    expectFigures(combined, {
      owed: 10000, rem: 5000, settled: false, counted: { 'pay-1': 5000 }, flagged: [], notYet: 5000, totals: 5000, basis: 'billtap',
    });
    // History: pay-2 shown failed on Nov 4 (the overlay); att-1 failed, endedOn Nov 4, linked to pay-2.
    expect(view.overlays).toContainEqual(expect.objectContaining({ paymentId: 'pay-2', status: 'failed', failedOn: '2026-11-04' }));
    expect(view.emailPayments.find((r) => r.ref === 'att-1')).toMatchObject({ status: 'failed', endedOn: '2026-11-04', linkedTo: 'pay-2' });
  });

  it('[S-44][EX-34] control before the return: the merged pair and a confirming overlay owe $0.00', () => {
    const state = world({
      host: [S44_HOST()],
      emails: [emailPayment('att-1', 5000, '2026-10-10', { linkedPaymentId: 'pay-2' }, { mergedAt: '2026-10-11T09:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-2', { status: 'confirmed', amountCents: 5000, evidenceIds: ['obs-1'] })],
    });
    expectFigures(evaluate(state, O1).combined, { rem: 0 });
  });
});

describe('[logic] S-45 exercise 34 after Delete email data: flagged payments', () => {
  const run = (paymentsToCheck: string[], overlays = [] as ReturnType<typeof overlay>[]) =>
    evaluate(world({ host: [S44_HOST()], cycles: [cycleState(O1, { openRedacted: { paymentsToCheck } })], overlays }), O1).combined;

  it('[S-45][EX-34] A: the returned payment flagged: $50.00 due', () => {
    expectFigures(run(['pay-2']), {
      owed: 10000, rem: 5000, settled: false, counted: { 'pay-1': 5000 }, flagged: ['pay-2'], notYet: 5000, totals: 5000, basis: 'billtap',
    });
  });

  it('[S-45][EX-34] B: a past-due statement had reopened it, both flagged: $100.00 due until answered', () => {
    expectFigures(run(['pay-1', 'pay-2']), {
      owed: 10000, rem: 10000, settled: false, counted: {}, flagged: ['pay-1', 'pay-2'], notYet: 10000, totals: 0, basis: 'billtap',
    });
  });

  it('[S-45][EX-34] C: "I did pay" clears the flag: $0.00, settled', () => {
    expectFigures(run([]), {
      owed: 10000, rem: 0, settled: true, counted: { 'pay-1': 5000, 'pay-2': 5000 }, flagged: [], notYet: 0, totals: 10000, basis: 'billtap',
    });
  });

  it('[S-45][EX-34] D: "It didn\'t go through" keeps $50.00 due', () => {
    expectFigures(run([], [overlay('ov-1', 'pay-2', { status: 'failed', failedOn: '2026-11-10' })]), {
      owed: 10000, rem: 5000, settled: false, counted: { 'pay-1': 5000 }, flagged: [], notYet: 5000, totals: 5000, basis: 'billtap',
    });
  });
});

describe('[logic] S-46 exercise 37: $10.00 due after Update', () => {
  const host = () => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 10000, '2026-10-10', 'settled')],
  })]);

  it('[S-46][EX-37] one $90.00 payment and $10.00 due; the host row stays $100.00', () => {
    const state = world({
      host: [host()],
      emails: [emailPayment('att-1', 9000, '2026-10-10', { linkedPaymentId: 'pay-1' }, { mergedAt: '2026-10-21T12:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-1', { amountCents: 9000, effectiveDate: '2026-10-10', status: 'confirmed', evidenceIds: ['obs-1'] })],
    });
    expectFigures(evaluate(state, O1).combined, {
      owed: 10000, rem: 1000, settled: false, counted: { 'pay-1': 9000 }, flagged: [], notYet: 1000, totals: 9000, basis: 'billtap',
    });
    expect(hostOccurrenceOf(state, O1).payments[0]?.amountCents).toBe(10000);
  });

  it('[S-46][EX-37] K1: an overlay confirming at the same amount leaves $0.00', () => {
    const state = world({
      host: [host()],
      emails: [emailPayment('att-1', 10000, '2026-10-10', { linkedPaymentId: 'pay-1' }, { mergedAt: '2026-10-21T12:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-1', { amountCents: 10000, effectiveDate: '2026-10-10', status: 'confirmed', evidenceIds: ['obs-1'] })],
    });
    expectFigures(evaluate(state, O1).combined, { rem: 0, counted: { 'pay-1': 10000 }, totals: 10000 });
  });

  it('[S-46][EX-37] K2: the receipt without "Update": BillTap\'s payment alone settles, $0.00', () => {
    expectFigures(evaluate(world({ host: [host()] }), O1).combined, { rem: 0, totals: 10000 });
  });
});

describe('[logic] S-47 a settled-short BillTap payment alone', () => {
  it('[S-47][DD-38] a $60.00 payment with intent settled leaves $0.00 owed', () => {
    const state = world({
      host: [hostBill([occurrence(O1, { owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 6000, '2026-10-10', 'settled')] })])],
    });
    expectFigures(evaluate(state, O1).combined, {
      owed: 10000, rem: 0, settled: true, counted: { 'pay-1': 6000 }, flagged: [], notYet: 0, totals: 6000, basis: 'billtap',
    });
  });
});

// ---------------------------------------------------------------------------------------------
// S-48 to S-53: partial, reconciled, failed settling, expected amounts, the settle table's first rows

describe('[logic] S-48 a partial BillTap payment; not yet scheduled', () => {
  const host = () => hostBill([occurrence(O1, { owedCents: 10000, remainingCents: 6000, payments: [pay('pay-1', 4000, '2026-10-08', 'partial')] })]);
  const scheduled = (id: string, amountCents: number, date: string) =>
    emailPayment(id, amountCents, date, { source: 'scheduled', lifecycle: 'scheduled', evidenceIds: ['obs-1'] });
  const cases: { name: string; emails: EmailPayment[]; notYet: number; scheduled?: { amountCents: number; on: string } }[] = [
    { name: 'A: nothing scheduled', emails: [], notYet: 6000 },
    { name: 'B: $60.00 scheduled', emails: [scheduled('att-1', 6000, '2026-10-20')], notYet: 0, scheduled: { amountCents: 6000, on: '2026-10-20' } },
    { name: 'C: $70.00 scheduled, floored at $0.00', emails: [scheduled('att-1', 7000, '2026-10-20')], notYet: 0, scheduled: { amountCents: 7000, on: '2026-10-20' } },
    {
      name: 'D: $25.00 and $10.00 scheduled, summed and dated at the latest',
      emails: [scheduled('att-1', 2500, '2026-10-20'), scheduled('att-2', 1000, '2026-10-25')], notYet: 2500,
      scheduled: { amountCents: 3500, on: '2026-10-25' },
    },
  ];
  for (const c of cases) {
    it(`[S-48][C4a] ${c.name}: $60.00 remaining, not yet scheduled ${c.notYet}`, () => {
      const { view, combined } = evaluate(world({ host: [host()], emails: c.emails }), O1);
      expectFigures(combined, {
        owed: 10000, rem: 6000, settled: false, counted: { 'pay-1': 4000 }, flagged: [], notYet: c.notYet, totals: 4000, basis: 'billtap',
      });
      expect(view.scheduled).toEqual(c.scheduled);
    });
  }
});

describe('[logic] S-49 a reconciled remaining (DD-45)', () => {
  const host = (remainingCents: number) => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents, reconciled: true,
    payments: [pay('pay-1', 5000, '2026-10-05', 'partial'), pay('pay-2', 2000, '2026-10-12', 'settled')],
  })]);
  const failedPay2 = () => overlay('ov-2', 'pay-2', { status: 'failed', failedOn: '2026-10-25' });
  const reducedPay1 = () => overlay('ov-1', 'pay-1', { amountCents: 3000, status: 'confirmed' });
  const cases: { name: string; state: EngineState; rem: number; counted: Record<string, number>; totals: number }[] = [
    { name: 'A: no email side', state: world({ host: [host(3000)] }), rem: 3000, counted: { 'pay-1': 5000, 'pay-2': 2000 }, totals: 7000 },
    {
      name: 'B: an unlinked $10.00 email payment', state: world({ host: [host(3000)], emails: [emailPayment('att-1', 1000, '2026-10-20')] }),
      rem: 2000, counted: { 'pay-1': 5000, 'pay-2': 2000, 'att-1': 1000 }, totals: 8000,
    },
    { name: 'C: pay-2 failed', state: world({ host: [host(3000)], overlays: [failedPay2()] }), rem: 5000, counted: { 'pay-1': 5000 }, totals: 5000 },
    {
      name: 'D: pay-1 reduced to $30.00', state: world({ host: [host(3000)], overlays: [reducedPay1()] }), rem: 5000,
      counted: { 'pay-1': 3000, 'pay-2': 2000 }, totals: 5000,
    },
    {
      name: 'E: both', state: world({ host: [host(3000)], overlays: [reducedPay1(), failedPay2()] }), rem: 7000,
      counted: { 'pay-1': 3000 }, totals: 3000,
    },
    {
      name: 'F: remaining 9000 with pay-1 failed, capped at owed',
      state: world({ host: [host(9000)], overlays: [overlay('ov-1', 'pay-1', { status: 'failed', failedOn: '2026-10-25' })] }),
      rem: 10000, counted: { 'pay-2': 2000 }, totals: 2000,
    },
  ];
  for (const c of cases) {
    it(`[S-49][DD-45] ${c.name}: owes ${c.rem}`, () => {
      const { combined } = evaluate(c.state, O1);
      expectFigures(combined, {
        owed: 10000, rem: c.rem, settled: false, counted: c.counted, flagged: [], notYet: c.rem, totals: c.totals, basis: 'billtap',
      });
      expect(combined.remainingCents).toBeLessThanOrEqual(combined.owedCents);
    });
  }
});

describe('[logic] S-50 a failed (or flagged) settling payment counts nothing and does not settle', () => {
  const host = (amountCents: number) => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', amountCents, '2026-10-10', 'settled')],
  })]);
  const failed = () => overlay('ov-1', 'pay-1', { status: 'failed', failedOn: '2026-10-20' });

  it('[S-50][C4a] A: a failed $100.00 settling payment: $100.00 due; it stays in history as failed on Oct 20', () => {
    const { view, combined } = evaluate(world({ host: [host(10000)], overlays: [failed()] }), O1);
    expectFigures(combined, { owed: 10000, rem: 10000, settled: false, counted: {}, flagged: [], notYet: 10000, totals: 0, basis: 'billtap' });
    expect(view.overlays).toContainEqual(expect.objectContaining({ paymentId: 'pay-1', status: 'failed', failedOn: '2026-10-20' }));
  });

  it('[S-50][C4a] B: a failed $60.00 settling payment with a $40.00 email payment: $60.00 due', () => {
    const state = world({ host: [host(6000)], overlays: [failed()], emails: [emailPayment('att-1', 4000, '2026-10-12')] });
    expectFigures(evaluate(state, O1).combined, {
      owed: 10000, rem: 6000, settled: false, counted: { 'att-1': 4000 }, flagged: [], notYet: 6000, totals: 4000, basis: 'billtap',
    });
  });

  it('[S-50][C4a] C: a flagged settling payment: $100.00 due', () => {
    const state = world({ host: [host(10000)], cycles: [cycleState(O1, { openRedacted: { paymentsToCheck: ['pay-1'] } })] });
    expectFigures(evaluate(state, O1).combined, {
      owed: 10000, rem: 10000, settled: false, counted: {}, flagged: ['pay-1'], notYet: 10000, totals: 0, basis: 'billtap',
    });
  });
});

describe('[logic] S-51 an expected amount outranks BillTap\'s settle (DD-38)', () => {
  const host = () => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 6000, '2026-10-10', 'settled')],
  })]);
  const run = (cs: CycleState) => evaluate(world({ host: [host()], cycles: [cs] }), O1).combined;

  it('[S-51][DD-38] A: a $100.00 statement: $40.00 due although BillTap shows it settled', () => {
    expectFigures(run(cycleState(O1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-1' } })), {
      owed: 10000, rem: 4000, settled: false, counted: { 'pay-1': 6000 }, notYet: 4000, totals: 6000, basis: 'expected',
    });
  });

  it('[S-51][DD-38] B: a $60.00 statement: $0.00', () => {
    expectFigures(run(cycleState(O1, { expected: { amountCents: 6000, basis: 'statement', decisionId: 'd-1' } })), {
      owed: 6000, rem: 0, settled: true, counted: { 'pay-1': 6000 }, notYet: 0, totals: 6000, basis: 'expected',
    });
  });

  it('[S-51][DD-38] C: a $90.00 settled amount wins over the $100.00 statement: $30.00 due', () => {
    expectFigures(run(cycleState(O1, {
      settledAmount: { amountCents: 9000, basis: 'user', decisionId: 'd-2', replacedCents: 10000 },
      expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-1' },
    })), { owed: 9000, rem: 3000, settled: false, counted: { 'pay-1': 6000 }, notYet: 3000, totals: 6000, basis: 'expected' });
  });

  it('[S-51][DD-38] D: a $50.00 minimum due paid $60.00: floored at $0.00', () => {
    expectFigures(run(cycleState(O1, { expected: { amountCents: 5000, basis: 'minimum_due', decisionId: 'd-1' } })), {
      owed: 5000, rem: 0, settled: true, counted: { 'pay-1': 6000 }, notYet: 0, totals: 6000, basis: 'expected',
    });
  });

  it('[S-51][DD-38] E: closed nothing_due owes $0.00, settled', () => {
    const state = world({
      host: [hostBill([occurrence(O1, { owedCents: 10000, remainingCents: 10000, state: 'settled', payments: [] })])],
      cycles: [cycleState(O1, { closedBy: 'nothing_due' })],
    });
    expectFigures(evaluate(state, O1).combined, { owed: 0, rem: 0, settled: true, counted: {}, totals: 0, basis: 'closed' });
  });
});

describe('[logic] S-52 the settle table rows "nothing below" and "overlay confirms / link merges": P still settles', () => {
  const host = () => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 6000, '2026-10-10', 'settled')],
  })]);
  const common = { owed: 10000, settled: true, flagged: [], notYet: 0, basis: 'billtap' as const };

  it('[S-52][C4a] R1a: nothing else: $0.00', () => {
    expectFigures(evaluate(world({ host: [host()] }), O1).combined, { ...common, rem: 0, counted: { 'pay-1': 6000 }, totals: 6000 });
  });

  it('[S-52][C4a] R1b: a later $10.00 email payment, unchanged: $0.00', () => {
    const state = world({ host: [host()], emails: [emailPayment('att-1', 1000, '2026-10-20')] });
    expectFigures(evaluate(state, O1).combined, { ...common, rem: 0, counted: { 'pay-1': 6000, 'att-1': 1000 }, totals: 7000 });
  });

  it('[S-52][C4a] R2a: an overlay confirming P at the same amount: $0.00', () => {
    const state = world({ host: [host()], overlays: [overlay('ov-1', 'pay-1', { amountCents: 6000, effectiveDate: '2026-10-10', status: 'confirmed' })] });
    expectFigures(evaluate(state, O1).combined, { ...common, rem: 0, counted: { 'pay-1': 6000 }, totals: 6000 });
  });

  it('[S-52][C4a][DD-30] R2b: a link merging an email payment into P: $0.00', () => {
    const state = world({
      host: [host()],
      emails: [emailPayment('att-1', 6000, '2026-10-11', { linkedPaymentId: 'pay-1' }, { mergedAt: '2026-10-12T09:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-1', { status: 'confirmed' })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, rem: 0, counted: { 'pay-1': 6000 }, totals: 6000 });
  });
});

describe('[logic] S-53 the settle table row "P failed or was returned"', () => {
  const host = () => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 4000, '2026-10-10', 'settled')],
  })]);
  const att1 = () => emailPayment('att-1', 6000, '2026-10-05');
  const failedAtt2 = () => emailPayment('att-2', 4000, '2026-10-11', { lifecycle: 'failed', endedOn: '2026-10-20', linkedPaymentId: 'pay-1' },
    { reversedAt: endedAt('2026-10-20'), mergedAt: '2026-10-12T09:00:00.000Z' });
  const failedOverlay = () => overlay('ov-1', 'pay-1', { status: 'failed', failedOn: '2026-10-20' });
  const reopened = { owed: 10000, rem: 4000, settled: false, counted: { 'att-1': 6000 }, notYet: 4000, totals: 6000, basis: 'billtap' as const };

  it('[S-53][C4a] control: the earlier email payment counts in full, P settles: $0.00', () => {
    expectFigures(evaluate(world({ host: [host()], emails: [att1()] }), O1).combined, {
      owed: 10000, rem: 0, counted: { 'pay-1': 4000, 'att-1': 6000 }, flagged: [], notYet: 0, totals: 10000, basis: 'billtap',
    });
  });

  it('[S-53][C4a] A: a failed overlay on P: $40.00 due', () => {
    const state = world({ host: [host()], emails: [att1()], overlays: [failedOverlay()] });
    expectFigures(evaluate(state, O1).combined, { ...reopened, flagged: [] });
  });

  it('[S-53][C4a][DD-30] B: its linked pair failed and the failed overlay written: $40.00 due', () => {
    const state = world({ host: [host()], emails: [att1(), failedAtt2()], overlays: [failedOverlay()] });
    expectFigures(evaluate(state, O1).combined, { ...reopened, flagged: [] });
  });

  it('[S-53][C4a][DD-30] C: its linked pair failed, no overlay yet: $40.00 due', () => {
    const state = world({ host: [host()], emails: [att1(), failedAtt2()] });
    expectFigures(evaluate(state, O1).combined, { ...reopened, flagged: [] });
  });

  it('[S-53][C4a] D: P flagged: $40.00 due', () => {
    const state = world({ host: [host()], emails: [att1()], cycles: [cycleState(O1, { openRedacted: { paymentsToCheck: ['pay-1'] } })] });
    expectFigures(evaluate(state, O1).combined, { ...reopened, flagged: ['pay-1'] });
  });
});

// ---------------------------------------------------------------------------------------------
// S-54 to S-57: the settle table's rows 5 and 6 and its closing rule

const P40 = () => hostBill([occurrence(O1, {
  owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 4000, '2026-10-10', 'settled')],
})]);

describe('[logic] S-54 settle table row 5: $60 email, $40 BillTap default intent, $60 returned or undone', () => {
  const reopened = {
    owed: 10000, rem: 6000, settled: false, counted: { 'pay-1': 4000 }, flagged: [], notYet: 6000, totals: 4000, basis: 'billtap' as const,
  };

  it('[S-54][C4a] control: the $60.00 counts in full, P settles: $0.00', () => {
    expectFigures(evaluate(world({ host: [P40()], emails: [emailPayment('att-1', 6000, '2026-10-05')] }), O1).combined, {
      rem: 0, settled: true, totals: 10000,
    });
  });

  it('[S-54][C4a] A: the $60.00 returned: $60.00 due; att-1 shown failed, endedOn Oct 20', () => {
    const state = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'failed', endedOn: '2026-10-20' }, { reversedAt: endedAt('2026-10-20') })],
    });
    const { view, combined } = evaluate(state, O1);
    expectFigures(combined, reopened);
    expect(view.emailPayments.find((r) => r.ref === 'att-1')).toMatchObject({ status: 'failed', endedOn: '2026-10-20' });
  });

  for (const withdrawnBy of ['undo', 'remove'] as const) {
    it(`[S-54][C4a] ${withdrawnBy === 'undo' ? 'B' : 'B2'}: the $60.00 withdrawn by ${withdrawnBy}: $60.00 due; listed in withdrawnPayments`, () => {
      const state = world({
        host: [P40()],
        emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'withdrawn', withdrawnBy }, { reversedAt: '2026-10-20T12:00:00.000Z' })],
      });
      const { view, combined } = evaluate(state, O1);
      expectFigures(combined, reopened);
      expect(view.withdrawnPayments).toEqual([{ ref: 'att-1', amountCents: 6000, effectiveDate: '2026-10-05', withdrawnBy }]);
    });
  }

  it('[S-54][C4a] D: the $60.00 dated P\'s own day, returned: $60.00 due', () => {
    const state = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-10', { lifecycle: 'failed', endedOn: '2026-10-20' }, { reversedAt: endedAt('2026-10-20') })],
    });
    expectFigures(evaluate(state, O1).combined, reopened);
  });

  it('[S-54][C4a] undo and return give the same figure', () => {
    const returned = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'failed', endedOn: '2026-10-20' }, { reversedAt: endedAt('2026-10-20') })],
    });
    const undone = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'withdrawn', withdrawnBy: 'undo' }, { reversedAt: '2026-10-20T12:00:00.000Z' })],
    });
    expect(evaluate(undone, O1).combined.remainingCents).toBe(evaluate(returned, O1).combined.remainingCents);
  });
});

describe('[logic] S-55 settle table row 5, other kinds: cancelled, displaced, reduced', () => {
  const common = { owed: 10000, flagged: [], basis: 'billtap' as const };

  it('[S-55][C4a] A: an earlier $60.00 cancelled: $60.00 due', () => {
    const state = world({
      host: [P40Open()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'cancelled', endedOn: '2026-10-20' }, { reversedAt: endedAt('2026-10-20') })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, rem: 6000, settled: false, counted: { 'pay-1': 4000 }, notYet: 6000, totals: 4000 });
  });

  it('[S-55][C4a][DD-09] B: an earlier $60.00 displaced to needsPlacing: $60.00 due; no row for it', () => {
    const state = world({
      host: [P40Open()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', {}, { occurrence: 'bill-A@2026-10-08', suspendedAt: '2026-10-06T08:00:00.000Z' })],
    });
    const { view, combined } = evaluate(state, O1);
    expect(view.needsPlacing).toEqual([{ ref: 'att-1', amountCents: 6000, paidOn: '2026-10-05', source: 'reported' }]);
    expect(view.emailPayments.find((r) => r.ref === 'att-1')).toBeUndefined();
    expectFigures(combined, { ...common, rem: 6000, settled: false, counted: { 'pay-1': 4000 }, notYet: 6000, totals: 4000 });
  });

  it('[S-55][C4a] C: an earlier BillTap payment reduced by an Update: $20.00 due', () => {
    const state = world({
      host: [P40Open([pay('pay-0', 6000, '2026-10-05', 'partial')])],
      overlays: [overlay('ov-1', 'pay-0', { amountCents: 4000, status: 'confirmed' })],
    });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 2000, settled: false, counted: { 'pay-0': 4000, 'pay-1': 4000 }, notYet: 2000, totals: 8000,
    });
  });

  it('[S-55][C4a] C2: an earlier BillTap payment raised: $0.00 under either reading of OP-4', () => {
    const state = world({
      host: [P40Open([pay('pay-0', 6000, '2026-10-05', 'partial')])],
      overlays: [overlay('ov-1', 'pay-0', { amountCents: 7000, status: 'confirmed' })],
    });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 0, settled: true, counted: { 'pay-0': 7000, 'pay-1': 4000 }, notYet: 0, totals: 11000,
    });
  });
});

/** S-55's O1: the inputs give no host state, so FIXTURES-B's standard `open` (rem 0 as given). */
function P40Open(before: ReturnType<typeof pay>[] = []) {
  return hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, payments: [...before, pay('pay-1', 4000, '2026-10-10', 'settled')],
  })]);
}

describe('[logic] S-56 settle table row 6: a payment dated after P changed', () => {
  const host = (extra: ReturnType<typeof pay>[] = []) => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: 0, state: 'settled', payments: [pay('pay-1', 6000, '2026-10-05', 'settled'), ...extra],
  })]);
  const common = { owed: 10000, rem: 0, settled: true, flagged: [], notYet: 0, basis: 'billtap' as const };

  it('[S-56][C4a] A: a later email payment failed: $0.00', () => {
    const state = world({
      host: [host()],
      emails: [emailPayment('att-1', 4000, '2026-10-12', { lifecycle: 'failed', endedOn: '2026-10-20' }, { reversedAt: endedAt('2026-10-20') })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, counted: { 'pay-1': 6000 }, totals: 6000 });
  });

  it('[S-56][C4a] B: a later BillTap payment failed: $0.00', () => {
    const state = world({
      host: [host([pay('pay-2', 4000, '2026-10-12', 'partial')])],
      overlays: [overlay('ov-1', 'pay-2', { status: 'failed', failedOn: '2026-10-20' })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, counted: { 'pay-1': 6000 }, totals: 6000 });
  });

  it('[S-56][C4a] C: a later email payment undone: $0.00', () => {
    const state = world({
      host: [host()],
      emails: [emailPayment('att-1', 4000, '2026-10-12', { lifecycle: 'withdrawn', withdrawnBy: 'undo' }, { reversedAt: '2026-10-20T12:00:00.000Z' })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, counted: { 'pay-1': 6000 }, totals: 6000 });
  });

  it('[S-56][C4a] D: a later BillTap payment reduced to $10.00: $0.00', () => {
    const state = world({
      host: [host([pay('pay-2', 4000, '2026-10-12', 'partial')])],
      overlays: [overlay('ov-1', 'pay-2', { amountCents: 1000, status: 'confirmed' })],
    });
    expectFigures(evaluate(state, O1).combined, { ...common, counted: { 'pay-1': 6000, 'pay-2': 1000 }, totals: 7000 });
  });

  it('[S-56][C4a] E: control, a later email payment accepted: $0.00', () => {
    const state = world({ host: [host()], emails: [emailPayment('att-1', 4000, '2026-10-12')] });
    expectFigures(evaluate(state, O1).combined, { ...common, counted: { 'pay-1': 6000, 'att-1': 4000 }, totals: 10000 });
  });
});

describe('[logic] S-57 C4a\'s closing rule: an earlier payment that had already stopped counting ends P\'s settle', () => {
  it('[S-57][C4a] A: a $60.00 dated before P, failed before P was entered: $60.00 due', () => {
    const state = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-05', { lifecycle: 'failed', endedOn: '2026-10-08' }, { reversedAt: endedAt('2026-10-08') })],
    });
    expectFigures(evaluate(state, O1).combined, {
      owed: 10000, rem: 6000, settled: false, counted: { 'pay-1': 4000 }, flagged: [], notYet: 6000, totals: 4000, basis: 'billtap',
    });
  });

  it('[S-57][C4a] B: control, the failed payment dated after P: $0.00', () => {
    const state = world({
      host: [P40()],
      emails: [emailPayment('att-1', 6000, '2026-10-12', { lifecycle: 'failed', endedOn: '2026-10-14' }, { reversedAt: endedAt('2026-10-14') })],
    });
    expectFigures(evaluate(state, O1).combined, { rem: 0, settled: true, counted: { 'pay-1': 4000 }, notYet: 0, totals: 4000 });
  });
});

// ---------------------------------------------------------------------------------------------
// S-58: DD-30 in combineCycle

describe('[logic] S-58 DD-30: a linked pair counts once, with and without the link', () => {
  const host = (pay1Cents: number) => hostBill([occurrence(O1, {
    owedCents: 15000, remainingCents: 15000 - pay1Cents, payments: [pay('pay-1', pay1Cents, '2026-10-10', 'partial')],
  })]);
  const common = { owed: 15000, flagged: [], basis: 'billtap' as const };

  function linked(): EngineState {
    return world({
      host: [host(7500)],
      emails: [emailPayment('att-1', 7500, '2026-10-11', { linkedPaymentId: 'pay-1' }, { mergedAt: '2026-10-12T09:00:00.000Z' })],
      overlays: [overlay('ov-1', 'pay-1', { status: 'confirmed' })],
    });
  }
  const unlinked = () => world({ host: [host(7500)], emails: [emailPayment('att-1', 7500, '2026-10-11')] });

  it('[S-58][DD-30] A: the link recorded: the linked email payment counts nothing: $75.00 due', () => {
    expectFigures(evaluate(linked(), O1).combined, { ...common, rem: 7500, settled: false, counted: { 'pay-1': 7500 }, notYet: 7500, totals: 7500 });
  });

  it('[S-58][DD-30] B: no link yet: the pair counts once, as the BillTap one: $75.00 due', () => {
    expectFigures(evaluate(unlinked(), O1).combined, { ...common, rem: 7500, settled: false, counted: { 'pay-1': 7500 }, notYet: 7500, totals: 7500 });
  });

  it('[S-58][DD-30] A and B give identical outputs', () => {
    expect(evaluate(unlinked(), O1).combined).toEqual(evaluate(linked(), O1).combined);
  });

  it('[S-58][DD-30] C: amounts differ, no pair: $5.00 due', () => {
    const state = world({ host: [host(7500)], emails: [emailPayment('att-1', 7000, '2026-10-11')] });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 500, settled: false, counted: { 'pay-1': 7500, 'att-1': 7000 }, notYet: 500, totals: 14500,
    });
  });

  it('[S-58][DD-30] D: 6 days apart, no pair: $0.00', () => {
    const state = world({ host: [host(7500)], emails: [emailPayment('att-1', 7500, '2026-10-16')] });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 0, settled: true, counted: { 'pay-1': 7500, 'att-1': 7500 }, notYet: 0, totals: 15000,
    });
  });

  // E (exactly 5 days apart) is not asserted: pin removed at Review B.

  it('[S-58][DD-30][DD-34] F: a pair DD-34 excludes: both count: $0.00', () => {
    const state = world({
      host: [host(7500)],
      emails: [emailPayment('att-1', 7500, '2026-10-11')],
      pending: [pendingPayment('op-1', {
        amountCents: 7500, paidOn: '2026-10-10', countedEmailPayments: ['att-1'], state: 'recorded', settlementIntent: 'partial',
        result: { paymentId: 'pay-1' },
      })],
    });
    const { view, combined } = evaluate(state, O1);
    expect(view.manualPayments).toEqual([{ paymentId: 'pay-1', notLinkableTo: ['att-1'] }]);
    expectFigures(combined, { ...common, rem: 0, settled: true, counted: { 'pay-1': 7500, 'att-1': 7500 }, notYet: 0, totals: 15000 });
  });

  it('[S-58][DD-30] G: greedy pairing takes the earliest email payment: $50.00 due', () => {
    const state = world({
      host: [host(5000)],
      emails: [emailPayment('att-1', 5000, '2026-10-09'), emailPayment('att-2', 5000, '2026-10-12')],
    });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 5000, settled: false, counted: { 'pay-1': 5000, 'att-2': 5000 }, notYet: 5000, totals: 10000,
    });
  });

  it('[S-58][DD-30] H: greedy pairing, a tie on date broken by ID: $50.00 due', () => {
    const state = world({
      host: [host(5000)],
      emails: [emailPayment('att-2', 5000, '2026-10-11'), emailPayment('att-1', 5000, '2026-10-11')],
    });
    expectFigures(evaluate(state, O1).combined, {
      ...common, rem: 5000, settled: false, counted: { 'pay-1': 5000, 'att-2': 5000 }, notYet: 5000, totals: 10000,
    });
  });
});

// ---------------------------------------------------------------------------------------------
// S-59: CYC-21

describe('[logic] S-59 CYC-21: the settled amount against BillTap\'s estimate refresh', () => {
  type Route = 'E' | 'B';
  const remaining: Record<Route, { before: number; after: number }> = { E: { before: 10000, after: 10500 }, B: { before: 1000, after: 1500 } };
  const hostFor = (route: Route, refresh: 'before' | 'after') => hostBill([occurrence(O1, {
    owedCents: refresh === 'before' ? 10000 : 10500, remainingCents: remaining[route][refresh],
    payments: route === 'B' ? [pay('pay-1', 9000, '2026-10-06', 'partial')] : [],
  })]);
  const stateW = (): CycleState => cycleState(O1, { settledAmount: { amountCents: 9000, basis: 'user', decisionId: 'd-1', replacedCents: 10000 } });
  const stateS = (): CycleState => cycleState(O1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-2' } });
  const run = (route: Route, refresh: 'before' | 'after', cs: CycleState) => evaluate(world({
    host: [hostFor(route, refresh)], cycles: [cs], emails: route === 'E' ? [emailPayment('att-1', 9000, '2026-10-06')] : [],
  }), O1).combined;

  for (const route of ['E', 'B'] as const) {
    const counted = route === 'E' ? { 'att-1': 9000 } : { 'pay-1': 9000 };
    for (const refresh of ['before', 'after'] as const) {
      it(`[S-59][CYC-21] route ${route}, "That was the whole bill", host row ${refresh} the refresh: nothing due, one $90.00 payment`, () => {
        expectFigures(run(route, refresh, stateW()), {
          owed: 9000, rem: 0, settled: true, counted, flagged: [], notYet: 0, totals: 9000, basis: 'expected',
        });
      });
      it(`[S-59][CYC-21] route ${route}, a verified $100.00 statement, host row ${refresh} the refresh: $10.00 due`, () => {
        expectFigures(run(route, refresh, stateS()), {
          owed: 10000, rem: 1000, settled: false, counted, flagged: [], notYet: 1000, totals: 9000, basis: 'expected',
        });
      });
    }
  }

  it('[S-59][CYC-21] evaluating the view writes nothing: the settled amount keeps d-1 and replacedCents 10000', () => {
    const cs = stateW();
    const snapshot = JSON.parse(JSON.stringify(cs)) as unknown;
    run('E', 'after', cs);
    run('B', 'after', cs);
    expect(cs).toEqual(snapshot);
    expect(cs.settledAmount).toEqual({ amountCents: 9000, basis: 'user', decisionId: 'd-1', replacedCents: 10000 });
  });
});

// ---------------------------------------------------------------------------------------------
// S-65, S-66: cycle facts from records (`cycleFacts`, then `combineFacts`)

describe('[logic] S-65 cycle facts from records: rows, withdrawn, needsPlacing, linked, scheduled', () => {
  const O2 = 'bill-A@2026-11-15';
  const O3 = 'bill-A@2026-10-08';
  function records(): EngineState {
    return world({
      host: [hostBill([
        occurrence(O1, { owedCents: 10000, remainingCents: 6000, payments: [pay('pay-9', 4000, '2026-10-10', 'partial')] }),
        occurrence(O2, { owedCents: 10000, remainingCents: 10000 }),
      ])],
      attempts: [
        attempt('att-1', 5000, '2026-10-05'),
        attempt('att-2', 3000, '2026-10-08', { lifecycle: 'failed', endedOn: '2026-10-12' }),
        attempt('att-3', 2000, '2026-10-06', { source: 'scheduled', lifecycle: 'cancelled', endedOn: '2026-10-09' }),
        attempt('att-4', 1500, '2026-10-07', { lifecycle: 'withdrawn', withdrawnBy: 'undo' }),
        attempt('att-5', 6000, '2026-10-02'),
        attempt('att-6', 4000, '2026-10-10', { linkedPaymentId: 'pay-9' }),
        attempt('att-7', 2500, '2026-10-20', { source: 'scheduled', lifecycle: 'scheduled' }),
        attempt('att-8', 1000, '2026-10-25', { source: 'scheduled', lifecycle: 'scheduled' }),
      ],
      allocations: [
        { id: 'al-1a', billId: 'bill-A', attemptId: 'att-1', occurrence: O1, amountCents: 3000 },
        { id: 'al-1b', billId: 'bill-A', attemptId: 'att-1', occurrence: O2, amountCents: 2000 },
        { id: 'al-2', billId: 'bill-A', attemptId: 'att-2', occurrence: O1, amountCents: 3000, reversedAt: '2026-10-12T10:00:00.000Z' },
        { id: 'al-3', billId: 'bill-A', attemptId: 'att-3', occurrence: O1, amountCents: 2000, reversedAt: '2026-10-09T10:00:00.000Z' },
        { id: 'al-4', billId: 'bill-A', attemptId: 'att-4', occurrence: O1, amountCents: 1500, reversedAt: '2026-10-14T10:00:00.000Z' },
        { id: 'al-5', billId: 'bill-A', attemptId: 'att-5', occurrence: O3, amountCents: 6000, suspendedAt: '2026-10-06T08:00:00.000Z' },
        { id: 'al-6', billId: 'bill-A', attemptId: 'att-6', occurrence: O1, amountCents: 4000, mergedAt: '2026-10-11T09:00:00.000Z' },
        { id: 'al-7', billId: 'bill-A', attemptId: 'att-7', occurrence: O1, amountCents: 2500 },
        { id: 'al-8', billId: 'bill-A', attemptId: 'att-8', occurrence: O1, amountCents: 1000 },
      ],
    });
  }

  it('[S-65][C7] O1\'s rows: att-1 at its allocation, att-2 failed, att-6 linked; no withdrawn, suspended or scheduled rows', () => {
    const f = cycleFacts(O1, records());
    // att-3 (source scheduled, cancelled before acceptance) as a row is not asserted: pin removed at Review B.
    const rows = f.emailPayments.filter((r) => r.ref !== 'att-3').slice().sort((a, b) => (a.ref < b.ref ? -1 : 1));
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ ref: 'att-1', amountCents: 3000, paidOn: '2026-10-05', status: 'accepted' });
    expect(rows[0]?.linkedTo).toBeUndefined();
    expect(rows[1]).toMatchObject({ ref: 'att-2', amountCents: 3000, paidOn: '2026-10-08', status: 'failed', endedOn: '2026-10-12' });
    expect(rows[1]?.linkedTo).toBeUndefined();
    expect(rows[2]).toMatchObject({ ref: 'att-6', amountCents: 4000, paidOn: '2026-10-10', status: 'accepted', linkedTo: 'pay-9' });
  });

  it('[S-65][C7] O1: withdrawnPayments, needsPlacing and scheduled', () => {
    const f = cycleFacts(O1, records());
    expect(f.withdrawnPayments).toEqual([{ ref: 'att-4', amountCents: 1500, effectiveDate: '2026-10-07', withdrawnBy: 'undo' }]);
    expect(f.needsPlacing).toEqual([{ ref: 'att-5', amountCents: 6000, paidOn: '2026-10-02', source: 'reported' }]);
    expect(f.scheduled).toEqual({ amountCents: 3500, on: '2026-10-25' });
    expect(f.expected).toBeUndefined();
    expect(f.balanceAsOf).toBeUndefined();
    expect(f.closed).toBeUndefined();
    expect(f.toCheck).toEqual([]);
    expect(f.manualPayments ?? []).toEqual([]);
  });

  it('[S-65][C7] O1 combined: $30.00 due, counted pay-9 and att-1 at $30.00', () => {
    const state = records();
    expectFigures(combineFacts(hostOccurrenceOf(state, O1), cycleFacts(O1, state)), {
      owed: 10000, rem: 3000, settled: false, counted: { 'pay-9': 4000, 'att-1': 3000 }, flagged: [], notYet: 0, totals: 7000, basis: 'billtap',
    });
  });

  it('[S-65][C7] O2: att-1\'s $20.00 row, att-5 to place, nothing scheduled; combined $80.00 due', () => {
    const state = records();
    const f = cycleFacts(O2, state);
    expect(f.emailPayments).toHaveLength(1);
    expect(f.emailPayments[0]).toMatchObject({ ref: 'att-1', amountCents: 2000, paidOn: '2026-10-05', status: 'accepted' });
    expect(f.needsPlacing).toEqual([{ ref: 'att-5', amountCents: 6000, paidOn: '2026-10-02', source: 'reported' }]);
    expect(f.scheduled).toBeUndefined();
    expectFigures(combineFacts(hostOccurrenceOf(state, O2), f), {
      owed: 10000, rem: 8000, counted: { 'att-1': 2000 }, notYet: 8000, totals: 2000, basis: 'billtap',
    });
  });

  it('[S-65][C7] a payment\'s rows across occurrences never sum above its amount', () => {
    const state = records();
    const sum = [O1, O2].flatMap((k) => cycleFacts(k, state).emailPayments).filter((r) => r.ref === 'att-1').reduce((s, r) => s + r.amountCents, 0);
    expect(sum).toBe(5000);
  });
});

describe('[logic] S-66 cycle facts from records: expected, balanceAsOf, closed, toCheck, manualPayments, DD-46', () => {
  const host = (o: { remainingCents?: number; payments?: ReturnType<typeof pay>[] } = {}) => hostBill([occurrence(O1, {
    owedCents: 10000, remainingCents: o.remainingCents ?? 10000, payments: o.payments ?? [],
  })]);
  const facts = (state: EngineState) => {
    const f = cycleFacts(O1, state);
    return { f, c: combineFacts(hostOccurrenceOf(state, O1), f) };
  };
  const none = { counted: {}, flagged: [], totals: 0 };

  it('[S-66] 1: a settled amount wins over expected, basis user read as whole_bill: $90.00 due', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, {
      settledAmount: { amountCents: 9000, basis: 'user', decisionId: 'd-2', replacedCents: 10000 },
      expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-1' },
    })] }));
    expect(f.expected).toEqual({ amountCents: 9000, basis: 'whole_bill' });
    expectFigures(c, { owed: 9000, rem: 9000, settled: false, ...none, basis: 'expected' });
  });

  it('[S-66] 2: expected only: $80.00 due', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, { expected: { amountCents: 8000, basis: 'statement', decisionId: 'd-1' } })] }));
    expect(f.expected).toEqual({ amountCents: 8000, basis: 'statement' });
    expectFigures(c, { owed: 8000, rem: 8000, settled: false, ...none, basis: 'expected' });
  });

  it('[S-66] 3: closed nothing_due owes $0.00', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, { closedBy: 'nothing_due' })] }));
    expect(f.closed).toEqual({ reason: 'nothing_due' });
    expectFigures(c, { owed: 0, rem: 0, settled: true, ...none, basis: 'closed' });
  });

  it('[S-66] 4: closedRedacted reads details_removed and owes $0.00', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, { closedRedacted: true })] }));
    expect(f.closed).toEqual({ reason: 'details_removed' });
    expectFigures(c, { owed: 0, rem: 0, settled: true, ...none, basis: 'closed' });
  });

  it('[S-66][EX-34] 5: toCheck equals paymentsToCheck; the flagged payment counts nothing: $100.00 due', () => {
    const { f, c } = facts(world({
      host: [host({ remainingCents: 5000, payments: [pay('pay-2', 5000, '2026-10-05', 'partial')] })],
      cycles: [cycleState(O1, { openRedacted: { paymentsToCheck: ['pay-2'] } })],
    }));
    expect(f.toCheck).toEqual(['pay-2']);
    expectFigures(c, { owed: 10000, rem: 10000, settled: false, counted: {}, flagged: ['pay-2'], totals: 0, basis: 'billtap' });
  });

  it('[S-66] 6: balanceAsOf from the assertion: $20.00 due', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, {
      balanceAssertion: { amountCents: 2000, statementDate: '2026-11-01', decisionId: null },
    })] }));
    expect(f.balanceAsOf).toEqual({ amountCents: 2000, asOf: '2026-11-01' });
    expectFigures(c, { owed: 10000, rem: 2000, settled: false, ...none, basis: 'balance' });
  });

  it('[S-66][DD-34] 7: a recorded manual payment carries countedEmailPayments as notLinkableTo: $20.00 due', () => {
    const { f, c } = facts(world({
      host: [host({ remainingCents: 7000, payments: [pay('pay-5', 3000, '2026-10-12', 'partial')] })],
      emails: [emailPayment('att-1', 5000, '2026-10-05')],
      pending: [pendingPayment('op-1', {
        amountCents: 3000, amountSource: 'user', countedEmailPayments: ['att-1'], paidOn: '2026-10-12', settlementIntent: 'partial',
        state: 'recorded', result: { paymentId: 'pay-5' },
      })],
    }));
    expect(f.manualPayments).toEqual([{ paymentId: 'pay-5', notLinkableTo: ['att-1'] }]);
    expectFigures(c, { owed: 10000, rem: 2000, settled: false, counted: { 'pay-5': 3000, 'att-1': 5000 }, flagged: [], totals: 8000, basis: 'billtap' });
  });

  it('[S-66][DD-34] 8: a pending payment still saving has no manualPayments entry: $50.00 due', () => {
    const { f, c } = facts(world({
      host: [host()],
      emails: [emailPayment('att-1', 5000, '2026-10-05')],
      pending: [pendingPayment('op-2', {
        amountCents: 3000, amountSource: 'user', countedEmailPayments: ['att-1'], paidOn: '2026-10-12', settlementIntent: 'partial',
        state: 'saving',
      })],
    }));
    expect(f.manualPayments ?? []).toEqual([]);
    expectFigures(c, { owed: 10000, rem: 5000, settled: false, counted: { 'att-1': 5000 }, flagged: [], totals: 5000, basis: 'billtap' });
  });

  it('[S-66][DD-46][EX-37] 9: the manual $10.00 counts and never pairs: $0.00, settled', () => {
    const { f, c } = facts(world({
      host: [host({ remainingCents: 0, payments: [pay('pay-1', 10000, '2026-10-10', 'settled')] })],
      emails: [
        emailPayment('att-1', 9000, '2026-10-10', { linkedPaymentId: 'pay-1' }, { mergedAt: '2026-10-21T12:00:00.000Z' }),
        emailPayment('att-2', 1000, '2026-10-21', { source: 'manual' }),
      ],
      overlays: [overlay('ov-1', 'pay-1', { amountCents: 9000, status: 'confirmed' })],
    }));
    expect(f.emailPayments.find((r) => r.ref === 'att-2')).toMatchObject({ source: 'manual', status: 'accepted' });
    expectFigures(c, { owed: 10000, rem: 0, settled: true, counted: { 'pay-1': 9000, 'att-2': 1000 }, flagged: [], totals: 10000, basis: 'billtap' });
  });

  it('[S-66] 10: a settled amount assumed_from_range keeps that basis: $90.00 due', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, {
      settledAmount: { amountCents: 9000, basis: 'assumed_from_range', decisionId: 'd-3', replacedCents: 10000 },
    })] }));
    expect(f.expected).toEqual({ amountCents: 9000, basis: 'assumed_from_range' });
    expectFigures(c, { owed: 9000, rem: 9000, settled: false, ...none, basis: 'expected' });
  });

  it('[S-66] 11: closedRedacted wins over closedBy skipped: details_removed, $0.00', () => {
    const { f, c } = facts(world({ host: [host()], cycles: [cycleState(O1, { closedBy: 'skipped', closedRedacted: true })] }));
    expect(f.closed).toEqual({ reason: 'details_removed' });
    expectFigures(c, { owed: 0, rem: 0, settled: true, ...none, basis: 'closed' });
  });
});
