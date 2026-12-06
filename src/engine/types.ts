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
   * Failures, returns and cancellations already read for the candidate bills, verified, that tied to no known payment
   * (earlier decisions' claims; S6 supplies them while within 35 days of their effective date). A receipt of the
   * payment one reports is tied to it, whichever email arrived first (03: "Arrival order never decides what happened
   * to the money"; A21). Absent means none.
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
  readonly observation: Pick<Observation, 'id' | 'location' | 'verdict' | 'setAsideReason'> & { readonly sentAt?: Instant };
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
    }
  | {
      readonly kind: 'set_attempt_status';
      readonly attempt: RecordRef;
      readonly lifecycle: 'failed' | 'cancelled';
      readonly endedOn: CivilDate;
      readonly observationId: string;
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
      readonly minimumDueCents?: Cents;
    }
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
      readonly status: 'confirmed' | 'failed';
      readonly failedOn?: CivilDate;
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
  readonly version: 1;
  readonly facts: OutcomeFacts;
  readonly context: DecisionContext;
}

/** The normalized state one decision saw (S3 notes, section 8). */
export interface DecisionContext {
  readonly eventIndex: number;
  readonly kind: 'claim';
  /** The interpretations of the event, each with the claims that reading gives. */
  readonly interpretations: EngineEvent['interpretations'];
  /** The claim this decision decides, by kind, when one owner was found; null for an `eventIndex:owner` decision. */
  readonly claimKind: Claim['kind'] | null;
  /** The owner the decision's unit had when it was decided (cycle 5: replay rebuilds the same unit). */
  readonly unitOwner:
    | { readonly kind: 'single'; readonly bindingId: string; readonly revision: number }
    | { readonly kind: 'several' | 'none' };
  readonly observation: { readonly id: string; readonly location: 'inbox' | 'spam'; readonly setAside: boolean; readonly sentAt?: Instant };
  /** The email's other events, as the candidate bills' bindings read them (03 "Still current"). */
  readonly otherEvents: readonly EngineEvent[];
  readonly copyOf: { readonly rejected: boolean } | null;
  readonly freshness: Freshness | null;
  readonly calendar: CalendarClosures;
  readonly homeZone: IanaZone;
  readonly now: EngineNow;
  readonly state: EngineState;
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
