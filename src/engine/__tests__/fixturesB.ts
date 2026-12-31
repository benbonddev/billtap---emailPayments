// Builders for the group B scenario tests (items/FEAT-001-S3/scenarios/FIXTURES-B.md, S-40 to S-68). They
// build inputs only, with FIXTURES-B's shared literals as defaults; no expected figure is computed here.

import { emailDerived, readEmailDerived } from '../../core/emailDerived';
import type { EmailCycleView } from '../../app/types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type {
  Allocation, Claim, CycleState, Overlay, PaymentAttempt, PendingManualPayment, Verdict,
} from '../../records/records';
import { combineCycle, cycleFacts } from '../combine';
import type { EmailCycleFacts } from '../combine';
import type { BindingRevisionView, ClaimView, CombinedCycle, DecideInput, EngineEvent, EngineState } from '../types';

export type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export const BILL_A = 'bill-A';
/** The standard cycle "O1" (FIXTURES-B). */
export const O1 = 'bill-A@2026-10-15';
/** The previous cycle, settled by a BillTap payment on 2026-09-10 (FIXTURES-B). */
export const PREV = 'bill-A@2026-09-15';
/** The decide clock (FIXTURES-B). */
export const NOW = '2026-10-21T12:00:00.000Z';

// ---------------------------------------------------------------------------------------------
// The host read (C5)

export type HostPayment = HostOccurrence['payments'][number];

export function pay(paymentId: string, amountCents: number, paidOn: string, intent: HostPayment['intent']): HostPayment {
  return { paymentId, amountCents, paidOn, intent };
}

/** An occurrence keyed `bill-A@<dueDate>`; its due date is the key's date unless given. */
export function occurrence(
  key: string,
  o: { readonly owedCents: number; readonly remainingCents: number } & Partial<Omit<HostOccurrence, 'key'>>,
): HostOccurrence {
  return {
    key, fingerprint: `fp:${key}`, dueDate: key.slice(key.indexOf('@') + 1), reconciled: false, uncertain: false,
    state: 'open', deferred: false, cancelling: false, payments: [], blockedBy: null, userPaymentCeilingCents: null, ...o,
  };
}

export function hostBill(occurrences: readonly HostOccurrence[], o: Partial<Omit<HostBill, 'occurrences'>> = {}): HostBill {
  return {
    billId: BILL_A, billName: 'Water', status: 'active', captureComplete: true, amount: { kind: 'fixed' }, lastPaid: null,
    recurrence: { frequency: 'monthly', cycleDays: 30 }, debt: null, occurrences, ...o,
  };
}

/** The previous cycle, settled by BillTap's `pay-0` of the last paid amount on 2026-09-10 (FIXTURES-B). */
export function previousCycle(lastPaidCents: number): HostOccurrence {
  return occurrence(PREV, {
    owedCents: lastPaidCents, remainingCents: 0, state: 'settled', payments: [pay('pay-0', lastPaidCents, '2026-09-10', 'settled')],
  });
}

// ---------------------------------------------------------------------------------------------
// Email-side records (C2)

export function attempt(id: string, amountCents: number, effectiveDate: string, o: Partial<PaymentAttempt> = {}): PaymentAttempt {
  return {
    id, billId: BILL_A, revision: 1, bindingRevision: 1, amountCents, effectiveDate, source: 'reported', lifecycle: 'accepted',
    evidenceIds: [], ...o,
  };
}

export function allocation(id: string, attemptId: string, occurrenceKey: string, amountCents: number, o: Partial<Allocation> = {}): Allocation {
  return { id, billId: BILL_A, attemptId, occurrence: occurrenceKey, amountCents, ...o };
}

export interface EmailPayment {
  readonly attempt: PaymentAttempt;
  readonly allocations: readonly Allocation[];
}

/** An attempt `att-N` with one allocation `al-N` of its whole amount on O1 (FIXTURES-B attempt defaults). */
export function emailPayment(
  id: string, amountCents: number, effectiveDate: string, o: Partial<PaymentAttempt> = {}, a: Partial<Allocation> = {},
): EmailPayment {
  return {
    attempt: attempt(id, amountCents, effectiveDate, o),
    allocations: [allocation(id.replace(/^att-/, 'al-'), id, O1, amountCents, a)],
  };
}

export function overlay(id: string, paymentId: string, o: Partial<Overlay> = {}): Overlay {
  return { id, billId: BILL_A, paymentId, evidenceIds: [], decisionId: null, ...o };
}

