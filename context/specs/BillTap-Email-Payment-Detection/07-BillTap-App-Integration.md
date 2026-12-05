# BillTap — Email Payment Detection: App integration

Nov 28, 2026 · @Ben

This work item builds out BillTap so it can host the Email Payment Detection design as written. Email facts live in the email store, BillTap's records hold only what the user entered, and every BillTap surface on the phone reads one combined view of each bill. Where BillTap doesn't yet do something the design needs, this doc plans the enhancement; it names BillTap's files and code, which the design docs don't. It tracks design v2.13.

## What BillTap gains

Nothing in the design is cut to fit BillTap as it is today. Every enhancement below is needed for the single-device 1a gate except BillTap cloud sync, which is a project of its own.

| Design needs | BillTap today | Enhancement | Where |
| --- | --- | --- | --- |
| Whether a bill's amount varies, and the user's range | Each bill has one amount | An amount kind ("fixed" or "varies") and an optional range on the bill and in the bill editor. Binding asks once if it's unset, and the editor can suggest a value from the user's payments. | Bill model and bill editor |
| The user's card target: statement balance or minimum | No card target the module can read | A card target on card bills in the bill editor: statement balance unless the user picks the minimum | Bill model and bill editor |
| A prompt right after the user marks a directory bill paid by hand | The mark-paid flow shows nothing after saving | Show the one-line prompt when `billStatus().connectPrompt` is set; "Not now" calls `dismissConnectPrompt` | Mark-paid flow |
| Every surface shows the combined paid state | Paid state is read from bill rows in about 126 places | `readCombinedBills`, with every reader routed through it and a ratchet test | New, plus every direct reader of paid columns |
| Figures that counted an email payment stay out of backups | Caches and reminder records live in `billtap-v2.db`, which iOS backs up | `billtap-derived.db`, excluded from backups, with the `EmailDerived<T>` wrapper, an import check and the differential canary | New |
| An email payment pays down a linked card or loan | The debt ledger holds only payments the user entered | A combined debt view from BillTap's pure debt replay, which knows when a balance already includes a payment | `domain/bills/debtInterestReplay.ts` |
| Reminders that follow email state: holds, receipts, questions, catch-up | Reminders are built from bill rows only | Email inputs to the reminder engine (see Reminders) | `notifications/sources/billsSource.ts` |
| Checks and reminder updates while the app is closed | Reminders update only while the app is on screen, and there are no background tasks | A reminder update that runs without the app on screen, and background tasks on iOS and Android | `notifications/reminderRuntime.ts`, and new |
| The newest state always wins when reminders are delivered | The last update to arrive wins | A revision check on every reminder update | `notifications/reconciler.ts` |
| At most 60 pending notifications on iOS, reminders first, receipts merged into a digest | Up to 64 on iOS, by priority and then time | The design's budget policy in the reminder compiler | `notifications/engine/compile.ts` |
| Reading recently paid, closed, long-open and next cycles, and a bill's last payment at any age | The obligations reader starts at today | `listOccurrences` with watch and catch-up windows that reach the next cycle, the last paid amount at any age, and each occurrence's adjustments | `services-v2/services/billCurrentObligations.ts` |
| A commit guarded by the bill revision and the email-store state it read, through one write queue per bill | The occurrence fingerprint covers bill history only | A fuller fingerprint, and `guardedCommit` under BillTap's occurrence locks, around an email-store commit that checks the email store itself | `billCurrentObligations.ts`, `billService.ts` |
| A "Yes, I paid" from an email card that is never lost or recorded twice | The manual-payment lifecycle already recognizes a repeated request ID | `recordUserPayment` on that lifecycle, keyed by the module's operation ID | `services-v2/services/billPaymentLifecycle.ts` |
| Monitoring events with effect IDs, silent state updates, and records kept out of backups | No email event types, and Monitoring's records are saved in `billtap-v2.db` | Email events as a Monitoring source, with Monitoring's records about them in the derived store | Monitoring |
| Email state changes reach screens, caches and cards | Only BillTap's own payment event exists | A new state-changed event, cache invalidation, and `reevaluate` after BillTap payments | `services/brain/cache/invalidationRules.ts` |
| The bill sheet, history and catch-up screens | None | The screens from the Experience doc | New |
| Both new stores out of backups and in account reset | None | Backup exclusion on iOS and Android, and account-reset participation | New |
| Other devices: the neutral state, the primary reminder device, one email device, the reminder table, option B | No cloud sync | BillTap cloud sync, its own project. The design's other-device rules switch on when it ships (deferred, approved by Ben on Nov 28). | Separate project |

## Terms and ownership

| The design says | In BillTap |
| --- | --- |
| BillTap's records (synced history) | `billtap-v2.db` and its payment lifecycle. BillTap has no cloud sync yet, and iOS backs this file up, so nothing derived from email is ever written to it. |
| Email store | The module's encrypted SQLite file, excluded from iOS and Android backups. Its evidence store and kept ledger share the file. |
| Combined view | `readCombinedBills`, an in-memory reader used only by surfaces that don't save what they compute |
| Bill revision | The occurrence fingerprint, together with the bill's email revision in the email store (see The API) |
| One write queue per bill | BillTap's occurrence locks, which `guardedCommit` holds around every email-store commit |
| Delivery replaces the cycle's notification | BillTap's reminder engine compiling from current state, run at the end of every check and at cold start |
| Figures computed from email | Computed by the combined reader. When saved, they go to `billtap-derived.db`, a new store excluded from backups. |
| Monitoring events | Kept in the email store with their effect IDs. Monitoring's own records about them go to the derived store. |
| A variable bill, and the user's range | The amount kind and range on BillTap's bill: the user's own fact, saved in `billtap-v2.db` |
| The usual-range and assume-autopay settings | Settings on the binding, in the email store |
| Other devices | Deferred until BillTap ships cloud sync (approved by Ben on Nov 28) |

| Owner | Owns and writes | Never writes |
| --- | --- | --- |
| BillTap bills and payment lifecycle | Bills, occurrences, amounts and amount kinds, due dates, the user's payments and their debt updates | Anything derived from email |
| Email module | Mailbox, bindings, verification, claims, decisions | BillTap's records |
| Email store | Email payments, allocations, overlays on the user's payments, per-cycle state, pending manual payments and processed marks, all in one commit; Monitoring events with their effect IDs | BillTap's records |
| BillTap's combined reader | Nothing: it merges BillTap's facts with the email store in memory | Either store |
| BillTap's derived store | Saved figures that counted an email payment: insight caches, forecast snapshots, Monitoring records, debt figures and email-dependent reminder records. All of them can be recomputed. | Facts the user entered |
| BillTap's reminder engine | Every notification, including passive receipts, backup reminders and email questions | Payments or decisions |

The module reads BillTap and never writes to it, with one exception: the user's own "Yes, I paid", which the design treats as an ordinary manual payment. The module sees a manual payment, a due-date edit, a deferral or a deleted bill the next time it reads. A nudge (`reevaluate`) makes that sooner, but correctness never depends on it.

## The API

The names are proposals; the shapes and results are the requirement.

