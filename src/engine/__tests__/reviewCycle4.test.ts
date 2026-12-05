// Regression tests for code review cycle 4 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, openOcc, run, settledOcc, verified,
} from './fixturesA';

const OCT = 'bill-A@2026-10-07';
const NOV = 'bill-A@2026-11-07';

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

const expectNothingScheduled = (ps: readonly DecisionProposal[]): void => {
  const all = ps.flatMap(kinds);
  expect(all).not.toContain('create_attempt');
  expect(all).not.toContain('set_hold');
};

describe('[logic] code review cycle 4: a notice of a payment already known', () => {
  it('[MN-16][MN-05] a notice of the payment the user already marked never schedules a new one on the next cycle', () => {
    const i = input({
      bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-1', '2026-10-03'), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      verdict: verified(at('2026-10-04')), now: at('2026-10-04'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05')]))],
    });
    expectNothingScheduled(run(i));
  });

  it('[MN-16][MN-57] a notice naming a recorded payment\'s confirmation number never schedules a new one', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000), openOcc('bill-A', '2026-11-07', 10000)] })],
      bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-05', confirmationNumber: 'C1' })],
      allocations: [alloc('al-1', 'att-1', OCT, 10000)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05', { conf: 'C1' })]))],
    });
    expectNothingScheduled(run(i));
  });
});

describe('[logic] code review cycle 4: a return and a scheduled payment in one email', () => {
  it('[03 "Watch period"] a return of the user\'s payment with a retry scheduled for later is not dropped, and the retry never pays the next cycle', () => {
    const occs = [occ('bill-A', '2026-10-07', { owed: 10000, state: 'settled', payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-03' }] }),
      openOcc('bill-A', '2026-11-07', 10000)];
    const email = input({
      bills: [bill({ occurrences: occs })], bindings: [binding()], cycles: [cycle(OCT), cycle(NOV)],
      verdict: verified(at('2026-10-06')), now: at('2026-10-06'),
      events: [ev(0, interp('bnd-A1', [
        claim('returned', [loc(10000, 'paid')], '2026-10-06'),
        claim('scheduled', [loc(10000, 'scheduled')], '2026-10-10'),
      ]))],
    });
    const ps = run(email);
    const ret = ps.find((p) => p.subject.kind === 'claim' && p.subject.eventKey === '0:returned');
    expect(ret?.outcome).not.toBe('ignore');               // the return is asked about or alerted, never dropped
    const s = after(email, ps);
    // The retry's receipt arrives on Oct 10.
    const receipt: DecideInput = {
      ...email, ...s, observation: { ...email.observation, id: 'obs-2' }, now: { ...email.now, device: at('2026-10-10') },
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-10')]))],
    };
    const later = run(receipt);
    expect(remaining(after(receipt, later), NOV)).toBe(10000);   // November is never paid by October's retry
  });

  it('[03 "The reminder-hold rule": still current] a scheduled payment the same email reports returned is never held', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })], bindings: [binding()], cycles: [cycle(OCT)],
      verdict: verified(at('2026-10-05')), now: at('2026-10-05'),
      events: [ev(0, interp('bnd-A1', [
        claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05'),
        claim('returned', [loc(10000, 'paid')], '2026-10-05'),
      ]))],
    });
    expectNothingScheduled(run(i));
  });

  it('[04 "Three replay promises"] two bindings of one bill reading different events decide and replay alike', () => {
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-07', 10000)] })],
      bindings: [binding(), binding({ bindingId: 'bnd-A2' })], cycles: [cycle(OCT)],
      verdict: verified(at('2026-10-03')), now: at('2026-10-03'),
      events: [
        ev(0, interp('bnd-A2', [claim('cancelled', [loc(10000, 'scheduled')], '2026-10-03', { scheduleId: 'S-1' })])),
        ev(1, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-10-05', { scheduleId: 'S-1' })])),
      ],
    });
    expectNothingScheduled(run(i));   // run() replays every proposal after the test
  });
});
