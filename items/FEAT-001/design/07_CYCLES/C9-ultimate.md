# C9: plan-review-ultimate on FEAT-001 DESIGN.md (revision 10)

Reviewer: `plan-review-ultimate` 0.2.4, as a fresh delegated review with no nested lanes. Target:
`items/FEAT-001/design/DESIGN.md`, revision 10, heavy rung.

What this review read: the design; the v2.13 specs and `context/SCOPE.md`, `HOST-REFERENCE.md` and
`SETUP.md`; BillTap at `e7a512b`, outside the excluded email-payments paths; and the skill's
`_shared` contracts. It did not open `04_DECISIONS.md`, the research files (M-1, M-2, M-16 and others)
or the earlier cycles. Where a claim rests only on those files, this review accepts it as the design
states it. Premises were rechecked only where BillTap's code could settle them.

## Verdict

**Good with targeted amendments.** The architecture holds up, and so does almost every contract
checked against BillTap's code. That includes the email-store commit, the identity-first `transact`,
the write-effect table and its finalizer, the pure engine, the time rule, the slice order and the
fences in the test kit. Three seams need amendments. All three are in the module's handoff to BillTap
for "Yes, I paid" (`i_paid`), which is the only path where the module writes to BillTap.

1. One `HostOccurrence.fingerprint` is required to be two different BillTap hashes.
2. The `i_paid` request has no rule for the amount ceiling, the settlement intent or the lifecycle
   path. BillTap refuses, or leaves a blocking attempt behind, in ordinary cases.
3. An `i_paid` that pays the rest of a part-paid cycle is merged into the email payment it
   completes.

None of them calls for a redesign. Each one fixes a seam that this stage freezes and that its fake host
and contract suite will encode. If they are left as written, FEAT-001's tests pass, and the problems
appear in Phase 2 or in front of users.

## Vision and architecture read

FEAT-001 freezes the whole module's contracts and builds the foundation:

- the 04 record model on a single-queue `EmailStore`, with memory and SQLite implementations;
- a pure decision engine (`resolveOwner`, the outcome table as data, `decide`, `decideCycles`,
  `displace`, `combineCycle`);
- the application layer (`ingestEvidence`, apply through `guardedCommit`, `act`, the pending manual
  payments with `resume`, and the reads);
- the test kit (fake host, fake mailbox, testbed, contract suites).

It proves the module portions of exercises 20, 21 and 22 on fakes. BillTap is a read-only reference.
Every missing host capability becomes an H-row obligation for the owner's Phase 2.

These choices are sound and are preserved by every amendment below:

- the evidence and kept-ledger split in one file;
- derived decision IDs with a content digest, checked before expectations;
- revisions raised by a declared write-effect table, with plan and card stamps set by one in-transaction
  finalizer;
- a store callback that never awaits the host, because BillTap's locks are not reentrant;
- the anchored-time transition table;
- `EmailDerived` boxing;
- the host mapping that turns BillTap's lifecycle outcomes into results instead of throws.

## Checked and sound (no amendment)

- **Locks.** `withBindingWriter` is a single global topology mutex
  (`src/services-v2/services/billDebtWriteAuthority.ts:28-56`). `withBillOccurrencesLocks` takes a
  sorted set of keyed mutexes (`src/services-v2/services/billService.ts:484-515`), and the keyed mutex
  chains promises with no reentrancy (`src/utils/keyedMutex.ts:13-38`). This supports C3's rule that
  only the driver is awaited inside the store, C5's rule that the commit callback does nothing else,
  and the Risk Checkpoint's description of a "global writer lock".
- **Replay first.** `beginBillPaymentInTransaction` looks up `request.id` right after the account
  check and before any staleness check. It rejects a different semantic digest
  (`billPaymentLifecycle.ts:108-115`), and that digest is over the whole request
  (`src/domain/bills/paymentAttempt.ts`, `billPaymentSemanticDigest`). H-05 therefore needs both of its
  rules, "look up by `operationId` first" and "resend byte-identical content", and it states both.
- **Terminal comes before the fingerprint check.** Begin returns `terminal` at zero remaining
  (`billPaymentLifecycle.ts:130`) before it checks the display fingerprint (`:145`). C9's case is
  therefore right: a full hand payment before a resume answers `already_paid`, and a partial one
  answers `bill_changed`.