### What BillTap calls

```ts
type BillId = string;
type PaymentId = string;      // a payment the user entered in BillTap
type EmailPaymentRef = string; // a payment in the email store
type OccurrenceKey = string;  // BillTap's logical target for an occurrence
type CivilDate = string;      // 'YYYY-MM-DD'
type Instant = string;        // ISO 8601
type CardToken = string;      // opaque: what the card or row showed, with its decision, revisions and fingerprint
type EmailLink = string;      // opens the email in Gmail; given only for verified mail while connected

/** Created once at startup: createEmailPayments({ host, mail, store, clock }). */
interface EmailPayments {
  // Mailbox and senders
  connect(grant: GoogleGrant): Promise<ConnectResult>; // waits while an earlier Disconnect hasn't confirmed revocation
  cancelPartialGrant(partialGrant: string): Promise<void>; // after scope_not_granted; revokes nothing if that account is already connected
  disconnect(accountId: string): Promise<DataControlResult>;
  deleteEmailData(accountId: string): Promise<DataControlResult>;
  findSenders(billId: BillId): Promise<SenderSearchResult>; // headers only, plus bodies from senders the directory lists for this biller
  bindSender(billId: BillId, candidateId: string, opts?: { confirmLookalike?: boolean; accountOption?: string }): Promise<BindResult>; // records no money
  setBillSettings(billId: BillId, change: { checking?: boolean; assumeAutopay?: boolean; usualRangeIsWholeBill?: boolean }): Promise<void>;
  dismissConnectPrompt(billId: BillId): Promise<void>; // the prompt after a manual mark; it stops for the bill after two

  // First connect with two or more bills, or open past cycles: one sheet (flow G). A pick there is bindSender.
  prepareInboxSetup(accountId: string): Promise<InboxSetupPlan>; // call again after a pick to show that bill's past receipts
  applyInboxSetup(s: { accountId: string; tickedReceipts: CardToken[]; markOlderPaid: OccurrenceKey[] }): Promise<ActResult>;
  dismissInboxSetup(accountId: string): Promise<void>; // keeps bills already bound and ends the overdue pause

  // Running
  check(trigger: 'app_open' | 'background' | 'nightly' | 'reminder_action'): Promise<CheckReport>;
  reevaluate(billIds: BillId[]): Promise<void>;         // decisions only, no mail; after a BillTap payment or edit
  markShown(refs: EmailPaymentRef[], at: Instant): Promise<void>; // starts the 7-day Undo period

  // Every user action on a card, a payment row or a receipt notification, from any surface
  act(card: CardToken, action: CardAction): Promise<ActResult>;

  // Reads. None of them writes.
  cycleViews(keys: OccurrenceKey[]): Promise<Map<OccurrenceKey, EmailCycleView>>;
  billStatus(billId: BillId): Promise<EmailBillStatus>;
  reminderPlans(keys: OccurrenceKey[]): Promise<Map<OccurrenceKey, ReminderPlan>>;
  attention(): Promise<AttentionItem[]>;
  accounts(): Promise<EmailAccountStatus[]>;
  readLog(q?: { billId?: BillId; before?: string; limit?: number }): Promise<ReadLogPage>; // "What BillTap read"
  monitoringEvents(since: Instant): Promise<EmailMonitoringEvent[]>; // each with its effect ID and priority

  // Fires after every email-store commit, with the bills it touched
  onChange(listener: (billIds: BillId[]) => void): () => void;
}

type ConnectResult =
  | { kind: 'connected'; accountId: string }
  | { kind: 'wrong_account' }
  | { kind: 'blocked_by_organization' } // "Your organization doesn't allow BillTap to read this Gmail account."
  | { kind: 'finishing_disconnect' }    // "BillTap is finishing disconnecting Gmail."
  | { kind: 'scope_not_granted'; email: string; partialGrant: string }; // nothing stored: "Grant email access" or "Cancel"

type BindResult =
  | { kind: 'bound'; bindingRevision: number }
  | { kind: 'confirm_lookalike'; domain: string }  // ask "Use it anyway?", then bind again with confirmLookalike
  | { kind: 'choose_account'; options: { optionId: string; label: string }[] }; // "Which account is your Comcast bill?"

interface SenderCandidate {
  candidateId: string;
  senderDomain: string;       // shown with its registrable part in bold
  account: string | null;     // "Account ••••4821": only from a listed sender's emails or from subjects
  payee: string | null;       // a processor's payee name, under the same rule
  known: 'listed_for_biller' | 'other_sender' | 'lookalike'; // a look-alike needs a second confirm
  firstSeenOn: CivilDate;
  emailsIn90Days: number;
  latestSubject: string;      // never a body preview
}

type SenderSearchResult =
  | { kind: 'bound'; bindingRevision: number }      // automatic association
  | { kind: 'pick'; candidates: SenderCandidate[] } // at most 3 senders, split by account or payee where allowed
  | { kind: 'none_found' };

interface InboxSetupPlan {
  matched: { billId: BillId; senderDomain: string }[];            // bound already; "Review" can change them
  needsPick: { billId: BillId; candidates: SenderCandidate[] }[]; // bills with no candidate aren't listed
  pastCycles: {
    occurrence: OccurrenceKey;
    receipt: { card: CardToken; amountCents: number; paidOn: CivilDate; verified: boolean } | null; // pre-ticked when found
  }[];
  olderThan90Days: OccurrenceKey[];                               // offered "mark older cycles paid"
  pauseOverdueUntil: Instant;                                     // at most 3 days
}

interface CheckReport {
  completed: boolean;                  // every page fetched, nothing deferred
  covered: { from: Instant; through: Instant };
  gaps: { billId: BillId; from: Instant; through: Instant }[]; // absence-based decisions wait for these
  pagesLeft: number;
}

interface EmailAccountStatus {
  accountId: string;
  emailAddress: string;
  state: 'active' | 'needs_sign_in' | 'finishing_disconnect';
  lastCompletedCheckAt: Instant | null; // "Last checked your email", in Settings
  autoPausedSince: CivilDate | null;     // the rules couldn't be refreshed
  keyLookupBlocked: boolean;              // the once-only notice
  clockLooksWrong: boolean;
}

interface EmailBillStatus {
  cards: Card[];               // Ask, Notice, Review, Reconcile, the offers, and payments to check after Delete email data
  settings: { checking: boolean; assumeAutopay: boolean; usualRangeIsWholeBill: boolean };
  lastCompletedCheckAt: Instant | null;
  notes: ('not_verifying' | 'unsupported_language' | 'auto_paused' | 'not_checked_yet')[];
  connectPrompt: boolean;      // show the prompt after a manual mark (flow A)
}

/** What the email store adds to one occurrence. Every value is EmailDerived (see Residency). */
interface EmailCycleView {
  emailPayments: {
    ref: EmailPaymentRef;
    card: CardToken;           // Undo within 7 days, remove after
    amountCents: number;
    paidOn: CivilDate;
    source: 'reported' | 'recorded' | 'assumed';
    status: 'accepted' | 'failed' | 'cancelled';
    endedOn: CivilDate | null; // when it failed or was cancelled
    undoUntil: Instant | null;
    link: EmailLink | null;
  }[];
  overlays: {
    paymentId: PaymentId;
    status: 'confirmed' | 'failed';
    amountCents?: number;      // the user chose "Update" on a receipt that differed
    paidOn?: CivilDate;
    failedOn?: CivilDate;
    link: EmailLink | null;
  }[];
  toCheck: PaymentId[];        // flagged "Check this payment" after Delete email data; they count for nothing
  expected?: {                 // replaces BillTap's amount for this cycle
    amountCents: number;
    basis: 'statement' | 'minimum_due' | 'whole_bill' | 'assumed_from_range';
    decisionRef: string;
    link: EmailLink | null;
  };
  balanceAsOf?: {              // a past-due statement: the remaining balance on its date
    amountCents: number;
    asOf: CivilDate;
    decisionRef: string;
    link: EmailLink | null;
  };
  closed?: { reason: 'nothing_due' | 'settled_per_statement' | 'skipped' | 'details_removed'; link: EmailLink | null };
  scheduled?: { amountCents: number; on: CivilDate }; // only when this cycle alone owns the schedule
  pendingUserPayment?: { operationId: string; state: 'saving' | 'refused'; reason?: string };
  revision: number;            // the bill's email revision when this was read
}

type CardAction =
  | { kind: 'record' }                          // the amount and bill the card shows
  | { kind: 'record_partial' }                  // "Partial, $39.99 still due"
  | { kind: 'whole_bill' }                      // "That was the whole bill"
  | { kind: 'paid_minimum' }
  | { kind: 'update_entry' }                    // "Update": the user's entry takes the receipt's amount and date
  | { kind: 'same_payment' }
  | { kind: 'separate_payment' }                // "It's a separate payment", or a second one
  | { kind: 'pick'; occurrence: OccurrenceKey } // bill or cycle picker
  | { kind: 'reject' }                          // "Not this", "Neither", "None of these"
  | { kind: 'undo' }                            // within 7 days: a card, a payment row or a receipt notification
  | { kind: 'remove' }                          // after 7 days: removed from history as a logged user correction
  | { kind: 'i_paid'; amountCents?: number; paidOn?: CivilDate } // a manual payment in BillTap; teaches nothing
  | { kind: 'not_yet' }
  | { kind: 'skip' }
  | { kind: 'did_pay' }                         // "I did pay": a failure review, or a payment to check
  | { kind: 'didnt_go_through'; payment?: PaymentId | EmailPaymentRef }
  | { kind: 'will_pay' }                        // "I'll pay it" on a past-due statement
  | { kind: 'still_paid' }                      // a refund that matches a payment
  | { kind: 'not_paid' }                        // the same refund: reopens the cycle
  | { kind: 'accept_offer' | 'decline_offer' }; // the assume-autopay and usual-range offers

type ActResult =
  | { kind: 'applied' | 'already_applied'; billIds: BillId[] }
  | { kind: 'saving'; billIds: BillId[] }      // "Yes, I paid" is saved and BillTap hasn't confirmed it yet
  | { kind: 'stale'; reason: 'decision_changed' | 'cycle_changed' | 'sender_changed'; current: Card | null }
  | { kind: 'refused'; reason: string };        // a fixed reason code; the copy lives in the Experience doc

type ReminderPlan =
  | { kind: 'normal' }
  | { kind: 'hold'; backupAt: Instant; scheduledCents: number }
  | { kind: 'receipt'; ref: EmailPaymentRef | PaymentId; card: CardToken; source: 'reported' | 'recorded' | 'assumed' }
  | { kind: 'not_checked_yet'; until: Instant }; // catch-up: no overdue reminder for at most 3 days (flow G)
```

