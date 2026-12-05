---
phase: vet4
mounting: cycles
status: completed
verdict: needs-changes
independence: fresh-subagent
open_high: 2
open_med: 5
panel: [shared-contracts, persistence, money, ordering-concurrency, privacy] (run inline, leaf mode)
---

Review target: `items/FEAT-001/design/DESIGN.md` (revision 4). Checked against `context/specs/BillTap-Email-Payment-Detection/` (v2.13), `AUTHORITY.md`, `context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/` (D-001, D-002), and the BillTap checkout at the pinned commit `e7a512b` (read-only; the excluded email-payments paths were not opened). No other file in the design folder was opened, so `04_DECISIONS.md` was not available. Where DESIGN.md defers a definition to that register, the finding is stated against DESIGN.md and says so.

Labels inside findings: **verified** means read at the cited path. **inferred** means reasoned from verified text. **proposed** means a suggested amendment for the designer to judge.

## Verdict

**needs-changes.** Two HIGH contradictions sit on frozen seams and must be settled in the design before S2 and S5 freeze those ports:

- who raises the plan revision and stamps cards, and inside which transaction (C3, C3a and C8);
- what `recordUserPayment`'s fingerprint guard is, and what the host answers when it no longer matches (C5, DD-21, H-05 and C11).

Five MED contract gaps each need one stated rule and one test. No owner decision is needed: each one is a design call under the existing mandate. Overall verdict-class: **needs-focused-rethink** (areas C3/C3a and C5/DD-21).

## Risk Register

Ranked by likelihood × impact.

### R1. Plan revision and card stamping happen outside the commit, and FEAT-002's writers skip them entirely

- **severity:** HIGH
- **verdict-class:** needs-focused-rethink
- **area:** C3 transaction rule · C3a (DD-23) · C3 "Writers" and C8 · DD-14 · exercise 22

**Finding (verified, DESIGN.md).** C3a makes the app's commit wrapper "the only writer of plan inputs". "After each commit", the wrapper recomputes plans, raises `CycleState.planRevision` and stamps any card written in the commit with the post-commit `cycleRevision`. Three other parts of the design conflict with this:

- **The port can't do it in one transaction.** C3's `transact(expected, identity, fn)` raises the C3a revisions only after `fn` returns, by diffing what was written. `StoreWriter` exposes no post-raise values. So the wrapper can only do this work in a second transaction. The alternative is to re-implement the C3a diff inside `fn`, which "an identical write is dropped" makes unreliable.
- **FEAT-002's data controls write plan inputs directly.** C3 "Writers" and C8 freeze those writers as "through `transact`" and list only `DisconnectOperation` steps and generation raises. But spec 04's retention table ("What each control keeps", Per-cycle state row) says Disconnect ends holds, and Delete email data deletes attempts and allocations and sets `closedRedacted` / `openRedacted`. All of these are plan inputs. Those commits raise `cycleRevision` with no plan recompute, no `planRevision` raise and, if `onChange` lives in the wrapper, no `onChange`.
- **The plan is computed when it is read (inferred).** C2 stores only `planRevision` and `planDigest`, so `reminderPlans` builds the plan at read time and pairs it with whatever revision is stored.

**Why it matters (inferred failure chains).**

1. **Crash between the two writes.** Undo commits (the plan goes from receipt to normal). The process dies before the second write. The next `reminderPlans` read returns `{normal, revision N}`, while BillTap still holds the old `{receipt, revision N}`. The drop-older protocol (DD-14, H-13, 07 "Newest data wins") cannot order equal revisions. The late "paid" plan can then replace the restored reminder, which is the SEQ-23 / SEQ-31 / exercise 22 defect. Nothing repairs it afterwards, because S6 requires that "a `reevaluate` with nothing changed writes nothing".
2. **FEAT-002 data controls, no crash needed.** Delete email data keeps an open cycle open "with its reminder" (04), but `planRevision` does not move. A reconciler that treats an equal revision as already applied keeps showing the receipt or hold. The result is no reminder on an open bill: principle 7's worst case, and against MN-48.
3. **Cards stale on arrival.** Some cards are written in a commit that also raises their cycle's revision: Reopen's past-due card (EX-20) and Auto's Undo token. Until the second write they carry the pre-raise revision. A crash in between leaves them permanently `stale`.

**Proof gap.** S6's EX-22 test has no crash between the commit and the plan write, so its ship criterion cannot catch chain 1. Chain 2 is FEAT-002's code, but the contract that permits it is frozen here.

