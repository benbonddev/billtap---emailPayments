// Probe file (disposable copy only). Builds each M15-M17 case, calls decide + applyChanges, dumps JSON.
import * as fs from 'fs';
import type { HostBill } from '../../ports/host';
import type { Allocation, CycleState, Overlay, PaymentAttempt } from '../../records/records';
import { decide } from '../decide';
import { combinedOf } from '../combine';
import { applyChanges } from '../state';
import { resolveEvent } from '../owner';
import { bankingCalendar } from '../../core/bankingCalendar';
import type { DecideInput, EngineEvent, EngineState, ReportedFailure } from '../types';
import {
  alloc, at, attempt, bill, binding, claim, ev, input, interp, loc, openOcc, settledOcc, verified,
} from './fixturesA';
import type { AttemptOpts } from './fixturesA';

const OUT = '/tmp/p2g3-m14/out';
fs.mkdirSync(OUT, { recursive: true });
const B = 'bill-A';
const DUE = `${B}@2026-11-20`;
const OCT = `${B}@2026-10-20`;
const DEC = `${B}@2026-12-20`;

interface Step { label: string; date: string; events: EngineEvent[] }
interface Sc {
  descr: string;
  bills: HostBill[];
  attempts?: PaymentAttempt[];
  allocations?: Allocation[];
  overlays?: Overlay[];
  cycles?: CycleState[];
  reportedFailures?: ReportedFailure[];
  steps: Step[];
}

const rcpt = (date: string, conf?: string, cents = 10000) => claim('received', [loc(cents, 'paid')], date, conf === undefined ? {} : { conf });
const ret = (date: string, cents = 10000, conf?: string) => claim('returned', [loc(cents, 'paid')], date, conf === undefined ? {} : { conf });
const fail = (date: string, cents = 10000, conf?: string) => claim('failed', [loc(cents, 'paid')], date, conf === undefined ? {} : { conf });
const credit = (date: string, cents = 10000, conf?: string) => claim('credit', [loc(cents, 'credit')], date, conf === undefined ? {} : { conf });
const one = (...claims: ReturnType<typeof claim>[]): EngineEvent[] => [ev(0, interp('bnd-A1', claims))];
const att = (o: AttemptOpts) => attempt(o);
const oneOcc = (owed = 10000) => [bill({ occurrences: [openOcc(B, '2026-11-20', owed)] })];

const cases: Record<string, Sc> = {};
const add = (name: string, sc: Sc): void => { cases[name] = sc; };

// ------------------------------------------------------------------ C18-4a
for (const D of ['2026-11-04', '2026-11-06', '2026-11-07', '2026-11-09']) {
  for (const w of ['rev', 'none'] as const) {
    for (const arr of ['wl', 'lw'] as const) {
      if (arr === 'lw' && !(D === '2026-11-04' || D === '2026-11-07')) continue;
      const aw = att({ id: 'att-w', amountCents: 10000, effectiveDate: '2026-11-01', lifecycle: 'withdrawn', withdrawnBy: 'undo' });
      const al = att({ id: 'att-l', amountCents: 10000, effectiveDate: '2026-11-04', confirmationNumber: 'C123' });
      add(`4a_D${D.slice(5)}_w${w}_${arr}`, {
        descr: `undone att-w ($100, Nov 1, no number, alloc ${w}); live att-l ($100, Nov 4, C123); receipt C123 $100 dated ${D}; attempts array order ${arr}`,
        bills: oneOcc(),
        attempts: arr === 'wl' ? [aw, al] : [al, aw],
        allocations: [...(w === 'rev' ? [alloc('al-w', 'att-w', DUE, 10000, at('2026-11-02'))] : []), alloc('al-l', 'att-l', DUE, 10000)],
        steps: [{ label: 'receipt C123', date: D, events: one(rcpt(D, 'C123')) }],
      });
    }
  }
}

