---
phase: vet4
mounting: cycles
status: completed
verdict: needs-changes
independence: fresh-subagent
open_high: 4
open_med: 7
panel: [persistence, money, ordering-concurrency, shared-contracts, security-privacy, prod-adjacent] (run inline; leaf mode, zero nested dispatches)
---

## Verdict

**needs-changes.** Four blocking gaps in the frozen record and engine seams (H-1 to H-4), each reachable on a path this stage builds. The overall verdict-class is **needs-focused-rethink** (H-1, H-2). No owner decision is required: each gap can be closed under the coordinator's standing mandate (AUTHORITY.md, "Default mandate").

**Review target:** `DESIGN.md` revision 3.

**What was read:**
- In the design folder: `DESIGN.md` only. `04_DECISIONS.md` was not opened.
- Workspace: the v2.13 specs, `AUTHORITY.md`, `SCOPE.md`, `HOST-REFERENCE.md`, `decisions/`, the FEAT-001 `REQUEST.md` and `FEAT-002.md`.
- BillTap at the pinned `e7a512b`. The paths that D-003 forbids were not opened.

Where a finding touches a DD whose full text lives in `04_DECISIONS.md`, the finding is about the frozen contract in `DESIGN.md`, because that is what the slices build to.

Claim labels inside each block: **verified** means read at the cited place; **inferred** means reasoned from verified facts; **proposed** means this reviewer's suggestion, for the designer to decide.

## Risk Register

Ranked by likelihood × impact.

| # | Sev | Verdict-class | Area | In one line |
| --- | --- | --- | --- | --- |
| H-1 | HIGH | needs-focused-rethink | C2 `PaymentAttempt`/`Overlay`, C4 `Change`, C10 terminal rules | An email payment later matched by the user's own payment cannot be represented |
| H-2 | HIGH | needs-focused-rethink | C7 `reevaluate`/`resume` with the C4 time rule (DD-15, DD-26) | "Re-decision of claims whose inputs moved" defines no eligible set, no comparison and no rule for money already applied |
| H-3 | HIGH | minor-local | C3 transaction rule, C2 `Card` (DD-23) | Which writes raise which revision, and which revision a card checks, contradict each other in three places |
| H-4 | HIGH | minor-local | C2 `CycleState`, C4 `displace` (DD-09) | Displacement needs the due date of an occurrence BillTap no longer returns, and no record holds it |
| M-1 | MED | minor-local | C9 testbed, S6 | S6 claims exercise 35 / SEQ-38 / MN-69 cases whose writers belong to FEAT-002 and are not in the testbed |
| M-2 | MED | minor-local | C4 `decide`, between S3 and S6 | The signature returns one proposal, but the text says one per claim with state threaded between claims |
| M-3 | MED | minor-local | C4 `combineCycle`, C7, H-11 | `EmailCycleFacts` is undefined at a seam with three consumers |
| M-4 | MED | needs-investigation | C2 `CycleState`, C4 `Change` | A statement's expected amount has no home in the kept ledger and no `Change` kind |
| M-5 | MED | minor-local | C2 `PaymentAttempt`, C7 view | A payment's provenance is lost when it fails |
| M-6 | MED | minor-local | C1 `IdSource`, C2 `StoreMeta`, C3 `put` | Nothing owns ID uniqueness across restarts |
| M-7 | MED | minor-local | S9, H-17 | S9's obligation check covers H-01 to H-16 and leaves out H-17 |

### H-1. A BillTap payment that lands after an email payment cannot be linked to it

- **Finding.** The spec requires a user's later payment and an existing email payment to become one payment: "the mark attaches to the email payment that already closed the cycle" (01 line 81), and "count once, until `reevaluate` records the link" (07 lines 364 and 374). The design relies on this: C11 row 4 says "`reevaluate` links it by the same-payment test" (line 504). The frozen model has no way to record that link:
  - `PaymentAttempt.status` has no linked or absorbed state (line 217).
  - No attempt field names the user's `PaymentId`.
  - `Overlay` attaches evidence to a user payment but names no attempt (line 218).
  - The `Change` union has no link kind (lines 339-342).
  - C10 says allocations are "reversed or suspended, never deleted" (line 491).
