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
