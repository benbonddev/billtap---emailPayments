// The decision engine's types (C4). The engine is pure: every function in `src/engine/` reads only
// its arguments. Shapes beyond C4's text are the slice's settlement (S3 design notes).

import type { AnchoredInstant, BillId, Cents, CivilDate, IanaZone, Instant, OccurrenceKey, PaymentId } from '../core/types';
import type {
  Allocation, CardActionKind, CardKind, Claim, CycleState, Observation, Outcome, OwnerResolution, Overlay,
  PaymentAttempt, PendingManualPayment, DecisionResult,
} from '../records/records';
import type { HostBill } from '../ports/host';
import type { OutcomeFacts } from './facts';

export type { OwnerResolution, Outcome };

/** One revision of a binding, as the engine judges it (C4 `BindingRevisionView`). */
export interface BindingRevisionView {
  readonly bindingId: string;
  readonly billId: BillId;
  readonly accountId: string;
  readonly revision: number;
  /** True for the binding's live revision; an earlier revision is read only for corrections (03). */
  readonly current: boolean;
  readonly status: 'active' | 'broken' | 'paused';
  readonly senderDomain: string;
  readonly signingDomains: readonly string[];
  readonly accountSuffix?: string;
  readonly amountLocator?: string;
  readonly statementLabel?: { readonly label: string; readonly meaning: string; readonly confirmed: boolean };
  readonly autoBasis?: { readonly templateId: string; readonly digest: string };
  readonly directoryEntryId?: string;
  readonly statementSeen: boolean;
  readonly probation: boolean;
  readonly autoLevel: 'ask' | 'auto';
  readonly demotedCyclesLeft: 0 | 1 | 2;
  readonly assumeAutopay: boolean;
  readonly rangeIsWholeBill: boolean;
}

/** What a claim says, as the engine reads it: a stored `Claim` or the seam's input (C6) without IDs. */
export type ClaimView = Pick<
  Claim,
  'kind' | 'amounts' | 'effectiveDate' | 'dateMeaning' | 'identifiers' | 'confirmationNumber' | 'scheduleId' | 'plainTextAgrees'
>;

export interface EngineEvent {
  readonly eventIndex: number;
  readonly interpretations: readonly {
    readonly binding: { readonly bindingId: string; readonly revision: number };
    readonly claims: readonly ClaimView[];
  }[];
}

/** The records a decision reads, for the candidate bills (S3 notes, section 1). */
export interface EngineState {
  readonly bindings: readonly BindingRevisionView[];
  readonly host: readonly HostBill[];
  readonly cycles: readonly CycleState[];
  readonly attempts: readonly PaymentAttempt[];
  readonly allocations: readonly Allocation[];
  readonly overlays: readonly Overlay[];
  readonly pending: readonly PendingManualPayment[];
  /**
   * Every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date,
   * whose own decision had one owner, the bill's sender then and still its current one; a signature accepted for that
   * sender; a sender not on probation; and no payment on record that it tied to. It counts from the inbox or from spam,
   * and when it was decided `R6.same_email`; trash, copies and set-aside mail are excluded. S6 supplies exactly this set:
   * the engine cannot check the sender, and takes each as a claim it acted on. A receipt of the payment one reports is
   * tied to it, whichever email arrived first (03: "Arrival order never decides what happened to the money"; A21; C10d),
   * and a scheduled notice one names is no longer current. Absent means none.
   */
  readonly reportedFailures?: readonly ReportedFailure[];
}

/** A failure, return or cancellation BillTap read earlier that tied to no known payment (A21). */
export interface ReportedFailure {
  readonly billId: BillId;
  readonly claim: ClaimView;
  readonly observationId: string;
}

export interface Freshness {
  readonly sequence: number;
  readonly fresh: boolean;
}

export interface CalendarClosures {
  readonly closuresAdded: readonly CivilDate[];
  readonly closuresRemoved: readonly CivilDate[];
}

export interface EngineNow {
  readonly device: Instant;
  readonly anchored: AnchoredInstant;
}