- **One token per card.** The bill sheet, a notification action and a batch row all pass the same `CardToken`, and callers never handle revisions. A repeated tap returns `already_applied`. A tap on an outdated card returns `stale` with the current card, records no money and teaches no sender. Email payment rows and receipt notifications carry a token too, for Undo and for removing a payment from history.
- **Expected outcomes never throw.** Every outcome the Experience doc names is a result. Only a broken store or a programming error throws.
- **`i_paid` is the only action that writes to BillTap, and it can't be lost.** The decision commit saves the pending manual payment with its `operationId`. The module then calls the host's `recordUserPayment`, an ordinary manual payment, outside the commit. Every run and every cold start resumes pending payments with the same `operationId`, which BillTap's lifecycle recognizes on a repeat. While a payment is pending, its card reads "Saving your payment"; if BillTap refuses it, the card shows why and stays actionable.
- **Catch-up is a card too.** Each row of the "Catch up from your inbox" sheet carries a `CardToken`. "Record all" calls `act(token, { kind: 'record' })` for each ticked row, and marking older cycles paid calls `i_paid` for each one.

**Every button has one action.** Each answer the Experience doc names maps to exactly one `CardAction`, or for an answer outside a card, the method named here; a contract test walks the Experience doc's wording table against this one.

| Card | Answer | Action |
| --- | --- | --- |
| Ask, early payment, receipt after a returned payment | "Record"; "Not this" | `record`; `reject` |
| Two open cycles; two bills on one sender | A cycle or a bill; "Neither" | `pick`; `reject` |
| Partial payment | "Partial, $39.99 still due"; "That was the whole bill" | `record_partial`; `whole_bill` |
| Card payment below the balance | "Paid minimum" | `paid_minimum` |
| Receipt differs from a payment you marked | "Update"; "It's a separate payment"; "Not this" | `update_entry`; `separate_payment`; `reject` |
| Another payment email on a cycle with a payment | Same payment; a second one | `same_payment`; `separate_payment` |
| Autopay not yet confirmed | It cleared; not yet | `record`; `not_yet` |
| Re-ask, with or without a completed check | I paid; not yet | `i_paid`; `not_yet` |
| Earlier cycle still open | "I paid it"; "Not yet"; "Skip September" | `i_paid`; `not_yet`; `skip` |
| Possible failed payment, unverified; reopened after Delete email data | "It didn't go through"; "I did pay" | `didnt_go_through`; `did_pay` |
| Which payment failed | A payment; none of these | `didnt_go_through` with that payment; `reject` |
| Past-due statement after payments | "One didn't go through"; "I'll pay it" | `didnt_go_through`; `will_pay` |
| Refund matching a payment | "Still paid"; "Not paid" | `still_paid`; `not_paid` |
| Passive receipt and receipt line | Undo; remove from history after 7 days | `undo`; `remove` |
| Assume-autopay and usual-range offers | Turn it on; leave it off | `accept_offer`; `decline_offer` |
| Catch-up | "Record all"; mark older cycles paid | `record` for each ticked row; `i_paid` for each cycle |
| Email access left unticked | "Grant email access"; "Cancel" | `connect` again; `cancelPartialGrant` |
| Sender sheet; which account | A sender; an account | `bindSender`; `bindSender` with `accountOption` |
| Setup sheet | A sender; "Confirm"; dismiss | `bindSender`; `applyInboxSetup`; `dismissInboxSetup` |
| Prompt after a manual mark | "Connect Gmail"; "Not now" | flow A; `dismissConnectPrompt` |
| Amount kind | "Same each time"; "It changes" | BillTap's bill editor path |