**What the evidence requires (proposed).** Name one owner for post-commit derived writes, and make it run inside the same transaction for every writer. For example:

- a store-level `finalize(w, raised)` step, or a `StoreWriter` method that returns the pending C3a raises, through which the plan digest and revision and the card stamps are written before commit;
- amend C3 "Writers" and C8 so that any writer touching plan inputs (data controls at least) goes through that step;
- define `onChange` at the same layer.

Add two tests:

- **S2:** an injected throw after the main writes but before the plan and card writes commits nothing.
- **S6:** a privileged write that ends a hold the way Disconnect does raises `planRevision` and fires `onChange`.

Do this before S2 freezes the port.

### R2. `recordUserPayment`'s fingerprint guard doesn't match the real lifecycle, and C11 states an answer the host doesn't give

- **severity:** HIGH
- **verdict-class:** needs-focused-rethink
- **area:** C5 · DD-21 · H-05 · C11 row "`resume` of a pending payment / a BillTap hand payment" · C9 host suite

**Finding (verified, DESIGN.md).** C11 says that if a BillTap hand payment lands between the `i_paid` commit and its resume, "the host answers `already_paid` (or `applied` when BillTap still owes)". DD-21 adds `expectedOccurrenceFingerprint` and a `refused: 'bill_changed'` reason. The design never says which fingerprint that field is, or what the host does when it no longer matches. H-05 says only "map conflict, account and source changes".

**Verified host behavior (BillTap at e7a512b).**

- `beginBillPaymentInTransaction` replays by request ID first (`billPaymentLifecycle.ts:110-114`).
- It returns `terminal` when nothing remains (`:130`).
- It then throws `payment_source_changed` when `request.expectedBillFingerprint` is not among the bill's display fingerprints (`:145-146`).
- The display fingerprint (`paymentAttempt.ts:297-325`) hashes the bill row, including `paidAmountCents` and `paidDate`. So any hand payment changes it.
- It is a different hash from the occurrence fingerprint that `readBillPaymentObligation` returns (`billCurrentObligations.ts:156-182`). That one is `null` when no reconciliation facts exist (`:168`). 07 ("The fingerprint") and H-02 make the occurrence fingerprint the basis of `HostOccurrence.fingerprint`, which is the only fingerprint the module captures.

**Why it matters (inferred).** Take a partial hand payment followed by a resume.

- Real BillTap refuses it (source changed). C11 says apply it. The two disagree.
- If the fake host and `describeBillTapEmailHost` follow C11, the shared suite will require the Phase 2 adapter to apply too. The adapter can only do that by recomputing the display fingerprint at call time, which makes the guard meaningless. The user's own record then gets both the hand payment and the full `host_remaining` amount captured at decision time. That is an over-recorded payment in BillTap's records, against the intent of MN-52 / MN-65 and principle 7.
- If the fake host follows BillTap instead, C11 is wrong, and the EX-21 path differs from the design text.
- Either way, the adapter has no stated way to supply a decision-time `expectedBillFingerprint`.

**What the evidence requires (proposed).** Decide three things in C5 / DD-21:

1. Which fingerprint `expectedOccurrenceFingerprint` is, and how the adapter gets BillTap's decision-time `expectedBillFingerprint`. For example, `HostOccurrence` could also carry the display fingerprint, or the host contract could define one fingerprint that the lifecycle accepts.
2. The answer on a mismatch. Given the host's order, that is `already_paid` when nothing is owed, otherwise `refused: 'bill_changed'`. Correct the C11 row to match.
3. A host-suite case that pins it: a hand payment of part of the amount between decision and resume gives `refused: bill_changed`; of the whole amount gives `already_paid`. Add H-05 text forbidding recomputing the fingerprint at call time.

### R3. Undo and remove tokens go permanently stale after any later change on the same cycle

- **severity:** MED
- **verdict-class:** minor-local
- **area:** DD-13 · DD-23 (C3a) · C7 `act` · `ReminderPlan.receipt.card`

**Finding (verified, DESIGN.md).**

- Cards are store records, stamped once with `cycleRevisions` (C2, C3a).
- `cycleRevision` rises on any money, closure or hold change to the occurrence.
- Only `markShown` (exercise 38) and cards that only ask are exempt.
- Payment-row and receipt tokens (Undo within 7 days, `remove` after) have no re-mint rule and no exemption.
- `stale.current` has no fresh card to return.
- S6 tests Undo only after `markShown`.

**Failure chain (inferred).**