export interface DecideInput extends EngineState {
  /** `sentAt`, when given, orders this email against the notices stored payments rest on (03; A22). */
  /** `sentOn` is the day it was sent in the account's home zone (03:145): the day of a statement that prints none (C12). */
  readonly observation: Pick<Observation, 'id' | 'location' | 'verdict' | 'setAsideReason'> & {
    readonly sentAt?: Instant;
    readonly sentOn?: CivilDate;
  };
  readonly events: readonly EngineEvent[];
  readonly copyOf: { readonly rejected: boolean } | null;
  readonly freshness: Freshness | null;
  readonly calendar: CalendarClosures;
  readonly homeZone: IanaZone;
  readonly now: EngineNow;
}

/** A record a proposal refers to: stored, or new in this decide call (`proposal` absent: the same proposal). */
export type RecordRef =
  | { readonly id: string }
  | { readonly local: number; readonly proposal?: number };

export type Change =
  | {
      readonly kind: 'create_attempt';
      readonly local: number;
      readonly billId: BillId;
      readonly bindingRevision: number;
      readonly amountCents: Cents;
      readonly effectiveDate: CivilDate;
      readonly source: 'scheduled' | 'reported';
      readonly lifecycle: 'scheduled' | 'accepted';
      readonly confirmationNumber?: string;
      readonly scheduleId?: string;
      readonly evidenceIds: readonly string[];
      /** When the notice that scheduled it was sent (03: each claim keeps when its email was sent; A22). */
      readonly noticeSentAt?: Instant;
    }
  | {
      /**
       * A later notice changes a scheduled payment's amount or date: the same transfer, whose state follows its latest
       * claim (03 "Same payment": "Claims attach to one payment attempt"; A23).
       */
      readonly kind: 'reschedule_attempt';
      readonly attempt: RecordRef;
      readonly amountCents: Cents;
      readonly effectiveDate: CivilDate;
      readonly observationId: string;
      readonly noticeSentAt?: Instant;
    }
  | {
      readonly kind: 'attach_evidence';
      readonly attempt: RecordRef;
      readonly observationId: string;
      /** A receipt confirming a scheduled or assumed payment (03; CYC-39). */
      readonly upgrade?: { readonly source: 'reported'; readonly lifecycle: 'accepted' };
      readonly confirmationNumber?: string;
      /** When a notice of it was sent: the payment keeps the earliest (A37). */
      readonly noticeSentAt?: Instant;
    }
  | {
      readonly kind: 'set_attempt_status';
      readonly attempt: RecordRef;
      readonly lifecycle: 'failed' | 'cancelled';
      readonly endedOn: CivilDate;
      readonly observationId: string;
      /** The day the email was sent, where that is later: a mark made before it may be this payment (A33). */
      readonly endedSentOn?: CivilDate;
      /** DD-30: the user's entry this payment is one transfer with, recorded when the failure resolves the pair. */
      readonly linkedPaymentId?: PaymentId;
    }
  | {
      readonly kind: 'allocate';
      readonly local: number;
      readonly billId: BillId;
      readonly attempt: RecordRef;
      readonly occurrence: OccurrenceKey;
      readonly amountCents: Cents;
    }
  | { readonly kind: 'reverse_allocation'; readonly allocationId: string; readonly at: Instant }
  | { readonly kind: 'suspend_allocation'; readonly allocationId: string; readonly at: Instant }
  | { readonly kind: 'reallocate'; readonly allocationId: string; readonly occurrence: OccurrenceKey }
  | {
      readonly kind: 'set_settled_amount';
      readonly occurrence: OccurrenceKey;
      readonly amountCents: Cents;
      readonly basis: 'user' | 'assumed_from_range';
      readonly replacedCents: Cents;
    }
  | {
      readonly kind: 'apply_statement';
      readonly occurrence: OccurrenceKey;
      /** Absent when the statement is dated only by its due date (it then opens no window; cycle 5). */
      readonly statementDate?: CivilDate;
      readonly expected?: { readonly amountCents: Cents; readonly basis: 'statement' | 'minimum_due' };
      /** What the amount means on a card, where it is not the statement balance (A39). */
      readonly meaning?: 'minimum_due' | 'due';
      readonly minimumDueCents?: Cents;
      /** The day its figures are as of, where the statement gives no `statementDate` or opens no window by it (C12). */
      readonly figuresAsOf?: CivilDate;
      /** That day is the one the email was sent, which prints another date, but not its statement's (C12, rule 9). */
      readonly figuresSent?: true;
      /** The email prints no date at all (C12, rule 9). */
      readonly undated?: true;
    }
  /** What one of the cycle's own statements gave, where it does not give the cycle its amount (C12). */
  | {
      readonly kind: 'note_stated';
      readonly occurrence: OccurrenceKey;
      readonly amountCents: Cents;
      readonly statementDate?: CivilDate;
      readonly sent?: true;
      readonly undated?: true;
      readonly meaning?: 'minimum_due' | 'due';
    }
  /** A past-due amount above $0.00 that a verified notice or bill showed for the cycle (C12). */
  | {
      readonly kind: 'note_owed';
      readonly occurrence: OccurrenceKey;
      readonly amountCents: Cents;
      readonly statementDate: CivilDate;
      readonly sent?: true;
      readonly undated?: true;
    }
  /** A verified refund or credit read for the bill (C12, rule 12); `shared` where two bills could own it. */
  | {
      readonly kind: 'note_credit';
      readonly occurrence: OccurrenceKey;
      readonly id: string;
      readonly on: CivilDate;
      readonly amountCents?: Cents;
      readonly number?: string;
      readonly shared?: true;
      readonly answered?: 'still_paid' | 'not_paid';
    }
  /** The user's answer to the balance question (C12, "The question"): the cycle's balance as of that day. */
  | ({ readonly kind: 'answer_balance'; readonly occurrence: OccurrenceKey } & NonNullable<CycleState['answered']>)
  | {
      readonly kind: 'set_balance_assertion';
      readonly occurrence: OccurrenceKey;
      readonly amountCents: Cents;
      readonly statementDate: CivilDate;
    }
  | {
      readonly kind: 'set_closure';
      readonly occurrence: OccurrenceKey;
      readonly closedBy: 'nothing_due' | 'settled_per_statement';
      /** The date of the statement that closed it: whose $0.00 past due settled it (03 "Old open cycles"), or whose $0.00 due
       *  closed it as nothing due (A30); the $0.00 balance the closure stands for is as of this date. */
      readonly asOf?: CivilDate;
    }
  /** A Reopen of a cycle closed by a reason (03 "Old open cycles": "a later past-due statement reopens it"). */
  | { readonly kind: 'clear_closure'; readonly occurrence: OccurrenceKey }
  | { readonly kind: 'set_hold'; readonly occurrence: OccurrenceKey; readonly attempt: RecordRef; readonly scheduledOn: CivilDate }
  | { readonly kind: 'end_hold'; readonly occurrence: OccurrenceKey }
  | { readonly kind: 'set_displaced'; readonly occurrence: OccurrenceKey; readonly at: Instant }
  /** DD-09 lineage: the displaced cycle's email-side fields move to the occurrence that replaces it. */
  | { readonly kind: 'move_cycle_state'; readonly from: OccurrenceKey; readonly to: OccurrenceKey; readonly at: Instant }
  | {
      readonly kind: 'put_overlay';
      readonly local: number;
      readonly billId: BillId;
      readonly paymentId: PaymentId;
      /** Absent where an email only names the entry's payment, as a notice does: it confirms nothing. */
      readonly status?: 'confirmed' | 'failed';
      readonly failedOn?: CivilDate;
      /** What the email calls the payment; the entry keeps the first of each (A32). */
      readonly confirmationNumber?: string;
      readonly scheduleId?: string;
      /** The day that a confirming email gives the payment; the entry keeps the first (A43). */
      readonly confirmedOn?: CivilDate;
      readonly evidenceIds: readonly string[];
    }
  | { readonly kind: 'update_binding'; readonly bindingId: string; readonly set: { readonly statementSeen: true } };