### What the module calls

```ts
/** BillTap implements this once, in src/services/emailPayments/billTapEmailHost.ts. */
interface BillTapEmailHost {
  /** BillTap's own facts, never the combined view, for these bills' occurrences in the window. */
  listOccurrences(q: { billIds: BillId[]; from: CivilDate; through: CivilDate }): Promise<HostBill[]>;

  /** Holds BillTap's write locks, rechecks the fingerprints, then runs the email-store commit, which checks the email store itself. */
  guardedCommit(
    expected: { occurrence: OccurrenceKey; fingerprint: string }[],
    commit: () => Promise<'committed' | 'already_applied' | 'email_changed'>,
  ): Promise<{ kind: 'committed' } | { kind: 'already_applied' } | { kind: 'changed'; where: 'billtap' | 'email' }>;

  /** The user's own "Yes, I paid": an ordinary manual payment. Repeating an operationId never pays twice. */
  recordUserPayment(r: { operationId: string; occurrence: OccurrenceKey; amountCents: number; paidOn: CivilDate }): Promise<
    { kind: 'applied' | 'already_applied'; paymentId: PaymentId } | { kind: 'already_paid' } | { kind: 'refused'; reason: string }
  >;
}

interface HostBill {
  billId: BillId;
  billName: string;
  status: 'active' | 'paused' | 'cancelled' | 'deleted';
  amount: { kind: 'fixed' | 'varies' | 'unset'; rangeCents?: { min: number; max: number } }; // set in BillTap's bill editor
  cardTarget?: 'statement_balance' | 'minimum_due'; // card bills; statement balance unless the user picks the minimum
  lastPaid: { amountCents: number; paidOn: CivilDate } | null; // the user's latest payment on this bill, at any age
  debt: {
    debtId: string;
    kind: 'card' | 'loan';
    balanceCents: number;
    balanceRevision: number;  // BillTap's debt balance revision
    balanceAsOf: CivilDate;   // when that balance was last stated or refreshed
  } | null;
  occurrences: {
    key: OccurrenceKey;
    dueDate: CivilDate;
    owedCents: number;        // BillTap's amount for this occurrence
    adjustmentCents: number;  // BillTap's own non-payment adjustments, such as reconciliation credits
    remainingCents: number;   // max(0, owedCents − adjustmentCents − the payments below)
    state: 'open' | 'paid' | 'deferred' | 'cancelling';
    payments: { paymentId: PaymentId; amountCents: number; paidOn: CivilDate }[];
    pendingPayment: boolean;  // a payment is inside its in-app Undo window
    fingerprint: string;
  }[];
}
```

| Method | Built on | Notes |
| --- | --- | --- |
| `listOccurrences` | The occurrence reconstruction behind `readCurrentBillObligations` (`services-v2/services/billCurrentObligations.ts`), bill rows and payment attempts | `from` must be a real parameter, because today's reader starts at today (`billCurrentObligations.ts:123-134`). It reads only the bills it names. A deleted or cancelled bill is reported by `status`, so the module can erase its binding. It also reports each bill's last paid amount at any age, the card target and each occurrence's adjustments, and the contract suite checks the remaining amount against them. |
| The fingerprint | The occurrence, its reconciliation facts and debt evidence (what `readBillPaymentObligation` hashes, `billCurrentObligations.ts:156-185`), plus whether a payment attempt is active | `sourceFingerprint` alone covers only bill history. |
| `guardedCommit` | `withBindingWriter`, then `withBillOccurrencesLocks` over the roots of every candidate as one sorted set (`billService.ts:483`), the order BillTap's money writers use | Under the locks: reread each fingerprint, run `commit`, release. Covering every candidate's root makes a two-bills-one-sender commit one lock set. The locks aren't reentrant, so nothing inside `commit` may call back into BillTap's writers. This is the design's write queue per bill. The commit itself checks the email store and can answer that it moved, which reruns the decision like a change in BillTap. |
| `recordUserPayment` | BillTap's manual-payment lifecycle (`beginBillPaymentInTransaction` and `finalizeBillPaymentInTransaction`, `services-v2/services/billPaymentLifecycle.ts`) | The request ID is `operationId`; the lifecycle already recognizes a repeated request ID (`billPaymentLifecycle.ts:110`). `already_paid` is the lifecycle's `terminal` result: BillTap's own records say nothing is owed. |

**Two reads.** The module makes two kinds of `listOccurrences` request:

- **Watch.** On every run, from the oldest payment still under watch, at most 35 days back, through the bill's next cycle, so an early payment has an owner. It includes closed cycles and payments recorded while the bill had an earlier sender, because a correction is matched to the payment it names in whatever cycle holds it.
- **Catch-up.** On first connect and on a new install, back to BillTap's oldest open occurrence. It lists every open cycle, with or without a receipt, and every paid cycle inside the design's 90-day search. A 60-day-old receipt can still pay its open cycle as an unverified email under the age rule. A 100-day-old open cycle with no receipt is still listed for "mark older cycles paid".

**Amount kind.** Whether a bill's amount varies, and the user's range, is the user's own fact, so it lives in `billtap-v2.db` and is edited in BillTap's bill editor. When a bill is bound and the field is `unset`, the binding banner or sheet offers the choice without waiting on it, and BillTap asks once after the user records a payment that differs from the bill's amount. The answer is saved through the editor's ordinary path, and until then the module matches the bill as a fixed amount. For existing bills, the editor can suggest "varies" when the user's recorded payments differ, and the user confirms. The usual-range setting is separate: it belongs to the binding, and BillTap offers it once after the user confirms a usual-range payment. The card target works like the amount kind: whether the user pays a card's statement balance or its minimum is their own fact on BillTap's bill, statement balance unless they pick the minimum.

## How a decision is applied

The design asks for one email-store transaction per decision, guarded by the bill revision it read. In BillTap:

1. **Read.** `listOccurrences` for every bill bound on the account that could own the claim, with the watch window, so the owner is chosen from every candidate at once, and a correction can find the payment it names in a closed cycle.
2. **Decide.** This is pure: the design's owner resolution and evaluation order. An email's claims are decided in the design's order, each against the state the earlier ones leave, and commit together.
3. **Commit.** Call `guardedCommit` with the fingerprints of the owner and every other candidate, and a commit that first checks what the decision read from the email store: the bill's email revision, the account's connection generation, and the freshness stamp sequence and directory version. One transaction writes all of these:
   - the decision;
   - the email payment or overlay, and the allocations;
   - the per-cycle state;
   - any Monitoring event;
   - any pending manual payment;
   - the email's processed mark.
4. **On `changed`,** whether BillTap's records or the email store moved, read again and decide again, up to the design's limit of 12 reruns. After that the work is retried at the next run.
5. **Finish pending payments.** Call `recordUserPayment` for any pending manual payment, then record its result. If the app closes first, the next run or cold start does it.
6. **Announce.** Fire `onChange`.

