// The combined view (07 "The combined view", DD-06, DD-38, DD-45; S3 notes, section 5): one
// computation of "what's paid, and what's still owed?" for an occurrence, used by the engine's
// matching and coverage tests and by every surface through `combineCycle`.

import { dayNumber } from '../core/civilDate';
import { emailDerived, readEmailDerived } from '../core/emailDerived';
import type { EmailDerived } from '../core/emailDerived';
import type { Cents, CivilDate, OccurrenceKey, PaymentId } from '../core/types';
import type { HostOccurrence } from '../ports/host';
import type { EmailCycleView } from '../app/types';
import type { Allocation } from '../records/records';
import { allocationState, lastHeldOf } from './allocation';
import type { CombinedCycle, EngineState } from './types';

/** `EmailCycleView` without cards and links: the fields the arithmetic reads (S3 notes, item 10). */
export interface EmailCycleFacts {
  readonly emailPayments: readonly {
    readonly ref: string;
    readonly amountCents: Cents;
    readonly paidOn: CivilDate;
    readonly source: 'reported' | 'recorded' | 'assumed' | 'manual';
    readonly status: 'accepted' | 'failed' | 'cancelled';
    readonly endedOn: CivilDate | null;
    readonly linkedTo?: PaymentId;
  }[];
  readonly overlays: readonly {
    readonly paymentId: PaymentId;
    readonly status: 'confirmed' | 'failed';
    readonly amountCents?: Cents;
    readonly paidOn?: CivilDate;
    readonly failedOn?: CivilDate;
  }[];
  readonly toCheck: readonly PaymentId[];
  readonly expected?: { readonly amountCents: Cents; readonly basis: 'statement' | 'minimum_due' | 'whole_bill' | 'assumed_from_range' };
  readonly balanceAsOf?: { readonly amountCents: Cents; readonly asOf: CivilDate };
  readonly closed?: { readonly reason: 'nothing_due' | 'settled_per_statement' | 'skipped' | 'details_removed' };
  readonly scheduled?: { readonly amountCents: Cents; readonly on: CivilDate };
  readonly revision: number;
  readonly needsPlacing?: readonly { readonly ref: string; readonly amountCents: Cents; readonly paidOn: CivilDate; readonly source: string }[];
  readonly manualPayments?: readonly { readonly paymentId: PaymentId; readonly notLinkableTo: readonly string[] }[];
  readonly withdrawnPayments?: readonly { readonly ref: string; readonly amountCents: Cents; readonly effectiveDate: CivilDate; readonly withdrawnBy: 'undo' | 'remove' }[];
}

/**
 * The user's own correction of an entry: the latest amount and date any of its overlays carries, whether it later
 * failed or not (cycle 10: a failure never erases what the user said the payment was). Read by the combined view and
 * by every relation test (`entryNow`), so the two agree.
 */
export function correctionFor<O extends { readonly paymentId: PaymentId; readonly amountCents?: Cents; readonly paidOn?: CivilDate }>(
  overlays: readonly O[], paymentId: PaymentId,
): { amountCents?: Cents; paidOn?: CivilDate } {
  const out: { amountCents?: Cents; paidOn?: CivilDate } = {};
  for (const o of overlays) {
    if (o.paymentId !== paymentId) continue;
    if (o.amountCents !== undefined) out.amountCents = o.amountCents;
    if (o.paidOn !== undefined) out.paidOn = o.paidOn;
  }
  return out;
}

/** The overlay that speaks for a user's entry: a failed one whatever its position (03: "Failed is final"), else the last. */
export function overlayFor<O extends { readonly paymentId: PaymentId; readonly status: 'confirmed' | 'failed' }>(
  overlays: readonly O[], paymentId: PaymentId,
): O | undefined {
  let last: O | undefined;
  for (const o of overlays) {
    if (o.paymentId !== paymentId) continue;
    if (o.status === 'failed') return o;
    last = o;
  }
  return last;
}

/** Two payments are one transfer when their amounts are equal and their dates within 5 days (03 "How emails relate"). */
export function withinDays(a: CivilDate, b: CivilDate, days: number): boolean {
  return Math.abs(dayNumber(a) - dayNumber(b)) <= days;
}

