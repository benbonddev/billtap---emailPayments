// Regression tests for code review cycle 11 (build/S3-REVIEW.md; S3 notes, A25). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import { alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, only, openOcc, run, settledOcc, verified } from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function combined(s: EngineState, key: string): ReturnType<typeof combineFacts> {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s));
}

describe('[logic] code review cycle 11: an older statement read after a newer one', () => {
  const NOV15 = 'bill-A@2026-11-15';
  const make = (cents: number): DecideInput => input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 12000)] })], bindings: [binding()],
    cycles: [cycle(NOV15, { statementDate: '2026-10-25', expected: { amountCents: 12000, basis: 'statement', decisionId: null } })],
    verdict: verified(at('2026-10-28')), now: at('2026-10-28'),
    events: [ev(0, interp('bnd-A1', [claim('statement', [loc(cents, 'due')], '2026-10-20')]))],
  });

  it('[03 "A newer statement replaces the assertion"; principle 7] an older $0.00 statement never closes the cycle', () => {
    const i = make(0);
    const ps = run(i);
    expect(ps.flatMap((p) => p.changes).some((c) => c.kind === 'set_closure')).toBe(false);
    expect(combined(after(i, ps), NOV15).settled).toBe(false);
  });

  it('[03 "Matching rules": "Expected amount. The amount on a verified statement for this cycle"] an older lower statement leaves the newer amount owed', () => {
    const i = make(8000);
    expect(combined(after(i, run(i)), NOV15).remainingCents).toBe(12000);
  });
});

describe('[logic] code review cycle 11: a scheduled payment counted on no cycle', () => {
  const OCT15 = 'bill-A@2026-10-15';
  const NOV15 = 'bill-A@2026-11-15';

  it('[00 principle 3: "to which payment and bill"] after a move to where two cycles could own it, its receipt never confirms it uncounted', () => {
    const first = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()],
      cycles: [cycle(OCT15), cycle(NOV15)],
      attempts: [attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-10-10', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1', confirmationNumber: 'C-1' })],
      allocations: [alloc('al-s', 'att-s', OCT15, 10000)],
      verdict: verified(at('2026-10-09')), now: at('2026-10-09'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-28', { scheduleId: 'SCH-1' })]))],
    });
    const s = after(first, run(first));
    const receipt: DecideInput = {
      ...input({
        bills: s.host, bindings: s.bindings, verdict: verified(at('2026-10-28')), now: at('2026-10-28'),
        events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-28', { conf: 'C-1' })]))],
      }),
      cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays, pending: s.pending,
    };
    const p = only(run(receipt));
    if (p.outcome === 'auto') {
      expect(p.occurrence).not.toBeNull();
      expect(combined(after(receipt, [p]), p.occurrence ?? '').countedPayments.some((x) => x.side === 'email')).toBe(true);
    } else {
      expect(p.outcome).toBe('ask');
    }
  });

  it('[03 Auto row: "Payment applied and allocated"] confirmed with one cycle to own it, it is counted there', () => {
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-15', 10000, 'p-oct', '2026-10-12'), openOcc('bill-A', '2026-11-15', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT15), cycle(NOV15)],
      attempts: [attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-01', source: 'scheduled', lifecycle: 'scheduled', confirmationNumber: 'C-1' })],
      allocations: [alloc('al-s', 'att-s', OCT15, 10000, at('2026-10-20'))],
      verdict: verified(at('2026-11-01')), now: at('2026-11-01'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-01', { conf: 'C-1' })]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('auto');
    expect(kinds(p)).toContain('allocate');
    expect(combined(after(i, [p]), NOV15).settled).toBe(true);
  });
});