A repeated decision ID returns `already_applied`. Every route that changes money runs these steps: a background check, `reevaluate`, the bill sheet, a notification action and a batch row. So two Record taps racing a background Auto record one payment.

A BillTap payment can still land just after a commit, for example from a widget. The combined reader counts the two once when they pass the same-payment test, and `reevaluate` then records the link, or asks when the amounts differ.

## The combined view

The design wants every surface to read one combined answer to "what's paid, and what's still owed?". Today BillTap reads paid state in many places: `readCurrentBillObligations` and `withCurrentBillObligations` feed only the reminder engine, through `readCurrentFinancialBillDebt` (`reminderRuntime.ts:173`); the payment lifecycle, the bill sheet and the paycheck view read bill rows; and about 126 files read a bill's paid columns directly. The enhancement is a new reader that lives only in memory, with every one of those readers routed through it.

**`readCombinedBills`** takes BillTap's mapped bills with their current obligations already attached, fetches `cycleViews`, and applies the design's combined rules. Email state is always the last step, applied on top of BillTap's resolved obligation. Applied earlier, it would be overwritten, because `resolveCurrentBillSettlement` gives an attached obligation's `remainingCents` precedence (`domain/bills/currentSettlement.ts:44`).

For each occurrence, in this order:

1. **Payments.** Start from BillTap's payments for the occurrence. A payment with an overlay takes the overlay's amount and date when it has them, so "Update" on a receipt that differed shows the receipt's amount; a failed overlay marks it failed on its failure date. A payment in `toCheck` is flagged "Check this payment". Then add the email payments: accepted ones, and failed or cancelled ones with the date they ended. A user payment with no overlay and an accepted email payment that pass the same-payment test count once, until `reevaluate` records the link.
2. **What counts.** Accepted payments count. Failed, cancelled and flagged payments stay in history and count for nothing.
3. **Closed.** A closed state owes $0 with no payment and is settled.
4. **What's owed.** The expected amount when there is one: from a statement, a minimum due, "That was the whole bill", or assumed from the usual range when the user has that setting on. Otherwise BillTap's amount less its own adjustments, `owedCents − adjustmentCents`, so an overlay's amount replaces the user's entered amount without counting either twice.
5. **A statement balance.** When a past-due statement set one, what's still owed is that balance, plus each payment that took effect on or before the statement date and failed after it, less each counted payment that took effect after it. Earlier payments stay in history and are never subtracted again. Without one, what's still owed is step 4 less the counted payments.
6. **Settled.** What's still owed never goes below $0. The occurrence is settled when it is $0 and no payment is flagged.
7. **Scheduled.** "Not yet scheduled" is what's still owed less a verified scheduled amount that this cycle alone owns; a notice several bills could own schedules nothing.
8. **Totals.** Spending totals use counted payments only. A cycle closed with no payment, or with its details removed, adds nothing.

Two accepted $50 payments and a statement dated Nov 1 showing $20 past due leave $20 due; a $10 payment on Nov 3 leaves $10; the same statement processed again still leaves $10. If one $50 payment is then returned Nov 4, $60 is due; returned Oct 28, it was already in the balance, and $10 stays due.

**Who reads it.** Every surface that shows or computes paid state, in Phase 1: the bill list, sheet and history, through the bills hook; the paycheck view and the month budget; goal trajectories; debt balances and payoff; Insights, Analysis and forecasts; Monitoring; and the reminder capture, where `readCurrentFinancialBillDebt` applies it after `withCurrentBillObligations` so `isBillCurrentlySettled` sees email closes. The build lists every direct reader of paid columns and routes each one through the combined reader, and a ratchet test fails when a new direct reader appears.

**Who never reads it:** BillTap's writers. That means the payment lifecycle, the reversal entry, the reconciliation carry (`carryBillPaymentReconciliations`), cash reconciliation, and every write into `billtap-v2.db`. They keep reading `readCurrentBillObligations` and bill rows, so no email figure can reach a record the user entered.

**Readers that save what they compute.** Insight caches, forecast snapshots, Monitoring records and debt figures save results that counted an email payment to the derived store, not to `billtap-v2.db`.

### Debt-linked bills

An email payment on a card or loan bill pays down that bill's linked debt in the combined view, as a payment the user enters does. The design's rule that an email never implies which account the money left is about where the money came from; the debt being paid is the bill's own.

- **The combined debt view.** BillTap's debt interest replay (`domain/bills/debtInterestReplay.ts`) is pure. The combined reader replays the debt's payments in posted order, with the bill's email payments added, and returns the balance, interest and payoff without writing anything. Debt screens, payoff plans and trajectories read that view; the persisted debt ledger in `billtap-v2.db` stays what the user entered, and the combined figures can be cached in the derived store.
- **Counted once.** The same-payment test runs before the replay. If the user also records the payment through BillTap's payment sheet with debt inclusion, the email payment folds into that entry.
- **A balance that already includes it.** An email payment reduces the combined balance only when it took effect after the debt's balance was last stated (`balanceAsOf`, at the `balanceRevision` the read carried), the same distinction BillTap's own payment path makes (`paymentOrchestrationService.ts:648-668`). If the user refreshes the card balance to $925 after a $75 payment clears and the receipt arrives later, the combined balance stays $925. When the dates can't tell, the receipt still settles the bill, and the debt shows that its balance may already include the payment until BillTap's debt reconciliation resolves it.
- **Corrections.** A return, Undo or Correct changes the email store, and the next replay reprices the debt.

### Residency

`billtap-v2.db` is in the iOS backup, and the design keeps everything derived from email out of backups, including a paycheck leftover, forecast, goal status or monitoring record that counted an email payment. Three guards enforce this:

- **A wrapper type.** Every value the combined reader adds is wrapped as `EmailDerived<T>`. Only the derived store's writer accepts that type. BillTap's repository writers, the event log, analytics, logging and crash reporting refuse it, at compile time and at run time.
- **An import check.** A build check stops those modules importing the email store or the combined reader.
- **A differential canary.** Run the acceptance suite with the email store on, then off: `billtap-v2.db` must come out identical. The design's sentinel canary covers logs, analytics and crash reports.

**The derived store** is a separate SQLite file, `billtap-derived.db`, excluded from iOS and Android backups. Everything in it can be recomputed. It is cleared for the affected bills on Disconnect, on Delete email data and on account reset, and rebuilt after an iOS restore. Reminder records that exist because of an email (a reminder moved by a hold, a receipt, an email question) are saved there too, in the shape the reminder engine uses today.

## Signals

