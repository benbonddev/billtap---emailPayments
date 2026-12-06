// Regression tests for code review cycle 8 (build/S3-REVIEW.md; S3 notes, A22). Each asserts what the specs require of
// the case (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, verified,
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
const sent = (i: DecideInput, sentAt: string): DecideInput => ({ ...i, observation: { ...i.observation, sentAt } });

describe('[logic] code review cycle 8: a second notice of one failure', () => {
  const failedAtt = (amountCents: number) => attempt({ id: 'att-1', amountCents, effectiveDate: '2026-10-10', lifecycle: 'failed', endedOn: '2026-10-14' });
  const second = claim('returned', [loc(10000, 'paid')], '2026-10-16');

  it('[03 "Failed and cancelled are final"] on an open cycle, it changes nothing and raises no new alert', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      attempts: [failedAtt(10000)], allocations: [alloc('al-1', 'att-1', OCT, 10000, at('2026-10-14'))],
      verdict: verified(at('2026-10-16')), now: at('2026-10-16'), events: [ev(0, interp('bnd-A1', [second]))],
    })));
    expect(p.outcome).toBe('ignore');
    expect(p.effects.some((e) => e.event === 'payment_failed')).toBe(false);
  });

  it('[03 "Failed and cancelled are final"; principle 5] on a covered cycle, it never asks the user to fail a good payment', () => {
    const p = only(run(input({
      bills: [bill({ occurrences: [
        occ('bill-A', '2026-10-15', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-09' }] }),
        openOcc('bill-A', '2026-11-15', 10000),
      ] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      attempts: [failedAtt(2500)], allocations: [alloc('al-1', 'att-1', OCT, 2500, at('2026-10-14'))],
      verdict: verified(at('2026-10-16')), now: at('2026-10-16'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(2500, 'paid')], '2026-10-16')]))],
    })));
    expect(p.outcome).toBe('ignore');
    expect(p.cards).toEqual([]);
  });
});

describe('[logic] code review cycle 8: a numbered return of the user\'s own payment', () => {
  it('[03 "A payment the user marks by hand is an attempt too"; "no conflicting confirmation number"] it concerns the cycle that payment paid', () => {
    const i = input({
      bills: [bill({ occurrences: [
        occ('bill-A', '2026-10-15', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-oct', amountCents: 10000, paidOn: '2026-10-20' }] }),
        openOcc('bill-A', '2026-11-15', 10000),
      ] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)], verdict: verified(at('2026-10-27')), now: at('2026-10-27'),
      events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-10-27', { conf: 'R-9' })]))],
    });
    const p = only(run(i));
    expect(p.occurrence).toBe(OCT);
    expect(settled(after(i, [p]), OCT)).toBe(false);
  });
});

describe('[logic] code review cycle 8: notices read out of order', () => {
  const NOV7 = 'bill-A@2026-11-07';
  const make = (noticeDate: string, sentAt: string): DecideInput => sent(input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-07', 10000)] })],
    bindings: [binding()], cycles: [cycle(NOV7, { holdEndsAt: '2026-11-07T04:59:59.999Z' })],
    attempts: [{
      ...attempt({ id: 'att-new', amountCents: 10000, effectiveDate: '2026-11-05', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1' }),
      noticeSentAt: '2026-10-20T15:00:00.000Z',
    }],
    allocations: [alloc('al-s', 'att-new', NOV7, 10000)],
    verdict: verified(at('2026-10-25')), now: at('2026-10-25'),
    events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], noticeDate, { scheduleId: 'SCH-1' })]))],
  }), sentAt);

  it('[03: each claim keeps when its email was sent; "Arrival order never decides"] an older notice never rolls the schedule back', () => {
    const p = only(run(make('2026-11-03', '2026-10-10T15:00:00.000Z')));
    expect(p.changes.some((c) => (c.kind === 'set_attempt_status' || c.kind === 'reschedule_attempt') && 'id' in c.attempt && c.attempt.id === 'att-new')).toBe(false);
    expect(kinds(p)).not.toContain('create_attempt');
  });

  it('[03 "Still current": "changed it"] a newer notice still changes it', () => {
    const p = only(run(make('2026-11-03', '2026-10-24T15:00:00.000Z')));
    expect(p.changes.some((c) => c.kind === 'reschedule_attempt' && 'id' in c.attempt && c.attempt.id === 'att-new' && c.effectiveDate === '2026-11-03')).toBe(true);
  });
});
