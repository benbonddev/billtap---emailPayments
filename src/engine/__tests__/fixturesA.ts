// Group A test kit (S-01 to S-39): builders for the literals of
// `items/FEAT-001-S3/scenarios/FIXTURES-A.md` and the checks every group A test shares. Every literal here is
// a FIXTURES-A default or a value a scenario's `.inputs.md` states; no expected value is computed from the code.
// Fields a type requires but no scenario states (a verdict's `verifiedAt` and `verifierVersion`, an
// occurrence's fingerprint, the anchor's source) are filled with inert values no outcome reads.

import type { BillId, CivilDate, Instant, OccurrenceKey } from '../../core/types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { Allocation, Claim, CycleState, Overlay, PaymentAttempt, Verdict } from '../../records/records';
import { decide } from '../decide';
import { decodeDecisionInputs, replay } from '../replay';
import { expectOrderFree } from './permute';
import type {
  BindingRevisionView, CardSpec, Change, ChangeKind, ClaimView, DecideInput, DecisionProposal, EngineEvent, Freshness, RecordRef,
} from '../types';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Amount = Claim['amounts'][number];
export type ChangeOf<K extends ChangeKind> = Extract<Change, { kind: K }>;

export const OBS = 'obs-1';

/** FIXTURES-A: `now.device = now.anchored = observedAt`, the email's day at 15:00:00.000Z by default. */
export function at(date: CivilDate, time = '15:00:00.000'): Instant {
  return `${date}T${time}Z`;
}

// ---------------------------------------------------------------------------------------------
// Host read (C5)

export interface OccOpts {
  readonly state?: HostOccurrence['state'];
  readonly owed: number;
  readonly remaining?: number;
  readonly payments?: readonly { readonly paymentId: string; readonly amountCents: number; readonly paidOn: CivilDate; readonly intent?: 'settled' | 'partial' }[];
  readonly uncertain?: boolean;
}

/** A host occurrence keyed `<billId>@<dueDate>` with FIXTURES-A section 3's defaults. */
export function occ(billId: BillId, dueDate: CivilDate, o: OccOpts): HostOccurrence {
  const state = o.state ?? 'open';
  const remaining = o.remaining ?? (state === 'settled' ? 0 : o.owed);
  return {
    key: `${billId}@${dueDate}`,
    fingerprint: `fp:${billId}@${dueDate}`,
    dueDate,
    owedCents: o.owed,
    remainingCents: remaining,
    reconciled: false,
    uncertain: o.uncertain ?? false,
    state,
    deferred: false,
    cancelling: false,
    payments: (o.payments ?? []).map((p) => ({ paymentId: p.paymentId, amountCents: p.amountCents, paidOn: p.paidOn, intent: p.intent ?? 'settled' })),
    blockedBy: null,
    userPaymentCeilingCents: remaining,
  };
}

export function openOcc(billId: BillId, dueDate: CivilDate, owed: number): HostOccurrence {
  return occ(billId, dueDate, { owed });
}

/** A "settled" occurrence: `state settled`, `remainingCents 0` and one BillTap payment (FIXTURES-A section 3). */
export function settledOcc(billId: BillId, dueDate: CivilDate, amount: number, paymentId: string, paidOn: CivilDate): HostOccurrence {
  return occ(billId, dueDate, { state: 'settled', owed: amount, payments: [{ paymentId, amountCents: amount, paidOn }] });
}

export interface BillOpts {
  readonly billId?: BillId;
  readonly name?: string;
  readonly kind?: HostBill['amount']['kind'];
  readonly lastPaid?: { readonly amountCents: number; readonly paidOn: CivilDate } | null;
  readonly cardTarget?: 'statement_balance' | 'minimum_due';
  readonly debt?: HostBill['debt'];
  readonly occurrences: readonly HostOccurrence[];
}