// ------------------------------------------------------------------ C18-4b
const b4 = (name: string, descr: string, undone: string, liveDate: string, liveLife: 'accepted' | 'scheduled', recDate: string, ids?: { w: string; l: string }): void => {
  const idw = ids?.w ?? 'att-w';
  const idl = ids?.l ?? 'att-l';
  add(name, {
    descr,
    bills: oneOcc(),
    attempts: [
      att({ id: idw, amountCents: 10000, effectiveDate: undone, lifecycle: 'withdrawn', withdrawnBy: 'undo' }),
      att({ id: idl, amountCents: 10000, effectiveDate: liveDate, lifecycle: liveLife, source: liveLife === 'scheduled' ? 'scheduled' : 'reported' }),
    ],
    allocations: [alloc('al-w', idw, DUE, 10000, at('2026-11-02')), alloc('al-l', idl, DUE, 10000)],
    steps: [{ label: 'receipt no number', date: recDate, events: one(rcpt(recDate)) }],
  });
};
b4('4b_v1', 'undone Nov 8 (2d from receipt), live accepted Nov 6 (4d), receipt Nov 10, no number', '2026-11-08', '2026-11-06', 'accepted', '2026-11-10');
b4('4b_v2', 'undone Nov 4 (6d: outside step-0 window), live accepted Nov 6 (4d), receipt Nov 10', '2026-11-04', '2026-11-06', 'accepted', '2026-11-10');
b4('4b_v3', 'undone Nov 8, live accepted Nov 12 (2d after receipt), receipt Nov 10', '2026-11-08', '2026-11-12', 'accepted', '2026-11-10');
b4('4b_v4', 'undone Nov 8, live scheduled Nov 9 (window Nov 7..+5 banking days), receipt Nov 10', '2026-11-08', '2026-11-09', 'scheduled', '2026-11-10');
b4('4b_v5', 'undone Nov 3 (7d: outside step 0), live scheduled Nov 9, receipt Nov 10', '2026-11-03', '2026-11-09', 'scheduled', '2026-11-10');
b4('4b_v6', 'undone Nov 10 (same day), live accepted Nov 10 (same day), receipt Nov 10', '2026-11-10', '2026-11-10', 'accepted', '2026-11-10');
b4('4b_v7', 'undone Nov 5 (exactly 5d), live accepted Nov 15 (exactly 5d), receipt Nov 10', '2026-11-05', '2026-11-15', 'accepted', '2026-11-10');
b4('4b_v8', 'undone Nov 4 (6d out), live accepted Nov 16 (6d out), receipt Nov 10', '2026-11-04', '2026-11-16', 'accepted', '2026-11-10');
b4('4b_v1_idswap', 'as v1 but ids att-a (undone) att-b? swapped: undone has the larger id', '2026-11-08', '2026-11-06', 'accepted', '2026-11-10', { w: 'att-z', l: 'att-a' });

// ------------------------------------------------------------------ C18-4c
add('4c_i_accepted', {
  descr: 'one live accepted $100 Nov 4, no undone; receipt $100 Nov 6 no number',
  bills: oneOcc(),
  attempts: [att({ id: 'att-l', amountCents: 10000, effectiveDate: '2026-11-04' })],
  allocations: [alloc('al-l', 'att-l', DUE, 10000)],
  steps: [{ label: 'receipt', date: '2026-11-06', events: one(rcpt('2026-11-06')) }],
});
add('4c_i_scheduled', {
  descr: 'one live scheduled $100 Nov 6, no undone; receipt $100 Nov 6 no number',
  bills: oneOcc(),
  attempts: [att({ id: 'att-l', amountCents: 10000, effectiveDate: '2026-11-06', source: 'scheduled', lifecycle: 'scheduled' })],
  allocations: [alloc('al-l', 'att-l', DUE, 10000)],
  steps: [{ label: 'receipt', date: '2026-11-06', events: one(rcpt('2026-11-06')) }],
});
add('4c_i_accepted_conf', {
  descr: 'one live accepted $100 Nov 4 conf C123, no undone; receipt $100 Nov 6 conf C123',
  bills: oneOcc(),
  attempts: [att({ id: 'att-l', amountCents: 10000, effectiveDate: '2026-11-04', confirmationNumber: 'C123' })],
  allocations: [alloc('al-l', 'att-l', DUE, 10000)],
  steps: [{ label: 'receipt', date: '2026-11-06', events: one(rcpt('2026-11-06', 'C123')) }],
});
for (const by of ['undo', 'remove'] as const) {
  for (const [D, cents] of [['2026-11-01', 10000], ['2026-11-25', 10000], ['2026-11-01', 5000]] as const) {
    add(`4c_ii_${by}_D${D.slice(5)}_c${cents}`, {
      descr: `undone (${by}) $100 Nov 1 conf C123 only; receipt conf C123 $${cents / 100} dated ${D}`,
      bills: oneOcc(),
      attempts: [att({ id: 'att-w', amountCents: 10000, effectiveDate: '2026-11-01', lifecycle: 'withdrawn', withdrawnBy: by, confirmationNumber: 'C123' })],
      allocations: [alloc('al-w', 'att-w', DUE, 10000, at('2026-11-02'))],
      steps: [{ label: 'receipt C123', date: D, events: one(rcpt(D, 'C123', cents)) }],
    });
  }
}
add('4c_ii_noalloc_D11-04', {
  descr: 'undone $100 Nov 1 conf C123 only, no allocation at all; receipt conf C123 $100 Nov 4',
  bills: oneOcc(),
  attempts: [att({ id: 'att-w', amountCents: 10000, effectiveDate: '2026-11-01', lifecycle: 'withdrawn', withdrawnBy: 'undo', confirmationNumber: 'C123' })],
  steps: [{ label: 'receipt C123', date: '2026-11-04', events: one(rcpt('2026-11-04', 'C123')) }],
});

