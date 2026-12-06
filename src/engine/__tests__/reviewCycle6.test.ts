// Regression tests for code review cycle 6 (build/S3-REVIEW.md). Each asserts what the specs require of the case
// the reviewer probed (a must-not or a rule of 03), never a figure taken from the code.

import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { Claim } from '../../records/records';
import type { DecideInput, DecisionProposal, EngineState } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, kinds, loc, occ, only, openOcc, run, settledOcc, tpl, verified,
} from './fixturesA';

function after(i: DecideInput, ps: readonly DecisionProposal[]): EngineState {
  let s: EngineState = i;
  ps.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  return s;
}

function combined(s: EngineState, key: string): ReturnType<typeof combineFacts> {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key}`);
  return combineFacts(found.occurrence, cycleFacts(key, s));
}

const allChanges = (ps: readonly DecisionProposal[]): ReturnType<typeof kinds> => ps.flatMap(kinds);

describe('[logic] code review cycle 6: a due date never stands for a statement\'s date', () => {
  const P = 'bill-A@2026-10-15';
  const N = 'bill-A@2026-11-15';
  const dueDated = (pOcc: ReturnType<typeof occ>): DecideInput => input({
    bills: [bill({ occurrences: [settledOcc('bill-A', '2026-09-15', 10000, 'p-sep', '2026-09-12'), pOcc, openOcc('bill-A', '2026-11-15', 10000)] })],
    bindings: [binding()], cycles: [cycle(P), cycle(N)],
    verdict: verified(at('2026-10-26')), now: at('2026-10-26'),
    events: [ev(0, interp('bnd-A1', [
      claim('statement', [loc(10000, 'due')], '2026-11-15', { dateMeaning: 'due' }),
      claim('past_due', [loc(10000, 'past_due')], '2026-11-15', { dateMeaning: 'due' }),
    ]))],
  });

  it('[03 "Balance as of the statement"] a past due dated only by its due date asserts no balance; the user\'s on-time payment settles the cycle', () => {
    const i = dueDated(openOcc('bill-A', '2026-10-15', 10000));
    const ps = run(i);
    // The balance is "on the statement date", which this email cannot give.
    expect(allChanges(ps)).not.toContain('set_balance_assertion');
    // The user then pays the $100.00 in full on Nov 5, after the statement (it was sent by Oct 26): 03 "Statements":
    // "A payment made after that date isn't contradicted, and the bill stays paid."
    const s = after(i, ps);
    const paid: EngineState = {
      ...s,
      host: [bill({ occurrences: [
        settledOcc('bill-A', '2026-09-15', 10000, 'p-sep', '2026-09-12'),
        settledOcc('bill-A', '2026-10-15', 10000, 'p-1', '2026-11-05'),
        openOcc('bill-A', '2026-11-15', 10000),
      ] })],
    };
    expect(combined(paid, P).settled).toBe(true);
  });

  it('[03 "Statements": "When the dates can\'t be read, Ask"] on an open cycle holding a payment, it asks and changes nothing', () => {
    const i = dueDated(occ('bill-A', '2026-10-15', { owed: 10000, remaining: 5000, payments: [{ paymentId: 'p-1', amountCents: 5000, paidOn: '2026-10-10', intent: 'partial' }] }));
    const pastDue = only(run(i).filter((p) => p.outcome !== 'statement'));
    expect(pastDue.result).toBe('asked');
    expect(pastDue.changes).toEqual([]);
  });

  it('[03 "Old open cycles": "dated after an earlier open cycle\'s due date"] a due-dated $0.00 past due settles no cycle; it asks', () => {
    const SEP = 'bill-A@2026-09-07';
    const i = input({
      bills: [bill({
        lastPaid: { amountCents: 10000, paidOn: '2026-08-05' },
        occurrences: [settledOcc('bill-A', '2026-08-07', 10000, 'p-aug', '2026-08-05'), openOcc('bill-A', '2026-09-07', 10000), openOcc('bill-A', '2026-10-15', 10000)],
      })],
      bindings: [binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator'])],
      cycles: [cycle(SEP), cycle('bill-A@2026-10-15')], verdict: verified(at('2026-10-01')), now: at('2026-10-01'),
      events: [ev(0, interp('bnd-A1', [
        claim('statement', [tpl(10000, 'due', 'D1', 'loc-due'), tpl(0, 'past_due', 'D1', 'loc-pastdue')], '2026-10-15', { dateMeaning: 'due' }),
      ]))],
    });
    const ps = run(i);
    expect(ps.flatMap((p) => p.changes).some((c) => c.kind === 'set_closure' && c.closedBy === 'settled_per_statement')).toBe(false);
    expect(ps.flatMap((p) => p.cards).some((c) => c.kind === 'earlier_open' && c.occurrences.includes(SEP))).toBe(true);
  });
});

describe('[logic] code review cycle 6: a notice that states no change', () => {
  const NOV = 'bill-A@2026-11-07';
  const pending = attempt({ id: 'att-s', amountCents: 10000, effectiveDate: '2026-11-03', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1' });
  const make = (c: ReturnType<typeof claim>, date: string, s?: EngineState): DecideInput => input({
    bills: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', 10000, 'p-oct', '2026-10-03'), openOcc('bill-A', '2026-11-07', 10000)] })],
    bindings: [binding()],
    cycles: s?.cycles ?? [cycle('bill-A@2026-10-07'), cycle(NOV, { holdEndsAt: '2026-11-07T04:59:59.999Z', backupReminderAt: '2026-11-07T17:00:00.000Z' })],
    attempts: s?.attempts ?? [pending], allocations: s?.allocations ?? [alloc('al-s', 'att-s', NOV, 10000)],
    verdict: verified(at(date)), now: at(date), events: [ev(0, interp('bnd-A1', [c]))],
  });
  const touchesTheSchedule = (p: DecisionProposal): boolean =>
    p.changes.some((c) => (c.kind === 'set_attempt_status' && 'id' in c.attempt && c.attempt.id === 'att-s') ||
      (c.kind === 'reverse_allocation' && c.allocationId === 'al-s') || c.kind === 'end_hold');

  it('[03 "Still current": "cancelled or changed it"; "Failed and cancelled are final"] a notice naming it with no usable amount never ends it, and its receipt still counts', () => {
    const foreign: Claim['amounts'][number] = { amountCents: 10000, currency: 'unsupported', meaning: 'scheduled', source: 'locator', locatorId: 'loc-sched' };
    const i = make(claim('scheduled', [foreign], '2026-11-10', { scheduleId: 'SCH-1' }), '2026-10-20');
    const ps = run(i);
    expect(ps.some(touchesTheSchedule)).toBe(false);
    // The biller's verified receipt for the payment is then never silently set aside (00 principle 5).
    const receipt = only(run(make(claim('received', [loc(10000, 'paid')], '2026-11-03', { scheduleId: 'SCH-1' }), '2026-11-03', after(i, ps))));
    expect(receipt.outcome).not.toBe('ignore');
  });

  it('[03 "Still current"] a notice naming it whose date is only the day it was sent changes nothing about it', () => {
    const p = only(run(make(claim('scheduled', [loc(10000, 'scheduled')], '2026-10-20', { scheduleId: 'SCH-1', dateMeaning: 'sent' }), '2026-10-20')));
    expect(touchesTheSchedule(p)).toBe(false);
  });
});

describe('[logic] code review cycle 6: a new receipt and a cycle closed without a payment', () => {
  const P = 'bill-A@2026-10-15';
  const N = 'bill-A@2026-11-15';
  const variable = (occurrences: ReturnType<typeof occ>[], cycles: ReturnType<typeof cycle>[]): DecideInput => input({
    bills: [bill({ kind: 'varies', lastPaid: { amountCents: 10000, paidOn: '2026-09-14' }, occurrences })],
    bindings: [binding({ rangeIsWholeBill: true })], cycles,
    verdict: verified(at('2026-10-18')), now: at('2026-10-18'),
    events: [ev(0, interp('bnd-A1', [claim('received', [loc(9800, 'paid')], '2026-10-18')]))],
  });

  it('[03 Auto row: "exactly one bill and open cycle ... not as an early payment"; "Oldest open cycle first"] it asks, naming the open cycle', () => {
    const p = only(run(variable([openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)], [cycle(P, { closedBy: 'skipped' }), cycle(N)])));
    expect(p.outcome).toBe('ask');
    expect(kinds(p)).not.toContain('create_attempt');
    expect(kinds(p)).not.toContain('set_settled_amount');
    expect(p.cards[0]?.occurrences).toEqual([N]);
  });

  it('[03 Auto row: "open cycle"] with no open cycle at all, it never records a payment by itself', () => {
    const p = only(run(variable([openOcc('bill-A', '2026-10-15', 10000)], [cycle(P, { closedBy: 'skipped' })])));
    expect(p.outcome).not.toBe('auto');
    expect(kinds(p)).not.toContain('create_attempt');
  });
});

describe('[logic] code review cycle 6: the bill picker shows the claim it asks about', () => {
  it('[03 "Several candidates": a received claim asks with a bill picker] the card carries the receipt\'s amount and date', () => {
    const i = input({
      bills: [
        bill({ occurrences: [openOcc('bill-A', '2026-11-07', 10000)] }),
        bill({ billId: 'bill-B', name: 'Acme Water', occurrences: [openOcc('bill-B', '2026-11-05', 7500)] }),
      ],
      bindings: [binding(), binding({ bindingId: 'bnd-B1', billId: 'bill-B' })], cycles: [cycle('bill-A@2026-11-07'), cycle('bill-B@2026-11-05')],
      verdict: verified(at('2026-11-02')), now: at('2026-11-02'),
      events: [ev(0, ...['bnd-A1', 'bnd-B1'].map((b) => interp(b, [
        claim('statement', [loc(25000, 'statement_balance')], '2026-10-25'),
        claim('received', [loc(10000, 'paid')], '2026-11-02'),
      ])))],
    });
    const p = only(run(i));
    expect(p.outcome).toBe('ask');
    expect(p.cards[0]).toMatchObject({ amountCents: 10000, paidOn: '2026-11-02' });
  });
});
