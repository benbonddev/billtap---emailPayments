// The public API's types (C7): 07's types with the design's additions (C7 "Every value this design
// adds to or changes in 07's types"), and the types not defined in 07. Declarations only: the
// application layer that behaves this way is S6's.

import type { EmailDerived } from '../core/emailDerived';
import type {
  BillId, CardToken, Cents, CivilDate, Clock, EmailPaymentRef, Instant, OccurrenceKey, PaymentId, SecretStore, ZoneCalendar,
} from '../core/types';
import type { CardActionKind, CardKind, Outcome, Verdict } from '../records/records';
import type { MONITORING_KINDS } from '../records/records';
import type { RecordUserPaymentRefusal, BillTapEmailHost } from '../ports/host';
import type { DirectorySource, MailConnector, SignatureVerifier } from '../ports/feat002';
import type { EmailStore } from '../store/port';

export type { CardKind, CardActionKind, Outcome };

/** Opens the email in Gmail; given only for verified mail while connected. */
export type EmailLink = string;

export type CardAction =
  | { readonly kind: 'record' }
  | { readonly kind: 'record_partial' }
  | { readonly kind: 'whole_bill' }
  | { readonly kind: 'paid_minimum' }
  | { readonly kind: 'update_entry' }
  | { readonly kind: 'same_payment' }
  | { readonly kind: 'separate_payment' }
  | { readonly kind: 'pick'; readonly occurrence: OccurrenceKey }
  | { readonly kind: 'reject' }
  | { readonly kind: 'undo' }
  | { readonly kind: 'remove' }
  // DD-35: `paidInFull` is proposed — new on 07's `i_paid`.
  | { readonly kind: 'i_paid'; readonly amountCents?: Cents; readonly paidOn?: CivilDate; readonly paidInFull?: boolean }
  | { readonly kind: 'not_yet' }
  | { readonly kind: 'skip' }
  | { readonly kind: 'did_pay' }
  | { readonly kind: 'didnt_go_through'; readonly payment?: PaymentId | EmailPaymentRef }
  | { readonly kind: 'will_pay' }
  | { readonly kind: 'still_paid' }
  | { readonly kind: 'not_paid' }
  | { readonly kind: 'accept_offer' | 'decline_offer' }
  // The amount the biller shows, for a balance question (C12).
  | { readonly kind: 'balance_is'; readonly amountCents: Cents };

/** The public card (C7); the stored `Card` record (C2) carries its stamps. */
export interface Card {
  readonly token: CardToken;
  readonly kind: CardKind;
  readonly billIds: readonly BillId[];
  readonly occurrences: readonly OccurrenceKey[];
  readonly actions: readonly CardAction['kind'][];
  readonly amountCents?: Cents;
  readonly paidOn?: CivilDate;
  readonly verified: boolean;
  readonly link: EmailLink | null;
  readonly priority: 'high' | 'medium' | 'low';
  readonly wording: { readonly reasonCode: string; readonly params: Readonly<Record<string, string | number>> };
}

export type ActRefusalReason = RecordUserPaymentRefusal | 'above_billtap_amount' | 'settlement_required';

export type ActResult =
  | { readonly kind: 'applied' | 'already_applied'; readonly billIds: readonly BillId[] }
  | { readonly kind: 'saving'; readonly billIds: readonly BillId[] }
  | { readonly kind: 'stale'; readonly reason: 'decision_changed' | 'cycle_changed' | 'sender_changed'; readonly current: Card | null }
  | { readonly kind: 'refused'; readonly reason: ActRefusalReason };