/** `bill-A` of FIXTURES-A section 3 (fixed, monthly, `cycleDays 30`, `lastPaid {10000, 2026-09-04}`) with overrides. */
export function bill(o: BillOpts): HostBill {
  const b: Mutable<HostBill> = {
    billId: o.billId ?? 'bill-A',
    billName: o.name ?? 'Acme Power',
    status: 'active',
    captureComplete: true,
    amount: { kind: o.kind ?? 'fixed' },
    lastPaid: o.lastPaid === undefined ? { amountCents: 10000, paidOn: '2026-09-04' } : o.lastPaid,
    recurrence: { frequency: 'monthly', cycleDays: 30 },
    debt: o.debt ?? null,
    occurrences: o.occurrences,
  };
  if (o.cardTarget !== undefined) b.cardTarget = o.cardTarget;
  return b;
}

// ---------------------------------------------------------------------------------------------
// Bindings

/** `bnd-A1` revision 1 of FIXTURES-A section 3, with overrides; `drop` removes optional fields it sets. */
export function binding(over: Partial<BindingRevisionView> = {}, drop: readonly (keyof BindingRevisionView)[] = []): BindingRevisionView {
  const b: Mutable<BindingRevisionView> = {
    bindingId: 'bnd-A1',
    billId: 'bill-A',
    accountId: 'acct-1',
    revision: 1,
    current: true,
    status: 'active',
    senderDomain: 'acmepower.example',
    signingDomains: ['acmepower.example'],
    amountLocator: 'Payment amount',
    statementSeen: false,
    probation: false,
    autoLevel: 'auto',
    demotedCyclesLeft: 0,
    assumeAutopay: false,
    rangeIsWholeBill: false,
    ...over,
  };
  for (const k of drop) delete (b as Record<string, unknown>)[k];
  return b;
}

// ---------------------------------------------------------------------------------------------
// Verdicts

export function verified(verifiedAt: Instant, ...domains: string[]): Verdict {
  const list = domains.length > 0 ? domains : ['acmepower.example'];
  return {
    class: 'verified', reasonCodes: [], verifiedSigners: list.map((domain) => ({ domain, selector: 's1' })),
    verifiedAt, verifierVersion: 'test-verifier',
  };
}

export function unsigned(verifiedAt: Instant): Verdict {
  return { class: 'unsigned', reasonCodes: [], verifiedSigners: [], verifiedAt, verifierVersion: 'test-verifier' };
}

// ---------------------------------------------------------------------------------------------
// Claims

const DEFAULT_LOCATOR: Readonly<Record<Amount['meaning'], string>> = {
  paid: 'loc-paid', scheduled: 'loc-sched', due: 'loc-due', past_due: 'loc-pastdue', credit: 'loc-credit',
  statement_balance: 'loc-sb', minimum_due: 'loc-min', balance: 'loc-balance',
};

/** An amount from the binding's own label (`source locator`). `cents` undefined: no `amountCents`. */
export function loc(cents: number | undefined, meaning: Amount['meaning'], locatorId?: string): Amount {
  const a: Mutable<Amount> = { currency: 'usd', meaning, source: 'locator', locatorId: locatorId ?? DEFAULT_LOCATOR[meaning] };
  if (cents !== undefined) a.amountCents = cents;
  return a;
}

/** An amount from a directory template. */
export function tpl(cents: number, meaning: Amount['meaning'], templateDigest: string, locatorId: string): Amount {
  return { amountCents: cents, currency: 'usd', meaning, source: 'template', templateDigest, locatorId };
}

/** An amount from generic extraction (no locator). */
export function gen(cents: number, meaning: Amount['meaning']): Amount {
  return { amountCents: cents, currency: 'usd', meaning, source: 'generic' };
}

export interface ClaimOpts {
  readonly dateMeaning?: Claim['dateMeaning'];
  readonly conf?: string;
  readonly scheduleId?: string;
  readonly identifiers?: Claim['identifiers'];
  readonly agrees?: boolean;
}

