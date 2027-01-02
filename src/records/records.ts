// The 04 record model as persisted (C2), schema version 1. Each record kind has one schema; its
// TypeScript type is inferred from it, so the codec and the type cannot drift apart. Records with a
// key named in C2 are addressed by that key and carry no `id`; every other record has `id: string`
// (allocated by the store or derived from its decision, DD-12).

import {
  arr, bool, cents, civilDate, dict, instant, int, json, lit, nullable, obj, opt, str, union,
} from './schema';
import type { Schema } from './schema';

export const SCHEMA_VERSION = 1;

type Infer<S> = S extends Schema<infer T> ? T : never;

/** 03's twelve outcomes. */
export const OUTCOMES = [
  'auto', 'pending', 'autopay_assumed', 'statement', 'ask', 'notice', 'alert', 'reopen', 'correct', 'reconcile', 'review', 'ignore',
] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const DECISION_RESULTS = ['applied', 'held', 'asked', 'reviewed', 'rejected', 'resolved_by_user', 'ignored', 'shadow'] as const;
export type DecisionResult = (typeof DECISION_RESULTS)[number];

/** 07's card list plus `payment_refused` (C7). */
export const CARD_KINDS = [
  'ask', 'early_payment', 'receipt_after_return', 'two_cycles', 'two_bills', 'partial', 'card_below_balance',
  'receipt_differs', 'another_payment_email', 'autopay_unconfirmed', 're_ask', 'earlier_open', 'failure_unverified',
  'reopened_after_delete', 'which_payment_failed', 'past_due_after_payments', 'refund_matches', 'offer_assume_autopay',
  'offer_usual_range', 'catch_up_row', 'displaced_payment', 'passive_receipt', 'payment_row', 'payment_refused',
  // Two figures fit the emails: what does the biller show? (C12; DC-14)
  'balance_check',
] as const;
export type CardKind = (typeof CARD_KINDS)[number];

/** 07's `CardAction` kinds. */
export const CARD_ACTION_KINDS = [
  'record', 'record_partial', 'whole_bill', 'paid_minimum', 'update_entry', 'same_payment', 'separate_payment', 'pick',
  'reject', 'undo', 'remove', 'i_paid', 'not_yet', 'skip', 'did_pay', 'didnt_go_through', 'will_pay', 'still_paid',
  'not_paid', 'accept_offer', 'decline_offer', 'balance_is',
] as const;
export type CardActionKind = (typeof CARD_ACTION_KINDS)[number];

/** 03's ten monitoring event kinds (C7 `EmailMonitoringEvent`). */
export const MONITORING_KINDS = [
  'payment_failed', 'payment_reopened', 'payment_corrected', 'payment_needs_review', 'payment_missing_after_due',
  'amount_changed', 'binding_broken', 'payment_confirmed', 'payment_assumed', 'payment_scheduled',
] as const;

const params = dict<string | number>({
  check: (v, p) => (typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v)) ? v : str.check(v, p)),
});
const bindingRef = obj({ bindingId: str, revision: int });

export const VerdictSchema = obj({
  class: lit('verified', 'not_qualifying', 'unsigned', 'key_unavailable', 'key_retired', 'failed'),
  reasonCodes: arr(str),
  decidingSignature: opt(obj({ domain: str, selector: str, algorithm: str, keySizeBits: int, dnssecAd: bool })),
  verifiedSigners: arr(obj({ domain: str, selector: str })),
  verifiedAt: instant,
  verifierVersion: str,
  keySource: opt(lit('cache', 'dns')),
});
export type Verdict = Infer<typeof VerdictSchema>;

/** C4's `OwnerResolution`, stored on a decision as its owner. */
export const OwnerResolutionSchema = union<
  | { kind: 'existing_attempt'; attemptId: string }
  | { kind: 'owner'; binding: { bindingId: string; revision: number }; occurrence: string; early: boolean }
  | { kind: 'candidates'; options: { binding: { bindingId: string; revision: number }; occurrence: string }[] }
  | { kind: 'none' }
