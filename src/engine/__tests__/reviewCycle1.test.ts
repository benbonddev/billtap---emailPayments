// Regression tests for code review cycle 1 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecisionProposal, EngineState } from '../types';
import type { Overlay } from '../../records/records';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, gen, input, interp, kinds, loc, occ, only, openOcc, run, settledOcc, verified,
} from './fixturesA';
import type { DecideInput } from '../types';

const OCT = 'bill-A@2026-10-07';
const NOV = 'bill-A@2026-11-07';

/** The state after a proposal's changes, as the next decision would see it. */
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

describe('[logic] code review cycle 1: a receipt confirming a scheduled payment needs the Auto row\'s evidence', () => {
  // An autopay of $100.00 scheduled Oct 5 (Pending: a scheduled attempt allocated to October).
  const scheduled = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-10-05', source: 'scheduled', lifecycle: 'scheduled', confirmationNumber: 'ABC' });
  const base = (c: ReturnType<typeof claim>, over: { uncertain?: boolean } = {}): DecideInput => input({
    bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 10000, uncertain: over.uncertain ?? false })] })],
    bindings: [binding()], cycles: [cycle(OCT)], attempts: [scheduled], allocations: [alloc('al-s', 'att-s', OCT, 10000)],
    verdict: verified(at('2026-10-06')), now: at('2026-10-06'), events: [ev(0, interp('bnd-A1', [c]))],
  });
  const expectNoUpgrade = (i: DecideInput): void => {
    const p = only(run(i));
    expect(p.outcome).not.toBe('auto');
    expect(kinds(p)).not.toContain('attach_evidence');
    expect(remaining(after(i, [p]), OCT)).toBe(10000);
  };

  it('[MN-02][03 Auto] the same confirmation number with another amount never closes the cycle at the scheduled amount', () => {
    expectNoUpgrade(base(claim('received', [loc(6000, 'paid')], '2026-10-06', { conf: 'ABC' })));
  });
  it('[MN-27] an amount due is never a paid amount that confirms a scheduled payment', () => {
    expectNoUpgrade(base(claim('received', [loc(10000, 'due')], '2026-10-06', { conf: 'ABC' })));
  });
  it('[MN-18] a generically extracted amount never confirms a scheduled payment', () => {
    expectNoUpgrade(base(claim('received', [gen(10000, 'paid')], '2026-10-06', { conf: 'ABC' })));
  });
  it('[02 "One interpretation"] disagreeing HTML and plain text never confirm a scheduled payment', () => {
    expectNoUpgrade(base(claim('received', [loc(10000, 'paid')], '2026-10-06', { conf: 'ABC', agrees: false })));
  });
  it('[DD-42] an occurrence BillTap is uncertain about is never closed by a confirming receipt', () => {
    expectNoUpgrade(base(claim('received', [loc(10000, 'paid')], '2026-10-06', { conf: 'ABC' }), { uncertain: true }));
  });
  it('[CYC-39 control] a verified label receipt for the scheduled amount still confirms it', () => {
    const i = base(claim('received', [loc(10000, 'paid')], '2026-10-06', { conf: 'ABC' }));
    const p = only(run(i));
    expect(p.outcome).toBe('auto');
    expect(remaining(after(i, [p]), OCT)).toBe(0);
  });
});

describe('[logic] code review cycle 1: receipts about the user\'s own entries', () => {
  it('[MN-16] a second receipt for an entry email already confirmed never becomes a new payment', () => {
    const confirmed: Overlay = { id: 'ov-1', billId: 'bill-A', paymentId: 'p-1', evidenceIds: ['obs-0'], status: 'confirmed', decisionId: 'd-0' };
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-1', '2026-10-05'), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], overlays: [confirmed],
      verdict: verified(at('2026-10-17')), now: at('2026-10-17'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-06')]))],
    });
    const p = only(run(i));
    expect(kinds(p)).not.toContain('create_attempt');
    expect(kinds(p)).not.toContain('allocate');
  });

  it('[DD-30][MN-04] confirming the user\'s entry keeps one transfer counted once', () => {
    // A $200.00 statement-backed cycle; one $100.00 transfer known on both sides (email Oct 1, the user's entry Oct 6).
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 20000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-06', intent: 'partial' }] })] })],
      bindings: [binding()], cycles: [cycle(OCT, { expected: { amountCents: 20000, basis: 'statement', decisionId: 'd-s' } })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-01' })], allocations: [alloc('al-1', 'att-1', OCT, 10000)],
      verdict: verified(at('2026-10-09')), now: at('2026-10-09'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-09')]))],
    });
    expect(remaining(i, OCT)).toBe(10000);
    const p = only(run(i));
    expect(remaining(after(i, [p]), OCT)).toBe(10000);
  });

  it('[03 "Watch period"][E19] a receipt after the user\'s own payment failed asks, and never confirms it', () => {
    const failed: Overlay = { id: 'ov-f', billId: 'bill-A', paymentId: 'p-1', evidenceIds: ['obs-0'], status: 'failed', failedOn: '2026-10-08', decisionId: 'd-f' };
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-10-07', { owed: 10000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-05' }] })] })],
      bindings: [binding()], cycles: [cycle(OCT)], overlays: [failed],
      verdict: verified(at('2026-10-09')), now: at('2026-10-09'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-09')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]?.kind).toBe('receipt_after_return');
  });
});

