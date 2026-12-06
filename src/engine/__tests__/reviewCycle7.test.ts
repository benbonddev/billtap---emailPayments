// Regression tests for code review cycle 7 (build/S3-REVIEW.md) and the re-grounding of the relation rules that
// followed it (S3 notes, A21). Each asserts what the specs require of the case (a must-not or a rule of 03), never a
// figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, settledOcc, verified,
} from './fixturesA';

function after(i: DecideInput, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function settled(s: EngineState, key: string): boolean {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s)).settled;
}

const OCT = 'bill-A@2026-10-15';
const NOV = 'bill-A@2026-11-15';
const twoCycles = (): ReturnType<typeof bill> => bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] });

describe('[logic] code review cycle 7: a receipt of a payment BillTap knows was returned', () => {
  const received = claim('received', [loc(10000, 'paid')], '2026-10-10', { conf: 'C1' });
  const returned = claim('returned', [loc(10000, 'paid')], '2026-10-14', { conf: 'C1' });
  const one = (events: DecideInput['events'], extra: Partial<EngineState> = {}): DecideInput => ({
    ...input({ bills: [twoCycles()], bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], verdict: verified(at('2026-10-16')), now: at('2026-10-16'), events }),
    ...extra,
  });

  it('[03 "Watch period", "Same day": a late receipt never brings a returned attempt back] one email reporting a payment and its return records no payment', () => {
    for (const events of [
      [ev(0, interp('bnd-A1', [received, returned]))],
      [ev(0, interp('bnd-A1', [received])), ev(1, interp('bnd-A1', [returned]))],
    ]) {
      const i = one(events);
      const ps = run(i);
      expect(ps.flatMap(kinds)).not.toContain('create_attempt');
      expect(settled(after(i, ps), OCT)).toBe(false);
    }
  });

  it('[03 "Arrival order never decides what happened to the money"] a receipt read after its payment\'s return records no payment', () => {
    const i = one([ev(0, interp('bnd-A1', [received]))], {
      reportedFailures: [{ billId: 'bill-A', claim: returned, observationId: 'obs-0' }],
    });
    const ps = run(i);
    expect(ps.flatMap(kinds)).not.toContain('create_attempt');
    expect(settled(after(i, ps), OCT)).toBe(false);
  });
});