>('kind', [
  ['existing_attempt', obj({ kind: lit('existing_attempt'), attemptId: str })],
  ['owner', obj({ kind: lit('owner'), binding: bindingRef, occurrence: str, early: bool })],
  ['candidates', obj({ kind: lit('candidates'), options: arr(obj({ binding: bindingRef, occurrence: str })) })],
  ['none', obj({ kind: lit('none') })],
]);
export type OwnerResolution = Infer<typeof OwnerResolutionSchema>;

/**
 * One amount a statement or a past-due notice gave for a cycle, as of a day (C12). `sent`: the email printed no
 * statement date, so the day is the one it was sent; `undated`: it printed no date at all.
 */
const datedFigure = { amountCents: cents, sent: opt(lit(true)), undated: opt(lit(true)) };

const SCHEMAS = {
  EmailAccount: obj({
    id: str, provider: lit('gmail'), emailAddress: str, recipientSet: arr(str), sendAsRefreshedAt: opt(instant),
    historyCursor: opt(str), tokenRef: str, status: lit('active', 'needs_reauth', 'revoked'), connectedAt: instant,
    generation: int, homeTimeZone: str, searchOwedFrom: opt(instant),
  }),
  BillEmailBinding: obj({
    id: str, billId: str, accountId: str, revision: int, kind: lit('biller', 'processor', 'payer'), senderDomain: str,
    signingDomains: arr(str), payeeName: opt(str), accountSuffix: opt(str),
    subjectPatterns: arr(obj({ role: str, text: str })), ignoreSubjects: arr(str), amountLocator: opt(str),
    statementLabel: opt(obj({ label: str, meaning: str, confirmed: bool })), positionCandidates: arr(json),
    learnedPosition: opt(json), directoryEntryId: opt(str), autoBasis: opt(obj({ templateId: str, digest: str })),
    statementSeen: bool, probation: bool, boundBy: lit('auto_association', 'user'), autoLevel: lit('ask', 'auto'),
    assumeAutopay: bool, rangeIsWholeBill: bool, demotedCyclesLeft: lit(0, 1, 2), consecutiveMisses: int,
    status: lit('active', 'broken', 'paused'),
    offers: obj({ assumeAutopay: lit('unoffered', 'offered', 'declined'), usualRange: lit('unoffered', 'offered', 'declined') }),
    confirmedAt: opt(instant), lastMatchedAt: opt(instant),
  }),
  Observation: obj({
    id: str, accountId: str, providerMessageId: str, discoveredVia: bindingRef, location: lit('inbox', 'spam'),
    copyKeys: obj({ messageId: opt(str), bodyHash: opt(str), signatureValues: arr(str) }), verdict: VerdictSchema,
    deferredReason: opt(str), setAsideReason: opt(str), parserVersion: str, sentAt: instant, observedAt: instant,
  }),
  Claim: obj({
    id: str, observationId: str, eventIndex: int, eventKey: str, interpretation: bindingRef,
    kind: lit('scheduled', 'received', 'failed', 'returned', 'cancelled', 'past_due', 'credit', 'statement'),
    amounts: arr(obj({
      amountCents: opt(cents), currency: lit('usd', 'unsupported'),
      meaning: lit('paid', 'due', 'statement_balance', 'minimum_due', 'balance', 'past_due', 'scheduled', 'credit'),
      source: lit('locator', 'template', 'generic'), locatorId: opt(str), templateDigest: opt(str),
    })),
    effectiveDate: civilDate, dateMeaning: lit('payment', 'scheduled', 'statement', 'due', 'sent'),
    identifiers: arr(obj({ value: str, meaning: lit('biller_account', 'funding', 'processor_customer', 'unknown') })),
    confirmationNumber: opt(str), scheduleId: opt(str), plainTextAgrees: bool, attemptId: opt(str),
  }),
  PaymentAttempt: obj({
    id: str, billId: str, revision: int, bindingRevision: int, amountCents: cents, effectiveDate: civilDate,
    source: lit('scheduled', 'reported', 'recorded', 'assumed', 'manual'),
    lifecycle: lit('scheduled', 'accepted', 'failed', 'cancelled', 'withdrawn'), withdrawnBy: opt(lit('undo', 'remove')),
    linkedPaymentId: opt(str), endedOn: opt(civilDate), confirmationNumber: opt(str), scheduleId: opt(str),
    firstShownAt: opt(instant), evidenceIds: arr(str), noticeSentAt: opt(instant),
    // Addition to C2 (S3 notes, A33): the day the email that ended it was sent, where that is later than `endedOn`.
    endedSentOn: opt(civilDate),
    // Addition to C2 (S3 notes, A37): when the first of its notices was sent, where that is earlier than `noticeSentAt`.
    firstNoticeAt: opt(instant),
  }),
  Overlay: obj({
    id: str, billId: str, paymentId: str, evidenceIds: arr(str), amountCents: opt(cents), effectiveDate: opt(civilDate),
    status: opt(lit('confirmed', 'failed')), failedOn: opt(civilDate), decisionId: nullable(str),
    // Addition to C2 (S3 notes, A32, A43): the first number and schedule ID that an email gave for the entry, and the day that
    // the first email which confirmed it gives the payment.
    confirmationNumber: opt(str), scheduleId: opt(str), confirmedOn: opt(civilDate),
  }),
  Allocation: obj({
    id: str, billId: str, attemptId: str, occurrence: str, amountCents: cents, reversedAt: opt(instant),
    suspendedAt: opt(instant), mergedAt: opt(instant),
  }),
  PendingManualPayment: obj({
    operationId: str, billId: str, occurrence: str, amountCents: cents, amountSource: lit('user', 'host_remaining'),
    countedEmailPayments: arr(str), paidOn: civilDate, paidAt: instant, timeZone: str,
    settlementIntent: lit('partial', 'settled'), expectedFingerprint: str,
    state: lit('saving', 'recorded', 'already_paid', 'refused'), result: opt(obj({ paymentId: opt(str), reason: opt(str) })),
    decisionId: nullable(str),
  }),
  Decision: obj({
    id: str,
    // Additions to C2 (S2 choice 10; ruled at the slice's close): every bill-scoped record names its bill.
    billId: nullable(str), occurrence: nullable(str),
    subject: union<
      | { kind: 'claim'; eventKey: string; observationId: string }
      | { kind: 'cycle'; occurrence: string; prompt: 're_ask' | 'earlier_open' | 'missing_after_due' }
      | { kind: 'cycle'; occurrence: string; prompt: 'displaced_payment'; attemptId: string }
    >('kind', [
      ['claim', obj({ kind: lit('claim'), eventKey: str, observationId: str })],
      ['cycle', obj({ kind: lit('cycle'), occurrence: str, prompt: lit('re_ask', 'earlier_open', 'missing_after_due') })],
      ['cycle', obj({ kind: lit('cycle'), occurrence: str, prompt: lit('displaced_payment'), attemptId: str })],
    ]),
    revision: int, ruleId: str, rulesVersion: str, templateDigest: opt(str), current: bool,
    owner: opt(OwnerResolutionSchema), candidates: arr(json), acceptedSigner: opt(str), ownerLocator: opt(str),
    outcome: lit(...OUTCOMES), result: lit(...DECISION_RESULTS), reasons: arr(obj({ code: str, params })),
    // `DecisionInputs` (04 `inputs`): its field list is the engine's (S3); stored as plain JSON until then.
    inputs: json, contentDigest: str, supersedes: opt(str), userAssertion: opt(str), decidedAt: instant,
  }),
  Card: obj({
    id: str, kind: lit(...CARD_KINDS), decisionId: str, decisionRevision: int, billIds: arr(str), occurrences: arr(str),
    cycleRevisions: dict(int), hostFingerprints: dict(str), attemptRevision: opt(int), bindingRevision: opt(int),
    actions: arr(lit(...CARD_ACTION_KINDS)), state: lit('open', 'answered', 'stale'),
    wording: obj({ reasonCode: str, params }),
  }),
  CompletedCheck: obj({
    id: str, accountId: str, generation: int,
    senders: arr(obj({ bindingId: str, revision: int, from: instant, through: instant })),
    historyFrom: instant, historyTo: instant, cutoffAt: instant, clockSkewMs: int, spamIncluded: bool,
    allPagesFetched: bool, gaps: arr(obj({ bindingId: str, from: instant, through: instant, reason: str })),
    bindingVersion: str, rulesVersion: str, completedAt: instant,
  }),
  DkimKeyCache: obj({
    domain: str, selector: str, algorithm: lit('rsa', 'ed25519'), publicKey: str, keySizeBits: int, dnssecAd: bool,
    fetchedAt: instant, expiresAt: instant, retiredAt: opt(instant), negativeUntil: opt(instant),
  }),
  ProcessedMessage: obj({ accountId: str, providerMessageId: str, location: lit('inbox', 'spam'), processedAt: instant }),
  DirectoryVersion: obj({
    id: str, version: int, digest: str, signature: str, installedAt: instant, source: lit('bundled', 'downloaded'),
    complete: bool, templateDigests: arr(str), closuresAdded: arr(civilDate), closuresRemoved: arr(civilDate),
  }),
  FreshnessStamp: obj({
    id: str, sequence: int, activeVersion: int, fileDigest: str, issuedAt: instant, autoOn: bool,
    minimumAppVersion: str, signature: str, fetchedAt: instant,
  }),
  EmailFingerprint: obj({ keyedDigest: str, attemptId: opt(str), rejected: bool }),
  DisconnectOperation: obj({
    id: str, accountId: str, generation: int, grantRef: str, reason: lit('user', 'partial_grant', 'orphaned_token'),
    localErasedAt: opt(instant), credentialsClearedAt: opt(instant), revocationConfirmedAt: opt(instant),
  }),
  CycleState: obj({
    occurrence: str, billId: str, dueDate: civilDate,
    // Addition to C2 (S3 design notes, section 9): the verified statement's date that opened the window.
    statementDate: opt(civilDate),
    expected: opt(obj({
      amountCents: cents, basis: lit('statement', 'minimum_due', 'whole_bill', 'assumed_from_range'), decisionId: nullable(str),
      // The day of the statement that gave it (C12): the newest of the cycle's own gives the amount, whichever is read last.
      asOf: opt(civilDate),
    })),
    minimumDue: opt(obj({ amountCents: cents, decisionId: nullable(str), asOf: opt(civilDate) })),
    settledAmount: opt(obj({
      amountCents: cents, basis: lit('user', 'assumed_from_range'), decisionId: nullable(str), replacedCents: cents,
    })),
    closedBy: opt(lit('nothing_due', 'settled_per_statement', 'skipped')),
    // Addition to C2 (S3 design notes, A16, A30): the date of the statement that closed the cycle, settled per
    // statement or nothing due; the $0.00 balance the closure stands for is as of this date.
    closedAsOf: opt(civilDate),
    balanceAssertion: opt(obj({ amountCents: cents, statementDate: civilDate, decisionId: nullable(str) })),
    // What the emails and the user said is owed (C12), each a set: the past-due amounts notices and later bills showed,
    // what each of the cycle's own statements gave, and the refunds and credits read for it.
    shownOwed: opt(arr(obj({ ...datedFigure, asOf: civilDate }))),
    // On a card each of these keeps what it means (A39): none is the statement balance.
    ownStated: opt(arr(obj({ ...datedFigure, asOf: opt(civilDate), meaning: opt(lit('minimum_due', 'due')) }))),
    credits: opt(arr(obj({
      id: str, on: civilDate, amountCents: opt(cents), number: opt(str), shared: opt(lit(true)),
      answered: opt(lit('still_paid', 'not_paid')),
    }))),
    // The user's answer to the balance question: the amount, its day, the payments BillTap counted then by every name
    // each goes by, the amounts dated that day that it had read, and, where the answer is below them, the least and the
    // most that BillTap had the cycle owing.
    answered: opt(obj({
      amountCents: cents, on: civilDate, counted: arr(str), read: arr(cents), least: opt(cents), most: opt(cents),
    })),
    closedRedacted: bool, openRedacted: opt(obj({ paymentsToCheck: arr(str) })), holdEndsAt: opt(instant),
    backupReminderAt: opt(instant), displacedAt: opt(instant), cycleRevision: int, planRevision: int, planDigest: str,
  }),
  MonitoringEvent: obj({
    effectId: str, seq: int, kind: lit(...MONITORING_KINDS), priority: lit('high', 'medium', 'low', 'silent'),
    billId: str, occurrence: opt(str), decisionId: str, createdAt: instant,
  }),
  ReadLogEntry: obj({
    id: str, observationId: opt(str), decisionId: opt(str), billId: str, reasonCode: str, params, at: instant,
  }),
  BillEmailState: obj({ billId: str, emailRevision: int }),
  PageCheckpoint: obj({
    id: str, accountId: str, generation: int, searchKey: str, pageToken: opt(str), messageIds: arr(str), savedAt: instant,
  }),
};