1. The user taps Record on the wrong email (CYC-25), and the cycle closes.
2. The real receipt arrives and asks "Same payment, or a second one?". The user answers "second", which writes an allocation and raises `cycleRevision`.
3. The wrong payment's token, both in `cycleViews().emailPayments[].card` and in the receipt plan, now answers `stale: cycle_changed`.
4. Neither Undo nor the later `remove` can ever apply.

A DD-27 link, or a later statement on that cycle inside CYC-24's 7-day window, does the same.

**What the evidence requires (proposed).** Choose one:

- state, per card kind, which revisions `act` checks. 06's `resolveReview` names the cycle revision for reviews; Undo and remove may need only the payment's own decision and lifecycle state;
- or state that every commit that raises a cycle's revision re-mints that cycle's payment-row and receipt cards, so the plan's `card` changes and BillTap reschedules the notification.

Add an S6 case: Auto, then an unrelated money change on the same cycle, then `act(undo)` with the original token.

### R4. A DD-27-linked email payment has no shape in `EmailCycleView`, so history and totals can double-count

- **severity:** MED
- **verdict-class:** minor-local
- **area:** DD-27 · C7 `EmailCycleView` · `combineCycle`

**Finding (verified, DESIGN.md and 07).**

- After a link, the design keeps the `PaymentAttempt` (with `linkedPaymentId`), sets `Allocation.mergedAt`, and writes an overlay on the user's payment.
- `EmailCycleView.emailPayments[].status` is 07's `accepted | failed | cancelled`. The design adds only `needsPlacing`.
- 07's combined view, step 1, dedupes only "a user payment with no overlay" against an accepted email payment, "until `reevaluate` records the link". After the link, the user's payment has an overlay, so that dedupe no longer applies.

**Why it matters (inferred).** `combineCycle` takes the public view.

- If `cycleViews` keeps listing the linked attempt as `accepted`, `combineCycle` counts it plus the overlaid user payment. Spending totals (step 8) and history then show two payments, where exercise 1 requires "one effective payment".
- If `cycleViews` omits it, the original email payment's Undo token and the receipt plan's `ref` disappear with no stated replacement.

The trigger is common: a user who marks a bill paid out of habit after an Auto close.

**What the evidence requires (proposed).** State in C7 how a linked attempt appears: either omitted, or with a `linked` marker that `combineCycle` excludes. State what Undo means after a link. Assert the post-link `combineCycle` totals in S6's DD-27 case.

### R5. Host exceptions on the money path are unspecified, and the test kit can't stage EX-21's crash point

- **severity:** MED
- **verdict-class:** minor-local
- **area:** C5 · H-04 · H-05 · H-17 · C9 `failNext` · DD-26

**Finding.** "Results, not throws" (Conventions) covers the module's own outputs. Nothing says what the app does when `guardedCommit` or `recordUserPayment` throws.

**Verified host behavior.**

- `withBindingWriter` → `withAccountWriterLease` (`billDebtWriteAuthority.ts:35-55`) acquires the writer lease, which calls `assertAccountWriterOpen()` (`accountResetGate.ts:224`). That throws "Account reset is in progress" whenever admission is closed (`:187-193`), including at boot while a reset marker exists (`:126-129`).
- The lifecycle throws for account, conflict, date, target and source changes (`billPaymentLifecycle.ts:109-146`). H-05 maps only some of these.
- BillTap has post-mutation effects that can report failure after the write has landed (`billService.ts:917-931`; `reportFailure: true` at `:4380`, `:4482`).
- So a throw does not prove nothing was applied (inferred).

**Why it matters (inferred).**

- If the app maps a `recordUserPayment` throw to `refused`, the card becomes actionable. "Try again" mints a new `operationId`, and a payment BillTap already wrote is recorded twice (MN-65).
- If the app lets the throw propagate, an expected event (an account reset, or the boot fence) throws out of `act` or `resume()`. H-17 has `resume()` awaited at every cold start.
- The kit models a failed `recordUserPayment` only as a refusal (C9; 07: "a refused manual payment"). So EX-21's "restart right after the decision commits" has no stated injection point, and the throw path is untested.

**What the evidence requires (proposed).**

- **Rule for `recordUserPayment`:** any throw leaves the pending record `saving`, retried with the same `operationId`, and never `refused`.
- **Rule for `guardedCommit`:** a throw means "not committed; retry as queued work". This is safe because a committed decision reruns as `already_applied`.
- **H-17:** `resume()` runs only after BillTap's writer admission is open.
- **Kit and test:** add a throw-or-hold mode for `recordUserPayment` to the kit, and use it in `[EX-21]`.