- **Why it matters.** Every encoding the model allows is wrong:
  - **Keep both allocated.** Once the link exists, the user payment has an overlay, and 07 step 1 de-duplicates only "a user payment with no overlay". The combined view then counts $150 on a $75 bill.
  - **Mark the attempt failed or cancelled.** History shows an email payment that never failed. Against a past-due statement, `combineCycle` step 5 would add it back.
  - **Delete it.** That breaks C10's terminal rules.

  The 07 testbed example cannot be produced: receipt, then `payByHand`, then `reevaluate`, ending with `payments: [{ amountCents: 7500, source: 'you', confirmedByEmail: true }]` (07 lines 489-501). The trigger is routine: any BillTap payment after an email commit, whether from a widget, the sheet, or the H-17 `reevaluate`.
- **Evidence.**
  - Verified: DESIGN lines 217-219, 339-342, 491, 504; 07 lines 364, 374, 489-501; 01 line 81. 04's model (lines 108-126) has the same gap, so the design inherits it rather than introducing it. The design nonetheless states "Material unresolved obligations: none inside the module" (line 147).
  - Inferred: the link must survive Disconnect, because both sides are in the kept ledger. Delete email data must undo it, so that the user's payment returns to what they entered (04 line 32).
- **What the evidence requires.** Decide the representation before S2 freezes schema version 1:
  - the link state and where it lives (attempt or overlay);
  - the `Change` kind that writes it;
  - how `combineCycle` steps 1-2 and `EmailCycleView.emailPayments` treat a linked attempt;
  - what Disconnect and Delete email data do to it;
  - which record a re-fetched receipt's `EmailFingerprint` resolves to after the link (exercise 13).

  Add an S6 test that is the 07 testbed example verbatim, plus the case where the amounts differ, which goes to Ask (07 line 364).

### H-2. `reevaluate` and `resume` re-decide claims under an unspecified rule

- **Finding.** C7 says both entry points run "re-decision of claims whose inputs moved" (lines 421-423). Three things are undefined:
  - (a) Which claims are eligible: only open questions (`asked`, `held`, `reviewed`), or `applied` ones too.
  - (b) What "inputs moved" compares. `DecisionInputs` carries the device instant and the `AnchoredInstant` (lines 240-241), and those move on every call.
  - (c) What a re-decision does when its outcome differs from one already applied: supersede only, or reverse the applied changes.
- **Why it matters.** Neither entry point gets a Google response, so `anchored.source` is `'none'`. The time rule (lines 345-351) then denies "a stamp counting as fresh", so a re-decided outcome on a template binding takes the stale-stamp fallbacks: Auto becomes Ask, and Pending becomes Notice (03 line 75). The path is hot. `resume()` runs at every cold start, and `reevaluate` runs after every BillTap payment event (H-17). The possible readings range widely:
  - Harmless: only open questions are re-decided.
  - Money-changing: an applied Auto is superseded by an Ask. That produces either a second question about a recorded payment, or an un-recorded payment if the implementer reverses superseded changes.

  The spec's own scope is narrower. `reevaluate` is "decisions only, no mail; after a BillTap payment or edit" (07 line 94). After a late BillTap payment, it records the link or asks when amounts differ (07 line 364); it does not re-run the outcome table on applied claims.
