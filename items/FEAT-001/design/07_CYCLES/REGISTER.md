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