export type ChangeKind = Change['kind'];

export type MonitoringKind =
  | 'payment_failed' | 'payment_reopened' | 'payment_corrected' | 'payment_needs_review' | 'payment_missing_after_due'
  | 'amount_changed' | 'binding_broken' | 'payment_confirmed' | 'payment_assumed' | 'payment_scheduled';

export interface Effect {
  readonly kind: 'monitoring_event';
  readonly event: MonitoringKind;
  readonly priority: 'high' | 'medium' | 'low' | 'silent';
  readonly billId: BillId;
  readonly occurrence: OccurrenceKey | null;
}

export interface CardSpec {
  readonly kind: CardKind;
  readonly billIds: readonly BillId[];
  readonly occurrences: readonly OccurrenceKey[];
  readonly actions: readonly CardActionKind[];
  readonly amountCents?: Cents;
  readonly paidOn?: CivilDate;
  readonly verified: boolean;
  readonly priority: 'high' | 'medium' | 'low';
  readonly wording: { readonly reasonCode: string; readonly params: Readonly<Record<string, string | number>> };
  /** The payment the card concerns (a payment row, a picker, a which-payment card). */
  readonly attempts?: readonly RecordRef[];
  /** The user's BillTap entry the card concerns (a receipt that differs from it, confirms it, or follows its failure). */
  readonly payments?: readonly PaymentId[];
  /** The bill and cycle pairs a picker offers. */
  readonly options?: readonly { readonly billId: BillId; readonly occurrence: OccurrenceKey }[];
}