const DEFAULT_DATE_MEANING: Readonly<Record<Claim['kind'], Claim['dateMeaning']>> = {
  received: 'payment', failed: 'payment', returned: 'payment', cancelled: 'payment', credit: 'payment',
  scheduled: 'scheduled', statement: 'statement', past_due: 'statement',
};

/** A claim with FIXTURES-A's defaults: `identifiers []`, `plainTextAgrees true`, no numbers. */
export function claim(kind: Claim['kind'], amounts: readonly Amount[], effectiveDate: CivilDate, o: ClaimOpts = {}): ClaimView {
  const c: Mutable<ClaimView> = {
    kind, amounts: amounts.slice(), effectiveDate, dateMeaning: o.dateMeaning ?? DEFAULT_DATE_MEANING[kind],
    identifiers: (o.identifiers ?? []).slice(), plainTextAgrees: o.agrees ?? true,
  };
  if (o.conf !== undefined) c.confirmationNumber = o.conf;
  if (o.scheduleId !== undefined) c.scheduleId = o.scheduleId;
  return c;
}

export function interp(bindingId: string, claims: readonly ClaimView[], revision = 1): EngineEvent['interpretations'][number] {
  return { binding: { bindingId, revision }, claims };
}

export function ev(eventIndex: number, ...interpretations: EngineEvent['interpretations'][number][]): EngineEvent {
  return { eventIndex, interpretations };
}

// ---------------------------------------------------------------------------------------------
// Stored records

export interface AttemptOpts {
  readonly id: string;
  readonly billId?: BillId;
  readonly amountCents: number;
  readonly effectiveDate: CivilDate;
  readonly source?: PaymentAttempt['source'];
  readonly lifecycle?: PaymentAttempt['lifecycle'];
  readonly confirmationNumber?: string;
  readonly scheduleId?: string;
  readonly endedOn?: CivilDate;
  readonly withdrawnBy?: 'undo' | 'remove';
  readonly evidenceIds?: readonly string[];
  readonly bindingRevision?: number;
}

/** FIXTURES-A's standard attempt (revision 1, binding revision 1, reported, accepted, evidence `[obs-0]`). */
export function attempt(o: AttemptOpts): PaymentAttempt {
  const a: Mutable<PaymentAttempt> = {
    id: o.id, billId: o.billId ?? 'bill-A', revision: 1, bindingRevision: o.bindingRevision ?? 1, amountCents: o.amountCents,
    effectiveDate: o.effectiveDate, source: o.source ?? 'reported', lifecycle: o.lifecycle ?? 'accepted',
    evidenceIds: (o.evidenceIds ?? ['obs-0']).slice(),
  };
  if (o.confirmationNumber !== undefined) a.confirmationNumber = o.confirmationNumber;
  if (o.scheduleId !== undefined) a.scheduleId = o.scheduleId;
  if (o.endedOn !== undefined) a.endedOn = o.endedOn;
  if (o.withdrawnBy !== undefined) a.withdrawnBy = o.withdrawnBy;
  return a;
}

function billOfKey(key: OccurrenceKey): BillId {
  const i = key.indexOf('@');
  return i < 0 ? key : key.slice(0, i);
}

/** A live allocation, or a reversed one when `reversedAt` is given. */
export function alloc(id: string, attemptId: string, occurrence: OccurrenceKey, amountCents: number, reversedAt?: Instant): Allocation {
  const a: Mutable<Allocation> = { id, billId: billOfKey(occurrence), attemptId, occurrence, amountCents };
  if (reversedAt !== undefined) a.reversedAt = reversedAt;
  return a;
}

/** FIXTURES-A's standard stored cycle: `dueDate` the key's, revisions 1, `planDigest ""`. */
export function cycle(key: OccurrenceKey, extra: Partial<CycleState> = {}): CycleState {
  const i = key.indexOf('@');
  return {
    occurrence: key, billId: billOfKey(key), dueDate: key.slice(i + 1), closedRedacted: false,
    cycleRevision: 1, planRevision: 1, planDigest: '', ...extra,
  };
}