- **One new event.** `onChange` becomes `BILL_EMAIL_STATE_CHANGED { billIds }` on BillTap's event bus. The cache invalidation rules (`services/brain/cache/invalidationRules.ts`) treat it like `BILL_PAYMENT_STATUS_CHANGED`; in-memory listeners that subscribe to the payment event directly (`eventCacheBridge.ts`, `useTrajectory.ts`) subscribe to it too; and it schedules a reminder reconcile.
- **The payment-status event stays BillTap's.** Email decisions don't emit `BILL_PAYMENT_STATUS_CHANGED`, because some of its listeners keep durable records (`brain/rehearsal/paymentEvents.ts`, Monitoring's ingress).
- **BillTap's own payments trigger `reevaluate`.** When BillTap emits `BILL_PAYMENT_STATUS_CHANGED` for a bound bill, it calls `reevaluate([billId])`, so a pending card updates quickly.
- **Screens read on mount and resume,** so a signal missed while the app was closed costs nothing.

## Reminders

Each bill cycle has one notification, and it changes in place as email evidence arrives: the normal reminder; moved to a backup time while a verified scheduled payment covers the bill; a quiet "already paid" receipt at the reminder's original time, with Undo, once an email confirms the payment; and back to the reminder if the payment fails or is undone. The design also asks for actionable notifications for questions and alerts, "Already paid? Check email" on every reminder, no overdue reminders while catch-up is open, all of it working with the app closed, the newest state always winning, and at most 60 pending notifications on iOS.

BillTap's reminder engine already rebuilds the whole schedule from current data and replaces each notification in a single step. The email module schedules nothing itself. It reports each cycle's email state through `reminderPlans()` and `attention()`, and the engine decides what to schedule:

| Email state for a cycle | What the engine schedules |
| --- | --- |
| Nothing special | The normal reminder |
| `hold` | The reminder moved to `backupAt`, with backup wording. A Notice for a partial schedule leaves the reminder on, for the amount not yet scheduled. |
| `receipt`, with passive receipts on | The "already paid" receipt at the reminder's original time, with Undo, labeled by source |
| `not_checked_yet` (catch-up open) | No overdue reminder for past cycles, for at most 3 days |
| An attention item (Ask, Alert, Review or Reconcile), including the backup Ask a coverage gap leaves | One actionable notification at the item's priority, carrying its `CardToken` |
| Checking paused, sign-in needed, or a disconnect still finishing | Normal reminders, plus one banner in the app |

"Already paid? Check email" runs `check('reminder_action')`, then updates the schedule.

| Enhancement | Why the design needs it | Where |
| --- | --- | --- |
| **Email inputs.** `deriveBillReminderInputs` takes `reminderPlans` as an option, the way it takes `rawDueDates`. A new email source adds receipts, question and alert notifications, and the catch-up pause. | The engine builds reminders from bill rows only, and it drops a paid cycle entirely, so a receipt needs its own input at the original slot time. | `notifications/sources/billsSource.ts:90`, `:104` |
| **Runs with the app closed.** A schedule update that loads its settings from storage, run at the end of every check and at every cold start. | Today the engine updates only after the on-screen `NotificationBootstrap` hands it the settings. | `notifications/reminderRuntime.ts:160` |
| **Background tasks.** iOS `BGAppRefreshTask` and `BGProcessingTask`, and Android WorkManager with inexact alarms that may fire up to an hour late. | BillTap registers none today, and the design checks daily and overnight. | New |
| **Newest data wins.** Every schedule carries the revision of the data it read: BillTap's `sourceFrontier` and the email store's `revision`. The engine drops a schedule computed from older data and checks again just before scheduling. | Today the last update to arrive wins, so a schedule computed just before an Undo could land after it and remove the restored reminder. | `notifications/reconciler.ts:327` |
| **The design's notification budget.** At most 60 pending on iOS: reminders and backups first by fire time, then Ask deadlines, then receipts. Receipts that don't fit merge into one daily digest ("3 bills already paid"). | Today the engine keeps up to 64 on iOS, by priority and then time. | `notifications/engine/compile.ts:191` |
| **Email-dependent records in the derived store.** The saved records for a reminder moved by a hold, a receipt or an email question go to `billtap-derived.db`. | Today every reminder record is saved in `billtap-v2.db`, which iOS backs up. | `notifications/state/reminderStateRepository.ts:33` |

A reminder update that fails is retried at the next run, and a crash right after a payment is saved is repaired at the next run or cold start. A late "paid" update after an Undo can never remove the restored reminder, and the phone never shows neither the reminder nor the receipt.

## Bill sheet and other surfaces

| The bill sheet shows | It reads |
| --- | --- |
| Amount owed and paid state | `readCombinedBills` |
| Payments: the user's, and email payments with their source | BillTap's history plus `cycleViews().emailPayments`; overlays add "confirmed by your email" to the user's entries |
| "$75 owed · $75 scheduled", or "$90 not yet scheduled" | `cycleViews().scheduled` |
| Ask, Notice and Review cards with their actions, and the usual-range and assume-autopay offers | `billStatus().cards`, acted on with `act(card.token, …)` |
| "Saving your payment", or why BillTap refused it | `cycleViews().pendingUserPayment` |
| "Last checked your email: today, 3:02 am"; "Auto paused since …" | `billStatus()` |
| "View email" on a verified payment, expected amount, statement balance or closure | The `link` on each item of `cycleViews()`, given only for verified mail while connected |
| The assume-autopay and usual-range switches, and stop or resume checking | `billStatus().settings`, changed with `setBillSettings` |
| "What BillTap read" | `readLog()` |
| The sign-in banner, a disconnect still finishing, the last check in Settings, the key-lookup notice and the clock warning | `accounts()` |
| The prompt after a manual mark | `billStatus().connectPrompt`, dismissed with `dismissConnectPrompt` |

The list and sheet call `markShown` the first time they show an email payment, and the reminder engine calls it with the receipt's fire time, so the 7-day Undo period starts as the design says.

**Monitoring.** All ten of the design's events stay in the email store with their effect IDs, and `monitoringEvents()` exposes them: the alerts `payment_failed`, `payment_reopened`, `payment_corrected`, `payment_needs_review`, `payment_missing_after_due`, `amount_changed` and `binding_broken`, and the silent state updates `payment_confirmed`, `payment_assumed` and `payment_scheduled`. BillTap's Monitoring reads them as a source. Its own records about them, such as cooldowns, dismissals and the dedupe of effect IDs, are saved in the derived store. An effect ID delivers once, and silent events stay silent.

## Data controls

These are the design's rules, which BillTap renders through the combined reader. In every row, the derived store is cleared for the affected bills and then recomputed.

| Action | Email store | What BillTap shows |
| --- | --- | --- |
| Disconnect | The evidence store is erased. The kept ledger keeps payments already applied, with their amount and date, overlays' effects and fingerprints, its evidence links stripped. | Those payments stay, "confirmed by email" with no link. Connecting again waits until the old revocation is confirmed; until then the Connect screen says BillTap is finishing the disconnect. |
| Delete email data | Email payments, overlays and fingerprints deleted; a reopened cycle keeps only which of the user's payments to check. Closed cycles are marked `details_removed`. | A closed cycle reads "Paid" with no amount and stays out of totals. An open cycle stays open with its reminder. A cycle a failed overlay or a past-due statement had reopened reads "Reopened · details removed", and each payment to check is flagged and counts for nothing. The user's payments return to what they entered. |
| Stop or resume checking a bill | Binding paused, holds end, payments stay | Normal reminders |
| Delete or cancel a bill | `listOccurrences` reports its status, and the module erases that bill's binding and evidence | Nothing new |
| Account reset | The email store and the derived store are erased and credentials cleared, as reset participants | The existing reset |
| iOS restore from backup | Not in the backup, so it starts empty | Only what the user entered. The user reconnects, and catch-up settles past cycles (Experience, flow G). |

## Testing and acceptance

### The module ships a test kit

`@/services/email-payments/testing` exports:

- `createFakeHost()`: an in-memory BillTap with the three host methods. Tests can change BillTap underneath the module or race it with `payByHand`, `startUndoWindowPayment`, `editReconciliation`, `editBill`, `deleteBill` and `holdLocks`. `failNext('commit' | 'reconcile' | 'record_user_payment')` simulates a crash, a failed delivery or a refused manual payment.
- `createFakeMailbox()`: senders, messages, pages, spam, a search index that can hide a message for a set time, and signatures from the test signer.
- `createTestbed()`: the module with a fake host, a fake mailbox, a fixed clock and an in-memory store. `restart()` rebuilds the module over the same stores, and `snapshot(billId)` applies the combined rules and returns what a person would see.

```ts
const t = createTestbed();
t.host.addBill({ id: 'internet', owedCents: 7500, dueDate: '2026-10-05', amount: { kind: 'fixed' } });
await t.bind('internet', t.mail.sender('billing@isp.example'));
t.mail.deliver(t.mail.receipt({ amount: '$75.00', paidOn: '2026-10-03' }));
await t.check();
t.host.payByHand('internet', { amountCents: 7500, paidOn: '2026-10-04' });
await t.reevaluate(['internet']);
expect(t.snapshot('internet')).toEqual({
  owedCents: 0,
  payments: [{ amountCents: 7500, source: 'you', confirmedByEmail: true }],
  cards: [],
  reminder: { kind: 'receipt' },
});
```

### One contract suite runs against both hosts

`describeBillTapEmailHost(name, makeHost)` runs against the fake, and against the real adapter on SQLite in Jest, building on the real-SQLite lifecycle harness in `__tests__/services-v2/billPaymentLifecycle.sqlite.test.ts`. Because both hosts pass the same suite, the fake can't drift from BillTap. It covers:

- the fingerprint changing on a payment, a bill edit, a reconciliation edit and a payment inside its Undo window;
- `guardedCommit` returning `changed` after each of those;
- a two-bill commit not deadlocking against cash reconciliation;
- `listOccurrences` returning closed cycles paid within the watch period, the next cycle, an unset amount kind, the card target, the last paid amount at any age, and a deleted bill's status, with the remaining amount equal to the amount less adjustments and payments, never below $0;
- repeated operation IDs, and a refused manual payment;
- reads that write nothing;
- the email-store commit refusing after a sender change, a pause, a setting change, a user action, or a new connection generation, freshness stamp or directory version, with `guardedCommit` returning `changed` from the email side.

### Integration tests in BillTap

These use the real adapter, combined reader and reminder compiler, with the fake mailbox. After an email payment, the test checks that the combined reader shows $0 remaining; a manual mark is counted once; a background check with no screen mounted leaves the receipt and no due reminder; the paycheck view and month budget see the payment; a debt-linked bill's combined balance drops while the debt ledger in `billtap-v2.db` stays the same; and the differential canary passes.

### Acceptance: BillTap 1a, single device

This is the gate for "BillTap 1a, single device", approved by Ben on Nov 28. The design's 1a also checks the neutral state on a second device, which needs BillTap cloud sync; that check joins the gate when sync ships, and only then is the design's full 1a passed. Run each exercise through the testbed and the real adapter, and walk 1–7, 11–13, 20–22, 24–26, 30, 33–36 and 40–42 on a device. Read the amount owed, the payment history and the scheduled notification, not just the status label.

| Exercise | Passes when |
| --- | --- |
| 1. The user's $75 entry, then its verified receipt. Then a fresh cycle with the receipt first, then a manual mark from the sheet, a notification and a widget in turn. | One effective payment each time, with one evidence link. The user's entry keeps its ID and values. A manual mark of a different amount asks. |
| 2. Record from the bill sheet and a notification at once, while a check Auto-records the same receipt. | One email payment and one $75 allocation. The repeat returns `already_applied`, and a superseded action returns the current state. |
| 3. `failNext('commit')`, then restart. | No paid state without its receipt. After the retry, one payment with an inspectable receipt and a working Undo. |
| 4. `failNext('reconcile')` after an Auto, then Undo before the next run. | The next run schedules exactly the cycle's due reminder. Replaying old work adds neither money nor a notification. |
| 5. A background check, with the app not open, finds a qualifying receipt. | The due reminder is replaced by the receipt at its original time, with no screen mounted. |
| 6. Bills 1111 and 2222 share a sender and a $75 amount. One schedule names 2222. | Only 2222 shows $75 scheduled and moves to its backup time. Both owe $75, 1111 keeps its reminder, and at settlement only 2222 can become assumed paid. |
| 7. Open a receipt card, move the bill to a new sender, then tap the old card. | `stale`, reason `sender_changed`. $0 recorded, and the new sender's confirmations and labels are untouched. |
| 8. A bill marked as varying, last paid $75, with no statement history, gets a $70 receipt: once with the usual-range setting off, once with it on. | Off: an Ask with "Whole bill" pre-filled, and confirming it offers the setting. On: a $70 email payment, reported by the biller, and an expected amount of $70 assumed from the usual range, so $0 is due on every surface and the receipt replaces the reminder; an estimate refresh keeps it. Control: after a verified $75 statement the receipt asks, and Partial leaves $5 due with the reminder on. |
| 9. A paid cycle gets a verified returned-payment email. | The payment is marked failed and the cycle reopens with its reminder, or stays paid with the user told (Correct) when other payments still cover it. |
| 10. The biller's real receipt, scheduled notice and a look-alike summary, through the production parser. | The summary closes nothing, and each email's claim, meaning, owner and bill action match the template's expected results. |
| 11. The only valid receipt is on page two. Stop after page one, then restart with no new mail. | The next run reaches it, and exactly one payment results. |
| 12. Cold start with the rules server unreachable. | The last complete rules file loads, and its digest matches. |
| 13. Disconnect, reconnect, and the same receipt is fetched again. | The kept payment reads "confirmed by email", and the re-fetched receipt doesn't pay again. |
| 14. Delete email data on one closed and one open cycle. | The closed cycle reads "Paid" with no amount and is out of totals. The open cycle is due with its reminder. |
| 15. After an email payment, read the bill list, history, paycheck view, month budget and Monitoring. | Each sees the payment, and the differential canary passes. |
| 16. An iOS restore. | The email store and the derived store are absent, and only the user's entries show. Catch-up settles past cycles after reconnecting, and the derived figures are rebuilt. |
| 17. A verified receipt closes a card bill linked to a debt. Then the user also records it through BillTap's payment sheet. | The bill is paid, and the card's balance, interest and payoff in the combined view reflect one payment. The persisted debt ledger changes only for the user's entry. A returned-payment email reprices the debt. |
| 18. After an email payment, open Insights and a forecast, then restart the app. | Both count the payment. Their saved results are in the derived store, and `billtap-v2.db` is unchanged. |
| 19. Bind a bill whose amount kind was never set, leaving the optional choice unanswered; then a receipt arrives whose amount differs. | Binding asks nothing that waits. The bill is matched as fixed, so the receipt asks; after the user records it, BillTap asks once whether the amount varies, the bill editor shows the answer, and it isn't asked again. |
| 20. Two accepted $50 payments on a $100 cycle, then a verified statement dated Nov 1 showing $20 past due that names neither. | History keeps both payments, $20 is due, the reminder returns, and BillTap asks whether one didn't go through. This holds with a real reconstructed obligation attached to the bill. |
| 21. Answer "Yes, I paid", and stop the app right after the decision commits. Repeat with BillTap refusing the payment. | On restart the pending payment is recorded once, with the same `operationId`, and until then the card reads "Saving your payment". When BillTap refuses it, the card shows why and stays actionable. |
| 22. Compile a "paid" plan and hold it. Undo, let the restored reminder deliver, then release the old plan. | The old plan is dropped, and the restored due reminder stays scheduled. |
| 23. The user refreshes a card balance to $925 after a $75 payment clears, then the receipt arrives. | The bill is paid and the combined balance stays $925. |
| 24. More than 60 reminders, backups, Ask deadlines and receipts compete on iOS. | At most 60 pending. Reminders and backups are kept first, and extra receipts merge into one digest. |
| 25. First connect with an open cycle 60 days old that has a receipt, and an open cycle 100 days old with none. | Both appear on the catch-up sheet. The first is pre-ticked with its receipt marked unverified, and the second is covered by "mark older cycles paid". Past cycles raise no overdue reminder while the sheet is open, for at most 3 days. |
| 26. A $100 payment closes October, November opens, then a verified return names October's payment. | Only October changes: its payment is marked failed and it reopens with its reminder. November is untouched. |
| 27. A receipt shows "Account ending in 2222" and "Paid with Visa ending in 1111"; bills 1111 and 2222 share the sender. Run it with the lines in both orders. | The 2222 bill owns it every time, and 1111 sees nothing. |
| 28. A verified notice holds October with assumed autopay on, then a failure notice from the same sender arrives that is over the parse budget. | The check completes, but October is never assumed paid; the backup Ask fires. Other bills close as usual. |
| 29. Continue exercise 20: $10 paid Nov 3, the same statement processed again, another $10 paid. Then, separately, one $50 payment returned Oct 28 or Nov 4. | Due after each step: $10, $10, $0. A return dated Oct 28 is already in the balance; one dated Nov 4 adds $50. |
| 30. Disconnect, stop the app before revocation is confirmed, then connect again. | `connect` returns `finishing_disconnect` until the old revocation is confirmed, and the new grant is never revoked. |
| 31. A receipt and a return for one payment share a date, and the receipt is processed last. | The payment stays returned, and no second payment appears. |
| 32. A widget payment lands between the module's fingerprint read and its commit. | `guardedCommit` returns `changed`, the decision reruns, and the bill ends with one payment. |
| 33. A $100 cycle with two accepted $50 email payments and a verified Nov 1 statement showing $20 past due; one payment is returned Nov 4; then Disconnect. | $70 due before and after Disconnect. October's history shows the returned payment as failed on Nov 4, with no link. |
| 34. Two $50 payments the user entered on a $100 cycle; a verified return reopens it for one; then Delete email data. Variant: a past-due statement had reopened it. | The cycle stays open with its reminder, "Reopened · details removed", $50 due, with the returned payment flagged. "I did pay" clears the flag and the cycle closes; "It didn't go through" keeps $50 due. In the variant both payments are flagged and $100 is due until answered. The email store keeps no email amount or date. |
| 35. A background check decides Auto; before its commit, the user taps "Stop checking email for this bill", a Disconnect starts, or a new freshness stamp turns Auto off. Use `holdLocks` so the commit waits. | The email-store commit refuses, `guardedCommit` returns `changed` from the email side, and the decision reruns: nothing recorded on the paused bill, nothing after Disconnect, and an Ask under the new stamp. |
| 36. A fixed $89.99 bill due Oct 30, September paid, no statement; a verified receipt dated Oct 6. | The Watch read includes October. The receipt asks, naming October; it is never Auto and never dropped. |
| 37. The user enters $100 paid; a verified receipt for $90 arrives; the user taps "Update". | BillTap's entry stays $100 in `billtap-v2.db`, and every surface shows one $90 payment and $10 due. |
| 38. After an Auto, tap Undo on the passive receipt notification after a cold start. Then, on another bill, remove an email payment from history 8 days after it was first shown. | Undo works from the notification's card token and the reminder returns. The later removal is logged as a user correction. Both go through `act`. |
| 39. A quarterly varying bill last paid $120 89 days ago, with no statement history, gets a verified $130 receipt. Then a card bill whose target is the minimum gets a statement showing a $500 balance and a $35 minimum. | The receipt is within 15% of the last paid amount and asks with "Whole bill" pre-filled. The card's expected amount is $35. |
| 40. First connect with 8 bills: 5 clear directory matches, 1 whose listed sender shows two accounts, 1 whose only candidate is an unlisted sender, 1 with no email; one open past cycle with a receipt. | One "Set up from your inbox" sheet and no other: 5 bills in the matched line, two account rows for the sixth, one sender row for the seventh with no body fetched until it is picked, the eighth not listed, and the receipt pre-ticked. Picking the seventh binds it and adds its past receipts in place; "Confirm" records the ticked rows. |
| 41. Return from Google sign-in with email access unticked: for a new account, then for an account already connected that needed to sign in again. | `connect` returns `scope_not_granted` and stores nothing. "Grant email access" asks again for the same account. `cancelPartialGrant` revokes the new account's grant, and connecting again waits for Google's confirmation; for the connected account it revokes nothing. |
| 42. iOS: delete and reinstall BillTap with a token left in the Keychain. | Before any check, the token is revoked and deleted, Settings shows Gmail not connected, and connecting again waits until the revocation is confirmed. |

## Build order

**Prove three cases first.** Before building toward all 42 exercises, prove exercises 20, 21 and 22 end to end: two valid payments plus $20 past due; a crash right after "Yes, I paid"; and an Undo racing an older reminder plan. They show whether the interfaces can represent the right answer, keep it through a crash, and deliver it to the phone.

1. The host adapter and its contract suite, with no UI, and the amount-kind and card-target fields on BillTap's bill.
2. The email-store commit, the combined reader with its wrapper type, the derived store, receipt inputs and the headless reconcile, exercised by Ask → Record → Undo.
3. Owner resolution, holds and backup reminders, failures and overlays, the combined debt view, and background tasks.
4. Auto behind its switch, the Monitoring source, and routing every direct reader of paid columns, including Insights and forecasts.

BillTap cloud sync is a separate project. When it ships, the design's other-device rules switch on, the second-device check joins the 1a gate, and option B is decided with it.

## Sources

- The design package, v2.13: Overview, Experience, Detection and trust, Decisions and scheduling, Data, privacy and compliance, Testing and scenarios, and Contracts and ownership, in the same folder.