export type DecisionSubject =
  | { readonly kind: 'claim'; readonly eventKey: string; readonly observationId: string }
  | { readonly kind: 'cycle'; readonly occurrence: OccurrenceKey; readonly prompt: 'displaced_payment'; readonly attemptId: string };

export interface Reason {
  readonly code: string;
  readonly params: Readonly<Record<string, string | number>>;
}

/** The inputs a decision read, enough to replay it (04 "Three replay promises"; S3 notes, section 8). */
export interface DecisionInputs {
  readonly version: 2;
  readonly facts: OutcomeFacts;
  readonly context: DecisionContext;
}

/** The normalized state one decision saw (S3 notes, section 8). */
export interface DecisionContext {
  readonly eventIndex: number;
  readonly kind: 'claim';
  readonly eventKey: string;
  /** The interpretations of the event, each with the claims that reading gives. */
  readonly interpretations: EngineEvent['interpretations'];
  /** Original cached claim kind, also present on a single-bill multiple-cycle owner unit. */
  readonly claimKind: Claim['kind'] | null;
  readonly observation: { readonly id: string; readonly location: 'inbox' | 'spam'; readonly setAside: boolean; readonly sentAt?: Instant; readonly sentOn?: CivilDate };
  /**
   * The email's other events that a binding of the candidate bills reads, each whole, its readings of other bills
   * included: whether such an event has one owner depends on all of them (03 "Still current"; C10d; C11).
   */
  readonly otherEvents: readonly EngineEvent[];
  readonly copyOf: { readonly rejected: boolean } | null;
  readonly freshness: Freshness | null;
  readonly calendar: CalendarClosures;
  readonly homeZone: IanaZone;
  readonly now: EngineNow;
  readonly state: EngineState;
  /** First actual owner-selection state, elided only when equal to the pre-unit evaluation state. */
  readonly selectionState: EngineState | null;
}

export interface DecisionProposal {
  readonly subject: DecisionSubject;
  readonly billId: BillId | null;
  readonly occurrence: OccurrenceKey | null;
  readonly outcome: Outcome;
  readonly ruleId: string;
  readonly result: DecisionResult;
  readonly reasons: readonly Reason[];
  readonly owner: OwnerResolution;
  readonly candidates: readonly { readonly binding: { readonly bindingId: string; readonly revision: number }; readonly occurrence: OccurrenceKey }[];
  readonly acceptedSigner?: string;
  readonly ownerLocator?: string;
  readonly templateDigest?: string;
  /** Every record write the outcome implies (S3 notes, item 16). */
  readonly changes: readonly Change[];
  readonly effects: readonly Effect[];
  readonly cards: readonly CardSpec[];
  readonly inputs: DecisionInputs;
}

/** 07's combined answer for one occurrence (C4 `combineCycle`; S3 notes, item 11). */
export interface CombinedCycle {
  readonly owedCents: Cents;
  readonly remainingCents: Cents;
  /** Present only where the emails fit two figures: the lower one, `remainingCents` being the higher (C12). */
  readonly atLeastCents?: Cents;
  readonly settled: boolean;
  readonly countedPayments: readonly {
    readonly side: 'billtap' | 'email';
    readonly id: string;
    readonly amountCents: Cents;
    readonly paidOn: CivilDate;
  }[];
  readonly flaggedPayments: readonly PaymentId[];
  readonly notYetScheduledCents: Cents;
  readonly totalsCents: Cents;
  readonly basis: 'closed' | 'balance' | 'expected' | 'billtap';
}

export type { Cents, CivilDate, Instant, OccurrenceKey, PaymentId, BillId };
