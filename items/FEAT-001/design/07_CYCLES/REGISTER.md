# Findings register: FEAT-001 design cycles

Every raise, its covenant disposition (truth · relationship · closure), the gear selected by
established effect, and the escape word (the front move that should have caught it).

## Cycle 1 (opening, lineage L1): `vet4-redteam`, Opus, blind, DESIGN.md sha256 `f766a32f…`, verdict needs-changes

Source verbatim: `07_CYCLES/C1.md` (committed with this register).

| Raise | Finding (short) | Truth | Relationship | Closure (revision 3) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C1-H1 | Card staleness keyed to a bill-wide revision every commit raises; records without `billId`; no-op writes | confirmed: DESIGN rev 2 C3 raises the revision "for every bill `fn` touched"; 07 "Bill sheet" has the reminder engine call `markShown`; 06 `resolveReview` names decision, cycle and binding revisions | owed: 07 "One token per card", exercise 38, 04 "A step that changes nothing writes nothing" | addressed: DD-23 (three revisions with stated raisers; staleness predicate from 06; `billId` on every bill-scoped record; touched = content changed); S6 tests | G4 (new state: the cycle revision) | decide |
| C1-H2 | One set of claims per email; 06 extracts per candidate owner | confirmed: 06 `extractClaims` "runs for each candidate owner whose label or template differs, and the decision uses the final owner's claims" | owed: 06, 03 "The final owner's rules", MN-59, BND-19 | addressed: DD-24 (interpretations keyed by binding revision in C6 and on `Claim`); S3 test in both discovery orders | G4 (seam shape frozen for FEAT-002) | questions |
| C1-H3 | No rule for the `i_paid` amount; the type-only brand cannot be refused at run time | confirmed: 07 `i_paid` amount optional; 07 "Terms and ownership" (nothing email-derived in `billtap-v2.db`); a type-only brand has no runtime value | owed: 07 "Residency", principle 1, SYNC-24's canary | addressed: DD-25 (amount from user input or host facts only; boxed brand with a runtime tag) | G2 | decide |
| C1-M1 | No entry point for queued work, cycle questions, displacement, resume; `already_paid` has no terminal | confirmed | owed: 03 "Scheduling and reminders", 07 `i_paid` bullet | addressed: DD-26 (`reevaluate` jobs; awaitable `resume()`; `already_paid` terminal); C11 rows | G2 | decide |
| C1-M2 | SQLite reads can see uncommitted writes | confirmed-in-different-form: inferred from SQLite connection-scoped transactions on one async handle; the design promised isolation without a mechanism | owed: MN-53 | addressed: DD-17 revised (every store operation, reads included, runs through the one queue); suite cases on the interleaving driver | G2 | questions |
| C1-M3 | "Exactly one rule fires" contradicts first-match | confirmed: 03 "Outcomes" is first-match with deliberate overlaps | owed: 05 "Executable outcome table" | addressed: S3 criterion restated with an independent oracle from 03's table | G2 | decide |
| C1-M4 | Anchored gate blocks hold ends on closes without an anchor | confirmed | owed: 03 "Closing a cycle by any route ends every hold", MN-25 | addressed: DD-15 revised (gate only deadline-driven transitions); S4 tests | G2 | decide |
| C1-M5 | Replay claimed, untested; `DecisionInputs` omits owner-resolution inputs | confirmed | owed: 04 "Three replay promises", 05 "Checks after every step" (replay), principle 3 | addressed: C2 `DecisionInputs` extended; replay tests in S3 and S6 | G2 | decide |
| C1-M6 | FEAT-002 writers and five 06 contracts unplaced; no page-checkpoint record; missing concurrency rows | confirmed (method rerun: the 06 Ownership and Contracts tables walked row by row; every writer and contract now placed) | owed: D-001, MN-69 | addressed: C8 and C10 revised; `PageCheckpoint` record; C11 rows; composition | G2 + method rerun | questions |
| C1-M7 | Displacement hides a confirmed payment until answered | confirmed | owed: 03 "Bill edits" (evidence kept), Goal 2; owner guidance (deviation recorded as a ruling) | addressed: DD-09 revised (`needsPlacing` rows visible, counting nothing; the new occurrence keeps its normal reminder, principle 7); residual-risk row updated; ruling at design merge | G2 | decide |
| C1-M8 | Plan revision kept by hand | confirmed | owed: 03 "Durable follow-up" (newest saved revision), 06 `reconcileReminders` | addressed: DD-23 (plan revision derived from the plan's digest after every commit) | G2 | decide |
| C1-M9 | Handback omits the test kit 07 ships | confirmed: 07 "The module ships a test kit"; the host suite runs in BillTap | owed: 07 "One contract suite runs against both hosts" | addressed: DD-04 revised (`src/testing/` travels in its own manifest section, marked test-only) | G2 | questions |
| C1-M10 | The check's testing-import rule fails the slices' own tests | confirmed | owed: DD-03 | addressed: rule scoped to non-test files by an explicit pattern; S1 fixture cases | G2 | decide |
| C1-note-K8 | Banking calendar must follow the Federal Reserve's published schedule (a Saturday holiday leaves the Friday a banking day) | confirmed (Federal Reserve Bank holiday schedule, K.8) | owed: 03 "Autopay" | addressed: C1 states the observance rule and the authority; S1's hand-worked list comes from the published schedule | G2 | research |
| C1-note-branch | D-003 and the owner guidance are on `main`, not on the item branch | confirmed | unrelated: shared records live on `main` by the workspace contract ("Item branches never touch them"); reviewers read the `main` worktree | inapplicable | G1 | none |

Changelog line for cycle 1: the revision model, the interpretation seam, the residency of the only
write into BillTap, and the store's isolation were under-specified; each is now a stated contract
with tests, and the contract inventory was re-derived from 06 in full.

## Cycle 2 (middle, lineage L1, heavy: both lenses), DESIGN.md revision 3 sha256 `0454c782…`

Sources verbatim: `07_CYCLES/C2-redteam.md` (verdict needs-changes, class needs-focused-rethink) and
`07_CYCLES/C2-ultimate.md` (verdict Good with targeted amendments, class minor-local). Both read the
same digest. Findings grouped by shared proposition.

| Raise(s) | Proposition | Truth | Relationship | Closure (revision 4) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C2R-H2, C2U-1 | Runs with no anchor and what `reevaluate`/`resume` re-decide | confirmed: rev 3 gates stamp freshness on an anchor that `reevaluate` never has, and "inputs moved" is undefined while inputs include the clock | owed: 03 "Scheduling and reminders", 07 `reevaluate`, 04 "A step that changes nothing writes nothing" | addressed: DD-15 replaced by the transition table (C4a); DD-26 re-decision eligibility and the carried-forward time facts; `runDeadlines(now)` named as the anchored entry point | G4 (method change, see assessment) | decide |
| C2R-H3, C2U-2 | Revision rules: raisers, card stamps, plan-revision owner | confirmed: rev 3 C3 omits pauses and settings; `Card` stores bill revisions; plan revision owner unclear | owed: 06 `commitDecision`, `resolveReview`; MN-69 | addressed: DD-23 replaced by the write-effect table (C3a); cards stamped with post-commit cycle revisions; plan revision owned by the app's commit wrapper | G4 (method change) | decide |
| C2R-H4, C2U-3 | Displacement cannot know an occurrence's due date | confirmed: no record stores it; the key embeds the originally projected day, not the current due date | owed: DD-09's purpose | addressed: `CycleState.dueDate` and `lastListedAt` from each watch read; displacement only for stored due date ≥ today and absent from a read whose window covers it; `needsPlacing` attaches to the bill's open occurrences offered by the picker | G2 | decide |
| C2R-H1 | A BillTap payment landing after an email payment cannot be linked | confirmed: no field, change kind or status for the link | owed: 07 "How a decision is applied" (link recorded by `reevaluate`), 01 H.3, C11 row 4 | addressed: DD-27 (`PaymentAttempt.linkedPaymentId`; allocation `mergedAt`; change `link_user_payment`; overlay confirms the user's entry; amounts differing → Ask) | G4 (new state) | decide |
| C2U-4 | "Yes, I paid" default from BillTap's remaining overstates after email part-payment | confirmed: BillTap's remaining ignores email payments | owed: principle 1 and BillTap's own records being right | addressed: DD-25 revised (no default when the cycle has a counted email payment, expected amount or balance assertion: the user types the amount) | G2 | decide |
| C2U-5 | Slices never run `typecheck`/`check`; validation empty until S9 | confirmed | owed: module-build "check a builder's claim" | addressed: every ship criterion includes `npm run typecheck && npm run check`; validation commands recorded at S1's landing | G2 | decide |
| C2R-M6, C2U-6 | Record IDs after restart; `put` overwrites | confirmed | owed: 06 "Fixed identity" | addressed: IDs allocated inside `transact` from store-held counters; `put` of a new record with an existing ID throws | G2 | decide |
| C2R-M1 | S6's pause, setting, stamp and generation cases have no writer here | confirmed | owed: exercise 35, SEQ-38, MN-69 | addressed: `setBillSettings` built here (mail-independent, 07); testbed privileged writers for stamp activation and generation raise, through `transact` | G2 | decide |
| C2R-M2 | `decide` returns one proposal but decides several claims | confirmed | owed: C4 consistency | addressed: `decide` returns the ordered array | G2 | decide |
| C2R-M3, C2U-small | `EmailCycleFacts` undefined; `combineCycle` should take what the host receives | confirmed | owed: DD-06 | addressed: exported `combineCycle(host, view: EmailDerived<EmailCycleView>)`; internal facts form defined | G2 | decide |
| C2R-M4 | Statement-set expected amount has no home | confirmed | owed: 07 `expected`, 04 kept per-cycle state | addressed: `CycleState.expected` with basis and decision; change `set_expected`; kept through Disconnect | G2 | decide |
| C2R-M5 | Attempt status mixes source and lifecycle | confirmed | owed: 07 `EmailCycleView` needs both | addressed: `source` and `lifecycle` fields | G2 | decide |
| C2R-M7 | S9 omits H-17 | confirmed | owed | addressed | G2 | decide |
| C2U-small | A store callback must never await the host | confirmed (the reverse of C5's rule) | owed: deadlock freedom with P-3 | addressed: C3 rule | G2 | decide |
| C2U-small | Adapter should retry `payment_pending` after the Undo window | confirmed | owed: exercise 21 on a bill with a provisional payment | addressed: H-05 | G2 | decide |
| C2U-small | S4's app-level tests belong in S6 | confirmed | owed: slice coherence | addressed: moved | G2 | decide |
| C2U-risk | Disconnect erases evidence some kept records point at (cards for Undo) | confirmed as a FEAT-002 design obligation | owed by FEAT-002's data controls | addressed: Residual Risks row with the rule "every kept record's references stay valid or become null after Disconnect" for FEAT-002 | G1 (routed) | none |
| C2R-widener | `guardedCommit` holds BillTap's global writer lock while the store queue runs | confirmed (P-3) | owed: host responsiveness | addressed: Risk Checkpoints note; C3 keeps transactions short (no host calls, no reads outside the queue) | G1 | none |

**Assessment after cycle 2 (required before any third).** Recurring propositions: the time rule
(gate M3, re-gate M2, cycle 1 M4, cycle 2) and the revision rules (cycle 1 H1, M8; cycle 2). Each fold
patched cases one by one. **Failed method:** incremental rules written from examples. **Changed
method for this fold:** each is now an exhaustive model built from the record list and the transition
list (C3a write-effect table: every record kind against every revision; C4a transition table: every
engine transition with its trigger and anchor requirement), so a later reviewer checks a table, not a
rule. Earlier corrections remain intact. Other cycle 2 findings are new evidence, not recurrence.

Changelog line for cycle 2: the time and revision rules became exhaustive tables; the BillTap-after-
email link, displacement's due date, expected amounts and record IDs gained homes.

## Cycle 3 (middle, lineage L1, heavy: both lenses), DESIGN.md revision 4 sha256 `ed933266…`

Sources verbatim: `07_CYCLES/C3-ultimate.md` (Good with targeted amendments: 1 blocking, 5 medium) and
`07_CYCLES/C3-redteam.md` (needs-changes: 2 HIGH, 5 MED). Grouped by shared proposition.

| Raise(s) | Proposition | Truth | Relationship | Closure (revision 5) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C3U-1, C3R-R1 | Plan revision and card stamps happen after the commit; FEAT-002 writers bypass the wrapper; a second writer (`plan_changed`) | confirmed: rev 4 C3a says "after each commit" while C3's port has no in-transaction step | owed: 03 "Durable follow-up", exercise 22, 06 `reconcileReminders` | addressed: the store takes one `finalize` hook registered at creation and runs it inside every transaction after raising revisions; the app registers it (plan recompute, card stamps, card succession); no writer can bypass it; the `plan_changed` effect is removed | G2 | decide |
| C3U-2, C3R-R3 | Stale cards with no successor; Undo tokens stale after later money changes; binding bookkeeping fields stale every card | confirmed | owed: 07 "One token per card", 01 C.7 | addressed: C3a narrowed (only sender change, pause and settings raise cycle revisions among binding fields); payment-row tokens stamp the attempt's own `revision`; the finalizer supersedes a stale card whose question still stands with a fresh one | G2 | decide |
| C3U-3, C3R-A1 | Commit identity rule lives only in `04_DECISIONS.md`; `StoreMeta` mislabelled; installation ID source | confirmed: a projection-lint miss (DD-12's derivation and digest exclusions were not rendered) | owed: SEQ-29, 06 "Fixed identity" | addressed: C3 states DD-12 in full; `StoreMeta` is store-level (never erased by data controls); installation ID from `SecretStore.installationId()` | G2 + method rerun (projection lint over every DD row) | decide |
| C3U-4 | Reads may await the host, a deadlock path with `guardedCommit` | confirmed | owed: P-3 deadlock freedom | addressed: no store callback, read or transaction, may await the host | G2 | decide |
| C3U-5, C3R-R6 | Displacement ignores deleted or cancelled bills; `lastListedAt` writes break "no change writes nothing" | confirmed | owed: 07 "Data controls" (deleted bill: erase binding and evidence), 04 storage discipline | addressed: displacement skips bills whose host status is deleted or cancelled (their binding is stopped, payments stay); `lastListedAt` removed, `dueDate` written only when it changes | G2 | decide |
| C3U-6, C3R-R2 | Resume fingerprint undefined; C11 claims `applied` after a hand payment while BillTap refuses | confirmed: BillTap checks the bill-row display fingerprint (`paymentAttempt.ts:297`; `billPaymentLifecycle.ts:145-146`) and refuses with `payment_source_changed` | owed: MN-65, MN-52 | addressed: the port carries `expectedFingerprint` = the `HostOccurrence.fingerprint` the module read; H-01/H-05 require that fingerprint to be what BillTap's payment request checks; C11 row corrected (refused `bill_changed` or `already_paid`, never applied twice) | G2 | decide |
| C3R-R4 | A DD-27 linked payment has no shape in `EmailCycleView` | confirmed | owed: 07 "The combined view" (count once) | addressed: `emailPayments[].linkedTo?: PaymentId`; `combineCycle` excludes linked email payments from counts | G2 | decide |
| C3R-R5 | Host throws are unspecified; no way to stage "crash right after commit" | confirmed: BillTap's writer path throws on account reset and can throw after writing | owed: exercise 21, MN-65 | addressed: C5 rule (a throw is an unknown outcome; a pending payment stays `saving` and is retried with the same `operationId`); fake host `failNext('record_user_payment', 'after_write')`; testbed `t.crashAfterCommit()` | G2 | decide |
| C3R-R7 | Interpretations have no key matching one email's claims across bindings | confirmed | owed: DD-24, "one email yields one payment claim" | addressed: every claim carries `eventKey` (the event's index in the email), identical across interpretations; the decision subject is the event key | G2 | decide |
| C3U-note | 03's Statement row vs rule 7 for a past-due statement (exercise 20) | confirmed-in-different-form: 02 splits a past-due statement into a statement claim and a past-due claim, so the statement claim carries no past-due amount | owed: exercise 20 | addressed: DD-28 records the reading; S3's criterion reads "zero not covered by a recorded decision" | G2 | decide |
| C3U-note | Kept-ledger decision references should be nullable for Disconnect | confirmed | owed: FEAT-002 data controls | addressed: made nullable in schema 1 | G2 | decide |
| C3U-note | `setBillSettings` listed as a non-goal and built | confirmed | owed | addressed: Non-goals corrected | G2 | decide |
| C3U-note | Return types for not-yet-built methods | confirmed | owed | addressed: this stage exports `EmailPaymentsCore` (the built methods); FEAT-002 completes 07's `EmailPayments` | G2 | decide |

**Assessment after cycle 3.** The plan-revision finding is the revision model again, but at a different
layer: the table (method change in cycle 2) is right; its execution point was outside the transaction.
The identity finding is a projection-lint miss: a rule that lived only in the decisions register. The
method rerun for this fold is the projection lint over every DD row, rendering each executable rule
into DESIGN. Other findings are new evidence. Both lenses call the architecture sound.

Changelog line for cycle 3: revision bookkeeping moved inside the transaction with one registered
finalizer; host fingerprint, host throws, interpretation keys and linked payments gained exact
contracts; every decision's executable rule is now rendered in DESIGN.

## Cycle 4 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 5 sha256 `a6548fcc…`, verdict Good with targeted amendments (not clean)

Source verbatim: `07_CYCLES/C4-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 6) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C4-1 (High) | The finalizer cannot compute a plan that depends on BillTap's owed amount, and may not read BillTap | confirmed: rev 5 C3 forbids host reads in the finalizer while the receipt plan needs the combined owed amount | owed: exercise 22, exercise 20 "plan reverts", 03 "Reminder rule" | addressed: DD-29 (the finalizer digests only the email-side plan inputs and raises `planRevision` on their change; `reminderPlans` builds the plan at read time from a store snapshot plus a host read through `combineCycle`, and returns the email revision with the host fingerprint it used) | G2 | decide |
| C4-2 | A statement's second amount (minimum due; explicit $0.00 past due) has no place | confirmed: `Claim` holds one amount, `CycleState` one expected | owed: CYC-03 (card variant), exercise 39, CYC-29, 02 "Field meaning" | addressed: claims carry `amounts[]` with meanings (one paid or scheduled amount for payment claims; several for statements); `CycleState.minimumDue` | G2 | decide |
| C4-3 | Public types cited as 07's are not defined in 07 (`AttentionItem`, `Card`, `ReadLogPage`, `EmailMonitoringEvent`; `ResumeReport` nowhere) | confirmed (method rerun: every "07's" and "04's" type citation in DESIGN rechecked; `EmailBillStatus`, `EmailCycleView`, `CardAction`, `ActResult`, `ReminderPlan`, `HostBill` are defined in 07; the four plus `ResumeReport` were not) | owed: C7 as BillTap's consumed shape | addressed: defined as `proposed — new` in C7 | G2 + method rerun | decide |
| C4-4 | `CycleState` decision references non-nullable while the residual row says nullable | confirmed | owed: FEAT-002 Disconnect | addressed: nullable | G2 | decide |
| C4-note | The fake host must look up the operation ID before checking the fingerprint, as BillTap does (`billPaymentLifecycle.ts:110` before `:146`) | confirmed | owed: S6's retry-after-host-write test | addressed: C9 | G2 | decide |
| C4-note | How Undo and remove are stored | confirmed: only `cancelled` existed, which would read as a biller cancellation and could trigger the statement add-back | owed: 03 "Undo and demotion", 07 history | addressed: lifecycle `withdrawn` with `withdrawnBy: 'undo' \| 'remove'`: counts nothing, never added back, left out of `emailPayments`, kept in the read log | G2 | decide |

Changelog line for cycle 4: the reminder plan split into an email-side digest and a read-time
combination; statements carry several amounts; the public read types are defined.

## Cycle 5 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 6 sha256 `2cf4b062…`, verdict Good with targeted amendments (3 Medium, nothing blocking)

Source verbatim: `07_CYCLES/C5-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 7) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C5-1 | Displaced-payment picker decisions collide (the subject has no payment) | confirmed: rev 6 subject `{occurrence, prompt}`; two payments on one occurrence give one ID | owed: DD-09, DD-12 | addressed: the `displaced_payment` subject carries `attemptId`; picker cards stamp the attempt's `revision`; a two-payment test | G2 | decide |
| C5-2 | The fake host checks the fingerprint before "nothing owed" | confirmed: BillTap returns `terminal` at `billPaymentLifecycle.ts:130,137` before the fingerprint check at `:145-146` (read firsthand at lines 104-140) | owed: C11's resume row, MN-65 | addressed: C5 and C9 state the full check order; a host-suite case | G2 | decide |
| C5-3 | A BillTap change never stales a card; amount and `expectedFingerprint` not tied to one read | confirmed: 07 `CardToken` carries "its decision, revisions and fingerprint"; 07 "One token per card" | owed: 07, DD-25, DD-21 | addressed: cards stamp the host fingerprint of each occurrence they show, from the same read that supplied their amount; `act` re-reads the host before deciding and answers `stale` on a differing fingerprint; a stale-after-BillTap-edit test | G2 | decide |
| C5-rec | SEQ-29 should also cover a repeat tap after a restart | confirmed | owed: SEQ-29, MN-52 | addressed: S6 test | G2 | decide |
| C5-risk | `already_paid` while the combined view still owes by an email balance assertion (a 07 tension) | confirmed-in-different-form: narrow (needs a past-due assertion on a cycle BillTap counts paid) | owed: principle 7 | addressed: residual-risk row with the rule: the card closes; the combined view keeps the asserted amount and its past-due card stays until answered | G2 | decide |
| C5-risk | Decision IDs re-derived after Disconnect (FEAT-002) | inferred, narrow | owed by FEAT-002's data controls | addressed: residual-risk row for FEAT-002 | G1 (routed) | none |

Fuel gauge: cycles 4 and 5 added nothing architectural; after this fold no blocker is open. A clean
confirmation on the folded bytes is still required, because the approval record binds to the exact
bytes a reviewer read.

## Cycle 6 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 7 sha256 `61dfeff6…`, verdict Good with targeted amendments (1 High, 2 Medium)

Source verbatim: `07_CYCLES/C6-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 8) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C6-F1 (High) | Derived decision IDs restart after the evidence store is erased or a store is recreated; BillTap keeps request IDs forever, so an `operationId` can collide | confirmed: subjects carry no store component; the supersede chain is in the erasable evidence store; BillTap replays or throws `payment_request_conflict` on a reused ID (M-1, `billPaymentLifecycle.ts:110-114`) | owed: MN-65, 06 "Fixed identity" | addressed: `StoreMeta.identitySalt` = SHA-256 of the installation ID and a `storeEpoch` raised by every data control that erases decisions; in every decision-ID preimage; `operationId` = `op:` + decision ID, never reused; a C10 identity row | G2 | decide |
| C6-F2 | `act` applies one staleness rule to every card, with no order; breaks three of S6's own tests | confirmed | owed: 07 "One token per card", SEQ-29, exercise 38, 01:161 | addressed: C3 `act` order (already answered with this action → superseded → stamps per kind → decide) and a per-card-kind stamp table; refusal behavior stated | G2 (method change: exhaustive table) | decide |
| C6-F3 | C5's account of BillTap's `recordUserPayment` does not match the code (replays carry the stored status; a missing target usually returns `terminal`; most refusals are throws) | confirmed: M-1 sections 2 and 3 list every result kind and thrown error | owed: MN-65, H-05 | addressed: one exhaustive mapping table from every BillTap lifecycle result and thrown error to the port's result, built from M-1's full lists (method change); deterministic refusals are results, only non-deterministic errors throw; fake host and host suite follow the table | G2 (method change: exhaustive table) | research |
| C6-rec | Name the suite cases in S5's and S8's ship criteria | confirmed | owed: proof | addressed | G2 | decide |
| C6-risk | Reminder-plan revisions after data controls; BillTap's newest-wins ordering; one store instance per file; the test kit inside BillTap's app type-check | confirmed as FEAT-002 and Phase 2 obligations | owed by FEAT-002 / host | addressed: Residual Risks and H-13, H-15 | G1 (routed) | none |

**Assessment after cycle 6.** The `recordUserPayment` host mapping recurred (cycles 3, 4, 5, 6), each
time corrected case by case. **Method change:** an exhaustive mapping table built from M-1's complete
lists of BillTap's lifecycle results and thrown errors replaces the prose; the `act` staleness rule
likewise becomes a per-card-kind table. Findings are shrinking (13, 11, 13, 6, 3, 3) and the
architecture has been confirmed in four consecutive cycles. Counters after this cycle: lineage 6 of 10,
total 8 of 15.

## Cycle 7 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 8 sha256 `1fa73fcc…`, verdict Good with targeted amendments (1 High, 1 Medium)

Source verbatim: `07_CYCLES/C7-ultimate.md`.

**Accretion audit (DESIGN.md 960 lines; +45% since revision 2).** Lines came from the four exhaustive
tables that replaced recurring rules (C3a write effects, C4a transitions, the `act` stamp table, the
BillTap mapping table), the public read types BillTap consumes, the stated seam rules (commit
identity, finalizer, writers, host throws), and tests named per slice. All are tables and seams:
length earned. No presentation residue around a correct mechanism was found; nothing is compressed.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 9) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C7-1 (High) | After a DD-27 link, a verified return of the email payment leaves the bill paid (the linked BillTap entry still "covers" it); the outcome also depends on whether the link was recorded yet | confirmed: rev 8 defines the link but not the pair's later life; 03 rule 6's coverage test would count the user's entry | owed: MN-04's intent, exercise 17, 03 "Watch period and corrections", principle 3 (same state, same answer) | addressed: DD-30 (a linked pair is one transfer: a return or cancellation of either side marks both failed with a failed overlay on the user's entry; rule 6's coverage test and `combineCycle` count the pair once whether or not the link is recorded; Undo of the email side removes the confirming overlay; if the user's entry disappears from BillTap, the email payment counts again) | G2 | decide |
| C7-2 | `act` cannot produce a fresh card after a host-only change; steps 1 and 2 block "Try again" after a refusal | confirmed | owed: 07 "One token per card", 01:161, C11's refusal row | addressed: `act` step 3 re-decides the subject against the fresh host read and returns `stale` with the new card; a deterministically refused answer is not "already answered"; host fingerprints join the re-decision digest; `[EX-21]`'s refusal half uses a partial hand payment before `resume` | G2 | decide |
| C7-choice | When a linked BillTap entry disappears: count the email payment again, or ask | a product choice inside the owner's mandate | owed | addressed: count it again (the email payment is verified evidence of a real transfer; the user removing a duplicate entry is the common case); recorded in DD-30, as a departure ruling at the design merge | G2 | decide |

Changelog line for cycle 7: a linked pair now lives and dies as one transfer, and `act` refreshes a
card that BillTap's own change made stale.

## Cycle 8 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 9 sha256 `07aff72f…`, verdict Good with targeted amendments (1 High, 2 Medium, 3 lower risks)

Source verbatim: `07_CYCLES/C8-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 10) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C8-1 (High) | The finalizer's "fresh card" can only re-stamp the old card, bypassing `act`'s staleness check | confirmed: introduced by the cycle 3 fold (card succession inside a finalizer that has no engine or host access) | owed: MN-16, MN-31 | addressed: the finalizer only marks cards whose stamps moved `stale`; a replacement card comes only from a new decision made with a fresh host read (`act` step 3, or `reevaluate`'s re-decision, whose input digest includes host fingerprints and cycle revisions); "same digest" in DD-26 means the input digest | G2 (a simplification) | decide |
| C8-2 | `HostBill` carries no cadence, which 03's window rule and the watch read need | confirmed: 07's `HostBill` has none; BillTap has `BillRecurrence` | owed: 03 "Check windows" (D−21 monthly, 70% otherwise), 07 "Two reads" | addressed: `HostBill.recurrence { frequency, cycleDays }` (`proposed — new`, H-01); the window rule and the watch range stated from it | G2 | decide |
| C8-3 | Slice order misses type dependencies (S2/S3 need host and public types; S6 needs S8's port types) | confirmed | owed: buildable order | addressed: S2 lands every contract type declaration (records, store, host, public, FEAT-002 ports); S5 and S8 depend on S2 | G2 | decide |
| C8-low | One `CommitIdentity` for commits holding several decisions; `monitoringEvents(since)` can skip after a clock correction; observation ID allocation timing | confirmed | owed | addressed: `identities[]`; events carry a store `seq` and BillTap reads with overlap, deduping by effect ID (H-12); observation and claim IDs allocated in ingest's first transaction | G2 | decide |
| C8-facts | BillTap facts for the host-obligations text (identical retry request; display fingerprint; two `terminal` cases) | confirmed (M-1) | owed: H-05 | addressed: H-05 text | G2 | decide |

## Cycle 9 (closing confirmation, lineage L1): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 10 sha256 `ebbd303d…`, verdict Good with targeted amendments (minor-local; 0 High, 3 Medium)

Source verbatim: `07_CYCLES/C9-ultimate.md`. All three findings sit on the one module write into BillTap (`i_paid`). Cites verified firsthand at `e7a512b`: `billPaymentLifecycle.ts:145-146` (display-fingerprint check), `:292-318` (A5 withdraw of a `needs_reconciliation` attempt), `:866-885` (finalize errors become `needs_reconciliation`); `paymentOrchestrationService.ts:634-657` (settlement intent required below remaining; above remaining refused unless a card instrument or preserved IOU capacity).

| Raise | Finding (short) | Truth | Relationship | Closure (revision 11) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C9-1 | One port fingerprint carried two meanings: H-02's full occurrence fingerprint (`guardedCommit`) and BillTap's display fingerprint (payment begin) | confirmed | owed: H-02, H-05; introduced by the cycle 8 H-05 wording | addressed: the port has one meaning (the full fingerprint); the adapter checks it inside begin's transaction and passes BillTap's display fingerprint read there; the fake host models both, so the seam is exercised in FEAT-001 | G2 | decide |
| C9-2 | `i_paid` had no rule for BillTap's amount ceiling, settlement intent, or a finalize error that strands an attempt; DD-25's pre-fill could offer $0 under an overlay | confirmed | owed: DD-25, H-05 | addressed (DD-35): pre-fill only when BillTap's remaining equals the combined remaining and is above zero; an amount above `userPaymentCeilingCents` (proposed — new) is refused by the module before anything is saved; intent is `settled` at or above BillTap's remaining, otherwise the user's `paidInFull` answer (proposed — new on `i_paid`); the adapter withdraws (A5) an attempt it started that finalize stranded for an amount or intent error. Owner fork judged not genuine: refusing in the module keeps BillTap authoritative over its own amounts (principle 4) and costs the user a tap, not a wrong record (principle 7) | G2 | decide |
| C9-3 | An `i_paid` that pays the rest of a part-paid cycle is linked to, and counted once with, the email part-payment | confirmed | owed: DD-27, DD-30, `combineCycle` | addressed (DD-34): a payment recorded through `i_paid` is never linked, merged or counted once with an email payment that was counted when that decision was made; the refs are stored on the pending payment and exposed in `EmailCycleView.manualPayments` for `combineCycle` and BillTap's reader | G2 | decide |
| C9-note | `act` sets no order among its stale reasons | confirmed | opportunity (determinism, principle 3) | adopted: fixed precedence `sender_changed` > `cycle_changed` > `decision_changed` across steps 2 and 3 | G1 | decide |

## Cycle 10 (closing confirmation, lineage L1, the last under the ceiling): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 11 sha256 `704546d6…`, verdict Good with targeted amendments (2 High, 1 Medium)

Source verbatim: `07_CYCLES/C10-ultimate.md`. Both Highs verified firsthand at `e7a512b`.

| Raise | Finding (short) | Truth | Relationship | Closure | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C10-1 (High) | BillTap settles an occurrence on any dated payment not classed `partial`, so its remaining is 0 after a short payment; 07's host arithmetic (remaining = owed − adjustments − payments), which `combineCycle`, the fake host and DD-35's ceiling rely on, is not BillTap's | confirmed: `src/utils/billPaymentTarget.ts:212-249` (`resolveSettlement`, "the opt-in partial law") | owed: C5, `combineCycle`, DD-34, DD-35 | open: a host-contract premise the design took from 07 without a per-field check; needs the class sweep (M-17) | G4-class (assumed-wrong contract) / G5 re-cut test | research |
| C10-2 (High) | The `recordUserPayment` mapping misses errors that repeat for the same state (`binding_changed`, `binding_ambiguous`, `payment_record_unreadable`, `payment_target_unpayable`, `payment_exceeds_debt_balance`), so they retry forever; several rows listed as thrown become `needs_reconciliation` inside finalize; a stranded attempt blocks every later payment and is withdrawn only for amount or intent errors | confirmed: `billPaymentLifecycle.ts:641-656, 866-885`; `getActive` returns `provisional` and `needs_reconciliation` attempts | owed: C5 mapping, MN-65, 07 "refusal stays actionable" | open: rebuild the table from the code (M-17) | G4-class | research |
| C10-3 | `monitoringEvents(since: Instant)` loses events after a device clock correction | confirmed (SYNC-29) | owed: H-12 | open: read by `seq` | G2 | decide |
| C10-open | D-001 unchecked by the reviewer (outside its read set); payment `source` unnamed; ID repeats after a same-device restore; no completed-check writer in the testbed | noted | owed | open | — | — |

**Assessment (cycles 8, 9, 10).** The same proposition recurred through three different examples: the host contract as the design states it is not BillTap's behavior (cycle 8: H-05 facts; cycle 9: two fingerprints, the ceiling, the intent; cycle 10: the settlement law and the outcome set). Per the method rerun rule, the investigative method changes, not the fold: a class sweep (M-17) re-derives every C5 field and every lifecycle outcome from BillTap's code, instead of folding reviewer examples one at a time. Escape word for all three: `research` (M-1 covered the lifecycle's results but not every thrown path, and no mission checked 07's host field semantics field by field).

**Brake.** Lineage L1 has used 10 of 10 cycles; total 12 of 15. Exhaustion parks `NOT READY — needs decision`.

## Cycle 11 (closing confirmation, lineage L1, ceiling 18 under D-004): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 12 sha256 `c3dcc4a8…`, verdict Good with targeted amendments (minor-local; 0 High, 3 Medium)

Source verbatim: `07_CYCLES/C11-ultimate.md`. The re-derived host contract held up under review; the three findings are seams the cycle-10 fold left.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 13) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C11-1 | DD-39 step 2 checks the fingerprint before "nothing remaining", so a full hand payment answers `bill_changed`, never `already_paid` (C9, C11 row and the S6 test expect `already_paid`) | confirmed: my revision 12 ordering; BillTap's begin returns `terminal` before its staleness checks (`billPaymentLifecycle.ts:130, 137` before `:145`) | owed: DD-39, C9, S6 | addressed: target → nothing remaining (`already_paid`) → fingerprint → blocked → ceiling; the fake moves the full fingerprint on every completed payment | G2 | decide |
| C11-2 | A refused "Yes, I paid" card goes stale (the `PendingManualPayment` write raises the cycle revision, C3a) and nothing replaces it; 01's "Couldn't save this payment … Try again" card has no kind or action | confirmed: C3a row; DD-26 re-decides only open decisions | owed: 01 line 161, 07 "refusal stays actionable", SEQ-37 | addressed (DD-43): a deterministic refusal is recorded with a re-decision made from a fresh read in the same run: the `i_paid` decision is superseded by an `asked` decision with a `payment_refused` card ("Try again" = `i_paid`); a refused payment with no superseding card is eligible for re-decision at the next run | G2 | decide |
| C11-3 | A BillTap payment entered while an email payment counts settles BillTap's side by its default intent; if the email payment is later returned or undone, the cycle reads $0 while money is owed | confirmed (BillTap's law, `billPaymentTarget.ts:240-249`; the sheet's default intent is `settled`, `useBillPayment.ts:145` per M-17) | owed: DD-38 | addressed (DD-44): a BillTap `settled` payment dated on or after a counted email payment settles BillTap's side only while every such email payment still counts; when one stops counting, BillTap's side is computed from amounts | G2 | decide |
| C11-low | No randomness port for DD-40's nonce (`npm run check` bans `crypto.getRandomValues` in `src/`); the testbed checks only replay after each step | confirmed | opportunity | adopted: a `Random` port given to the store factories (BillTap supplies it; the kit a seeded one); the testbed asserts 05's module-visible "Checks after every step" after each exercise step | G1 | decide |
| C11-cite | H-07 cites `src/types/bill.ts:25`; the status type is at `:31` | confirmed | owed | addressed | G1 | none |

## Cycle 12 (closing confirmation, lineage L1, ceiling 18): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 13 sha256 `b7e2e8d4…`, verdict Good with targeted amendments (1 High, 3 Medium)

Source verbatim: `07_CYCLES/C12-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 14) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C12-1 (High) | After "Update" of a $100 BillTap entry to a $90 receipt, `combineCycle` keeps BillTap's $0; 07 exercise 37 requires $10 due; the ceiling then blocks clearing the $10 | confirmed: 07 line 562; the revision 13 branch recomputes only on a failed or flagged payment | owed: exercise 37 | addressed by DD-45's settle-premise table (an amount-changing overlay ends the settle); clearing the $10: `i_paid` on a cycle BillTap already shows settled is kept on the email side as a `manual` payment (DD-46) | G2 (method rerun, see assessment) | decide |
| C12-2 | DD-44's "undone" can't be computed: withdrawn email payments are left out of the view | confirmed: C2 `PaymentAttempt` row | owed: DD-44 | addressed: `EmailCycleView.withdrawnPayments` (count nothing; used only by the settle-premise test); DD-30's linked-pair rules unchanged | G2 | decide |
| C12-3 | `eventKey` ("the event's index") can repeat across one statement's claims (02:237, 239), so DD-28's two claims can share a decision ID; callers may number events differently | confirmed | owed: DD-12, DD-28 | addressed: `ClaimInput.eventIndex` (the parser's event position, the same in every interpretation); the seam computes `eventKey = eventIndex:kind` and refuses evidence with a repeated key in one interpretation; `transact` throws on a repeated decision ID in one commit | G2 | decide |
| C12-4 | DD-42 can silence a bill: BillTap marks capture incomplete for ordinary histories, and DD-42 then decides nothing and tells no one | confirmed as stated by the reviewer at `occurrenceState.ts:171-194`, `openObligations.ts:271-303` (frequency is the reviewer's inference) | owed: principle 5 | addressed: `captureComplete: false` only when BillTap cannot read the bill's history; BillTap's open questions become per-occurrence `uncertain`, which caps that occurrence's decisions at Ask and shows a note on the bill; the adapter's classification of question codes and a Phase 2 measurement go to H-01 and the residual risks | G2 | decide |
| C12-low | `Random` missing from C1, the store factory and H-10; plan revision unmoved by question cards; BillTap's lock retry can re-run the commit callback | confirmed | owed / opportunity | addressed: `Random` listed in C1, the factories and H-10; H-04 notes the retry is safe because `transact` answers `already_applied` on a re-run; the plan-revision note is accepted as stated (question cards never change a reminder plan) | G1 | none |

**Assessment (cycles 11 and 12).** The same proposition recurred through different examples: when BillTap's settle-by-date verdict should stand in the combined view (cycle 11: a BillTap payment after an email payment; cycle 12: an Update overlay and an undone email payment). Method rerun: instead of another exception, the rule is derived once from a principle (a settle declaration rests on the payments that preceded it and on its own amount) and written as an exhaustive table over every fact that can change after a BillTap settling payment (DD-45), replacing the revision 12 and 13 special cases. Checked against 07 exercises 33, 34 and 37 and both earlier cases. Escape word: `decide`.

## Cycle 13 (closing confirmation, lineage L1, ceiling 18): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 14 sha256 `909dad3e…`, verdict Good with targeted amendments (minor-local; 0 High, 3 Medium)

Source verbatim: `07_CYCLES/C13-ultimate.md`. DD-45's settle table and the re-derived host contract held.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 15) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C13-1 | DD-46's manual payment has no public shape, no Disconnect or Delete-email-data rule, and departs from 04 line 108 unrecorded; the DD-42 note has no name | confirmed | owed: 04:108, 07's public types, FEAT-002 data controls | addressed: `emailPayments[].source` gains `manual`; Disconnect keeps it as `manual`, Delete email data removes it with the email facts it complemented (BillTap's own records then show the cycle settled); departure recorded; one table of every value this design adds to 07's types; codes `billtap_unreadable` and `billtap_question` named | G2 | decide |
| C13-2 | Monitoring `seq` lives in erasable records and may restart below BillTap's saved position | confirmed: `MonitoringEvent` is erased by Disconnect and bill deletion | owed: DD-41 | addressed: `seq` from a `StoreMeta` counter (never erased); `monitoringEvents` returns a `storeId` (from `storeNonce`), and BillTap restarts from 0 when it changes | G2 | decide |
| C13-3 | `eventKey` includes the kind, so two bills reading one event differently yield two single-owner decisions (one email could record on A and hold B) | confirmed against 02's interpretation rules | owed: DD-24, MN (one email, several possible owners) | addressed: owner resolution runs once per `eventIndex`; one owner → its claims, keyed `eventIndex:kind`; no single owner → one decision keyed `eventIndex:owner` that asks or notices, never Auto or a hold; S3 test | G2 | decide |
| C13-opp | Split S6 (about fifty obligations behind one ship criterion) | confirmed | opportunity | adopted: S6 is built and reviewed as S6.1 (application layer, exercises 20 and 22) and S6.2 (`i_paid`, pending payments, `resume`, exercise 21), each with its own ship criterion | G1 | none |
| C13-low | Partial presence of a commit's identities unspecified; SCOPE's test-substrate labels | confirmed | owed | addressed: partial presence throws (a commit's decisions are written together); every test names its substrate label | G1 | none |

**Assessment (cycles 12 and 13).** Neither cycle changed the architecture; cycle 13 is minor-local with no High. Per the fuel gauge, after this fold a closing confirmation that adds nothing architectural and leaves no open blocker freezes the design.

## Cycle 14 (closing confirmation, lineage L1, ceiling 18): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 15 sha256 `199b780e…`, verdict Good with targeted amendments (minor-local; 1 High, 1 Medium)

Source verbatim: `07_CYCLES/C14-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 16) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C14-1 (High) | DD-42's "decided as Ask only" cap runs in the unsafe direction: verified returns, failures, cancellations and past-due statements on an `uncertain` occurrence become questions while the bill reads paid with its reminder off; read literally it caps user answers; `uncertain` is missing from the outcome enumerator; the residual-risk row calls the cap safe | confirmed: my cycle 12 fold; BillTap raises per-occurrence questions for every past occurrence of a debt-linked bill without debt evidence and per-schedule questions that mark every occurrence (`openObligations.ts:219-244, 268-295`, as cited) | owed: principles 4 and 7 | addressed: `uncertain` uses 03's own degraded-trust rule (the stale-stamp rule): Auto becomes Ask, Pending becomes Notice, Autopay assumed falls back to the backup Ask, a statement only opens its window; Correct becomes Reopen (its "other payments still cover the cycle" test rests on BillTap's uncertain facts); Alert, Reopen, Reconcile, Review and Ignore unchanged; user answers never capped; resumes at the next certain read without a tap; `uncertain` added to the enumerator; residual row corrected | G2 | decide |
| C14-2 | The store is built three ways (`createStore({…finalize})`, `new MemoryEmailStore`, `new SqliteEmailStore`); none guarantees the finalizer; the installation ID has three sources | confirmed | owed: DD-23, exercise 22 | addressed: one composition root `openEmailStore({ driver?, random, secrets })` in `src/app/` always installs the module's finalizer; raw store constructors are used only by it and by the store suite; the installation ID comes from `SecretStore` at creation and `StoreMeta` thereafter; `describeEmailStore` gains finalizer cases, rerun on SQLite in S7 | G2 | decide |
| C14-should | `paidOn`'s default and the request's time zone must be one zone, or BillTap's future-date check refuses a travelling user; the fake should model finalize returning `needs_reconciliation` | confirmed (`billPaymentLifecycle.ts:118-121`) | owed | addressed | G1 | none |
| C14-residual | The plan digest names open question cards but is recomputed only when a cycle revision rises; FEAT-002's verifier streams while the core hash is one-shot | confirmed | owed | addressed: question cards leave the plan digest (they never change a reminder plan, as accepted at cycle 12); the hash note is a FEAT-002 residual row | G1 | none |

**Fuel gauge.** Cycles 13 and 14 added nothing architectural. Cycle 14's High sat in a rule added by an earlier fold and is closed by adopting the spec's own degraded-trust rule. Cycle 15 runs as the closing confirmation; with no High and nothing architectural, its findings are folded with a focused preflight and the design freezes.

## Cycle 15 (closing confirmation, lineage L1, ceiling 18): `plan-review-ultimate`, Opus, blind, DESIGN.md revision 16 sha256 `1bdcc2c0…`, verdict Good with targeted amendments (0 High, 4 Medium, nothing architectural)

Source verbatim: `07_CYCLES/C15-ultimate.md`.

| Raise | Finding (short) | Truth | Relationship | Closure (revision 17) | Gear | Escape |
| --- | --- | --- | --- | --- | --- | --- |
| C15-1 | Ingest commits the observation, then the decisions; a failure between leaves an email with no decision that no entry point revisits; repeated ingest undefined; a key-unavailable Ask cannot be replaced on re-verification (02 line 128; exercise 3) | confirmed: C6's "first transaction" (my cycle 8 fold) | owed: 02:128, MN-65's spirit for evidence | addressed: observation and claim IDs derived from the message key; observation, claims and decisions in one guarded commit; repeated ingest of the same message answers `ignored: duplicate` unless its verdict changed from a temporary one, which supersedes the earlier claims and re-decides them; an ingest crash row in C11 | G2 | decide |
| C15-2 | Downgraded outcomes cannot return "without a tap": eligibility ignores freshness, `uncertain` and `captureComplete`; `reevaluate` has no anchor; no anchored path re-decides open claims | confirmed: DD-26's digest and C4a row 1 | owed: 03 line 75, SIG-36/37, DD-42 | addressed: those three join the input digest; `runDeadlines(now)` (anchored) also re-decides eligible open claims, which is where downgraded outcomes return; `reevaluate` without an anchor re-decides only to outcomes C4a row 1 allows; C4a row 1 lists its outcomes exactly | G2 | decide |
| C15-3 | `transact`'s identity rules have no order, so the C11 displacement race can throw instead of answering `email_changed`; the shadow decision beside its Ask shares its ID | confirmed | owed: C11, DD-12 | addressed: ordered rules (repeat within the commit → throw; any present with another digest → `email_changed`; all present with equal digests → `already_applied`; some present with equal digests and some absent → throw); the shadow decision's ID adds `role: 'shadow'` to the preimage | G2 | decide |
| C15-4 | DD-28 and DD-47 disagree on which cycle owns the split past-due claim; per-event owner resolution returns the statement's open cycle, so exercise 20's past due becomes an Alert instead of reopening the paid cycle | confirmed | owed: exercise 20, 03 rule 6 | addressed: owner resolution per `eventIndex` yields the owner and the event's occurrence; each claim takes that occurrence except DD-28's past-due claim, which takes the owner's previous occurrence; stated once in C4, C6, DD-28 and DD-47, with an S3 test on exercise 20's statement | G2 | decide |
| C15-notes | `resume` walks every saving payment whatever its binding's status; S9 takes `reminderPlans` and `createEmailPayments` shapes from C7 | confirmed | owed | addressed | G1 | none |

**Freeze (fuel gauge).** Cycles 13, 14 and 15 added nothing architectural; cycle 15 has no High; after this fold no blocker is open. Per the rule recorded before cycle 15, the fold gets a focused preflight and the design freezes. The fold's correctness is carried into the build, where S3's exercise-20 statement test, C11's ingest crash row, S6's tests and each slice's blind review check it.
