# FEAT-001 design review, cycle C10 (plan-review-ultimate)

Reviewed: `items/FEAT-001/design/DESIGN.md`, revision 11.
Grounded in: the v2.13 specs (00 to 07), `context/SCOPE.md`, `context/HOST-REFERENCE.md`, and the BillTap reference checkout at `e7a512b0aaf8094ba3b731859a12f80146a06fd5` (confirmed as the checkout's HEAD). Following the owner's ruling, I did not open BillTap's `src/services/email-payments/` or either excluded test folder.

No module source exists yet, so nothing here is **built** or **available**. Every claim about the module is about what the design **specifies**. Claims about BillTap are labeled verified (read at the cited path at `e7a512b`), inferred, or proposed.

## Verdict

**Good with targeted amendments.**

The architecture is sound and should stay. That covers the pure engine with a store that commits; one commit per decision under `guardedCommit`; derived decision IDs plus a content digest; the write-effect table and finalizer; pending manual payments resumed by `operationId`; the C4a time rules; and slicing that proves exercises 20, 21 and 22 at S6 and again on SQLite at S7.

Two problems sit in host seams that this stage freezes. S5 builds the fake host and its suite to them, and S3 and S6 pin expected figures on them, and neither matches BillTap at `e7a512b`. A third problem is a public read whose cursor a device clock correction can strand. Each has a bounded amendment below. None calls for redesign.

## Vision and architecture read

**Goal.** Build the module's foundation as its own package:
- records and the two-part store
- the pure decision engine
- the application layer
- the test kit

Freeze every contract that FEAT-002 (detection, mail, verification, directory, scheduler) and the owner's Phase 2 (the BillTap adapter and its readers) will build against. Prove the module portions of exercises 20, 21 and 22. BillTap stays read-only, and missing host capabilities become obligations H-01 to H-17.

**What I verified and found sound:**
- **Obligations reader.** BillTap's reader starts at today (`src/services-v2/services/billCurrentObligations.ts:123-137`), so H-01's need for a real `from` is right. The obligation fingerprint is `sha256(stableStringify({facts, occurrence}))` (`:176-183`), so H-02's widening is right.
- **Lock order.** `withBindingWriter`, then `withBillOccurrencesLocks` over a sorted root set, is BillTap's own money-writer order (`billPaymentLifecycle.ts:195-197`, `billService.ts:484-515`). The keyed mutex is not reentrant (`src/utils/keyedMutex.ts:13-38`). P-3 and H-04 hold.
- **Replay identity.** Replay runs before every other check except the account generation (`billPaymentLifecycle.ts:108-115`). The semantic digest covers the whole request (`src/domain/bills/paymentAttempt.ts:227-231`). H-05's "look up by `operationId` first" and "resend byte-identical content" are therefore the right obligations, and the C9 case "a repeat after a bill edit" is the right proof.
- **Operation IDs.** BillTap request IDs accept the module's `op:` + 64-hex `operationId` (`idSchema`: trimmed, 1 to 256 characters, `src/domain/goals/planningPolicy.ts:15`).
- **Time zones.** BillTap uses `Intl.DateTimeFormat` with IANA zones (`paymentAttempt.ts:60-67`, `src/services/brain/inferenceV2/time/calendar.ts:27`), so P-6 holds.
- **Other host facts.** `BillRecurrence` exists (`src/types/bill.ts:36`). Bill lifecycle status is `'active' | 'canceled'` (`src/types/bill.ts:31`; the design cites line 25, a navigation slip only). iOS capacity is 64 (`src/services/notifications/engine/compile.ts:190-192`).
- **Banking calendar.** The Federal Reserve observance rule (Sunday moves to Monday; Saturday closes nothing extra) and the worked example `endOfNthBankingDayAfter('2026-11-25', 3) === '2026-12-01'` both match 03 "Autopay".

## Material findings

### High 1. The combined arithmetic assumes BillTap's remaining is "owed − adjustments − payments", but BillTap settles an occurrence on any payment not classed partial

**Area.** C5 `HostOccurrence` semantics (H-01); C4 `combineCycle` and the engine's `combineFacts`; C9 fake host and its suite; DD-34 and DD-35.

**Evidence (verified at `e7a512b`):**
- `src/utils/billPaymentTarget.ts:218-249` (`resolveSettlement`). A valid payment date settles the occurrence whatever its amount. Remainder arithmetic applies only when the user explicitly classed the payment `partial`. Otherwise `remainingCents` is 0. Amount-less legacy rows also settle (`:224-225`).
- BillTap's readers and its payment write both use that result: `remainingCents(row)` calls `resolveBillSettlementCents`, and a reconciliation-governed obligation takes precedence (`src/services-v2/services/paymentOrchestrationService.ts:148-171`). A settled occurrence is `terminal` to the write (`:624-629`) and to begin (`billPaymentLifecycle.ts:130`, `:446`).

**What the design assumes:**
- C5 adopts 07's `HostBill`, whose `remainingCents` is `max(0, owedCents − adjustmentCents − the payments below)` (07, "What the module calls"). 07's shared suite asserts exactly that (07, "One contract suite runs against both hosts", the `listOccurrences` bullet).
- `combineCycle` implements 07's combined-view steps 1 to 8. Step 4 takes `owedCents − adjustmentCents`, and step 5 subtracts counted payments.
- C9's fake host computes remaining the same way.
- DD-35 sets `userPaymentCeilingCents` to BillTap's remaining.

**What remains sound.** Applying email state last, on top of BillTap's resolved obligation. The ceiling. DD-34's rule that a "Yes, I paid" entry never folds into an email payment already counted. The `already_paid` mapping.

**Impact, part one: hand payments below the bill amount (mechanism verified, consequences inferred).** Take a bound bill where the user records a payment below the bill amount without classing it partial. That is BillTap's ordinary path for variable bills and estimate swings, and BillTap's own comment at `:219-221` names it as the common case. BillTap's records then read settled (remaining 0), while `combineCycle` reads the difference as still owed. Under H-11, every surface reads the combined view:
- The bill list, sheet, paycheck view and reminder capture show a bill the user paid as still due.
- The engine decides on the same arithmetic, so it treats the cycle as open. The D+5 re-ask, the earlier-cycle card and `payment_missing_after_due` all fire for it.
- The re-ask's `i_paid` is refused `above_billtap_amount` on every tap, because the ceiling is BillTap's remaining, which is 0. The user cannot clear the card except with "Not yet".

The 1a gate ("the bill sheet, history, amount due and the device reminder agree at every step") fails on this. The fake host follows 07's formula, so it cannot reproduce the case. S3, S5 and S6 would pass. The real adapter's suite run in Phase 2 would fail the remaining-equals-formula case, after the engine and tests are already built on the wrong model.

**Impact, part two: DD-34 and DD-35 (inferred from the verified law).** Take the design's own S6 test: a $50 email part-payment on a $100 cycle, then `i_paid` of $50 "paid in full", then a return of the email payment that "reopens $50". The design sends `settlementIntent: 'settled'` to BillTap, which settles the occurrence for $50 in `billtap-v2.db`.
- Any host representation that keeps BillTap-settled bills settled in the combined view (which part one requires) leaves this cycle settled when the email payment is returned. The expected "$50 due" holds only against the fake.
- A settlement judgment that rests on an email payment the combined view counted lands in backed-up BillTap records. That cuts against 07's "Terms and ownership": nothing derived from email is written to `billtap-v2.db`.

**Type slip in the same seam.** `PendingManualPayment.countedEmailPayments` and `EmailCycleView.manualPayments[].notLinkableTo` are typed `PaymentId[]`, which is a payment the user entered in BillTap. They hold email payment refs (`EmailPaymentRef`). A BillTap reader that applies DD-34 by the declared type (H-11) never matches.

**Helpful amendment (proposed).**
1. **C5 and H-01: make BillTap's settlement law part of the host contract.** Smallest form: when BillTap's own records settle an occurrence below its amount, the adapter reports the shortfall in `adjustmentCents`. Then `remainingCents = max(0, owedCents − adjustmentCents − payments)` holds and equals BillTap's remaining, and `combineCycle` needs no change. With an unchanged `combineCycle`:
   - a BillTap-settled bill reads settled;
   - a user payment later failed by a verified return (failed overlay, DD-30) reopens the cycle for the amount the user entered.

   If the designer would rather keep `adjustmentCents` to 07's narrower meaning ("non-payment adjustments, such as reconciliation credits"), use an explicit `settledByHost` field instead, and give step 4 the matching rule. Either way, record a decision citing the 07 deviation and `billPaymentTarget.ts:218-249`. Amount-less legacy rows need a stated mapping too.
2. **DD-35.** When the `i_paid` decision counted an email payment on the cycle (`countedEmailPayments` non-empty) and the amount is below BillTap's remaining, send `partial` and do not ask "paid in full". Ask that question, and pre-select it, only when no email payment was counted. BillTap then holds the user's literal entry ("$50 of $100, partial"). The combined view settles the cycle from both payments and reopens $50 when the email payment is returned, against any faithful host. The ceiling rule and the always-carry-an-intent rule are unchanged.
3. **Retype** `countedEmailPayments` and `notLinkableTo` as `EmailPaymentRef[]`.

**Developer handoff and proof.**
- **C9 fake host:** `payByHand` below the bill amount without `partial` settles the occurrence, as BillTap does, and is reported per amendment 1. Add one host-suite case that asserts this representation, so the real adapter must match it.
- **S3:** `combineCycle` cases for a settled-short host occurrence (settled, nothing due), and for its user payment failed by an overlay (due equals the entered amount).
- **S6:**
  - A bound variable bill paid short by hand raises no D+5 re-ask, no earlier-cycle card and no `payment_missing_after_due`.
  - The DD-34 test sends `partial` and reopens $50 on the return.

  Expected figures come from 07 and this rule, never from the code under test.

### High 2. The `recordUserPayment` mapping does not match the lifecycle's actual outcomes, and deterministic refusals fall into the retry-forever row

**Area.** C5 mapping table; H-05; C9 fake host and `describeBillTapEmailHost` ("one case per row of C5's mapping table"); S5.

The design says this table is "built from every lifecycle result and thrown error at `e7a512b`". It is not.

**Unlisted begin throws (verified).** Begin throws these deterministic errors before any attempt row exists. The table lists none of them:
- `BillActionScopeChangedError`, code `binding_changed`, from `admitBillActionScope` (`src/services-v2/services/billActionAdmission.ts:12-50`, reached from `billPaymentLifecycle.ts:131` through `:369`). It is raised by a schedule-revision or debt-binding change that the adapter's own fingerprint pre-check may not cover.
- `binding_ambiguous` (`:395`).
- `payment_record_unreadable` (`:159-163`).
- `payment_target_unpayable` (`:166-167`; also `:535` for in-app).
- `payment_exceeds_debt_balance` (`:541-557`, in-app).

**Why that leaves the payment stuck.** All of these land in the table's last row: "any other throw: the adapter throws: an unknown outcome, retried with the same `operationId`". H-05 requires a retry to resend the same request, so it fails the same way every time. The pending payment stays `saving`, and the card reads "Saving your payment…", which 01 says "can't be tapped again until BillTap confirms it" (01, Wording). The result:
- breaks MN-65 ("never lost");
- breaks 07's "if BillTap refuses it, the card shows why and stays actionable";
- contradicts the design's own line, "Deterministic refusals are results, never throws".

**Finalize rows that are misfiled or unreachable (verified).**
- **Debt and overpayment codes.** Finalize does not throw the debt and overpayment codes the table lists as thrown. It catches them and turns the attempt into `needs_reconciliation` (`billPaymentLifecycle.ts:641-656`, `:864-885`); the codes originate at `paymentOrchestrationService.ts:647-669`.
- **Codes that can never fire.** The rows naming thrown `debt_reconciliation_required`, `debt_inclusion_required` and `debt_inclusion_mismatch` don't occur on the lifecycle path. Three named codes cannot fire at all, because the request schema requires a positive amount, an intent and a debt inclusion (`paymentAttempt.ts:45-73`): `invalid_payment_amount`, `payment_settlement_intent_required` and `debt_inclusion_required`.
- **What actually happens.** "finalize `needs_reconciliation` (any other reason)" answers `refused: needs_reconciliation`, and the attempt the adapter started stays active. `getActive` counts `needs_reconciliation` (`src/services-v2/repositories/billPaymentAttemptRepository.ts:100-118`), so begin answers `payment_pending` for every later payment on that occurrence until the user reconciles it in BillTap. That blocks the module's re-tap and BillTap's own payment sheet alike.
- **The withdrawal rule.** The design withdraws (A5) only after the amount and intent codes. Its stated reason, "it never blocks a later payment", applies to every attempt the adapter started.

**What remains sound.**
- Treating a genuine transient as an unknown outcome and retrying it with the same `operationId`.
- The adapter's target check before the lifecycle.
- Lookup by `operationId` first, with byte-identical retries.
- The rows for replay, `terminal`, `payment_pending`, `payment_account_changed`, `payment_request_conflict`, `payment_source_changed` and `payment_target_changed`, which match the code.

**Helpful amendment (proposed). This triggers the class sweep: rebuild the table from the code.**
1. **One row per outcome.** Give each begin throw and each finalize `needs_reconciliation` reason in `reconciliationErrors` its own row and fixed port result:
   - `binding_changed` and `binding_ambiguous` map to `refused: bill_changed`.
   - `payment_target_unpayable`, `payment_record_unreadable` and `payment_exceeds_debt_balance` each map to a fixed refusal code; the designer chooses which.
   - Mark the unreachable rows as defensive, or drop them.
2. **Name the transient set.** The adapter rethrows only `payment_attempt_changed`, the occurrence lock-set retry error, SQLite busy or I/O errors, and an account reset in progress. Add one rule: a throw whose `operationId` lookup finds no attempt, and whose code is not transient, answers `refused: other`. That is safe because nothing was written.
3. **Withdrawal.** Either extend A5 to every attempt the adapter started that finalize leaves `needs_reconciliation`, or record why such an attempt should keep blocking BillTap's own payments. In both cases, give the port result and a suite case.
4. **Fakes and tests.** In C9 and S5, add one fake-host behavior and one suite case per new row. In S6, add a deterministic begin refusal that leaves the card actionable with its reason, not stuck at "Saving your payment".

### Medium 3. `monitoringEvents(since: Instant)` can strand events after a device clock correction

**Area.** C7 public reads; H-12.

**Evidence.**
- C7 keeps 07's `monitoringEvents(since: Instant)`.
- An event's `at` comes from `MonitoringEvent.createdAt`, a device-clock timestamp (C1 `Clock` is "device time only"; 06, "Injected clock").
- H-12 asks Monitoring to read "with overlap" and dedupe by effect ID.
- The design already allocates `seq` ("store-allocated, increasing"), but no read accepts it.

**What remains sound.** Pull-based delivery; effect-ID dedupe; keeping events in the email store.

**Impact.** SYNC-29 (clock three days ahead) and MN-47 make a wrong phone clock an expected condition. The failure chain:
1. Events written while the clock is ahead carry future `at` values.
2. Monitoring's cursor advances past them.
3. After the clock is corrected, a new high-priority `payment_failed` or `payment_reopened` carries an `at` older than the cursor minus any practical overlap.
4. That event is never returned.

The reminder (`reminderPlans`) and the card (`attention`) still arrive. Monitoring's alert is lost, and that is the urgent channel 03 protects (MN-36). C10 makes public outputs additive-only after this stage, so the cursor type is cheapest to fix now.

**Helpful amendment (proposed).** Read by sequence: `monitoringEvents(after: { seq: number } | { since: Instant })`, keeping `since` for 07's shape. H-12 then says Monitoring stores the last `seq` it processed.

**Proof.** In S6:
1. Create an event.
2. Move the testbed clock back three days.
3. Create a second event.

A read after the first event's `seq` returns the second event.

## Dependency readiness

- **BillTap payment lifecycle (P-2).** It is the right owner. Idempotent replay and the byte-identical requirement are verified. Repair the C5 table (High 2) before S5 builds the fake host and suite against it.
- **BillTap obligations reader (H-01).** It is the right base. Its remaining amount follows BillTap's settle-on-payment law, so H-01 must state how that is reported (High 1).
- **Locks (P-3, H-04)** and **`Intl` zones (P-6).** Verified; ready as the design uses them.

## Final plan assistance

**Must:**
- High 1, amendments 1 to 3.
- High 2, amendments 1 to 4.
- **Class sweep.** High 1 shows that 07's `HostBill` was not built from BillTap. Re-verify each `HostBill` field the design adopts against BillTap before S5:
  - which target `owedCents` is;
  - `state`;
  - `pendingPayment`;
  - `lastPaid`, including amount-less legacy rows;
  - `adjustmentCents`.

**Should:**
- Medium 3.

## Proof and coverage

All of these tie to the amendments above. Expected figures come from the specs and the amended rules, never from the code under test.

- **S3:** `combineCycle` on a BillTap-settled, short host occurrence, with and without a failed overlay.
- **S5:**
  - one suite case per rebuilt C5 row;
  - one suite case that pins the host representation of a settled-short occurrence.
- **S6:**
  - no re-ask, earlier-cycle card or `payment_missing_after_due` on a bill the user paid short in BillTap;
  - the DD-34 scenario with `partial` and a $50 reopen on return;
  - a deterministic begin refusal that leaves the card actionable;
  - the `seq` cursor across a clock correction.

## Open decisions and residual risk

- **Scope split (outside my read set).** `context/SCOPE.md` makes "module accepted for host integration" FEAT-001's acceptance claim and requires real parsing and verification. The design assigns both to FEAT-002 under D-001. The dispatch did not include `decisions/`, so I did not read it. If D-001 is not in force as cited, scope fidelity is open.
- **Lifecycle `source` for `recordUserPayment`.** H-05 does not name it. With `in_app`, begin refuses any `postedOn` that is not the date of `paidAt` (`billPaymentLifecycle.ts:139-144`). Every backdated "Yes, I paid", and catch-up's "mark older cycles paid", would then answer `refused: target_changed`, while the fake accepts them. Naming the source and its Undo window in H-05 closes this. The Phase 2 suite would otherwise catch it late.
- **Identity salt after a same-device encrypted restore.** If the Keychain-held installation ID returns while the email store starts empty at `storeEpoch` 0, decision IDs and `operationId`s can repeat ones that BillTap's restored database holds. The worst case is one refused tap (a semantic-digest conflict). A store nonce in `StoreMeta`, folded into `identitySalt`, would close this.
- **No completed-check writer in the testbed.** C9 has no privileged writer for `CompletedCheck`. App-layer `runDeadlines` paths that need one (assumed autopay, misses, `payment_missing_after_due`) are proven only at the engine layer in S4.
- **Stale paths.** The H-13 evidence paths `reconciler.ts` and `engine/compile.ts` live under `src/services/notifications/`. This is a navigation issue only.

**Verdict: Good with targeted amendments. Findings: 2 High, 1 Medium (3 total).**