// ------------------------------------------------------------------ C18-4d
const entryBill = (paidOn: string): HostBill[] => [bill({ occurrences: [settledOcc(B, '2026-11-20', 10000, 'pay-1', paidOn)] })];
const d4 = (name: string, descr: string, undone: string, entry: string, rec: string, conf?: string): void => add(name, {
  descr,
  bills: entryBill(entry),
  attempts: [att({ id: 'att-w', amountCents: 10000, effectiveDate: undone, lifecycle: 'withdrawn', withdrawnBy: 'undo', ...(conf !== undefined ? { confirmationNumber: 'X9' } : {}) })],
  allocations: [alloc('al-w', 'att-w', DUE, 10000, at('2026-11-02'))],
  steps: [{ label: 'receipt no number', date: rec, events: one(rcpt(rec)) }],
});
d4('4d_v1', 'undone Nov 8, entry pay-1 Nov 9 $100, receipt Nov 10 $100 no number', '2026-11-08', '2026-11-09', '2026-11-10');
d4('4d_v2', 'undone Nov 3 (7d: outside step-0 window), entry Nov 9, receipt Nov 10', '2026-11-03', '2026-11-09', '2026-11-10');
d4('4d_v3', 'undone Nov 8, entry Nov 3 (7d: outside step-4 window), receipt Nov 10', '2026-11-08', '2026-11-03', '2026-11-10');
d4('4d_v4', 'undone Nov 3 and entry Nov 3, both outside 5 days, receipt Nov 10', '2026-11-03', '2026-11-03', '2026-11-10');
d4('4d_v5', 'undone Nov 8 with number X9 (receipt has none: not conflicting), entry Nov 9, receipt Nov 10', '2026-11-08', '2026-11-09', '2026-11-10', 'X9');

// ------------------------------------------------------------------ C18-5a
const F12 = (cents = 10000): ReportedFailure => ({ billId: B, claim: fail('2026-11-12', cents), observationId: 'obs-f12' });
const R8 = (cents = 10000): ReportedFailure => ({ billId: B, claim: ret('2026-11-08', cents), observationId: 'obs-r8' });
add('5a_F12first', {
  descr: 'receipt $100 Nov 10; reportedFailures [failed Nov 12 $100, returned Nov 8 $100] (no numbers)',
  bills: oneOcc(), reportedFailures: [F12(), R8()],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5a_R8first', {
  descr: 'receipt $100 Nov 10; reportedFailures [returned Nov 8 $100, failed Nov 12 $100] (no numbers)',
  bills: oneOcc(), reportedFailures: [R8(), F12()],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5a_amt50_F12first', {
  descr: 'as 5a_F12first but the failures are $50 (receipt $100)',
  bills: oneOcc(), reportedFailures: [F12(5000), R8(5000)],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5a_none', {
  descr: 'control: receipt $100 Nov 10, no failures on record',
  bills: oneOcc(),
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5a_F12only', {
  descr: 'only failed Nov 12 on record',
  bills: oneOcc(), reportedFailures: [F12()],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5a_R8only', {
  descr: 'only returned Nov 8 on record',
  bills: oneOcc(), reportedFailures: [R8()],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});

// ------------------------------------------------------------------ C18-5b
const rf = (date: string, kind: 'failed' | 'returned' | 'cancelled', cents = 10000, obs = `obs-${date}`): ReportedFailure => ({
  billId: B, claim: claim(kind, [loc(cents, 'paid')], date), observationId: obs,
});
for (const order of ['AB', 'BA'] as const) {
  const l = [rf('2026-11-10', 'failed'), rf('2026-11-12', 'returned')];
  add(`5b_r1_${order}`, {
    descr: `receipt $100 Nov 10; reportedFailures failed Nov 10 + returned Nov 12 (both $100), order ${order}`,
    bills: oneOcc(), reportedFailures: order === 'AB' ? l : l.slice().reverse(),
    steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
  });
  const l2 = [rf('2026-11-12', 'failed'), rf('2026-11-15', 'cancelled')];
  add(`5b_r2_${order}`, {
    descr: `receipt $100 Nov 10; reportedFailures failed Nov 12 + cancelled Nov 15 (both $100), order ${order}`,
    bills: oneOcc(), reportedFailures: order === 'AB' ? l2 : l2.slice().reverse(),
    steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
  });
  const l3 = [rf('2026-11-12', 'failed'), rf('2026-11-08', 'returned', 5000), rf('2026-12-30', 'failed')];
  add(`5b_r3_nonfitting_${order}`, {
    descr: `receipt $100 Nov 10; failed Nov 12 $100 (fits) + returned Nov 8 $50 (amount differs) + failed Dec 30 $100 (outside watch), order ${order}`,
    bills: oneOcc(), reportedFailures: order === 'AB' ? l3 : l3.slice().reverse(),
    steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
  });
}
add('5b_r4_attempt_and_reported', {
  descr: 'receipt $100 Nov 10; stored failed attempt (effective Nov 8, ended Nov 12, $100) + reportedFailures [returned Nov 8 $100]',
  bills: oneOcc(), reportedFailures: [rf('2026-11-08', 'returned')],
  attempts: [att({ id: 'att-f', amountCents: 10000, effectiveDate: '2026-11-08', lifecycle: 'failed', endedOn: '2026-11-12' })],
  allocations: [alloc('al-f', 'att-f', DUE, 10000, at('2026-11-12'))],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});