interface BilltapRow {
  readonly paymentId: PaymentId;
  readonly originalCents: Cents;
  readonly originalOn: CivilDate;
  readonly amountCents: Cents;
  readonly paidOn: CivilDate;
  readonly intent: 'settled' | 'partial';
  readonly failed: boolean;
  readonly failedOn: CivilDate | null;
  readonly flagged: boolean;
  readonly hasOverlay: boolean;
  readonly amountChanged: boolean;
}

const byDateThenId = <T>(date: (t: T) => CivilDate, id: (t: T) => string) => (a: T, b: T): number =>
  date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0;

/** The combined arithmetic for one occurrence (07 steps 1 to 8 with DD-38 and DD-45). */
export function combineFacts(host: HostOccurrence, f: EmailCycleFacts): CombinedCycle {
  // Step 1. BillTap's payments, with overlays and flags. A payment whose linked email pair failed or was
  // cancelled fails with it (DD-30; C4 settle table: "an overlay, or its linked pair").
  const pairEnded = new Map<PaymentId, CivilDate | null>();
  for (const e of f.emailPayments) {
    if (e.linkedTo !== undefined && e.status !== 'accepted') pairEnded.set(e.linkedTo, e.endedOn);
  }
  const billtap: BilltapRow[] = host.payments.map((p) => {
    const overlay = overlayFor(f.overlays, p.paymentId);
    const corrected = correctionFor(f.overlays, p.paymentId);
    const amountCents = corrected.amountCents ?? p.amountCents;
    const overlayFailed = overlay?.status === 'failed';
    const pairFailed = pairEnded.has(p.paymentId);
    return {
      paymentId: p.paymentId,
      originalCents: p.amountCents,
      originalOn: p.paidOn,
      amountCents,
      paidOn: corrected.paidOn ?? p.paidOn,
      intent: p.intent,
      failed: overlayFailed || pairFailed,
      failedOn: overlayFailed ? overlay?.failedOn ?? null : pairFailed ? pairEnded.get(p.paymentId) ?? null : null,
      flagged: f.toCheck.includes(p.paymentId),
      // Only an overlay that changes the entry (its amount, its date, or a failure) takes it out of pairing (cycle 1, P1).
      hasOverlay: overlay !== undefined && (overlay.amountCents !== undefined || overlay.paidOn !== undefined || overlay.status === 'failed'),
      amountChanged: overlay?.amountCents !== undefined && overlay.amountCents !== p.amountCents,
    };
  });
  const billtapCounts = (r: BilltapRow): boolean => !r.failed && !r.flagged;

  // Email payments: accepted ones count unless held by BillTap (linked, or paired by the same-payment test).
  const heldBy = heldByBilltap(billtap, f);
  const countedEmail = f.emailPayments.filter((e) => e.status === 'accepted' && !heldBy.has(e.ref));
  const countedBilltap = billtap.filter(billtapCounts);

  const countedPayments = [
    ...countedBilltap.map((r) => ({ side: 'billtap' as const, id: r.paymentId, amountCents: r.amountCents, paidOn: r.paidOn })),
    ...countedEmail.map((e) => ({ side: 'email' as const, id: e.ref, amountCents: e.amountCents, paidOn: e.paidOn })),
  ];
  const flaggedPayments = billtap.filter((r) => r.flagged).map((r) => r.paymentId);
  const sum = (xs: readonly { amountCents: Cents }[]): Cents => xs.reduce((s, x) => s + x.amountCents, 0);
  const floor0 = (n: Cents): Cents => (n < 0 ? 0 : n);

  // Step 3. A closed state owes nothing.
  if (f.closed !== undefined) {
    return {
      owedCents: 0, remainingCents: 0, settled: true, countedPayments, flaggedPayments, notYetScheduledCents: 0,
      totalsCents: f.closed.reason === 'details_removed' ? 0 : sum(countedPayments), basis: 'closed',
    };
  }

  let remainingCents: Cents;
  let basis: CombinedCycle['basis'];
  if (f.balanceAsOf !== undefined) {
    // Step 5. The statement's balance, plus payments it reflected that failed after it, less counted payments after it.
    const asOf = f.balanceAsOf.asOf;
    const addBack =
      // The entry as the user corrected it, as counted below (cycle 10).
      billtap.filter((r) => r.failed && r.paidOn <= asOf && r.failedOn !== null && r.failedOn > asOf)
        .reduce((s, r) => s + r.amountCents, 0) +
      f.emailPayments.filter((e) => e.status !== 'accepted' && e.linkedTo === undefined && e.paidOn <= asOf &&
        e.endedOn !== null && e.endedOn > asOf).reduce((s, e) => s + e.amountCents, 0);
    const after = countedPayments.filter((p) => p.paidOn > asOf);
    remainingCents = floor0(f.balanceAsOf.amountCents + addBack - sum(after));
    basis = 'balance';
  } else if (f.expected !== undefined) {
    // Step 4 with an expected amount: 07's arithmetic over counted amounts.
    remainingCents = floor0(f.expected.amountCents - sum(countedPayments));
    basis = 'expected';
  } else {
    // DD-38, DD-45: BillTap's side less the counted email payments BillTap does not hold.
    remainingCents = floor0(billtapSide(host, f, billtap, billtapCounts) - sum(countedEmail));
    basis = 'billtap';
  }
  const scheduledCents = f.scheduled?.amountCents ?? 0;
  return {
    owedCents: f.expected?.amountCents ?? host.owedCents,
    remainingCents,
    settled: remainingCents === 0 && flaggedPayments.length === 0,
    countedPayments,
    flaggedPayments,
    notYetScheduledCents: floor0(remainingCents - scheduledCents),
    totalsCents: sum(countedPayments),
    basis,
  };
}