/** A stored `CycleState`; its due date is the key's date unless given. */
export function cycleState(occurrenceKey: string, o: Partial<CycleState> = {}): CycleState {
  return {
    occurrence: occurrenceKey, billId: BILL_A, dueDate: occurrenceKey.slice(occurrenceKey.indexOf('@') + 1), closedRedacted: false,
    cycleRevision: 1, planRevision: 0, planDigest: '', ...o,
  };
}

export function pendingPayment(
  operationId: string,
  o: Pick<PendingManualPayment, 'amountCents' | 'paidOn' | 'countedEmailPayments' | 'state' | 'settlementIntent'> &
    Partial<PendingManualPayment>,
): PendingManualPayment {
  return {
    operationId, billId: BILL_A, occurrence: O1, amountSource: 'user', paidAt: `${o.paidOn}T16:00:00.000Z`,
    timeZone: 'America/New_York', expectedFingerprint: `fp:${O1}`, decisionId: null, ...o,
  };
}

export function world(o: {
  readonly host: readonly HostBill[];
  readonly bindings?: readonly BindingRevisionView[];
  readonly cycles?: readonly CycleState[];
  readonly emails?: readonly EmailPayment[];
  readonly attempts?: readonly PaymentAttempt[];
  readonly allocations?: readonly Allocation[];
  readonly overlays?: readonly Overlay[];
  readonly pending?: readonly PendingManualPayment[];
}): EngineState {
  return {
    bindings: o.bindings ?? [],
    host: o.host,
    cycles: o.cycles ?? [],
    attempts: [...(o.emails ?? []).map((e) => e.attempt), ...(o.attempts ?? [])],
    allocations: [...(o.emails ?? []).flatMap((e) => e.allocations), ...(o.allocations ?? [])],
    overlays: o.overlays ?? [],
    pending: o.pending ?? [],
  };
}

// ---------------------------------------------------------------------------------------------
// The combined view: records -> cycle facts -> boxed EmailCycleView -> combineCycle -> unboxed

/** The view S6's `cycleViews` would give for the facts: cards and links are opaque placeholders the arithmetic never reads. */
export function toView(f: EmailCycleFacts): EmailCycleView {
  const v: Mutable<EmailCycleView> = {
    emailPayments: f.emailPayments.map((e) => ({ ...e, card: `card-${e.ref}`, undoUntil: null, link: null })),
    overlays: f.overlays.map((o) => ({ ...o, link: null })),
    toCheck: f.toCheck,
    revision: f.revision,
    amountKind: f.amountKind,
    figuresShown: f.figuresShown,
  };
  if (f.expected !== undefined) v.expected = { ...f.expected, decisionRef: 'decision-ref', link: null };
  if (f.balanceAsOf !== undefined) v.balanceAsOf = { ...f.balanceAsOf, decisionRef: 'decision-ref', link: null };
  if (f.closed !== undefined) v.closed = { ...f.closed, link: null };
  if (f.scheduled !== undefined) v.scheduled = f.scheduled;
  if (f.needsPlacing !== undefined) v.needsPlacing = f.needsPlacing.map((n) => ({ ...n, card: `card-${n.ref}` }));
  if (f.manualPayments !== undefined) v.manualPayments = f.manualPayments;
  if (f.withdrawnPayments !== undefined) v.withdrawnPayments = f.withdrawnPayments;
  if (f.answered !== undefined) v.answered = f.answered;
  if (f.refunds !== undefined) v.refunds = f.refunds;
  if (f.laterWords !== undefined) v.laterWords = f.laterWords;
  if (f.zeroAgainOf !== undefined) v.zeroAgainOf = f.zeroAgainOf;
  return v;
}

export function hostOccurrenceOf(state: EngineState, key: string): HostOccurrence {
  const found = state.host.flatMap((b) => b.occurrences).find((o) => o.key === key);
  if (found === undefined) throw new Error(`test setup: no occurrence ${key} in the read`);
  return found;
}

/** `combineCycle` over a view boxed with `emailDerived`, unboxed with `readEmailDerived`. */
export function combineView(host: HostOccurrence, facts: EmailCycleFacts): CombinedCycle {
  return readEmailDerived(combineCycle(host, emailDerived(toView(facts))));
}

/** The cycle facts of an occurrence from the records, and `combineCycle` over them. */
export function evaluate(state: EngineState, key: string): { readonly view: EmailCycleFacts; readonly combined: CombinedCycle } {
  const view = cycleFacts(key, state);
  return { view, combined: combineView(hostOccurrenceOf(state, key), view) };
}