export type RecordKind = keyof typeof SCHEMAS;
export type RecordOf<K extends RecordKind> = Infer<(typeof SCHEMAS)[K]>;
export const RECORD_KINDS = Object.freeze(Object.keys(SCHEMAS) as RecordKind[]);

export type EmailAccount = RecordOf<'EmailAccount'>;
export type BillEmailBinding = RecordOf<'BillEmailBinding'>;
export type Observation = RecordOf<'Observation'>;
export type Claim = RecordOf<'Claim'>;
export type PaymentAttempt = RecordOf<'PaymentAttempt'>;
export type Overlay = RecordOf<'Overlay'>;
export type Allocation = RecordOf<'Allocation'>;
export type PendingManualPayment = RecordOf<'PendingManualPayment'>;
export type Decision = RecordOf<'Decision'>;
export type CardRecord = RecordOf<'Card'>;
export type CompletedCheck = RecordOf<'CompletedCheck'>;
export type DkimKeyCache = RecordOf<'DkimKeyCache'>;
export type ProcessedMessage = RecordOf<'ProcessedMessage'>;
export type DirectoryVersion = RecordOf<'DirectoryVersion'>;
export type FreshnessStamp = RecordOf<'FreshnessStamp'>;
export type EmailFingerprint = RecordOf<'EmailFingerprint'>;
export type DisconnectOperation = RecordOf<'DisconnectOperation'>;
export type CycleState = RecordOf<'CycleState'>;
export type MonitoringEvent = RecordOf<'MonitoringEvent'>;
export type ReadLogEntry = RecordOf<'ReadLogEntry'>;
export type BillEmailState = RecordOf<'BillEmailState'>;
export type PageCheckpoint = RecordOf<'PageCheckpoint'>;