- **Occurrence keys.** BillTap's `logicalTargetId` is `['bill-target:v1', rootBirthId,
  occurrenceSegmentId, originRawDueDay]` (`src/domain/bills/sourceTarget.ts:23-44`). The key is opaque
  and scoped to a segment, which fits DD-09's model of re-keying by segment. `idSchema` allows 256
  characters (`src/domain/goals/planningPolicy.ts:15`), so `op:` plus 64 hex digits fits.
- **Banking calendar.** 02 "Biller directory" says the engine computes Federal Reserve holidays from
  fixed rules and the directory file only adds or corrects closures. That is DD-05 exactly. The
  Saturday and Sunday observance rules are stated correctly, and 03's example
  (`endOfNthBankingDayAfter('2026-11-25', 3) === '2026-12-01'`) checks out.
- **Stale locations, not material.** The reminder files are under `src/services/notifications/`, and
  `BillLifecycleStatus` is at `src/types/bill.ts:31`, not `:25`. In both cases the intended symbol is
  clear.

## Material findings

### M1 (Medium). `HostOccurrence.fingerprint` is required to be two different BillTap values

- severity: contract-tightening (Medium) · verdict-class: minor-local · area: C5 host port
  (`HostOccurrence.fingerprint`, `recordUserPayment.expectedFingerprint`); H-02 and H-05; carried into
  C3's card stamps, `PendingManualPayment.expectedFingerprint`, and C9's fake host and host suite.

**Evidence (verified).**

- The design asks for two incompatible things:
  - H-05 (DESIGN.md:956) says: "BillTap checks the bill-row display fingerprint, so
    `HostOccurrence.fingerprint` must be that value". C5 (DESIGN.md:508) says `expectedFingerprint` is
    "the HostOccurrence.fingerprint read; BillTap must check this value".
  - H-02 (DESIGN.md:953) asks for a fingerprint "that also covers in-flight attempts and their Undo
    window". 07 ("The fingerprint" row and the contract-suite list) asks for one that covers
    reconciliation facts and debt evidence and changes "on … a reconciliation edit and a payment inside
    its Undo window", with `guardedCommit` returning `changed` after each. S5 adopts 07's list.
- What BillTap actually checks:
  - At begin, BillTap compares `expectedBillFingerprint` with `basis.displayFingerprints`
    (`billPaymentLifecycle.ts:145`, and again at finalize `:748`). Those values are
    `billPaymentDisplayFingerprint(bill)` (`paymentAttempt.ts:297-325`), a hash of the bill row's
    scope, amounts, paid columns, due date, status, deferral and cancellation. It includes no
    reconciliation facts, no debt evidence and no attempt state.
  - An in-app begin only inserts a provisional attempt (`billPaymentLifecycle.ts:168-188`). The row is
    written at finalize, so a payment inside its Undo window leaves the display hash unchanged.
  - The obligation hash H-02 cites (`billCurrentObligations.ts:156-182`) is a different value, and it
    is `null` for any occurrence without reconciliation facts (`:168`).

**What remains sound.** Stamping the host read on the card and the pending payment (DD-21, DD-25) is
right, and BillTap's display-fingerprint check is a real staleness guard worth keeping.

**Impact.** No single value can meet both requirements.

- **The Phase 2 adapter returns the display hash (H-05).** `guardedCommit` then cannot see a
  reconciliation edit or a payment in its Undo window that lands between read and commit. *Inferred
  chain, built from verified parts:* the decision reads $100 remaining and Auto is decided for a $100
  receipt. A reconciliation credit then lowers the remaining amount to $80. The commit goes through,
  and the result is a payment above what is owed. 03 sends that case to Ask, so it counts as an
  incorrect Auto under 00's metric.
- **The adapter returns the fuller hash (H-02).** Every `recordUserPayment` fails begin's check:
  `payment_source_changed`, mapped to `refused: bill_changed`. No "Yes, I paid" is ever saved.

The S5 fake host can use one value for both purposes. FEAT-001's suite will pass, and the contradiction
will surface only in Phase 2, against a contract this stage freezes.

**Helpful amendment (proposed). Pick one and record it as a DD:**

- **(a) Smallest.** Restate H-05 as an adapter rule. The adapter holds `withBindingWriter` and the
  occurrence locks itself; the exported `beginBillPaymentInTransaction` and
  `finalizeBillPaymentInTransaction` leave locks to their caller (`billPaymentLifecycle.ts:101`,
  `:657`). Under those locks it recomputes the guard fingerprint (H-02) and answers
  `refused: bill_changed` if that differs from `expectedFingerprint`. Otherwise it begins with BillTap's
  *current* display fingerprint as `expectedBillFingerprint`. The port does not change, and H-02
  stands.
- **(b)** Split the port: `HostOccurrence.fingerprint` is the guard (H-02), and a new
  `HostOccurrence.paymentBasis` carries BillTap's display hash. Cards stamp both, the pending payment
  stores `paymentBasis`, and `recordUserPayment` sends it.

With either option, the fake host keeps the two values distinct, and the C5 mapping row "thrown
`payment_source_changed` → `bill_changed`" says which value moved.

**Developer handoff.**

- In `describeBillTapEmailHost`, a reconciliation edit and an Undo-window hand payment each move the
  guard value: `guardedCommit` answers `changed: billtap` while the bill row is unchanged.
- An `i_paid` read after an unrelated guard-only change is still recorded (option a: the adapter's
  recheck passes against the fresh read).
- An `i_paid` whose read predates a partial hand payment is refused `bill_changed`.

### M2 (Medium). The `i_paid` request leaves the amount ceiling, settlement intent and lifecycle path open, and BillTap refuses or strands the common cases

- severity: contract-tightening (Medium) · verdict-class: minor-local, with one designer decision ·
  area: DD-25 and C7 "The amount of `i_paid`"; the C5 `recordUserPayment` shape and mapping table;
  H-05.

**Evidence (verified).**

- **What the design says.** DD-25 (DESIGN.md:630-632) offers `HostOccurrence.remainingCents` only when
  there is "no counted email payment, expected amount or balance assertion"; otherwise the user types
  the amount. No ceiling is stated. No rule says how `settlementIntent` is chosen: it appears only as a
  field (DESIGN.md:229, 507).
- **What BillTap's request needs.** BillTap's request schema requires `settlementIntent` and a
  `source`, one of `in_app`, `reconciliation`, `notification` or `glance`
  (`paymentAttempt.ts:45-72`). BillTap's writers never read the combined view (07 "Who never reads
  it"), so BillTap's own remaining amount knows nothing of email-side expected amounts, overlays or
  balance assertions.
- **Overpayment.** On a bill with no linked debt, BillTap refuses any amount above its own remaining
  amount: `!instrument && appliedCents > remaining` gives `payment_overpayment_requires_allocation`
  (`paymentOrchestrationService.ts:640-647`).
  - For `in_app`, begin refuses before any attempt exists (`billPaymentLifecycle.ts:170-171`,
    `:543-547`).
  - For every other source, the refusal surfaces at finalize. Finalize turns it, and every other
    reconciliation error, into `needs_reconciliation` (`:641-655`, `:864-885`).
- **The blocking attempt.** A `needs_reconciliation` attempt stays active
  (`billPaymentAttemptRepository.ts:100-118`; unique active index at `billPaymentAttemptSchema.ts:22`).
  Until it is withdrawn (`billPaymentLifecycle.ts:298-317`; BillTap's bill sheet flags it,
  `BillSheet/slots/Dock.tsx:239`), every later begin on that occurrence returns `payment_pending`. That
  includes the module's retry under a new `operationId` and the user's own BillTap payment.
- **The paid date.** `in_app` also refuses any `postedOn` other than `paidAt`'s date with
  `payment_target_changed` (`billPaymentLifecycle.ts:139-144`).

**What remains sound.** DD-25's rule that the amount is never email-derived; the durable pending
payment (DD-21, DD-26); and refusals returned as results.

**Impact.** Three realistic cases.

1. **A statement amount above BillTap's estimate (the CYC-01 shape).** A verified statement sets $194.20
   on a bill that BillTap holds at $110. The user paid by bank bill pay, so no receipt arrives
   (BND-11). When the next cycle opens, the earlier-cycle card (01 F.5) asks, the user taps "I paid
   it", and types $194.20.
   - With `in_app`, BillTap answers `amount_rejected`.
   - With any other source, BillTap leaves a `needs_reconciliation` attempt and answers `refused`. Each
     "Try again" (01 Wording) then waits out `payment_pending` and answers `conflict`, and the user's
     own "Mark as Paid" in BillTap is blocked too.
   - If the user types $110 instead, it is recorded, but the combined view still shows $84.20 due, with
     its reminder.

   No path records what the user actually paid, and `amount_rejected` doesn't tell the user why.
2. **An entry corrected by a receipt (the exercise 37 shape).** The user's $100 entry was updated to the
   receipt's $90 through an overlay. BillTap shows $0 remaining; the combined view shows $10. DD-25's
   conditions don't mention overlays, so the card offers $0. A typed $10 hits BillTap's `terminal`
   result and comes back `already_paid`, which closes the card while the combined view still shows
   $10 due.
3. **Settlement intent.** On a $100 bill with a $50 email part-payment, the user types $50.
   - `'settled'` makes BillTap's own record say the bill was $50. That record outlives Delete email
     data, which per 04 leaves BillTap's estimate less the user's own payments as the amount due.
   - `'partial'` keeps BillTap's record accurate.

   Two developers would choose differently, and the fake host can't tell the difference.

**Helpful amendment (proposed):**

- **DD-25.** Pre-fill the amount only when `combineCycle(...).remainingCents` equals
  `HostOccurrence.remainingCents` at the card's read; otherwise the user types it. This replaces the
  three-condition list and also covers overlays and settled amounts.
- **Settlement intent.** `'settled'` if and only if the amount is at least the host's
  `remainingCents` from the card's read; otherwise `'partial'`.
- **An amount above BillTap's remaining, on a bill with no linked debt.** This is the designer's
  decision, to record as a DD. The current silent `amount_rejected` is neither of the two options.
  - *Smallest, module-side:* `act` refuses before saving a pending payment, with a dedicated reason
    (for example `above_billtap_amount`) whose Experience copy points the user to the bill's amount in
    BillTap. No BillTap attempt is created.
  - *Host-side:* an H-05 or H-06 obligation that `recordUserPayment` accepts the module's amount, for
    example by raising the occurrence amount through the editor's ordinary path.
- **H-05 and the C5 mapping table.**
  - Name the lifecycle `source` and the `paidOn` rule the adapter uses.
  - Add a row for reconciliation errors at finalize: the result is `needs_reconciliation`, and the
    attempt is left active.
  - Require the adapter to withdraw its own stranded attempt (`withdrawUnresolvedBillPaymentInTransaction`)
    before it answers `refused`. Otherwise, state that the card points to "check this payment in
    BillTap" and that the module does not retry.
  - Add `payment_terminal` at finalize.

**Developer handoff.**

- Fake-host rows: an amount above remaining is refused without leaving an active attempt; a
  finalize-time error leaves none behind (or follows the documented path).
- S6 tests:
  - a statement above the estimate, then `i_paid`, gets the dedicated refusal (or is recorded under the
    host option);
  - the overlay case offers no $0 default;
  - an `i_paid` below the host's remaining amount sends `'partial'`.

### M3 (Medium). An `i_paid` that pays the rest of a part-paid cycle is merged into the email payment it completes

- severity: contract-tightening (Medium) · verdict-class: minor-local · area: the DD-27 and DD-30 link
  rule (C4); `combineCycle`'s count-once step (C4, also called by BillTap through H-11); C7
  `EmailCycleView`.

**Evidence (verified in the design and specs).**

- **The link rule.** DD-27 (DESIGN.md:482-486) links any user payment and accepted email payment on one
  cycle that pass the same-payment test. When they don't pass, it raises "Receipt differs from a
  payment you marked". DD-30 (DESIGN.md:487-491) has `combineCycle` count such a pair once "whether or
  not the link is recorded yet". C7 (DESIGN.md:588-589) says a linked email payment counts for
  nothing.
- **The same-payment test.** For a user's entry it is: the same cycle and amount, with an effective
  date within 5 days (03 "How emails relate").
- **The design expects this case.** DD-25 and the S6 test "a cycle with an email part-payment makes
  `i_paid` require a typed amount" (DESIGN.md:855-856) both cover `i_paid` on a part-paid cycle. 01 F.5's
  earlier-cycle card offers "I paid it" on any cycle still open past D+5.
- **No way to tell them apart.** Nothing excludes payments the module recorded itself.
  `EmailCycleView.pendingUserPayment` exposes only `'saving' | 'refused'`, so `combineCycle` cannot tell
  an `i_paid` payment from a hand entry.

**What remains sound.** DD-27 and DD-30 are right for hand entries and for entries from other devices
(07 "How a decision is applied", 01 H.3, SEQ-26).

**Impact.** Take a $100 bill. A verified $50 receipt is recorded as a partial on Oct 3. October is still
open when November opens, so the card asks. The user taps "I paid it", types $50 and gives Oct 6 as
the date. BillTap records $50.

- `combineCycle` now sees a $50 user payment and a $50 email payment on the same cycle, three days
  apart. It counts them once, so $50 is still due and the reminder stays. The next `reevaluate` links
  them. The user's explicit answer is quietly undone, although 03 says "Separate payments add up".
- DD-30 then treats them as one transfer. If the email $50 is later returned, the user's own `i_paid`
  entry is marked failed as well, and the cycle owes $100.
- With unequal amounts ($60 by email, $40 typed), DD-27 raises "Receipt differs from a payment you
  marked: update your $40 entry?" right after the user said they paid the rest.

This never produces a false "paid". It produces a wrong amount owed and a wrong correction against the
user's own entry.

**Helpful amendment (proposed; record as a DD):**

- A BillTap payment the module recorded through `i_paid` is never linked to, merged with, or compared
  ("Receipt differs") against an email payment that was already counted on that cycle when the `i_paid`
  decision was made. Such a payment is a `PendingManualPayment` in state `recorded` with a
  `result.paymentId`.
- A receipt that arrives *after* that payment still attaches by 03's rule.
- Expose these payments additively in `EmailCycleView`, so the pure `combineCycle`, and BillTap's
  reader through H-11, apply the same exclusion. For example, `pendingUserPayment` could gain state
  `'recorded'` with `paymentId`, or a new field `userRecorded?: { paymentId: PaymentId; countedWith:
  EmailPaymentRef[] }[]` could carry them.

**Developer handoff.**

- In S3, `combineCycle` tests use expected figures from the scenarios gate:
  - a $50 email payment plus a $50 `i_paid` three days later leaves $0 owed, with no merge;
  - $60 by email plus $40 by `i_paid` raises no "Receipt differs" card;
  - a later return of the email $50 leaves $50 owed, and the user's entry stays accepted.
- In S6, the same flow runs through `act`, `resume` and `reevaluate`: no link is written, no card is
  raised, and the result survives a `restart()`.

## Dependency readiness

The design picks BillTap's manual-payment lifecycle as the owner of the user's "Yes, I paid". That is
the right owner, and its idempotence by request ID works as P-2 says. Two behaviors the module will
trigger need plan steps, and both are in M1 and M2:

- the check against the display fingerprint;
- the active `needs_reconciliation` attempt, which blocks the occurrence until it is withdrawn.

Both concern BillTap's behavior at `e7a512b`, not the module's code. The fix in each case is a decision
recorded in C5 and H-05, mirrored in the fake host. BillTap's lock order (P-3) is used correctly.

## Final plan assistance

**Must (before S2 freezes the C5 types and S5 builds the fake host):**

1. M1: choose (a) or (b). Rewrite H-05's fingerprint sentence and the C5 comment to match, and make the
   fake host model the guard value and the display value separately.
2. M2:
   - the DD-25 equality rule for the default amount;
   - the settlement-intent rule;
   - a recorded decision for amounts above BillTap's remaining (a module-side refusal code, or a host
     obligation);
   - H-05 mapping rows for errors at finalize and the adapter's withdrawal of its own stranded attempt.
3. M3: the exclusion rule for payments recorded through `i_paid`, and the additive `EmailCycleView`
   field that `combineCycle` reads.

**Should:**

4. Write the H-05 and DD-25 changes into `context/HOST-OBLIGATIONS.md` (S9), each with its suite case.
   The real adapter will then inherit the rows the fake host was built from.

## Proof and coverage

Each amendment above lists its cases. Taken together they add:

- three to four `describeBillTapEmailHost` cases (S5);
- three `combineCycle` cases (S3);
- three to four application-layer tests (S6).

None changes a ship command. The exercise 21 refusal half (DESIGN.md:844-846) still holds after M1 and
M2, because its refusal comes from a moved fingerprint, not from the amount.

## Open decisions and residual risk

- **Designer decision (M2).** Refuse in the module, or record a host obligation, when the user's amount
  is above BillTap's own remaining. Either can be recorded under the owner's mandate; neither needs an
  owner question.
- **Residual, caught by the plan's own test.** `act` gives a priority order for the stale checks but
  not for `stale.reason`. A sender move both moves the binding revision and, through DD-26, re-decides
  open Asks, so step 2 ("decision superseded") would fire before step 3. Exercise 7 (in S6's list)
  expects `sender_changed`. The S6 test will force the developer to check the binding revision first;
  no plan change is needed.
- **Not independently verified here.** Claims that rest only on `04_DECISIONS.md` or the research
  files (M-2, M-16, gate round 2), which were outside this review's read boundary.

---

**Verdict: Good with targeted amendments (overall verdict-class: minor-local). Findings: High 0, Medium 3.**
