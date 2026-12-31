// Regression tests for code review cycle 10 (build/S3-REVIEW.md; S3 notes, A24). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { Overlay } from '../../records/records';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import { at, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, verified } from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function remaining(s: EngineState, key: string): number {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s)).remainingCents;
}

describe('[logic] code review cycle 10: a corrected entry that failed', () => {
  const NOV15 = 'bill-A@2026-11-15';
  const corrected: Overlay = { id: 'ov-1', billId: 'bill-A', paymentId: 'p-1', evidenceIds: [], amountCents: 9500, status: 'confirmed', decisionId: 'dec-0' };

  it('[03 "Failed and cancelled are final"] a second notice of its failure is kept as evidence, with no new alert', () => {
    const first = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 9500, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-11-10' }] })] })],
      bindings: [binding()], cycles: [cycle(NOV15)], overlays: [corrected],
      verdict: verified(at('2026-11-14')), now: at('2026-11-14'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(9500, 'paid')], '2026-11-14')]))],
    });
    const s = after(first, run(first));
    const second: DecideInput = { ...first, ...s, events: [ev(0, interp('bnd-A1', [claim('failed', [loc(9500, 'paid')], '2026-11-15')]))] };
    const p = only(run(second));
    expect(p.outcome).toBe('ignore');
    expect(p.effects.some((e) => e.event === 'payment_failed')).toBe(false);
  });

  it('[03 "Balance as of the statement": "a return dated after the statement adds its amount back"] the amount added back is the payment as the user corrected it', () => {
    const host = occ('bill-A', '2026-11-15', { owed: 9500, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-11-10' }] });
    const r = combineFacts(host, {
      emailPayments: [], toCheck: [], revision: 1, amountKind: 'fixed', figuresShown: [], balanceAsOf: { amountCents: 0, asOf: '2026-11-12' },
      overlays: [{ paymentId: 'p-1', status: 'confirmed', amountCents: 9500 }, { paymentId: 'p-1', status: 'failed', failedOn: '2026-11-14' }],
    });
    expect(r.remainingCents).toBe(9500);
  });
});

describe('[logic] code review cycle 10: an older past-due statement read after a newer one', () => {
  const SEP7 = 'bill-A@2026-09-07';
  const OCT7 = 'bill-A@2026-10-07';
  const older = (sep: ReturnType<typeof cycle>): DecideInput => input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-09-07', 10000), openOcc('bill-A', '2026-10-07', 10000)] })],
    bindings: [binding()], cycles: [sep, cycle(OCT7)], verdict: verified(at('2026-10-25')), now: at('2026-10-25'),
    events: [ev(0, interp('bnd-A1', [claim('statement', [loc(10000, 'due')], '2026-09-20'), claim('past_due', [loc(10000, 'past_due')], '2026-09-20')]))],
  });

  it('[03 Old open cycles: "a later past-due statement reopens it"] it never reopens a cycle a newer statement settled', () => {
    const i = older(cycle(SEP7, { closedBy: 'settled_per_statement', closedAsOf: '2026-10-20' }));
    const ps = run(i);
    expect(ps.map((p) => p.outcome)).not.toContain('reopen');
    expect(ps.flatMap(kinds)).not.toContain('clear_closure');
    expect(remaining(after(i, ps), SEP7)).toBe(0);
  });

  it('[03 "A newer statement replaces the assertion"] it never replaces a newer statement\'s balance', () => {
    const i = older(cycle(SEP7, { balanceAssertion: { amountCents: 2500, statementDate: '2026-10-20', decisionId: null } }));
    const ps = run(i);
    expect(ps.flatMap(kinds)).not.toContain('set_balance_assertion');
    expect(remaining(after(i, ps), SEP7)).toBe(2500);
  });
});