/**
 * The email payments BillTap already holds (07 step 1; DD-27, DD-30, DD-34): linked ones, and unlinked
 * accepted ones paired with a BillTap payment of equal amount within 5 days that has no overlay, greedily
 * by date then ID, never a pair DD-34 excludes; manual email payments never pair. Email ref → payment ID.
 */
export function emailHeldByBilltap(host: HostOccurrence, f: EmailCycleFacts): Map<string, PaymentId> {
  const rows = host.payments.map((p) => {
    const overlay = overlayFor(f.overlays, p.paymentId);
    const corrected = correctionFor(f.overlays, p.paymentId);
    return {
      paymentId: p.paymentId, amountCents: corrected.amountCents ?? p.amountCents, paidOn: corrected.paidOn ?? p.paidOn,
      hasOverlay: overlay !== undefined && (overlay.amountCents !== undefined || overlay.paidOn !== undefined || overlay.status === 'failed'),
      counts: overlay?.status !== 'failed' && !f.toCheck.includes(p.paymentId) &&
        !f.emailPayments.some((e) => e.linkedTo === p.paymentId && e.status !== 'accepted'),
    };
  });
  return heldByBilltap(rows, f);
}

function heldByBilltap(
  billtap: readonly { paymentId: PaymentId; amountCents: Cents; paidOn: CivilDate; hasOverlay: boolean; failed?: boolean; flagged?: boolean; counts?: boolean }[],
  f: EmailCycleFacts,
): Map<string, PaymentId> {
  const notLinkable = new Map<string, readonly string[]>();
  for (const m of f.manualPayments ?? []) notLinkable.set(m.paymentId, m.notLinkableTo);
  const heldBy = new Map<string, PaymentId>();
  const taken = new Set<PaymentId>();
  for (const e of f.emailPayments) {
    if (e.status === 'accepted' && e.linkedTo !== undefined) {
      heldBy.set(e.ref, e.linkedTo);
      taken.add(e.linkedTo);
    }
  }
  const counts = (r: (typeof billtap)[number]): boolean => r.counts ?? (!r.failed && !r.flagged);
  const pairable = f.emailPayments
    .filter((e) => e.status === 'accepted' && e.linkedTo === undefined && e.source !== 'manual')
    .slice()
    .sort(byDateThenId((e) => e.paidOn, (e) => e.ref));
  const candidates = billtap.filter((r) => !r.hasOverlay && counts(r)).slice()
    .sort(byDateThenId((r) => r.paidOn, (r) => r.paymentId));
  for (const e of pairable) {
    const partner = candidates.find((r) =>
      !taken.has(r.paymentId) && r.amountCents === e.amountCents && withinDays(r.paidOn, e.paidOn, 5) &&
      !(notLinkable.get(r.paymentId) ?? []).includes(e.ref));
    if (partner !== undefined) {
      heldBy.set(e.ref, partner.paymentId);
      taken.add(partner.paymentId);
    }
  }
  return heldBy;
}