// ---------------------------------------------------------------------------------------------
// The decide input

export interface Spec {
  readonly bills: readonly HostBill[];
  readonly bindings: readonly BindingRevisionView[];
  readonly cycles?: readonly CycleState[];
  readonly attempts?: readonly PaymentAttempt[];
  readonly allocations?: readonly Allocation[];
  readonly overlays?: readonly Overlay[];
  readonly location?: 'inbox' | 'spam';
  readonly verdict: Verdict;
  /** `observedAt`, which is `now.device` and `now.anchored`. */
  readonly now: Instant;
  readonly events: readonly EngineEvent[];
  readonly copyOf?: { readonly rejected: boolean } | null;
  readonly freshness?: Freshness | null;
}

/** FIXTURES-A's `DecideInput` defaults: `copyOf null`, freshness `{7, fresh}`, empty calendar, New York. */
export function input(s: Spec): DecideInput {
  return {
    observation: { id: OBS, location: s.location ?? 'inbox', verdict: s.verdict },
    events: s.events,
    copyOf: s.copyOf ?? null,
    freshness: s.freshness === undefined ? { sequence: 7, fresh: true } : s.freshness,
    calendar: { closuresAdded: [], closuresRemoved: [] },
    homeZone: 'America/New_York',
    now: { device: s.now, anchored: { at: s.now, source: 'google_date', skewMs: 0 } },
    bindings: s.bindings,
    host: s.bills,
    cycles: s.cycles ?? [],
    attempts: s.attempts ?? [],
    allocations: s.allocations ?? [],
    overlays: s.overlays ?? [],
    pending: [],
  };
}

// ---------------------------------------------------------------------------------------------
// Replay (05 "Checks after every step": Replay), checked after every test for every proposal it got

const decided: { input: DecideInput; proposals: readonly DecisionProposal[] }[] = [];

/** `decide`, with every proposal queued for the replay check that runs after the test. */
export function run(i: DecideInput): DecisionProposal[] {
  const proposals = decide(i);
  decided.push({ input: i, proposals });
  return proposals;
}

/**
 * Each proposal's `inputs` replays, with the observation's stored verdict, to its outcome and rule ID, both
 * as returned and after a JSON round trip through `decodeDecisionInputs` (04 "Three replay promises").
 */
export function expectReplays(i: DecideInput, proposals: readonly DecisionProposal[]): void {
  proposals.forEach((p, n) => {
    const want = { proposal: n, outcome: p.outcome, ruleId: p.ruleId };
    const direct = replay(i.observation.verdict, p.inputs);
    expect({ proposal: n, outcome: direct.outcome, ruleId: direct.ruleId }).toEqual(want);
    const decoded = decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs)));
    expect(decoded).not.toBeNull();
    if (decoded === null) return;
    const stored = replay(i.observation.verdict, decoded);
    expect({ proposal: n, outcome: stored.outcome, ruleId: stored.ruleId }).toEqual(want);
  });
}

afterEach(() => {
  const all = decided.splice(0, decided.length);
  for (const d of all) expectReplays(d.input, d.proposals);
  // C18-3a (code review cycle 18): every `run()` input, each of its collections reordered, decides and replays alike.
  for (const d of all) expectOrderFree(d.input, d.proposals);
});

// ---------------------------------------------------------------------------------------------
// Assertions

export function only<T>(list: readonly T[]): T {
  expect(list).toHaveLength(1);
  return list[0] as T;
}