- **Evidence.**
  - Verified: DESIGN lines 237-246, 345-351, 421-423; 03 line 75; 06 line 59 (anchored time comes only from Google's first response in a run); 04 line 208 (re-evaluation produces a new decision linked to the old one); 07 lines 94, 364, 414.
  - Inferred: any template-backed outcome re-decided under `source: 'none'` falls back as if its stamp were stale.
  - Not read: the full DD-26 text. If it answers (a) to (c), the answer still has to be in C7, because C7 is what S6 builds to.
- **What the evidence requires.** C7 should state:
  - the eligible set, by decision `result`;
  - the inputs digest that defines "moved" (proposed: host facts, binding revision state and cycle state, excluding time);
  - the effect on money already applied (proposed: re-decision never reverses applied money; only H-1's link, or a new Ask per 07 line 364);
  - the rule for stamp-gated outcomes under `source: 'none'` (proposed: keep the current decision rather than re-decide it as stale).

  Add a test: Auto on a template binding, then `resume()` with no Google date, gives no new decision, no new card and an unchanged plan.

### H-3. The write-guard rules contradict each other

- **Finding.** C3 raises `emailRevision` "for every bill whose money or question state changed" (lines 285-286). Three uses elsewhere in the design need something different:
  1. **Binding changes must raise it.** 06's `commitDecision` (line 39), SEQ-38 and MN-69 require the email revision to move on "any sender change, pause, setting change or user action on the bill". Those are binding fields, not money. The design's own C11 row "Pause or setting change" depends on it (line 513).
  2. **`markShown` must not raise it.** `markShown` writes `PaymentAttempt.firstShownAt`, a field on a money record, yet "raises no revision" (C11 line 507; exercise 38).
  3. **Cards check the wrong revision.** `Card` stores the bill-level `emailRevisions` and no cycle revision (line 222). C11 row 6 makes a card stale because "`cycle_changed` raises the email revision" (line 506). But S6 requires that "an unrelated commit on another cycle of the same bill leaves an open Ask actionable" (lines 638-639), and any money commit on that other cycle raises the same bill's `emailRevision`. 06's `resolveReview` checks decision, cycle and binding revisions (06 line 40). A card cannot evaluate "cycle changed" without the cycle revision it was minted at.
- **Why it matters.** This is the write guard, and D-001 names "the email-store commit" as foundation work. S2 builds the rule generically ("compares each written record with its stored content"), so the wording is all the implementer has.
  - A literal "money or question state" misses pause and setting changes, which violates MN-69: a payment gets recorded on a paused bill. The pause leg cannot be tested in this stage (M-1), so the defect would reach FEAT-002 unseen.
  - A card that checks `emailRevisions` gives spurious `stale` answers.
  - A card that checks only `decisionRevision` lets an outdated action record money on a cycle that changed (MN-31).
- **Evidence.** Verified: DESIGN lines 222, 281-289, 506-507, 513, 638-639; 06 lines 39-40; 05 SEQ-38 (line 379), MN-31 (line 468), MN-69 (line 506).
- **What the evidence requires.**
  - A table in C3, per record kind and field group, saying which revision a change raises: email, cycle, plan, or none. `firstShownAt` maps to none; binding status, settings and revision map to email.
  - A per-occurrence `cycleRevision` on `Card`, captured at minting. This is a persisted schema-v1 field.
  - C11 row 6 restated against that staleness check.
  - S2's store suite asserting the table.

### H-4. Displacement cannot know an absent occurrence's due date

- **Finding.** `displace` marks "each occurrence due on or after `today` that holds email state and is absent from a watch read covering its due date" (lines 358-364). For an occurrence missing from the read, only the module's own records could supply its due date, and neither `CycleState` (line 230) nor `Allocation` (line 219) has one. The key cannot stand in. P-1 makes `OccurrenceKey` opaque, and BillTap's key embeds `originRawDueDay`, the originally projected day, not the current due date.
- **Why it matters.** Without the date, the rule cannot separate a re-keyed upcoming occurrence from a past one that simply aged out of the watch window (at most 35 days back, 07 line 340). Treating absence as displacement suspends real allocations on past paid cycles. They show "needs placing", count for nothing in the combined view, and their reminders return. That is a false "unpaid", the costly direction under principle 7. It fires on every run after any re-keying edit.

  A related seam is also unpinned: which current occurrence's `EmailCycleView` carries `needsPlacing` (line 424). BillTap asks `cycleViews` only for keys it still has, so the absent key's view is never read.
- **Evidence.**
  - Verified: DESIGN lines 219, 230, 358-364, 424; BillTap `src/domain/bills/sourceTarget.ts:15-46` (`logicalTargetId` is the JSON of `rootBirthId`, `occurrenceSegmentId` and `originRawDueDay`); 07 line 340.
  - Inferred: due dates move without re-keying (deferrals, due-date edits), so a stored date has to be refreshed from each read.
- **What the evidence requires.**
  - A due-date field on `CycleState`, or on whichever per-occurrence record the module keeps, written from every watch read the occurrence appears in.
  - `displace`'s input type naming that field.
  - The host-facing key for `needsPlacing`.
  - An S3 case: a paid occurrence that ages out of the watch window is never displaced.

### M-1. S6's pause, setting, stamp and generation cases have no writer in this stage

- **Finding.** S6 claims exercise 35, SEQ-38 and MN-69 at the module layer. C11 has rows for a pause, a setting change, a directory stamp and a Disconnect generation (lines 511-513). Every one of those writers belongs to FEAT-002:
  - `setBillSettings` is a non-goal that answers `not_available` (lines 62-65);
  - stamps and directory versions belong to the directory;
  - the generation belongs to data controls;
  - `CompletedCheck` belongs to the scheduler, and S4/S6's `payment_missing_after_due` needs one in the store.

  C9's testbed names `t.bind` as its only privileged writer (line 484).
- **Why it matters.** The listed tests have no named path. They will either be dropped quietly or each implementer will invent a hook into store internals, and H-3's pause leg goes untested.
- **What the evidence requires.** Either name privileged testbed writers in C9, each going through `transact` like the FEAT-002 writer it stands in for, or narrow S6's claims to the legs it can reach. The writers needed:
  - pause or resume a binding;
  - change a binding setting;
  - raise an account generation;
  - activate a stamp or directory version;
  - write a `CompletedCheck`.

  Proposed, cheaper alternative to weigh: `setBillSettings` writes only a binding through `transact` and needs no mailbox. Building it here would give SEQ-38's pause leg a production path.

### M-2. `decide`'s signature contradicts its text

- **Finding.** C4 declares `decide(input: DecideInput): DecisionProposal` (line 306), but says it "evaluates an email's claims in 03's order … and returns one proposal per claim", each against the state the earlier ones leave (lines 336-338).
- **Why it matters.** S3 builds to the signature and S6 to the text. If `decide` takes one claim, something must apply claim N's `changes` to an in-memory state before claim N+1. That would be a pure state-application function that no contract names. Each later claim's `DecisionInputs` must also capture that intermediate state, or S3's replay test fails for multi-claim emails (inferred: for example, a statement carrying a past-due amount).
- **What the evidence requires.** One shape: either `decide` over the email's claims returning `DecisionProposal[]`, or a named pure `applyProposal(state, proposal)`. Add a replay test on a two-claim email.

### M-3. `combineCycle`'s email input is undefined

- **Finding.** `combineCycle(host: HostOccurrence, email: EmailCycleFacts)` (line 307) uses a type that is never defined. DD-06 makes it one function used by three callers: the engine, the testbed's `snapshot`, and BillTap's `readCombinedBills` (H-11). BillTap's only email input is `cycleViews`, which returns `EmailDerived<EmailCycleView>`.
- **Why it matters.** If `EmailCycleFacts` is not the unboxed `EmailCycleView`, the host cannot call the function with what it has. "One function" then splits into two, with the engine's remaining amount diverging from what surfaces show, which is exactly what DD-06 exists to prevent. There is also a boxing conflict: H-11 limits `readEmailDerived` to display and the derived store, yet the host must unbox the view to call `combineCycle`, unless `combineCycle` accepts the box.
- **What the evidence requires.** Define `EmailCycleFacts`, or state that it is `EmailCycleView`, and state whether `combineCycle` takes the boxed value. Add a test that `t.snapshot` and the engine's remaining amount agree on CYC-41's steps from the same `cycleViews` output.

### M-4. A statement's expected amount has no kept home

- **Finding.** A Statement outcome "sets the expected amount" (03 line 63), and `EmailCycleView.expected.basis` includes `statement` and `minimum_due` (07 line 201). But:
  - the kept-ledger `CycleState` holds only `settledAmount` (basis `user | assumed_from_range`), the closure and `balanceAssertion`;
  - the `Change` union has no kind that sets an expected amount;
  - the same is true of a single-owner Notice's partly scheduled amount ("$10 scheduled · $90 not yet scheduled").
- **Why it matters.** By elimination, the expected amount must be re-derived from current Statement decisions and their claims, which live in the evidence store. Disconnect erases those, so an open cycle with a $120 statement silently reverts to BillTap's $100 estimate. 04's control table, however, says per-cycle state keeps "settled amounts, closures and statement balances" (04 line 220). The spec is ambiguous here: 04's own `CycleState` lists no such field. The design still has to choose, because C2 is schema version 1 with strict codecs.
- **What the evidence requires.** A recorded decision: either a kept field plus a `Change` kind, or "expected amounts are evidence-only and revert at Disconnect", together with what `cycleViews` shows afterwards. Add a test for whichever is chosen.

### M-5. A payment's provenance is lost when it fails

- **Finding.** `PaymentAttempt.status` puts provenance (`reported`, `recorded`, `assumed`) and lifecycle (`failed`, `cancelled`) in one field (line 217, mirroring 04 line 111). 07's `EmailCycleView.emailPayments` needs both on every row: a non-optional `source` and a separate `status` (07 lines 184-185). 03 also says the assumed provenance "stays with the payment everywhere" (03 line 62).
- **Why it matters.** Once a payment fails, its source is gone. After Disconnect, the evidence-store decisions that could reconstruct it are erased, so exercise 33's returned payment cannot fill `source`. An implementer will default it, and an assumed payment that failed will read as reported by the biller.
- **What the evidence requires.** Split the field into source and lifecycle in C2 before S2. Have S7's reopen test round-trip a failed assumed payment.

### M-6. Nothing owns ID uniqueness across restarts

- **Finding.** `IdSource.next(kind)` is synchronous and injected by the host (`createEmailPayments({ ids })`, line 415). The counters it must continue from live in the email store (`StoreMeta.idCounters`, line 235). No contract says who seeds the counter at startup or who persists it in the same transaction as the records that use it. `StoreWriter.put` (line 280) does not say whether writing an existing ID overwrites or fails.
- **Why it matters.** An `IdSource` that restarts its counter, or keeps one apart from the store, reissues committed IDs after a restart. If `put` is an upsert, a new `Claim` or `Card` then silently overwrites a committed one: evidence is lost, and MN-53 requires a payment's evidence to stay visible. 06 line 56 makes fixed identity a requirement, and no host obligation covers `IdSource`.
- **What the evidence requires.** Either the store owns ID issuance (seeded from `StoreMeta`, with counters written in each `transact`), or an H-obligation pins the host's `IdSource`. `put` on an existing ID of a create-only record should fail loudly. Add a store-suite case: allocate, commit, reopen, allocate again, and assert no collision.

### M-7. S9 does not check H-17

- **Finding.** S9's test checks that "every obligation H-01..H-16 names a contract and a suite case or recipe" (lines 685-686). The table runs to H-17 (line 734): call `resume()` at every cold start and `reevaluate` after BillTap's payment events.
- **Why it matters.** H-17 is the real-app half of MN-65 (a "Yes, I paid" is never lost) and of 07's Signals. Outside the checked range, the handback can omit its recipe and still pass S9.
- **What the evidence requires.** Check H-01 to H-17, or "every row of the table".

## Unverified Assumptions Still Standing

1. **The content digest ignores time.** C3 answers `email_changed: ['identity']` for the same decision ID with another digest. C11 row 1's recovery ("a re-run of A is `already_applied`", line 501) holds only if the digest excludes `decidedAt`, the device instant and the `AnchoredInstant` that `DecisionInputs` carries. To check: state the digest's coverage in DD-12/C3, and add an S2 case where the same decision recomputed a minute later answers `already_applied`.
2. **The other half of the lock order.** The design rules that `guardedCommit`'s callback never calls the host (P-3, line 392). It does not rule out a host call inside a `store.read` or `transact` callback. Every store operation, reads included, goes through one queue (DD-17). So a read callback awaiting `listOccurrences`, while `guardedCommit` holds BillTap's locks and waits for that queue, deadlocks if BillTap's read path can ever block behind a held binding writer. Unverified on the BillTap side (Phase 2 adapter), and the fake host will not show it. To check: state "no host call inside a store callback" in C3/C5, or verify that BillTap's obligation reader never waits on `withBindingWriter`.
3. **P-7 will be hit at S3.** 03's Statement row requires "no past-due amount, or $0.00", while rule 7 sends every verified single-owner statement claim to Statement. The S3 oracle will flag this on its first run unless a statement's past-due amount is always a separate `past_due` claim. The Risk Checkpoint after S3 covers it; it is noted here so it is expected rather than a surprise.
4. **Ship-criterion commands.**
   - `npm test -- src/testing/hostSuite` (S5) and `-- src/testing/mailSuite` (S8) match only test files whose path contains that string; tests under `__tests__/` will not match. Jest then exits 1 with no tests found, so this fails safe rather than passing falsely.
   - S7's "`[EX-20..22]` pass with `createTestbed({ store: 'sqlite' })`" names no command.
5. **Per-result labels.** SCOPE.md says "A module test result must say whether it ran production logic, a fake adapter, a real adapter or a real device." Only the Overview's prose (lines 29-31) covers this; no slice emits per-result labels, and FEAT-002's acceptance claim will rest on this stage's evidence.
6. **Review boundary.** `04_DECISIONS.md` was not opened. DD-12, DD-23 and DD-26 are taken from DESIGN.md's summary table.
7. **P-5 and P-8** stand as stated, as accepted residual risks.

## Edge Cases & Failure Modes Not Covered

- **`monitoringEvents(since: Instant)`.** `MonitoringEvent.createdAt` comes from the device `Clock`. A backward clock change, or a consumer passing a `since` taken from its own clock, skips events, including high-priority `payment_failed`. The signature is 07's; the design could keep it and define `since` against a monotonic sequence.
- **DD-25's "Yes, paid" amount** (observation; premise check requested). With no amount typed, `i_paid` records BillTap's own remaining amount (lines 435-436).
  - On a cycle whose verified statement differs from BillTap's estimate (statement $120, estimate $100), the re-ask's "Yes, paid" leaves $20 due, and the reminder returns.
  - On an earlier-cycle card where an email partial payment was recorded, it records BillTap's full remaining amount, and the combined view over-counts.

  The residency rule explains the choice (07 lines 387 and 562). Whether the card should offer the combined remaining amount as a figure the user types or confirms is a product call.
- **Shadow agreement.** 00 line 155 says a binding whose first Ask disagrees with its shadow decision "stays on Ask until two cycles agree". `BillEmailBinding` has no field for this, unless `demotedCyclesLeft` is meant to carry it. With strict codecs, FEAT-002 would need a migration plus a ruling.
- **Fingerprints for overlay-confirmed user payments.** `EmailFingerprint` carries only `attemptId`. After Disconnect and reconnect, a re-fetched receipt for a user payment re-attaches only through the same-payment test (inherited from 04). H-1's link has to survive the same path.

## Blast-Radius Wideners

- **App-wide write serialization.** H-04 places `guardedCommit` under `withBindingWriter`, which takes the account writer lease and the single `'bill-debt-topology'` mutex (`src/services-v2/services/billDebtWriteAuthority.ts:35`, via `withBindingTopologyLease`). For the length of each email commit, every BillTap bill and debt writer app-wide waits on the module's store queue, and that queue also serializes reads (DD-17) and FEAT-002's writers. The fake host's `holdLocks` will not reveal this latency; measure it in Phase 2, where 07's budgets are "set by measurement".
- **Schema version 1 with strict codecs.** With "FEAT-002 may extend them only by ruling" (line 444), H-1, H-4, M-4, M-5 and the shadow-agreement field each become a migration plus a ruling if not closed before S2 lands. Now is the cheap moment.
- **`combineCycle` is called by the host** (DD-06, H-11). Any engine-side change to it moves paid state on every BillTap surface in Phase 2. M-3's contract is what keeps such changes deliberate.

## Checked and holding

- **P-3 holds.** `createKeyedMutex` chains per key and is not reentrant (`src/utils/keyedMutex.ts:13-38`). `withBillOccurrencesLocks` sorts roots and siblings into one set (`billService.ts:484-515`).
- **H-05 is necessary.** The lifecycle checks the account epoch before its replay lookup (`billPaymentLifecycle.ts:108-115`). It returns `terminal` both when nothing is owed (`:130`) and when the basis is missing (`:137`). So "look up by `operationId` first" and "a missing target answers `target_changed`, never `already_paid`" are both required.
- **H-01 holds.** Today's reader starts at `from: today` (`billCurrentObligations.ts:134`).
- **The H-12/H-17 call cannot deadlock on the non-reentrant locks.** `emitBillPaymentStatusChanged` does not await `eventBus.emit` (`billService.ts:941-947`, `eventBus.ts:326-334`), so a `reevaluate` started from the event queues behind the emitter's locks.
- **H-13 holds.** The iOS capacity is 64 (`compile.ts:191-193`). H-07 cites line 25; the status type is at line 30 (`BillLifecycleStatus`), which is harmless.
- **P-1 is right.** Keys must be treated as opaque; they embed the originally projected day (`sourceTarget.ts:15-46`).
- **Catalog IDs exist.** All 112 catalog IDs the slices cite are present in 05 (CYC-01 to 44, SEQ-01 to 40, MN-01 to 73).
- **Banking calendar.** The example (`'2026-11-25'` plus 3 banking days is `'2026-12-01'`) matches 03's worked example. The Saturday/Sunday observance rule matches the Federal Reserve's published practice; that source was not re-fetched in this review.
- **Scope fidelity holds.** The slices cover every foundation item D-001 names, and the acceptance claim is correctly left to FEAT-002.