### R6. Displacement ignores `HostBill.status`, so deleting or cancelling a bill suspends its real payments

- **severity:** MED
- **verdict-class:** minor-local
- **area:** DD-09 `displace` · C7 `reevaluate` / `resume` order · H-01

**Finding (verified, DESIGN.md).** `displace` suspends every occurrence that is due on or after today, holds email state, and is absent from the watch read. 07 says a deleted bill is reported only by its `status` from `listOccurrences`. No FEAT-001 step erases a deleted bill's binding: that is FEAT-002's data controls. `resume()` covers every bound bill at every cold start. `reevaluate`'s order (watch read → link → displacement → cycle decisions) has no status gate.

**Failure chain (inferred).**

1. The user deletes a bill whose upcoming cycle an email payment already closed. Cancelling may do the same, depending on how H-01 lists a cancelled bill.
2. At the next cold start, displacement suspends that payment's allocations.
3. The payment reads "needs placing" and counts for nothing, and a cycle-picker card appears with no open occurrence to offer.

C9's fake host has `deleteBill`, but no S3 or S6 case combines it with displacement.

**What the evidence requires (proposed).** `displace`, or `reevaluate` before it, skips bills whose status is `deleted` or `cancelled`, leaving them to FEAT-002's erase. Also decide how a `paused` bill is treated. Add a case for each.

### R7. DD-24 interpretations have no key that matches one email's claims across candidate bindings

- **severity:** MED
- **verdict-class:** needs-investigation
- **area:** C6 `ingestEvidence` · C2 `Claim.interpretation` · C4 `resolveOwner` / `decide`

**Finding (verified, DESIGN.md).** The shapes disagree on cardinality:

- C6 takes `interpretations: { bindings: {...}[]; claims: ClaimInput[] }[]`: one claim set per group of bindings.
- `Claim.interpretation` is a single `{bindingId, revision}`.
- `decide` returns "one per claim".

Nothing says:

- how many `Claim` records an interpretation group with several bindings becomes;
- which interpretation's claim is a decision's subject, especially for a `candidates` result, which has no final owner;
- how claims from different interpretations are matched as "the same assertion" when the sets differ in count or kind. For example, a template that reads a statement plus a scheduled claim (CYC-27) next to a user-captured label that reads one received claim.

Yet `resolveOwner` is meant to run on "interpretation-independent facts", and 03 orders an email's claims by kind.

**Why it matters (inferred).**

- Storing one Claim per binding, with one decision per claim, would produce two decisions and two Ask cards for one receipt. Answering both, with "It's a separate payment", can create a second payment.
- Misaligned claim sets cannot satisfy "decides identically in both discovery orders" (S3, BND-19, MN-59).
- This C6 shape is frozen for FEAT-002's pipeline.

**What the evidence requires (proposed).** Define in C6:

- a logical-claim key, for example an event index the pipeline assigns once per email and shares across interpretations;
- how many Claim records are stored;
- the subject of a `candidates` decision.

S3's two-interpretation test should include unequal claim sets.

## Unverified Assumptions Still Standing

