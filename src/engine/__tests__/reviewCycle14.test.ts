// Regression tests for code review cycle 14 (build/S3-REVIEW.md; S3 notes, A28). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, loc, occ, only, openOcc, run, settledOcc, tpl, verified,
} from './fixturesA';
import type { Spec } from './fixturesA';

function after(i: EngineState, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function view(s: EngineState, key: string): { settled: boolean; remainingCents: number } {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  const r = combineFacts(found.occurrence, cycleFacts(key, s));
  return { settled: r.settled, remainingCents: r.remainingCents };
}

/** Reads the emails in the order given, each against the state the ones before it left, on the day it is read. */
function readInOrder(base: Spec, mails: readonly { events: DecideInput['events']; on: string }[]): EngineState {
  let s: EngineState = input(base);
  for (const m of mails) {
    const i = input({
      ...base, cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays,
      verdict: verified(at(m.on)), now: at(m.on), events: m.events,
    });
    s = after(i, run(i));
  }
  return s;
}

const TEMPLATE = binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator']);

describe('[logic] code review cycle 14: two statements for one cycle', () => {
  const NOV = 'bill-A@2026-11-15';
  it('[03 "A newer statement replaces the assertion"; "Arrival order never decides what happened to the money"] a newer statement\'s amount owed lifts an older one\'s "nothing due", in either order', () => {
    // An older statement of Oct 20 says $0.00 is due; a newer one of Oct 25 says $50.00. 03: the newer stands, so the
    // cycle owes $50.00 whichever is read first.
    const base: Spec = {
      bills: [bill({ kind: 'varies', occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [TEMPLATE],
      cycles: [cycle(NOV)], verdict: verified(at('2026-10-20')), now: at('2026-10-20'), events: [],
    };
    const older = { events: [ev(0, interp('bnd-A1', [claim('statement', [tpl(0, 'due', 'D1', 'loc-due')], '2026-10-20')]))], on: '2026-10-26' };
    const newer = { events: [ev(0, interp('bnd-A1', [claim('statement', [tpl(5000, 'due', 'D1', 'loc-due')], '2026-10-25')]))], on: '2026-10-27' };
    const olderFirst = view(readInOrder(base, [older, newer]), NOV);
    expect(olderFirst).toEqual({ settled: false, remainingCents: 5000 });
    expect(olderFirst).toEqual(view(readInOrder(base, [newer, older]), NOV));
  });
});

describe('[logic] code review cycle 14: a receipt confirming a scheduled payment', () => {
  const NOV = 'bill-A@2026-11-15';
  const scheduled = (amountCents: number) => attempt({ id: 'att-s', amountCents, effectiveDate: '2026-11-10', source: 'scheduled', lifecycle: 'scheduled' });

  it('[03 "How emails relate": "A receipt for a cycle that already has an accepted payment, and doesn\'t attach to it by the same-payment test, always goes to Ask"] the user\'s entry on the cycle makes it ask', () => {
    // A $200.00 fixed bill; the user marked $120.00 paid on Nov 3; a $100.00 payment was scheduled for Nov 10.
    const i = input({
      bills: [bill({ occurrences: [occ('bill-A', '2026-11-15', { owed: 20000, remaining: 8000, payments: [{ paymentId: 'p-1', amountCents: 12000, paidOn: '2026-11-03' }] })] })],
      bindings: [binding()], cycles: [cycle(NOV)], attempts: [scheduled(10000)], allocations: [alloc('al-s', 'att-s', NOV, 10000)],
      verdict: verified(at('2026-11-10')), now: at('2026-11-10'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-10')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.changes.some((c) => c.kind === 'attach_evidence' && c.upgrade !== undefined)).toBe(false);
  });

  it('[03 "Partial payments": "A payment below the remaining amount of a fixed or statement-backed cycle → Ask"] a confirmed payment below the fixed amount asks', () => {
    // A $100.00 fixed bill and a $92.00 payment scheduled for it, then completed.
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()], cycles: [cycle(NOV)],
      attempts: [scheduled(9200)], allocations: [alloc('al-s', 'att-s', NOV, 9200)], verdict: verified(at('2026-11-10')), now: at('2026-11-10'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(9200, 'paid')], '2026-11-10')]))],
    });
    expect(only(run(i)).outcome).toBe('ask');
  });

  it('[03 Auto row, variable bill: "the cycle closes at the paid amount, as assumed from the usual range"] a confirmed payment in the usual range settles the cycle', () => {
    // A variable bill last paid $100.00, the usual-range setting on; a $92.00 payment scheduled, then completed: within
    // ±15% of $100.00, so the cycle closes at $92.00 and owes nothing.
    const i = input({
      bills: [bill({ kind: 'varies', occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding({ rangeIsWholeBill: true })],
      cycles: [cycle(NOV)], attempts: [scheduled(9200)], allocations: [alloc('al-s', 'att-s', NOV, 9200)],
      verdict: verified(at('2026-11-10')), now: at('2026-11-10'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(9200, 'paid')], '2026-11-10')]))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('auto');
    expect(view(after(i, [p]), NOV)).toEqual({ settled: true, remainingCents: 0 });
  });
});

describe('[logic] code review cycle 14: a card tracked by its statement balance', () => {
  it('[03 "Credit cards": "A payment at or above the minimum due but below the statement balance → Ask"] a statement giving only the minimum never makes paying the minimum pay the bill', () => {
    const NOV = 'bill-A@2026-11-15';
    const base: Spec = {
      bills: [bill({ cardTarget: 'statement_balance', occurrences: [openOcc('bill-A', '2026-11-15', 120000)] })],
      bindings: [binding({ amountLocator: 'Minimum payment due' })], cycles: [cycle(NOV)],
      verdict: verified(at('2026-10-20')), now: at('2026-10-20'), events: [],
    };
    const statement = { events: [ev(0, interp('bnd-A1', [claim('statement', [loc(3500, 'minimum_due')], '2026-10-20')]))], on: '2026-10-20' };
    const s = readInOrder(base, [statement]);
    expect(s.cycles.find((c) => c.occurrence === NOV)?.expected?.amountCents).not.toBe(3500);
    const receipt = input({ ...base, cycles: s.cycles, verdict: verified(at('2026-11-01')), now: at('2026-11-01'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(3500, 'paid')], '2026-11-01')]))] });
    const p = only(run(receipt));
    expect(p.outcome).not.toBe('auto');
    expect(view(after(receipt, [p]), NOV).settled).toBe(false);
  });
});

describe('[logic] code review cycle 14: a past due on the last cycle in the read', () => {
  it('[03 "No owner" is for claims no bill could own; principle 7] a verified past due on a one-time bill\'s settled cycle reopens it', () => {
    // A one-time bill due Nov 15, marked paid $100.00 on Nov 10; a notice of $100.00 past due as of Nov 25.
    const NOV = 'bill-A@2026-11-15';
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-11-15', 10000, 'p-1', '2026-11-10')] })], bindings: [binding()],
      cycles: [cycle(NOV)], verdict: verified(at('2026-11-25')), now: at('2026-11-25'),
      events: [ev(0, interp('bnd-A1', [claim('past_due', [loc(10000, 'past_due')], '2026-11-25')]))],
    });
    const p = only(run(i));
    expect(p.outcome).not.toBe('ignore');
    expect(p.occurrence).toBe(NOV);
    expect(view(after(i, [p]), NOV)).toEqual({ settled: false, remainingCents: 10000 });
  });
});