/** FIXTURES-B's result notation: owed / rem / settled / counted / flagged / notYet / totals / basis. */
export interface Figures {
  readonly owed?: number;
  readonly rem?: number;
  readonly settled?: boolean;
  /** Counted payments by ref, at their counted amounts. */
  readonly counted?: Readonly<Record<string, number>>;
  readonly flagged?: readonly string[];
  readonly notYet?: number;
  readonly totals?: number;
  readonly basis?: CombinedCycle['basis'];
}

/** The figures of a combined answer, restricted to the fields a scenario states. */
export function figuresOf(c: CombinedCycle, stated: Figures): Figures {
  const all: Required<Figures> = {
    owed: c.owedCents,
    rem: c.remainingCents,
    settled: c.settled,
    counted: Object.fromEntries(c.countedPayments.map((p) => [p.id, p.amountCents])),
    flagged: [...c.flaggedPayments].sort(),
    notYet: c.notYetScheduledCents,
    totals: c.totalsCents,
    basis: c.basis,
  };
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(stated) as (keyof Figures)[]) out[k] = all[k];
  return out as Figures;
}

export function expectFigures(c: CombinedCycle, stated: Figures): void {
  const want: Figures = stated.flagged !== undefined ? { ...stated, flagged: [...stated.flagged].sort() } : stated;
  expect(figuresOf(c, stated)).toEqual(want);
  // A payment counted twice would collapse in the by-ref map; the list's length catches it.
  if (stated.counted !== undefined) expect(c.countedPayments).toHaveLength(Object.keys(stated.counted).length);
}

// ---------------------------------------------------------------------------------------------
// decide inputs (C4)

/** Binding bnd-A revision 1 as FIXTURES-B gives it. */
export function bindingA(o: Partial<BindingRevisionView> = {}): BindingRevisionView {
  return {
    bindingId: 'bnd-A', billId: BILL_A, accountId: 'acct-1', revision: 1, current: true, status: 'active',
    senderDomain: 'billing.waterco.example', signingDomains: ['waterco.example'], amountLocator: 'amt-paid',
    statementSeen: false, probation: false, autoLevel: 'auto', demotedCyclesLeft: 0, assumeAutopay: false,
    rangeIsWholeBill: false, ...o,
  };
}

/** The standard verified email's verdict (FIXTURES-B). */
export const VERIFIED: Verdict = {
  class: 'verified', reasonCodes: [], verifiedSigners: [{ domain: 'waterco.example', selector: 's1' }], verifiedAt: NOW,
  verifierVersion: 'test-verifier-1',
};

/** One claim with one amount from the binding's own label (`source: locator`), no identifiers, plain text agreeing. */
export function claimOf(
  kind: Claim['kind'],
  amount: { readonly amountCents: number; readonly meaning: Claim['amounts'][number]['meaning'] },
  effectiveDate: string,
  dateMeaning: Claim['dateMeaning'],
  o: Partial<ClaimView> = {},
): ClaimView {
  return {
    kind, amounts: [{ amountCents: amount.amountCents, currency: 'usd', meaning: amount.meaning, source: 'locator', locatorId: 'amt-paid' }],
    effectiveDate, dateMeaning, identifiers: [], plainTextAgrees: true, ...o,
  };
}

/** Event 0 with one interpretation per named binding revision, each reading the same claims. */
export function eventOf(claims: readonly ClaimView[], bindings: readonly { bindingId: string; revision: number }[] = [{ bindingId: 'bnd-A', revision: 1 }]): EngineEvent {
  return { eventIndex: 0, interpretations: bindings.map((binding) => ({ binding, claims })) };
}

/** The standard verified email in the inbox, no copy, fresh stamp, the decide clock, no calendar closures. */
export function decideInput(state: EngineState, events: readonly EngineEvent[]): DecideInput {
  return {
    ...state,
    observation: { id: 'obs-1', location: 'inbox', verdict: VERIFIED },
    events,
    copyOf: null,
    freshness: { sequence: 7, fresh: true },
    calendar: { closuresAdded: [], closuresRemoved: [] },
    homeZone: 'America/New_York',
    now: { device: NOW, anchored: { at: NOW, source: 'google_date', skewMs: 0 } },
  };
}

/** Sorted copy, for lists whose order a scenario does not state. */
export function sorted<T>(xs: readonly T[]): T[] {
  return [...xs].sort();
}
