// The host port (C5): 07 "What the module calls", re-derived from BillTap at e7a512b (DD-38).
// Every field the design adds to 07 is `proposed — new` and a Phase 2 host obligation (H-01..H-05).

import type { BillId, CivilDate, Cents, IanaZone, Instant, OccurrenceKey, PaymentId } from '../core/types';

export interface HostOccurrence {
  readonly key: OccurrenceKey;
  /** The full occurrence fingerprint (H-02). */
  readonly fingerprint: string;
  /** BillTap's effective due date (deferral applied). */
  readonly dueDate: CivilDate;
  /** The biller's due date, before the user deferred the month; given whenever `deferred` is set (proposed, new). */
  readonly originalDueDate?: CivilDate;
  /** BillTap's target: the user's planned amount, else the bill amount. */
  readonly owedCents: Cents;
  /** BillTap's own resolved remaining, authoritative for its side. */
  readonly remainingCents: Cents;
  readonly reconciled: boolean;
  /** An open BillTap question names this occurrence or its schedule (DD-42). */
  readonly uncertain: boolean;
  readonly state: 'open' | 'settled' | 'canceled';
  readonly deferred: boolean;
  readonly cancelling: boolean;
  readonly payments: readonly {
    readonly paymentId: PaymentId;
    readonly amountCents: Cents;
    readonly paidOn: CivilDate;
    readonly intent: 'settled' | 'partial';
  }[];
  readonly blockedBy: 'undo_window' | 'needs_check' | null;
  readonly userPaymentCeilingCents: Cents | null;
  /** DD-09 lineage; required of the host (H-03), absent in BillTap today. */
  readonly replaces?: readonly OccurrenceKey[];
}

export interface HostBill {
  readonly billId: BillId;
  readonly billName: string;
  readonly status: 'active' | 'paused' | 'canceled' | 'deleted';
  /** False only when BillTap cannot read this bill's history (DD-42). */
  readonly captureComplete: boolean;
  readonly amount: { readonly kind: 'fixed' | 'varies' | 'unset'; readonly rangeCents?: { readonly min: Cents; readonly max: Cents } };
  /** What the user tracks on a card; given for every card (A39). */
  readonly cardTarget?: 'statement_balance' | 'minimum_due';
  readonly lastPaid: { readonly amountCents: Cents; readonly paidOn: CivilDate } | null;
  readonly recurrence: {
    readonly frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'once' | 'other';
    readonly cycleDays: number;
  };
  readonly debt: {
    readonly debtId: string;
    readonly kind: 'card' | 'loan' | 'other';
    readonly balanceCents: Cents;
    readonly balanceRevision: number;
    /** BillTap's balanceObservedAt as a civil day in the home zone; null when never observed. */
    readonly balanceAsOf: CivilDate | null;
  } | null;
  readonly occurrences: readonly HostOccurrence[];
}

export type RecordUserPaymentRefusal =
  | 'target_changed' | 'bill_changed' | 'debt_reconciliation_required' | 'account_changed' | 'conflict'
  | 'withdrawn_in_billtap' | 'needs_reconciliation' | 'amount_rejected' | 'other';

export interface RecordUserPaymentRequest {
  readonly operationId: string;
  readonly occurrence: OccurrenceKey;
  readonly amountCents: Cents;
  readonly paidOn: CivilDate;
  readonly paidAt: Instant;
  readonly timeZone: IanaZone;
  readonly settlementIntent: 'partial' | 'settled';
  /** DD-21: the `HostOccurrence.fingerprint` read; checked atomically with the payment's start (H-05). */
  readonly expectedFingerprint: string;
}

export type RecordUserPaymentResult =
  | { readonly kind: 'applied' | 'already_applied'; readonly paymentId: PaymentId }
  | { readonly kind: 'already_paid' }
  | { readonly kind: 'refused'; readonly reason: RecordUserPaymentRefusal };

export type GuardedCommitResult =
  | { readonly kind: 'committed' }
  | { readonly kind: 'already_applied' }
  | { readonly kind: 'changed'; readonly where: 'billtap' | 'email' };

export interface BillTapEmailHost {
  listOccurrences(q: { billIds: BillId[]; from: CivilDate; through: CivilDate }): Promise<HostBill[]>;
  /** `commit` runs the email-store `transact` and nothing else: it never calls the host (P-3). */
  guardedCommit(
    expected: { occurrence: OccurrenceKey; fingerprint: string }[],
    commit: () => Promise<'committed' | 'already_applied' | 'email_changed'>,
  ): Promise<GuardedCommitResult>;
  recordUserPayment(r: RecordUserPaymentRequest): Promise<RecordUserPaymentResult>;
}