describe('[logic] code review cycle 7: a return of the user\'s own payment', () => {
  it('[03 "A payment the user marks by hand is an attempt too"; "Who owns a claim": any cycle] it concerns the cycle that payment paid', () => {
    const i = input({
      bills: [bill({ occurrences: [
        occ('bill-A', '2026-10-15', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-oct', amountCents: 10000, paidOn: '2026-10-20' }] }),
        openOcc('bill-A', '2026-11-15', 10000),
      ] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], verdict: verified(at('2026-10-27')), now: at('2026-10-27'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-27')]))],
    });
    const p = only(run(i));
    expect(p.occurrence).toBe(OCT);
    expect(settled(after(i, [p]), OCT)).toBe(false);
  });
});

describe('[logic] code review cycle 7: a return dated only by when it was sent', () => {
  const make = (sent: string, assertion?: string): DecideInput => input({
    bills: [twoCycles()], bindings: [binding()],
    cycles: [cycle(OCT, {
      closedBy: 'settled_per_statement', closedAsOf: '2026-10-26',
      ...(assertion === undefined ? {} : { balanceAssertion: { amountCents: 0, statementDate: assertion, decisionId: null } }),
    }), cycle(NOV)],
    attempts: [attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-10', confirmationNumber: 'C1' })],
    allocations: [alloc('al-1', 'att-1', OCT, 5000)],
    verdict: verified(at(sent)), now: at(sent),
    events: [ev(0, interp('bnd-A1', [claim('returned', [loc(5000, 'paid')], sent, { conf: 'C1', dateMeaning: 'sent' })]))],
  });

  it('[03 "Balance as of the statement": sent after the statement, "its date can\'t be told, and it goes to Reconcile"] on a cycle settled per statement', () => {
    expect(only(run(make('2026-11-02'))).outcome).toBe('reconcile');
  });

  it('[03 "counts as on or before the statement when it was sent then"] read against the newer statement that settled the cycle', () => {
    expect(only(run(make('2026-10-23', '2026-10-20'))).outcome).not.toBe('reconcile');
  });
});

describe('[logic] code review cycle 7 and A21: scheduled payments named by their schedule ID', () => {
  const NOV7 = 'bill-A@2026-11-07';
  const base = (lifecycle: 'scheduled' | 'cancelled', events: DecideInput['events'], date: string): DecideInput => input({
    bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-oct', '2026-10-03'), openOcc('bill-A', '2026-11-07', 10000)] })],
    bindings: [binding()], cycles: [cycle('bill-A@2026-10-07'), cycle(NOV7, lifecycle === 'scheduled' ? { holdEndsAt: '2026-11-07T04:59:59.999Z' } : {})],
    attempts: [attempt({
      id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-03', source: 'scheduled', lifecycle, scheduleId: 'SCH-1',
      ...(lifecycle === 'cancelled' ? { endedOn: '2026-10-25' } : {}),
    })],
    allocations: [alloc('al-s', 'att-s', NOV7, 10000, lifecycle === 'cancelled' ? at('2026-10-25') : undefined)],
    verdict: verified(at(date)), now: at(date), events,
  });

  it('[03 "A failure tied to a payment": "That payment is marked failed ... and its allocations reversed"] a failure naming it by schedule ID alone', () => {
    const p = only(run(base('scheduled', [ev(0, interp('bnd-A1', [claim('failed', [], '2026-11-03', { scheduleId: 'SCH-1' })]))], '2026-11-03')));
    expect(p.changes.some((c) => c.kind === 'set_attempt_status' && 'id' in c.attempt && c.attempt.id === 'att-s' && c.lifecycle === 'failed')).toBe(true);
    expect(p.changes.some((c) => c.kind === 'reverse_allocation' && c.allocationId === 'al-s')).toBe(true);
  });

  it('[03 "Failed and cancelled are final"] a notice naming a cancelled payment never schedules or holds it again', () => {
    const p = only(run(base('cancelled', [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-11-03', { scheduleId: 'SCH-1' })]))], '2026-10-28')));
    expect(kinds(p)).not.toContain('create_attempt');
    expect(kinds(p)).not.toContain('set_hold');
  });

  it('[03 "Still current": "No later claim has cancelled ... it"; "Arrival order never decides"] a cancellation read first keeps its notice from holding', () => {
    const i: DecideInput = {
      ...input({
        bills: [twoCycles()], bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], verdict: verified(at('2026-10-20')), now: at('2026-10-20'),
        events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-13', { scheduleId: 'SCH-2' })]))],
      }),
      reportedFailures: [{ billId: 'bill-A', claim: claim('cancelled', [loc(10000, 'scheduled')], '2026-10-12', { scheduleId: 'SCH-2' }), observationId: 'obs-0' }],
    };
    const p = only(run(i));
    expect(kinds(p)).not.toContain('set_hold');
    expect(p.outcome).not.toBe('pending');
  });
});

describe('[logic] A21: a refund of the user\'s payment', () => {
  it('[03 rule 4: "an accepted payment still in its watch period"] a refund after the entry\'s watch has ended never asks', () => {
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-09-07', 10000, 'p-sep', '2026-09-03'), openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding()], cycles: [cycle('bill-A@2026-09-07'), cycle('bill-A@2026-10-07')],
      verdict: verified(at('2026-10-01')), now: at('2026-10-01'),
      events: [ev(0, interp('bnd-A1', [claim('credit', [loc(10000, 'credit')], '2026-10-01')]))],
    });
    expect(only(run(i)).outcome).toBe('ignore');
  });
});
