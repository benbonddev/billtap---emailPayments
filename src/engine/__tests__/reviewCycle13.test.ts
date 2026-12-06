// Regression tests for code review cycle 13 (build/S3-REVIEW.md; S3 notes, A27). Each asserts what the specs require
// of the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import { displace } from '../displace';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, openOcc, run, tpl, verified } from './fixturesA';
import type { Spec } from './fixturesA';
import { O1, allocation, cycleState, hostBill, occurrence } from './fixturesB';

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

describe('[logic] code review cycle 13: a statement read after a newer past due', () => {
  const OCT = 'bill-A@2026-10-15';
  const NOV = 'bill-A@2026-11-15';
  const DEC = 'bill-A@2026-12-15';
  const start = (): Spec => ({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000), openOcc('bill-A', '2026-12-15', 10000)] })],
    bindings: [binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator'])],
    cycles: [cycle(OCT), cycle(NOV), cycle(DEC)], verdict: verified(at('2026-10-20')), now: at('2026-10-20'), events: [],
  });

  it('[03 "Arrival order never decides what happened to the money"; Old open cycles: "a later past-due statement reopens it"] an older statement\'s $0.00 past due never settles a cycle a newer past due says still owes', () => {
    // A notice of $100.00 past due as of Oct 28 on the October cycle, and the November statement of Oct 20 with an
    // explicit $0.00 past due. 03: from Oct 28 the October cycle owes $100.00 less payments after it; there are none.
    const notice = { events: [ev(0, interp('bnd-A1', [claim('past_due', [loc(10000, 'past_due')], '2026-10-28')]))], on: '2026-10-28' };
    const statement = {
      events: [ev(0, interp('bnd-A1', [claim('statement', [tpl(10000, 'due', 'D1', 'loc-due'), tpl(0, 'past_due', 'D1', 'loc-pastdue')], '2026-10-20')]))],
      on: '2026-10-29',
    };
    const noticeFirst = view(readInOrder(start(), [notice, statement]), OCT);
    const statementFirst = view(readInOrder(start(), [statement, notice]), OCT);
    expect(noticeFirst).toEqual({ settled: false, remainingCents: 10000 });
    expect(noticeFirst).toEqual(statementFirst);
  });

  it('[03 "A newer statement replaces the assertion"; principle 7] an older $0.00 statement never closes as nothing due a cycle a newer past due says still owes', () => {
    // A notice of $50.00 past due as of Nov 25 on the November cycle, and that cycle's statement of Oct 20 with an
    // explicit $0.00 statement balance. 03: from Nov 25 the cycle owes $50.00 less payments after it; there are none.
    const notice = { events: [ev(0, interp('bnd-A1', [claim('past_due', [loc(5000, 'past_due')], '2026-11-25')]))], on: '2026-11-25' };
    const statement = { events: [ev(0, interp('bnd-A1', [claim('statement', [tpl(0, 'due', 'D1', 'loc-due')], '2026-10-20')]))], on: '2026-11-26' };
    const noticeFirst = readInOrder(start(), [notice, statement]);
    const statementFirst = readInOrder(start(), [statement, notice]);
    const owner = [OCT, NOV, DEC].find((k) => noticeFirst.cycles.some((c) => c.occurrence === k && c.balanceAssertion?.statementDate === '2026-11-25'));
    if (owner === undefined) throw new Error('the notice asserted no balance');
    expect(view(noticeFirst, owner)).toEqual({ settled: false, remainingCents: 5000 });
    expect(view(noticeFirst, owner)).toEqual(view(statementFirst, owner));
    expect(noticeFirst.cycles.find((c) => c.occurrence === owner)?.closedBy).toBeUndefined();
  });
});

describe('[logic] code review cycle 13: displacing a cycle that holds only a statement', () => {
  it('[DD-09: a re-keyed cycle\'s email state moves to its successor] a statement date or minimum due alone is moved, never left behind', () => {
    const NEW = 'bill-A@2026-11-12';
    const OLD = 'bill-A@2026-11-10';
    const watchRead = [hostBill([
      occurrence(O1, { owedCents: 10000, remainingCents: 10000 }),
      occurrence(NEW, { owedCents: 10000, remainingCents: 10000, replaces: [OLD] }),
    ], { status: 'active' })];
    for (const held of [{ statementDate: '2026-10-12' }, { minimumDue: { amountCents: 2500, decisionId: 'd-9' } }]) {
      const plan = displace({
        window: { from: '2026-09-15', through: '2026-11-19' }, today: '2026-10-20', now: '2026-10-20T16:00:00.000Z',
        cycles: [cycleState(O1), cycleState(OLD, held)], attempts: [], allocations: [allocation('al-x', 'att-x', O1, 100)], watchRead,
      });
      expect(plan.moves.map((m) => [m.from, m.to])).toEqual([[OLD, NEW]]);
    }
  });
});