/** The decision's subject, outcome, result and rule ID; `eventKey` is checked only when the scenario states it. */
export function expectDecision(
  p: DecisionProposal,
  e: { readonly eventKey?: string; readonly outcome: DecisionProposal['outcome']; readonly result: DecisionProposal['result']; readonly ruleId: string },
): void {
  expect({ outcome: p.outcome, result: p.result, ruleId: p.ruleId }).toEqual({ outcome: e.outcome, result: e.result, ruleId: e.ruleId });
  expect(p.subject.kind).toBe('claim');
  if (p.subject.kind === 'claim') {
    expect(p.subject.observationId).toBe(OBS);
    if (e.eventKey !== undefined) expect(p.subject.eventKey).toBe(e.eventKey);
  }
}

export function ownerOne(bindingId: string, occurrence: OccurrenceKey, early = false, revision = 1): DecisionProposal['owner'] {
  return { kind: 'owner', binding: { bindingId, revision }, occurrence, early };
}

export function existingAttempt(attemptId: string): DecisionProposal['owner'] {
  return { kind: 'existing_attempt', attemptId };
}

type Option = { readonly binding: { readonly bindingId: string; readonly revision: number }; readonly occurrence: OccurrenceKey };

function optionKey(o: Option): string {
  return `${o.occurrence}|${o.binding.bindingId}|${o.binding.revision}`;
}

/** Options as a set: `[bindingId, occurrence]` pairs, revision 1. */
export function options(...pairs: readonly (readonly [string, OccurrenceKey])[]): Option[] {
  return pairs.map(([bindingId, occurrence]) => ({ binding: { bindingId, revision: 1 }, occurrence }));
}

export function sortOptions(list: readonly Option[]): Option[] {
  return list.slice().sort((a, b) => (optionKey(a) < optionKey(b) ? -1 : optionKey(a) > optionKey(b) ? 1 : 0));
}

/** Owner `candidates` over exactly these options (order not asserted). */
export function expectCandidatesOwner(p: DecisionProposal, want: readonly Option[]): void {
  expect(p.owner.kind).toBe('candidates');
  if (p.owner.kind === 'candidates') expect(sortOptions(p.owner.options)).toEqual(sortOptions(want));
}

export function sameSet<T>(actual: readonly T[] | undefined, want: readonly T[]): void {
  expect(actual).toBeDefined();
  expect((actual ?? []).slice().sort()).toEqual(want.slice().sort());
}

export function kinds(p: DecisionProposal): ChangeKind[] {
  return p.changes.map((c) => c.kind);
}

/** The change list holds exactly these kinds, as a multiset. */
export function expectChangeKinds(p: DecisionProposal, want: readonly ChangeKind[]): void {
  expect(kinds(p).slice().sort()).toEqual(want.slice().sort());
}

export function changesOf<K extends ChangeKind>(p: DecisionProposal, kind: K): ChangeOf<K>[] {
  return p.changes.filter((c): c is ChangeOf<K> => c.kind === kind);
}

export function theChange<K extends ChangeKind>(p: DecisionProposal, kind: K): ChangeOf<K> {
  return only(changesOf(p, kind));
}

export function expectNoChangeOfKind(p: DecisionProposal, ...absent: readonly ChangeKind[]): void {
  for (const k of absent) expect({ kind: k, count: changesOf(p, k).length }).toEqual({ kind: k, count: 0 });
}

/**
 * `ref` names the record a `create_attempt` made earlier in the same proposal (FIXTURES-A section 1: the
 * cross-reference is asserted, not the number). `index` is the proposal's place in the result.
 */
export function expectRefToNewAttempt(p: DecisionProposal, index: number, referrer: Change, ref: RecordRef): void {
  expect('local' in ref).toBe(true);
  if (!('local' in ref)) return;
  if (ref.proposal !== undefined) expect(ref.proposal).toBe(index);
  const created = p.changes.findIndex((c) => c.kind === 'create_attempt' && c.local === ref.local);
  expect(created).toBeGreaterThanOrEqual(0);
  expect(created).toBeLessThan(p.changes.indexOf(referrer));
}