/** DD-45: BillTap's side of what is still owed, under the settle-premise table. */
function billtapSide(
  host: HostOccurrence,
  f: EmailCycleFacts,
  billtap: readonly BilltapRow[],
  counts: (r: BilltapRow) => boolean,
): Cents {
  if (host.reconciled) {
    let extra = 0;
    for (const r of billtap) {
      if (!counts(r)) extra += r.originalCents;
      else if (r.amountCents < r.originalCents) extra += r.originalCents - r.amountCents;
    }
    return Math.min(host.owedCents, host.remainingCents + extra);
  }
  const stillSettles = (p: BilltapRow): boolean => {
    if (p.intent !== 'settled' || !counts(p) || p.amountChanged) return false;
    const on = p.originalOn;
    for (const r of billtap) {
      if (r === p || r.originalOn > on) continue;
      if (!counts(r) || r.amountCents < r.originalCents) return false;
    }
    for (const e of f.emailPayments) if (e.paidOn <= on && e.status !== 'accepted') return false;
    for (const w of f.withdrawnPayments ?? []) if (w.effectiveDate <= on) return false;
    for (const n of f.needsPlacing ?? []) if (n.paidOn <= on) return false;
    return true;
  };
  if (billtap.some(stillSettles)) return 0;
  const counted = billtap.filter(counts).reduce((s, r) => s + r.amountCents, 0);
  return Math.max(0, host.owedCents - counted);
}