/** What the email store adds to one occurrence (07, with DD-09, DD-27, DD-34, DD-45, DD-46). */
export interface EmailCycleView {
  readonly emailPayments: readonly {
    readonly ref: EmailPaymentRef;
    readonly card: CardToken;
    readonly amountCents: Cents;
    readonly paidOn: CivilDate;
    readonly source: 'reported' | 'recorded' | 'assumed' | 'manual';
    readonly status: 'accepted' | 'failed' | 'cancelled';
    readonly endedOn: CivilDate | null;
    readonly undoUntil: Instant | null;
    readonly link: EmailLink | null;
    readonly linkedTo?: PaymentId;
    /** The day of the notice of an autopay, from which the user's mark may be it. */
    readonly markedFrom?: CivilDate;
  }[];
  readonly overlays: readonly {
    readonly paymentId: PaymentId;
    readonly status: 'confirmed' | 'failed';
    readonly amountCents?: Cents;
    readonly paidOn?: CivilDate;
    readonly failedOn?: CivilDate;
    readonly link: EmailLink | null;
  }[];
  readonly toCheck: readonly PaymentId[];
  readonly expected?: {
    readonly amountCents: Cents;
    readonly basis: 'statement' | 'minimum_due' | 'whole_bill' | 'assumed_from_range';
    readonly decisionRef: string;
    readonly link: EmailLink | null;
  };
  readonly balanceAsOf?: { readonly amountCents: Cents; readonly asOf: CivilDate; readonly decisionRef: string; readonly link: EmailLink | null };
  readonly closed?: {
    readonly reason: 'nothing_due' | 'settled_per_statement' | 'skipped' | 'details_removed';
    /** The day of the statement that closed it. */
    readonly asOf?: CivilDate;
    readonly link: EmailLink | null;
  };
  readonly scheduled?: { readonly amountCents: Cents; readonly on: CivilDate };
  readonly pendingUserPayment?: { readonly operationId: string; readonly state: 'saving' | 'refused'; readonly reason?: string };
  readonly revision: number;
  readonly needsPlacing?: readonly { readonly ref: EmailPaymentRef; readonly amountCents: Cents; readonly paidOn: CivilDate; readonly source: string; readonly card: CardToken }[];
  readonly manualPayments?: readonly { readonly paymentId: PaymentId; readonly notLinkableTo: readonly EmailPaymentRef[] }[];
  readonly withdrawnPayments?: readonly { readonly ref: EmailPaymentRef; readonly amountCents: Cents; readonly effectiveDate: CivilDate; readonly withdrawnBy: 'undo' | 'remove' }[];
  /** The bill's `amount.kind`, from the same host read as the occurrence passed to `combineCycle` (C12). */
  readonly amountKind: 'fixed' | 'varies' | 'unset';
  /** Every amount the cycle's own statements (`own`) and the notices about it gave, as `cycleFacts` works them out (C12). */
  readonly figuresShown: readonly {
    readonly amountCents: Cents;
    readonly asOf?: CivilDate;
    readonly own?: true;
    readonly sent?: true;
    readonly undated?: true;
    readonly again?: true;
  }[];
  /** The user's answer to the cycle's balance question. */
  readonly answered?: {
    readonly amountCents: Cents;
    readonly on: CivilDate;
    readonly counted: readonly string[];
    readonly read: readonly Cents[];
    readonly least?: Cents;
    readonly most?: Cents;
  };
  /** Refunds, and money that may have left this month for another (`out`) or come from one (`in`). */
  readonly refunds?: readonly {
    readonly on: CivilDate;
    readonly amountCents?: Cents;
    readonly number?: string;
    readonly either?: true;
    readonly moved?: 'in' | 'out';
    readonly older?: true;
    readonly shown?: true;
    readonly endedOn?: CivilDate;
  }[];
  /** The days on which another month may have taken what was paid beyond this one. */
  readonly laterWords?: readonly { readonly on: CivilDate; readonly exact?: true }[];
  /** Payments of this month that may be one transfer with another that BillTap holds; `came`: that one, which came back. */
  readonly maybeOne?: readonly {
    readonly leave: string;
    readonly came?: {
      readonly ref: EmailPaymentRef;
      readonly amountCents: Cents;
      readonly paidOn: CivilDate;
      readonly source: 'reported' | 'recorded' | 'assumed' | 'manual';
      readonly status: 'accepted' | 'failed' | 'cancelled';
      readonly endedOn: CivilDate | null;
    };
  }[];
}

export interface EmailBillStatus {
  readonly cards: readonly EmailDerived<Card>[];
  readonly settings: { readonly checking: boolean; readonly assumeAutopay: boolean; readonly usualRangeIsWholeBill: boolean };
  readonly lastCompletedCheckAt: Instant | null;
  readonly notes: readonly ('not_verifying' | 'unsupported_language' | 'auto_paused' | 'not_checked_yet' | 'billtap_unreadable' | 'billtap_question')[];
  readonly connectPrompt: boolean;
}