add('5b_r5_failedAttempt_only', {
  descr: 'receipt $100 Nov 10; stored failed attempt (effective Nov 8, ended Nov 10, $100) only',
  bills: oneOcc(),
  attempts: [att({ id: 'att-f', amountCents: 10000, effectiveDate: '2026-11-08', lifecycle: 'failed', endedOn: '2026-11-10' })],
  allocations: [alloc('al-f', 'att-f', DUE, 10000, at('2026-11-10'))],
  steps: [{ label: 'receipt', date: '2026-11-10', events: one(rcpt('2026-11-10')) }],
});

// ------------------------------------------------------------------ C18-5c
const E = { same: ['2026-09-30', '2026-09-30'], failEarlier: ['2026-09-28', '2026-09-30'], cancEarlier: ['2026-09-30', '2026-09-28'] } as const;
const octBill = (): HostBill[] => [bill({ occurrences: [openOcc(B, '2026-10-20', 10000)] })];
for (const [dn, [ef, ec]] of Object.entries(E)) {
  for (const arr of ['FC', 'CF'] as const) {
    for (const ids of ['fail1', 'fail2'] as const) {
      const idf = ids === 'fail1' ? 'att-1' : 'att-2';
      const idc = ids === 'fail1' ? 'att-2' : 'att-1';
      const af = att({ id: idf, amountCents: 10000, effectiveDate: ef as string, lifecycle: 'failed', endedOn: '2026-10-02', confirmationNumber: 'C555' });
      const ac = att({ id: idc, amountCents: 10000, effectiveDate: ec as string, lifecycle: 'cancelled', endedOn: '2026-10-09', confirmationNumber: 'C555' });
      add(`5c_dates-${dn}_arr${arr}_ids-${ids}`, {
        descr: `failed ${idf} (eff ${ef}, ended Oct 2) + cancelled ${idc} (eff ${ec}, ended Oct 9), both $100 conf C555; receipt C555 $100 Oct 5; attempts array ${arr}`,
        bills: octBill(), attempts: arr === 'FC' ? [af, ac] : [ac, af],
        allocations: [alloc(`al-${idf}`, idf, OCT, 10000, at('2026-10-02')), alloc(`al-${idc}`, idc, OCT, 10000, at('2026-10-09'))],
        steps: [{ label: 'receipt C555', date: '2026-10-05', events: one(rcpt('2026-10-05', 'C555')) }],
      });
    }
  }
}
add('5c_noalloc_same_arrFC_ids-fail1', {
  descr: 'as 5c same dates/FC/fail1 but neither attempt has an allocation',
  bills: octBill(),
  attempts: [
    att({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-09-30', lifecycle: 'failed', endedOn: '2026-10-02', confirmationNumber: 'C555' }),
    att({ id: 'att-2', amountCents: 10000, effectiveDate: '2026-09-30', lifecycle: 'cancelled', endedOn: '2026-10-09', confirmationNumber: 'C555' }),
  ],
  steps: [{ label: 'receipt C555', date: '2026-10-05', events: one(rcpt('2026-10-05', 'C555')) }],
});

// ------------------------------------------------------------------ C18-5d
const d5 = (name: string, descr: string, effective: string, ended: string, withReturn = true): void => add(name, {
  descr, bills: octBill(),
  attempts: [att({ id: 'att-f', amountCents: 10000, effectiveDate: effective, lifecycle: 'failed', endedOn: ended })],
  allocations: [alloc('al-f', 'att-f', OCT, 10000, at(ended))],
  reportedFailures: withReturn ? [{ billId: B, claim: ret('2026-10-03'), observationId: 'obs-r3' }] : [],
  steps: [{ label: 'receipt no number', date: '2026-10-05', events: one(rcpt('2026-10-05')) }],
});
d5('5d_main', 'failed attempt (eff Oct 1, ended Oct 10) + reported return Oct 3; receipt $100 Oct 5', '2026-10-01', '2026-10-10');
d5('5d_control', 'failed attempt (eff Oct 1, ended Oct 3) + reported return Oct 3; receipt Oct 5', '2026-10-01', '2026-10-03');
d5('5d_main_noreturn', 'failed attempt (eff Oct 1, ended Oct 10) only; receipt Oct 5', '2026-10-01', '2026-10-10', false);
d5('5d_control_noreturn', 'failed attempt (eff Oct 1, ended Oct 3) only; receipt Oct 5', '2026-10-01', '2026-10-03', false);
d5('5d_far_main', 'failed attempt (eff Sep 20: 15d from receipt; ended Oct 10) + reported return Oct 3; receipt Oct 5', '2026-09-20', '2026-10-10');
d5('5d_far_control', 'failed attempt (eff Sep 20; ended Oct 3) + reported return Oct 3; receipt Oct 5', '2026-09-20', '2026-10-03');

// ------------------------------------------------------------------ C18-5e
const a1 = att({ id: 'a1', amountCents: 10000, effectiveDate: '2026-10-08' });
const st5e = (): Partial<Sc> => ({ bills: octBill(), attempts: [a1], allocations: [alloc('al-1', 'a1', OCT, 10000)] });
add('5e_S1_oneEvent_oneInterp', {
  descr: 'one email, one event, one interpretation, claims [returned Oct 10 $100, received Oct 12 $100]; a1 accepted $100 Oct 8',
  ...st5e() as Sc, steps: [{ label: 'email', date: '2026-10-12', events: one(ret('2026-10-10'), rcpt('2026-10-12')) }],
});
add('5e_S1b_oneEvent_receiptListedFirst', {
  descr: 'as S1 with claims listed [received, returned]',
  ...st5e() as Sc, steps: [{ label: 'email', date: '2026-10-12', events: one(rcpt('2026-10-12'), ret('2026-10-10')) }],
});
add('5e_S2_twoEvents_returnFirst', {
  descr: 'one email, two events [0: returned Oct 10, 1: received Oct 12]',
  ...st5e() as Sc, steps: [{ label: 'email', date: '2026-10-12', events: [ev(0, interp('bnd-A1', [ret('2026-10-10')])), ev(1, interp('bnd-A1', [rcpt('2026-10-12')]))] }],
});
add('5e_S3_twoEvents_receiptFirst', {
  descr: 'one email, two events [0: received Oct 12, 1: returned Oct 10]',
  ...st5e() as Sc, steps: [{ label: 'email', date: '2026-10-12', events: [ev(0, interp('bnd-A1', [rcpt('2026-10-12')])), ev(1, interp('bnd-A1', [ret('2026-10-10')]))] }],
});
add('5e_X1_separate_returnThenReceipt', {
  descr: 'substitute: two separate emails, return (Oct 10) then receipt (Oct 12)',
  ...st5e() as Sc, steps: [
    { label: 'email 1: return', date: '2026-10-10', events: one(ret('2026-10-10')) },
    { label: 'email 2: receipt', date: '2026-10-12', events: one(rcpt('2026-10-12')) },
  ],
});
add('5e_X2_separate_receiptThenReturn', {
  descr: 'substitute: two separate emails, receipt (Oct 12) then return (Oct 10)',
  ...st5e() as Sc, steps: [
    { label: 'email 1: receipt', date: '2026-10-12', events: one(rcpt('2026-10-12')) },
    { label: 'email 2: return', date: '2026-10-12', events: one(ret('2026-10-10')) },
  ],
});

// ------------------------------------------------------------------ C18-6
const acc = (id: string, date: string, conf?: string, cents = 10000, life: PaymentAttempt['lifecycle'] = 'accepted', extra: Partial<AttemptOpts> = {}) =>
  att({ id, amountCents: cents, effectiveDate: date, lifecycle: life, ...(conf !== undefined ? { confirmationNumber: conf } : {}), ...extra });
const cr = (date = '2026-11-08', cents = 10000, conf?: string) => one(credit(date, cents, conf));
// 6a
for (const dn of ['differ', 'same'] as const) {
  for (const ids of ['A1', 'A2'] as const) {
    for (const arr of ['AB', 'BA'] as const) {
      const [da, db] = dn === 'differ' ? ['2026-11-01', '2026-11-03'] : ['2026-11-03', '2026-11-03'];
      const ia = ids === 'A1' ? 'att-1' : 'att-2';
      const ib = ids === 'A1' ? 'att-2' : 'att-1';
      const A = acc(ia, da);
      const Bb = acc(ib, db);
      add(`6a_dates-${dn}_ids-${ids}_arr${arr}`, {
        descr: `credit $100 Nov 8; accepted ${ia} ($100, ${da}) and ${ib} ($100, ${db}), both live-allocated to ${DUE} (owed $200); attempts array ${arr}`,
        bills: oneOcc(20000), attempts: arr === 'AB' ? [A, Bb] : [Bb, A],
        allocations: [alloc('al-a', ia, DUE, 10000), alloc('al-b', ib, DUE, 10000)],
        steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
      });
    }
  }
}
add('6a_twoCycles', {
  descr: 'credit $100 Nov 8; accepted att-1 ($100 Nov 1) allocated to Oct 20 cycle, att-2 ($100 Nov 3) to Nov 20 cycle; occurrences Oct 20, Nov 20, Dec 20',
  bills: [bill({ occurrences: [openOcc(B, '2026-10-20', 10000), openOcc(B, '2026-11-20', 10000), openOcc(B, '2026-12-20', 10000)] })],
  attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-a', 'att-1', OCT, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6a_twoCycles_dueDec', {
  descr: 'credit $100 Nov 8; att-1 ($100 Nov 1) -> Nov 20 cycle (watch ends Nov 29: next window), att-2 ($100 Nov 3) -> same; occurrences Nov 20, Dec 20',
  bills: [bill({ occurrences: [openOcc(B, '2026-11-20', 10000), openOcc(B, '2026-12-20', 10000)] })],
  attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
// 6b
add('6b_unalloc_earlier', {
  descr: 'credit $100 Nov 8; att-1 ($100 Nov 1) has no allocation; att-2 ($100 Nov 3) allocated live',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6b_reversedOnly_earlier', {
  descr: 'credit $100 Nov 8; att-1 has only a reversed allocation; att-2 allocated live',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000, at('2026-11-02')), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6b_unalloc_later_control', {
  descr: 'control: att-1 ($100 Nov 1) allocated; att-2 ($100 Nov 3) unallocated',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6b_unalloc_earlier_idswap', {
  descr: 'credit $100 Nov 8; earlier (Nov 1) att-2 unallocated; later (Nov 3) att-1 allocated (ids swapped)',
  bills: oneOcc(), attempts: [acc('att-2', '2026-11-01'), acc('att-1', '2026-11-03')],
  allocations: [alloc('al-b', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6b_unalloc_earlier_withEntry', {
  descr: 'as 6b_unalloc_earlier plus the user entry pay-1 $100 Nov 5 on the Nov 20 cycle',
  bills: [bill({ occurrences: [settledOcc(B, '2026-11-20', 10000, 'pay-1', '2026-11-05')] })],
  attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03')],
  allocations: [alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
// 6c
add('6c_namedLater', {
  descr: 'credit conf X2 $100 Nov 8; att-1 ($100 Nov 1, conf X1), att-2 ($100 Nov 3, conf X2)',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-01', 'X1'), acc('att-2', '2026-11-03', 'X2')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit X2', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X2') }],
});
add('6c_namedEarlier', {
  descr: 'credit conf X1 $100 Nov 8; same attempts',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-01', 'X1'), acc('att-2', '2026-11-03', 'X2')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit X1', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X1') }],
});
add('6c_namedLater_earlierNoNumber', {
  descr: 'credit conf X2 $100 Nov 8; att-1 ($100 Nov 1, no conf), att-2 ($100 Nov 3, conf X2)',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-01'), acc('att-2', '2026-11-03', 'X2')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit X2', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X2') }],
});
add('6c_namedLater_earlierOutsideWatch', {
  descr: 'credit conf X2 $100 Nov 8; att-1 ($100 Sep 20, conf X1: watch ended Oct 25), att-2 ($100 Nov 3, conf X2)',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-09-20', 'X1'), acc('att-2', '2026-11-03', 'X2')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit X2', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X2') }],
});
add('6c_namedLater_creditAmt5000', {
  descr: 'credit conf X2 $50 Nov 8; att-1 ($100 conf X1), att-2 ($100 conf X2)',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-01', 'X1'), acc('att-2', '2026-11-03', 'X2')],
  allocations: [alloc('al-a', 'att-1', DUE, 10000), alloc('al-b', 'att-2', DUE, 10000)],
  steps: [{ label: 'credit X2 $50', date: '2026-11-08', events: cr('2026-11-08', 5000, 'X2') }],
});
add('6c_namedLater_idswap_arrBA', {
  descr: 'credit conf X2; att-2 has conf X1 ... ids swapped: earlier (Nov 1) att-2 conf X1, later (Nov 3) att-1 conf X2, array reversed',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-03', 'X2'), acc('att-2', '2026-11-01', 'X1')],
  allocations: [alloc('al-a', 'att-2', DUE, 10000), alloc('al-b', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit X2', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X2') }],
});
add('6c_numberOnlyNoAmountMatch', {
  descr: 'credit conf X2 $100 Nov 8; att-1 ($70 Nov 1 conf X1), att-2 ($70 Nov 3 conf X2): number names att-2, no amount equal',
  bills: oneOcc(20000), attempts: [acc('att-1', '2026-11-01', 'X1', 7000), acc('att-2', '2026-11-03', 'X2', 7000)],
  allocations: [alloc('al-a', 'att-1', DUE, 7000), alloc('al-b', 'att-2', DUE, 7000)],
  steps: [{ label: 'credit X2', date: '2026-11-08', events: cr('2026-11-08', 10000, 'X2') }],
});
// 6d
add('6d_i_one', {
  descr: 'credit $100 Nov 8; one accepted $100 Nov 3',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-03')], allocations: [alloc('al-a', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_none', {
  descr: 'credit $100 Nov 8; no attempts, no entries',
  bills: oneOcc(), steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_scheduledOnly', {
  descr: 'credit $100 Nov 8; only a scheduled $100 payment (Nov 3)',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-03', undefined, 10000, 'scheduled', { source: 'scheduled' })], allocations: [alloc('al-a', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_amountDiffers', {
  descr: 'credit $100 Nov 8; accepted $70 Nov 3',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-03', undefined, 7000)], allocations: [alloc('al-a', 'att-1', DUE, 7000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_paymentAfterCredit', {
  descr: 'credit $100 Nov 8; accepted $100 dated Nov 10 (after the credit)',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-10')], allocations: [alloc('al-a', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_afterWatch', {
  descr: 'credit $100 Nov 8; accepted $100 Sep 20 (single-occurrence cap Oct 25)',
  bills: oneOcc(), attempts: [acc('att-1', '2026-09-20')], allocations: [alloc('al-a', 'att-1', DUE, 10000)],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_failedOnly', {
  descr: 'credit $100 Nov 8; only a failed $100 attempt Nov 3 (ended Nov 5)',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-03', undefined, 10000, 'failed', { endedOn: '2026-11-05' })], allocations: [alloc('al-a', 'att-1', DUE, 10000, at('2026-11-05'))],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_withdrawnOnly', {
  descr: 'credit $100 Nov 8; only a withdrawn $100 attempt Nov 3',
  bills: oneOcc(), attempts: [acc('att-1', '2026-11-03', undefined, 10000, 'withdrawn', { withdrawnBy: 'undo' })], allocations: [alloc('al-a', 'att-1', DUE, 10000, at('2026-11-04'))],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});
add('6d_ii_entryOnly', {
  descr: 'credit $100 Nov 8; no attempts; user entry pay-1 $100 Nov 5',
  bills: [bill({ occurrences: [settledOcc(B, '2026-11-20', 10000, 'pay-1', '2026-11-05')] })],
  steps: [{ label: 'credit', date: '2026-11-08', events: cr() }],
});

// ------------------------------------------------------------------ runner
type J = unknown;
const jsonClone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function combinedDump(state: EngineState): Record<string, J> {
  const out: Record<string, J> = {};
  for (const b of state.host) for (const o of b.occurrences) {
    const c = combinedOf(o.key, state);
    out[o.key] = c === undefined ? null : {
      owedCents: c.owedCents, remainingCents: c.remainingCents, settled: c.settled, basis: c.basis,
      rows: c.countedPayments.map((p) => `${p.side}:${p.id}:${p.amountCents}:${p.paidOn}`), flagged: c.flaggedPayments,
      notYetScheduledCents: c.notYetScheduledCents, totalsCents: c.totalsCents,
    };
  }
  return out;
}

function deepFreeze<T>(x: T): T {
  if (x !== null && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x as Record<string, unknown>)) deepFreeze(v);
  }
  return x;
}

function run(name: string, sc: Sc): J {
  let state: EngineState = {
    bindings: [binding()], host: sc.bills, cycles: sc.cycles ?? [], attempts: sc.attempts ?? [], allocations: sc.allocations ?? [],
    overlays: sc.overlays ?? [], pending: [], ...(sc.reportedFailures !== undefined ? { reportedFailures: sc.reportedFailures } : {}),
  };
  const steps: J[] = [];
  for (const st of sc.steps) {
    const di: DecideInput = {
      ...input({ bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles as never, attempts: state.attempts as never,
        allocations: state.allocations as never, overlays: state.overlays as never, verdict: verified(at(st.date)), now: at(st.date), events: st.events }),
      ...(state.reportedFailures !== undefined ? { reportedFailures: state.reportedFailures } : {}),
    };
    const before = JSON.stringify(di);
    const stateBefore = JSON.stringify(state);
    deepFreeze(di);
    const combinedBefore = combinedDump(state);
    const resolutions = st.events.map((e) => {
      const r = resolveEvent({ event: e, state, calendar: bankingCalendar(di.calendar), email: st.events });
      if (r.kind === 'single') {
        const { cand: _c, ...rest } = r.res;
        return { event: e.eventIndex, kind: 'single', res: rest };
      }
      if (r.kind === 'several') return { event: e.eventIndex, kind: 'several', list: r.list.map((x) => { const { cand: _c, ...rest } = x; return rest; }) };
      return { event: e.eventIndex, kind: 'none' };
    });
    let thrown: J = null;
    let proposals: ReturnType<typeof decide> = [];
    try { proposals = decide(di); } catch (e) { thrown = { type: (e as Error).constructor.name, message: (e as Error).message }; }
    const mutated = JSON.stringify(di) !== before;
    let after = state;
    proposals.forEach((p, i) => { after = applyChanges(after, p.changes, i); });
    const stateMutated = JSON.stringify(state) !== stateBefore;
    steps.push({
      label: st.label, date: st.date,
      inputBefore: {
        host: state.host.map((b) => ({ billId: b.billId, amountKind: b.amount.kind, occurrences: b.occurrences.map((o) => ({ key: o.key, due: o.dueDate, owed: o.owedCents, remaining: o.remainingCents, state: o.state, payments: o.payments.map((p) => `${p.paymentId}:${p.amountCents}:${p.paidOn}:${p.intent}`) })) })),
        attempts: state.attempts.map((a) => `${a.id}|${a.lifecycle}${a.withdrawnBy ? '(' + a.withdrawnBy + ')' : ''}|src=${a.source}|${a.amountCents}|eff=${a.effectiveDate}|conf=${a.confirmationNumber ?? '-'}|ended=${a.endedOn ?? '-'}`),
        allocations: state.allocations.map((a) => `${a.id}|${a.attemptId}|${a.occurrence}|${a.amountCents}|reversedAt=${a.reversedAt ?? '-'}`),
        reportedFailures: (state.reportedFailures ?? []).map((r) => `${r.claim.kind}|${r.claim.effectiveDate}|${r.claim.amounts.map((x) => x.amountCents).join('/')}|conf=${r.claim.confirmationNumber ?? '-'}|obs=${r.observationId}`),
        events: st.events.map((e) => ({ eventIndex: e.eventIndex, interpretations: e.interpretations.map((i) => ({ binding: i.binding, claims: i.claims.map((c) => `${c.kind}|${c.effectiveDate}|dateMeaning=${c.dateMeaning}|${c.amounts.map((x) => `${x.meaning}:${x.amountCents}:${x.source}`).join('/')}|conf=${c.confirmationNumber ?? '-'}`) })) })),
        verdict: 'verified, signer acmepower.example', location: 'inbox', now: st.date,
      }, thrown, argumentChanged: mutated, stateChangedByApply: stateMutated,
      startResolutions: resolutions,
      proposals: proposals.map((p) => ({
        subject: p.subject, billId: p.billId, occurrence: p.occurrence, outcome: p.outcome, ruleId: p.ruleId, result: p.result,
        reasons: p.reasons, owner: p.owner, candidates: p.candidates, acceptedSigner: p.acceptedSigner, ownerLocator: p.ownerLocator,
        changes: p.changes, effects: p.effects, cards: p.cards, facts: p.inputs.facts,
      })),
      combinedBefore, combinedAfter: combinedDump(after),
      attemptsAfter: after.attempts.map((a) => `${a.id}|${a.lifecycle}|${a.source}|${a.amountCents}|${a.effectiveDate}|conf=${a.confirmationNumber ?? '-'}|ended=${a.endedOn ?? '-'}|link=${a.linkedPaymentId ?? '-'}|ev=${a.evidenceIds.join(',')}`),
      allocationsAfter: after.allocations.map((a) => `${a.id}|${a.attemptId}|${a.occurrence}|${a.amountCents}|rev=${a.reversedAt ?? '-'}`),
      overlaysAfter: after.overlays,
      cyclesAfter: after.cycles,
    });
    state = after;
  }
  const res = { name, descr: sc.descr, steps };
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(res, null, 1));
  return res;
}

describe('g3', () => {
  for (const [name, sc] of Object.entries(cases)) {
    test(`CASE ${name}`, () => { run(name, sc); });
  }
});
