// Regression tests for code review cycle 2 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, gen, input, interp, kinds, loc, occ, only, openOcc, run, verified,
} from './fixturesA';

const OCT = 'bill-A@2026-10-07';
const SEP = 'bill-A@2026-09-07';

function after(i: DecideInput, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function remaining(s: EngineState, key: string): number {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s)).remainingCents;
}

describe('[logic] code review cycle 2: a receipt for a cycle that already holds a payment asks', () => {
  // October is open, owing $40.00 after a $60.00 email payment; November's window opens Oct 17.
  const withEmail = (date: string): DecideInput => input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
    bindings: [binding()], cycles: [cycle(OCT), cycle('bill-A@2026-11-07')],
    attempts: [attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-01' })], allocations: [alloc('al-1', 'att-1', OCT, 6000)],
    verdict: verified(at(date)), now: at(date),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(4000, 'paid')], date)]))],
  });

  it('[MN-33][03 "How emails relate"] dated after D+5, it still asks: same payment, or a second one?', () => {
    const p = only(run(withEmail('2026-10-14')));
    expect(p.outcome).toBe('ask');
    expect(kinds(p)).not.toContain('create_attempt');
    expect(p.cards[0]?.kind).toBe('another_payment_email');
  });

  it('[MN-33] the same receipt dated before D+5 asks the same way', () => {
    const p = only(run(withEmail('2026-10-11')));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.kind).toBe('another_payment_email');
  });

  it('[03 "How emails relate"] a receipt that differs from the user\'s partial entry asks to update it, naming the entry', () => {
    const i = input({
      bills: [bill({ occurrences: [
        occ('bill-A', '2026-10-07', { owed: 10000, remaining: 4000, payments: [{ paymentId: 'p-1', amountCents: 6000, paidOn: '2026-10-05', intent: 'partial' }] }),
        openOcc('bill-A', '2026-11-07', 10000),
      ] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle('bill-A@2026-11-07')],
      verdict: verified(at('2026-10-14')), now: at('2026-10-14'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(4000, 'paid')], '2026-10-14')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.kind).toBe('receipt_differs');
    expect(p.cards[0]?.payments).toEqual(['p-1']);
  });

  it('[03 "Watch period"] a receipt after the user\'s entry failed names that entry on its card', () => {
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 10000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-05' }] })] })],
      bindings: [binding()], cycles: [cycle(OCT)],
      overlays: [{ id: 'ov-f', billId: 'bill-A', paymentId: 'p-1', evidenceIds: ['obs-0'], status: 'failed', failedOn: '2026-10-08', decisionId: 'd-f' }],
      verdict: verified(at('2026-10-09')), now: at('2026-10-09'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-09')]))],
    });
    expect(only(run(i)).cards[0]?.payments).toEqual(['p-1']);
  });
});

describe('[logic] code review cycle 2: confirming the user\'s entry needs the Auto row\'s evidence', () => {
  const entry = (amount: ReturnType<typeof loc>, agrees = true): DecideInput => input({
    bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-05' }] })] })],
    bindings: [binding()], cycles: [cycle(OCT)],
    verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
    events: [ev(0, interp('bnd-A1', [claim('received', [amount], '2026-10-06', { agrees })]))],
  });
  it('[MN-18] a generically extracted amount never confirms the entry by itself', () => {
    const p = only(run(entry(gen(10000, 'paid'))));
    expect(p.outcome).not.toBe('auto');
    expect(kinds(p)).not.toContain('put_overlay');
  });
  it('[02 "One interpretation"] disagreeing parts never confirm the entry by themselves', () => {
    const p = only(run(entry(loc(10000, 'paid'), false)));
    expect(p.outcome).not.toBe('auto');
    expect(kinds(p)).not.toContain('put_overlay');
  });
});

describe('[logic] code review cycle 2: an earlier sender corrects only its own payments', () => {
  // Only the binding's current view (revision 2) is supplied; the email names revision 1.
  const old = attempt({ id: 'att-old', amountCents: 10000, effectiveDate: '2026-10-01', confirmationNumber: 'C1', bindingRevision: 1 });
  const fresh = attempt({ id: 'att-new', amountCents: 10000, effectiveDate: '2026-10-02', bindingRevision: 2 });
  const make = (conf: string | undefined, attempts: ReturnType<typeof attempt>[]): DecideInput => input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
    bindings: [binding({ revision: 2 })], cycles: [cycle(OCT)],
    attempts, allocations: attempts.map((a, n) => alloc(`al-${n}`, a.id, OCT, a.amountCents)),
    verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
    events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-06', conf === undefined ? {} : { conf })], 1))],
  });
  it('[BND-18] the old sender\'s return naming its own payment still corrects it', () => {
    const p = only(run(make('C1', [old])));
    expect(p.outcome).not.toBe('ignore');
    expect(p.changes.some((c) => c.kind === 'set_attempt_status' && 'id' in c.attempt && c.attempt.id === 'att-old')).toBe(true);
  });
  it('[MN-51][03 "An earlier sender"] the old sender\'s return never touches a payment recorded under the new one', () => {
    const p = only(run(make(undefined, [fresh])));
    expect(p.changes.some((c) => c.kind === 'set_attempt_status')).toBe(false);
  });
});

describe('[logic] code review cycle 2: closures and occurrences BillTap is changing', () => {
  it('[03 "Balance as of the statement"] a return dated after the $0.00 statement that settled a cycle adds its amount back', () => {
    // September settled per statement by a $0.00 past due on Oct 1; its $40.00 payment is returned on Oct 5.
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-09-07', 10000), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(SEP, { closedBy: 'settled_per_statement', closedAsOf: '2026-10-01' }), cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 4000, effectiveDate: '2026-09-05', confirmationNumber: 'C1' })],
      allocations: [alloc('al-1', 'att-1', SEP, 4000)],
      verdict: verified(at('2026-10-05')), now: at('2026-10-05'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(4000, 'paid')], '2026-10-05', { conf: 'C1' })]))],
    });
    expect(remaining(i, SEP)).toBe(0);
    const ps = run(i);
    expect(ps[0]?.outcome).toBe('reopen');
    expect(remaining(after(i, ps), SEP)).toBe(4000);
  });

  for (const flag of ['deferred', 'cancelling'] as const) {
    it(`[03 "Bill edits"] a receipt on an occurrence that is ${flag} asks`, () => {
      const o = { ...openOcc('bill-A', '2026-10-07', 10000), [flag]: true };
      const i = input({
        bills: [bill({ occurrences: [o] })], bindings: [binding()], cycles: [cycle(OCT)],
        verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
        events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-06')]))],
      });
      expect(only(run(i)).outcome).toBe('ask');
    });
  }
});