describe('[logic] code review cycle 1: each claim of an event is resolved on its own', () => {
  it('[03 "Outcomes"] a statement and a notice of an already-known scheduled payment in one event never schedule it twice', () => {
    const known = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-05', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'S-1' });
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-oct', '2026-10-05'), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], attempts: [known], allocations: [alloc('al-s', 'att-s', NOV, 10000)],
      verdict: verified(at('2026-10-20')), now: at('2026-10-20'),
      events: [ev(0, interp('bnd-A1', [
        claim('statement', [loc(10000, 'due')], '2026-10-20'),
        claim('scheduled', [loc(10000, 'scheduled')], '2026-11-05', { scheduleId: 'S-1' }),
      ]))],
    });
    const ps = run(i);
    expect(ps.flatMap(kinds).filter((k) => k === 'create_attempt')).toEqual([]);
  });

  it('[SEQ-35][03 "Same day"] a return and a receipt for the same payment in one event never pay the cycle again', () => {
    const paid = attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-01', confirmationNumber: 'C-1' });
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT)], attempts: [paid], allocations: [alloc('al-1', 'att-1', OCT, 10000)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [ev(0, interp('bnd-A1', [
        claim('returned', [loc(10000, 'paid')], '2026-10-06', { conf: 'C-1' }),
        claim('received', [loc(10000, 'paid')], '2026-10-01', { conf: 'C-1' }),
      ]))],
    });
    const ps = run(i);
    expect(ps.flatMap(kinds)).not.toContain('create_attempt');
    expect(remaining(after(i, ps), OCT)).toBe(10000);
  });
});

describe('[logic] code review cycle 1: failures, closures, still current and references', () => {
  it('[03 "Failed and cancelled are final"] a second notice for a payment already failed keeps its date and alerts nothing', () => {
    const failed = attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-01', confirmationNumber: 'C1', lifecycle: 'failed', endedOn: '2026-10-14' });
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT)], attempts: [failed], allocations: [alloc('al-1', 'att-1', OCT, 10000, at('2026-10-14'))],
      verdict: verified(at('2026-10-19')), now: at('2026-10-19'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-19', { conf: 'C1', dateMeaning: 'sent' })]))],
    });
    const p = only(run(i));
    expect(kinds(p)).not.toContain('set_attempt_status');
    expect(p.effects.filter((e) => e.event === 'payment_failed')).toEqual([]);
  });

  it('[03 "Old open cycles"] a later past-due statement reopens a skipped cycle', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT, { closedBy: 'skipped' }), cycle(NOV)],
      verdict: verified(at('2026-11-01')), now: at('2026-11-01'),
      events: [ev(0, interp('bnd-A1', [
        claim('statement', [loc(10000, 'due')], '2026-11-01'),
        claim('past_due', [loc(10000, 'past_due')], '2026-11-01'),
      ]))],
    });
    const ps = run(i);
    const reopen = ps.find((p) => p.outcome === 'reopen');
    expect(reopen).toBeDefined();
    expect(remaining(after(i, ps), OCT)).toBe(10000);
  });

  it('[04 "Three replay promises"] another bill\'s cancellation in the same email never changes this bill\'s decision', () => {
    const billB = bill({ billId: 'bill-B', occurrences: [openOcc('bill-B', '2026-10-07', 10000)] });
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] }), billB],
      bindings: [binding(), binding({ bindingId: 'bnd-B1', billId: 'bill-B' })], cycles: [cycle(OCT), cycle('bill-B@2026-10-07')],
      verdict: verified(at('2026-10-01')), now: at('2026-10-01'),
      events: [
        ev(0, interp('bnd-B1', [claim('cancelled', [loc(10000, 'scheduled')], '2026-10-06')])),
        ev(1, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05')])),
      ],
    });
    const p = run(i).find((x) => x.billId === 'bill-A');
    expect(p?.outcome).toBe('pending');   // run() also replays every proposal after the test
  });

  it('[S3 notes item 16] a later proposal refers to a record an earlier one created as { proposal, local }', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [
        ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-05')])),
        ev(1, interp('bnd-A1', [claim('credit', [loc(10000, 'credit')], '2026-10-06')])),
      ],
    });
    const ps = run(i);
    const refs = ps[1]?.cards.flatMap((c) => c.attempts ?? []) ?? [];
    expect(refs).toContainEqual({ proposal: 0, local: 0 });
    expect(refs.some((r) => 'id' in r && r.id.startsWith('@'))).toBe(false);
  });
});