export function schemaOf<K extends RecordKind>(kind: K): Schema<RecordOf<K>> {
  return SCHEMAS[kind] as unknown as Schema<RecordOf<K>>;
}

/** Joins a composite key's parts with U+0000, which a part may not contain (so keys never collide). */
export function compositeKey(...parts: readonly string[]): string {
  if (parts.some((p) => p.includes('\u0000'))) throw new RangeError('a key part may not contain U+0000');
  return parts.join('\u0000');
}

/** The key a record is stored under: its `id`, or the key C2 names for its kind. */
export function keyOf<K extends RecordKind>(kind: K, record: RecordOf<K>): string {
  const r = record as unknown as Record<string, string>;
  switch (kind) {
    case 'CycleState':
      return r.occurrence as string;
    case 'PendingManualPayment':
      return r.operationId as string;
    case 'EmailFingerprint':
      return r.keyedDigest as string;
    case 'MonitoringEvent':
      return r.effectId as string;
    case 'BillEmailState':
      return r.billId as string;
    case 'ProcessedMessage':
      return compositeKey(r.accountId as string, r.providerMessageId as string, r.location as string);
    case 'DkimKeyCache':
      return compositeKey(r.domain as string, r.selector as string);
    default:
      return r.id as string;
  }
}

/** The store-level record (C2 `StoreMeta`): never erased by data controls, never `put` by a writer. */
export interface StoreMeta {
  readonly identitySalt: string;
  readonly storeNonce: string;
  readonly eventSeq: number;
  readonly storeEpoch: number;
  readonly schemaVersion: number;
  readonly installationId: string;
  readonly idCounters: Readonly<Partial<Record<RecordKind, number>>>;
  /**
   * The last revisions of each occurrence whose CycleState was removed, so a cycle created again
   * under the same key starts above them and no old stamp can match it (S2 review cycle 3).
   */
  readonly cycleFloors?: Readonly<Record<string, { readonly cycleRevision: number; readonly planRevision: number }>>;
}

export const StoreMetaSchema = obj({
  identitySalt: str, storeNonce: str, eventSeq: int, storeEpoch: int, schemaVersion: int, installationId: str,
  idCounters: dict(int), cycleFloors: opt(dict(obj({ cycleRevision: int, planRevision: int }))),
});