export type ReminderPlan =
  | { readonly kind: 'normal' }
  | { readonly kind: 'hold'; readonly backupAt: Instant; readonly scheduledCents: Cents }
  | { readonly kind: 'receipt'; readonly ref: EmailPaymentRef | PaymentId; readonly card: CardToken; readonly source: 'reported' | 'recorded' | 'assumed' | 'manual' }
  | { readonly kind: 'not_checked_yet'; readonly until: Instant };

/** One actionable notification at the card's priority (07 "Reminders"). */
export interface AttentionItem {
  readonly card: Card;
  readonly notify: boolean;
}

export type MonitoringKind = (typeof MONITORING_KINDS)[number];

/** Compile-time check that `CardAction`'s kinds and the stored `CARD_ACTION_KINDS` are the same set. */
type Same<A, B> = [Exclude<A, B> | Exclude<B, A>] extends [never] ? true : false;
export const CARD_ACTION_KINDS_MATCH: Same<CardAction['kind'], CardActionKind> = true;

export interface EmailMonitoringEvent {
  readonly effectId: string;
  readonly seq: number;
  readonly kind: MonitoringKind;
  readonly priority: 'high' | 'medium' | 'low' | 'silent';
  readonly billId: BillId;
  readonly occurrence?: OccurrenceKey;
  readonly at: Instant;
}

export interface ReadLogPage {
  readonly entries: readonly {
    readonly at: Instant;
    readonly billId: BillId;
    readonly reasonCode: string;
    readonly params: Readonly<Record<string, string | number>>;
    readonly verdictClass?: Verdict['class'];
    readonly decisionOutcome?: string;
  }[];
  readonly next: string | null;
}

export interface ResumeReport {
  readonly resumed: number;
  readonly recorded: number;
  readonly alreadyPaid: number;
  readonly refused: number;
  readonly stillSaving: number;
  readonly billIds: readonly BillId[];
}

/** 00 "Phasing and rollout". */
export interface Switches {
  readonly autoEnabled: boolean;
  readonly assumeAutopayAvailable: boolean;
  readonly processorBindings: boolean;
  readonly usualRangeAvailable: boolean;
}

export interface EmailPaymentsDeps {
  readonly host: BillTapEmailHost;
  readonly store: EmailStore;
  readonly clock: Clock;
  readonly zones: ZoneCalendar;
  readonly secrets: SecretStore;
  readonly switches: Switches;
  readonly mail?: MailConnector;
  readonly verifier?: SignatureVerifier;
  readonly directory?: DirectorySource;
}

/** The methods built in this stage (C7); FEAT-002 completes 07's `EmailPayments`. */
export interface EmailPaymentsCore {
  resume(): Promise<ResumeReport>;
  reevaluate(billIds: BillId[]): Promise<void>;
  setBillSettings(billId: BillId, change: { checking?: boolean; assumeAutopay?: boolean; usualRangeIsWholeBill?: boolean }): Promise<void>;
  markShown(refs: EmailPaymentRef[], at: Instant): Promise<void>;
  act(card: CardToken, action: CardAction): Promise<ActResult>;
  cycleViews(keys: OccurrenceKey[]): Promise<Map<OccurrenceKey, EmailDerived<EmailCycleView>>>;
  billStatus(billId: BillId): Promise<EmailBillStatus>;
  reminderPlans(keys: OccurrenceKey[]): Promise<Map<OccurrenceKey, EmailDerived<{ plan: ReminderPlan; revision: number; hostFingerprint: string }>>>;
  attention(): Promise<EmailDerived<AttentionItem>[]>;
  monitoringEvents(afterSeq: number): Promise<{ storeId: string; events: EmailDerived<EmailMonitoringEvent>[] }>;
  readLog(q?: { billId?: BillId; before?: string; limit?: number }): Promise<EmailDerived<ReadLogPage>>;
  onChange(listener: (billIds: BillId[]) => void): () => void;
}