/** Every bill and occurrence a proposal names (its fields, owner, candidates, changes, effects and cards). */
export function namesOf(p: DecisionProposal): string[] {
  const out: string[] = [];
  if (p.billId !== null) out.push(p.billId);
  if (p.occurrence !== null) out.push(p.occurrence);
  if (p.owner.kind === 'owner') out.push(p.owner.occurrence);
  if (p.owner.kind === 'candidates') for (const o of p.owner.options) out.push(o.occurrence);
  for (const c of p.candidates) out.push(c.occurrence);
  for (const c of p.changes) {
    const r = c as unknown as Record<string, unknown>;
    if (typeof r.billId === 'string') out.push(r.billId);
    if (typeof r.occurrence === 'string') out.push(r.occurrence);
  }
  for (const e of p.effects) {
    out.push(e.billId);
    if (e.occurrence !== null) out.push(e.occurrence);
  }
  for (const card of p.cards) {
    out.push(...card.billIds, ...card.occurrences);
    for (const o of card.options ?? []) out.push(o.billId, o.occurrence);
  }
  return out;
}

export function expectNotNamed(proposals: readonly DecisionProposal[], ...names: readonly string[]): void {
  for (const p of proposals) for (const n of names) expect(namesOf(p)).not.toContain(n);
}

/** Effects by kind and priority only (FIXTURES-A section 1). */
export function effectsOf(p: DecisionProposal): [string, string][] {
  return p.effects.map((e) => {
    expect(e.kind).toBe('monitoring_event');
    return [e.event, e.priority];
  });
}

export interface CardExpect {
  readonly kind: CardSpec['kind'];
  readonly actions: readonly CardSpec['actions'][number][];
  readonly priority: CardSpec['priority'];
  readonly verified: boolean;
  readonly billIds?: readonly string[];
  readonly occurrences?: readonly string[];
  readonly amountCents?: number;
  readonly paidOn?: CivilDate;
  readonly reasonCode?: string;
}

/** A card's stated fields; actions, bills and occurrences as sets. */
export function expectCard(card: CardSpec | undefined, e: CardExpect): void {
  expect(card).toBeDefined();
  if (card === undefined) return;
  expect({ kind: card.kind, priority: card.priority, verified: card.verified }).toEqual({ kind: e.kind, priority: e.priority, verified: e.verified });
  sameSet(card.actions, e.actions);
  if (e.billIds !== undefined) sameSet(card.billIds, e.billIds);
  if (e.occurrences !== undefined) sameSet(card.occurrences, e.occurrences);
  if (e.amountCents !== undefined) expect(card.amountCents).toBe(e.amountCents);
  if (e.paidOn !== undefined) expect(card.paidOn).toBe(e.paidOn);
  if (e.reasonCode !== undefined) expect(card.wording.reasonCode).toBe(e.reasonCode);
}

/** The standing reading (FIXTURES-A section 4): a verified, accepted decision records the accepted signer. */
export function expectAcceptedSigner(p: DecisionProposal, domain = 'acmepower.example'): void {
  expect(p.acceptedSigner).toBe(domain);
}

/** The record a verified refund leaves on its cycle, whatever the engine names it. */
export function creditNote(occurrence: string, on: string, amountCents?: number, number?: string): Change {
  return {
    kind: 'note_credit', occurrence, id: expect.any(String) as string, on,
    ...(amountCents === undefined ? {} : { amountCents }), ...(number === undefined ? {} : { number }),
  };
}

/** The question a decision asks about a cycle whose balance the emails leave with two figures. */
export function expectBalanceCheck(p: DecisionProposal, occurrence: string, least: number, most: number): CardSpec {
  const card = only(p.cards.filter((c) => c.kind === 'balance_check'));
  expect(card).toMatchObject({ occurrences: [occurrence], verified: true, wording: { reasonCode: 'balance_unconfirmed', params: { at_least: least, at_most: most } } });
  sameSet(card.actions, ['still_paid', 'balance_is', 'not_yet']);
  return card;
}