/** The exported combined reader (DD-06): BillTap's reader and the engine call this one function. */
export function combineCycle(host: HostOccurrence, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle> {
  return emailDerived(combineFacts(host, readEmailDerived(view)));
}

/** The occurrence a key names in the state's host read, with its bill. */
export function findOccurrence(state: EngineState, key: OccurrenceKey): { billId: string; occurrence: HostOccurrence } | undefined {
  for (const bill of state.host) {
    for (const occurrence of bill.occurrences) if (occurrence.key === key) return { billId: bill.billId, occurrence };
  }
  return undefined;
}

/** Cycle facts from stored records (S3 notes, item 12); S6's `cycleViews` adds cards and links to the same mapping. */
export function cycleFacts(key: OccurrenceKey, state: EngineState): EmailCycleFacts {
  const found = findOccurrence(state, key);
  const cs = state.cycles.find((c) => c.occurrence === key);
  const attemptsById = new Map(state.attempts.map((a) => [a.id, a]));
  const emailPayments: EmailCycleFacts['emailPayments'][number][] = [];
  const withdrawn: NonNullable<EmailCycleFacts['withdrawnPayments']>[number][] = [];
  let scheduledCents = 0;
  let scheduledOn: CivilDate | null = null;
  // An ended or withdrawn payment is one row, on the cycle whose allocation last held it, however many allocations it
  // had on this cycle or others (a notice that moved its date reverses one and allocates another): the allocation that
  // last held it, live if any, else the one reversed last, across all its allocations (cycle 15, A29; cycle 16, A30),
  // by the one rule `lastHeldOf` states (cycle 18, F6). It shows on that allocation's cycle unless that allocation is
  // suspended (a displaced payment is placed by its picker, item 12). An accepted payment's rows are its live
  // allocations, as before. Every state is `allocationState`'s: a reversed allocation is ended even if it was suspended
  // before.
  const byAttempt = new Map<string, Allocation[]>();
  for (const a of state.allocations) byAttempt.set(a.attemptId, [...(byAttempt.get(a.attemptId) ?? []), a]);
  const lastHeld = new Map<string, Allocation | undefined>();
  for (const [attemptId, allocations] of byAttempt) lastHeld.set(attemptId, lastHeldOf(allocations));
  for (const a of state.allocations) {
    const status = allocationState(a);
    if (a.occurrence !== key || status === 'suspended') continue;
    const att = attemptsById.get(a.attemptId);
    if (att === undefined) continue;
    const live = status === 'live';
    const oneRow = lastHeld.get(a.attemptId) === a;   // on this cycle and not suspended, by the loop's own filter
    if (att.lifecycle === 'withdrawn') {
      if (!oneRow) continue;
      withdrawn.push({ ref: att.id, amountCents: a.amountCents, effectiveDate: att.effectiveDate, withdrawnBy: att.withdrawnBy ?? 'undo' });
    } else if (att.lifecycle === 'scheduled') {
      if (live) {
        scheduledCents += a.amountCents;
        if (scheduledOn === null || att.effectiveDate > scheduledOn) scheduledOn = att.effectiveDate;
      }
    } else if (att.source !== 'scheduled') {
      const source = att.source;
      if (att.lifecycle === 'accepted') {
        // A merged allocation counts only as the user's entry it merged into (DD-27; cycle 3, P2).
        if (status === 'reversed' || (status === 'merged' && att.linkedPaymentId === undefined)) continue;
        const row = { ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source, status: 'accepted' as const, endedOn: null };
        const linkedTo = att.linkedPaymentId;
        emailPayments.push(linkedTo !== undefined ? { ...row, linkedTo } : row);
      } else {
        if (!oneRow) continue;
        const row = { ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source, status: att.lifecycle, endedOn: att.endedOn ?? null };
        const linkedTo = att.linkedPaymentId;
        emailPayments.push(linkedTo !== undefined ? { ...row, linkedTo } : row);
      }
    }
  }
  emailPayments.sort(byDateThenId((e) => e.paidOn, (e) => e.ref));
  const paymentIds = new Set(found?.occurrence.payments.map((p) => p.paymentId) ?? []);
  const overlays = state.overlays
    .filter((o) => paymentIds.has(o.paymentId))
    .map((o) => {
      const base: { paymentId: PaymentId; status: 'confirmed' | 'failed'; amountCents?: Cents; paidOn?: CivilDate; failedOn?: CivilDate } = {
        paymentId: o.paymentId, status: o.status ?? 'confirmed',
      };
      if (o.amountCents !== undefined) base.amountCents = o.amountCents;
      if (o.effectiveDate !== undefined) base.paidOn = o.effectiveDate;
      if (o.failedOn !== undefined) base.failedOn = o.failedOn;
      return base;
    });
  const facts: {
    -readonly [K in keyof EmailCycleFacts]: EmailCycleFacts[K];
  } = {
    emailPayments,
    overlays,
    toCheck: cs?.openRedacted?.paymentsToCheck ?? [],
    revision: cs?.cycleRevision ?? 0,
  };
  if (cs?.settledAmount !== undefined) {
    facts.expected = {
      amountCents: cs.settledAmount.amountCents,
      basis: cs.settledAmount.basis === 'user' ? 'whole_bill' : 'assumed_from_range',
    };
  } else if (cs?.expected !== undefined) {
    facts.expected = { amountCents: cs.expected.amountCents, basis: cs.expected.basis };
  }
  if (cs?.balanceAssertion !== undefined) {
    facts.balanceAsOf = { amountCents: cs.balanceAssertion.amountCents, asOf: cs.balanceAssertion.statementDate };
  }
  if (cs?.closedRedacted === true) facts.closed = { reason: 'details_removed' };
  else if (cs?.closedBy !== undefined) facts.closed = { reason: cs.closedBy };
  if (scheduledOn !== null) facts.scheduled = { amountCents: scheduledCents, on: scheduledOn };
  if (withdrawn.length > 0) facts.withdrawnPayments = withdrawn;
  // Suspended payments show on every other open occurrence of their bill (DD-09) until placed; an allocation reversed
  // after it was suspended (a notice that moved the payment, a failure) is ended, not waiting to be placed (cycle 18).
  if (found !== undefined && found.occurrence.state === 'open') {
    const needsPlacing = state.allocations
      .filter((a) => allocationState(a) === 'suspended' && a.billId === found.billId && a.occurrence !== key)
      .flatMap((a) => {
        const att = attemptsById.get(a.attemptId);
        return att === undefined || att.lifecycle !== 'accepted'
          ? []
          : [{ ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source: att.source }];
      });
    if (needsPlacing.length > 0) facts.needsPlacing = needsPlacing;
  }
  const manual = state.pending
    .filter((p) => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId !== undefined)
    .map((p) => ({ paymentId: p.result?.paymentId as PaymentId, notLinkableTo: p.countedEmailPayments }));
  if (manual.length > 0) facts.manualPayments = manual;
  return facts;
}

/** The combined state of an occurrence in an engine state, or undefined when the host read has no such occurrence. */
export function combinedOf(key: OccurrenceKey, state: EngineState): CombinedCycle | undefined {
  const found = findOccurrence(state, key);
  if (found === undefined) return undefined;
  return combineFacts(found.occurrence, cycleFacts(key, state));
}