- **A1. Decision identity (DD-12).** DESIGN.md doesn't state how decision IDs are derived or what `contentDigest` covers; both are deferred to `04_DECISIONS.md`, which this pass was not given. C11's rows 1 and 2 and SEQ-29's `already_applied` hold only if the digest excludes clock values (`decidedAt`, the device and anchored instants in `DecisionInputs`, and `i_paid`'s `paidAt`). Otherwise a duplicate answers `email_changed: ['identity']` and reruns until the 12-rerun limit. DD-26's "digest of its non-clock inputs" suggests the right composition, but doesn't say it is the same digest. **Check:** confirm DD-12 states it, and add an S2 case with two transacts that differ only in clock fields.
- **A2. Queue wait under BillTap's global writer lock.** The store queue's wait while BillTap's global lock is held is unmeasured. `withBindingWriter` takes `topologyMutex('bill-debt-topology')` (`billDebtWriteAuthority.ts:28-33`), so every BillTap bill and debt write waits while an email commit waits in the queue. That queue holds reads from every surface through `cycleViews` (DD-17), plus FEAT-002's writes. The Risk Checkpoints bound only the transaction body, not the wait before it. **Check:** measure it with S7's interleaving driver; consider letting commits jump ahead of queued reads.
- **A3. Replay beyond claim decisions.** Replay is defined only for claim decisions (C2: "from `Claim`, `Verdict` and `DecisionInputs` alone"). S6 nonetheless asks that every committed decision replays, including `subject.kind: 'cycle'` decisions (DD-22), displacement proposals and user-answer decisions, which have neither a claim nor a verdict. Until a replay entry per subject kind is stated, that ship criterion can't be proven as written.
- **A4. Unboxed act results (residency).** `ActResult.stale.current` returns a `Card` unboxed, while `billStatus`'s cards are boxed (DD-20). What `ResumeReport` contains is not stated. H-11's run-time refusal catches only boxed values.
- **A5. Shadow decisions are never re-decided.** With `autoEnabled: false`, `decide` returns one proposal per claim with a single `result`. A would-be-Auto stored as `shadow` is not in DD-26's open set (asked, held, noticed, reviewed). So during the Ask-only rollout, a shadow-Ask is never re-decided by `reevaluate` or `resume`. Confirm this is intended.
- **A6. Unplaced must-not cases.** Some engine-layer must-not cases whose mechanism FEAT-001 builds are not placed in any slice: MN-23 (silent events never surface as alerts; the engine assigns priority), MN-42 (a binding on probation never raises a high-priority alert) and MN-43. The catalog check is FEAT-002's (DD-10), so these would surface there, against code that is already frozen.
- **Carried from the design:** P-5, P-7 and P-8 stay assumed, as stated in the design.

## Edge Cases & Failure Modes Not Covered

These are notes, not ranked findings.

- **`lastListedAt` writes vs "writes nothing".** `CycleState.lastListedAt` is set "from each watch read", but S6 requires "a `reevaluate` with nothing changed writes nothing", and 04 says "A step that changes nothing writes nothing". As written, every `resume()` writes every bound bill's cycle state.
- **`setBillSettings` scope.** It appears both in Non-goals' mail-dependent list (stubbed as `refused`) and in C7's built list, and S6 tests it. Separately, several stubbed methods return `void` in 07 (`dismissConnectPrompt`, `cancelPartialGrant`, `dismissInboxSetup`) and so cannot answer `refused`.
- **Rerun exhaustion in `act`.** After 12 reruns, `ActResult` has no kind for "try again later". What `act` returns is unspecified.
- **`IngestResult.ignored`.** C6 doesn't say whether it commits a `ProcessedMessage`, a `ReadLogEntry` and an Ignore `Decision` (03 says Ignore is "logged with its reason"). This is a seam to FEAT-002.
- **Ship-criterion commands.** S7's second clause (exercises on SQLite) names no command. S5's and S8's path filters (`src/testing/hostSuite`, `src/testing/mailSuite`) match only a test file at that exact path prefix, and Jest exits non-zero when nothing matches.
- **Test-layer labels.** SCOPE.md asks every module test result to say whether it ran production logic, a fake adapter, a real adapter or a device. No labelling mechanism is designed. D-001 moved the acceptance claim, but the exercise evidence produced here will be read against that rule.
- **Ambient-time guard.** The `check.mjs` list omits `Date()` called without `new`, and `performance.now()` outside `Clock`.

## Blast-Radius Wideners

- **R1's fix touches the C3 port.** FEAT-002's connector, scheduler, directory and data controls all consume it (frozen in C8). Settle the fix before S2 lands, not at S6.
- **The H-05 adapter must resubmit an identical request.** BillTap's replay digest covers the whole `BillPaymentRequestV1`, including `debtInclusion.balanceRevision` and `balanceCents` (`paymentAttempt.ts:45-73`, `:227-231`; `billPaymentLifecycle.ts:110-114`). Any field re-derived on a retry turns an applied payment into `payment_request_conflict`. Looking up by `operationId` first is the only safe path. H-05 names it; the suite case "a repeat after a bill edit" should also change the debt balance between the two attempts.
- **`guardedCommit` holds BillTap's global bill and debt writer lock.** It holds it across the email-store queue wait as well as the transaction. Every BillTap money write on every bill waits on email commits. The Risk Checkpoints name the hold, but not the queue wait (A2).
- **H-13's reconciler has to combine two revisions.** It must combine the per-occurrence `planRevision` (DD-14) with BillTap's `sourceFrontier`. An equal revision with different content is exactly what R1 can produce.
- **Fan-out.** H-17 runs `reevaluate` on every BillTap payment event, and `resume()` runs at every cold start. Each fans out a watch read and possibly a `guardedCommit` per bound bill, each taking the global writer lock.
