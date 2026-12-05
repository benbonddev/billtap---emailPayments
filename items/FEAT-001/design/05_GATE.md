---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-05
---

# Gate Verdict: FEAT-001 foundation stage, approach A (contract-first foundation in a standalone package)

`gate_round: 2` is inferred, not confirmed: the design folder holds an archived `05_GATE-r1.md`.
This gate did not open that file, as the dispatch required. If the caller's records show that this
is the first gate on this approach, correct the field to 1.

## Proposal (verbatim summary)

FEAT-001 builds the Email Payment Detection module as its own zero-dependency TypeScript package in
the workspace `src/`. Every platform capability is behind a port. FEAT-001 defines every component
contract, including the FEAT-002 ports, and builds these parts: the record model (evidence store
plus kept ledger), an email store (in-memory, and SQLite over an async driver) with one contract
suite, the complete pure decision engine, a single `combineCycle`, an internal `ingestEvidence`
seam fed by a testbed stand-in, the application layer that exercises 20–22 need, a test kit with
host and mailbox contract suites, a scenario catalog held as data, and a handback manifest.
Exercises 20–22 are proved on the in-memory store first and on SQLite again. BillTap stays
read-only. Every host gap becomes a documented host obligation.

## Inline Map (inline, unreviewed)

This is a blind mount, so the gate grounded itself. It read:
- specs 03 and 06–07 in full, and spec 01's flows and wording table;
- spec 02, only the parts on the calendar and the directory;
- spec 04, the data model;
- spec 05, the test layers, the catalog rules, the must-not cases and the acceptance criteria;
- the workspace files `AUTHORITY.md` (the `-main` copy, which carries the 2026-12-05 owner wording
  and D-003), `decisions/DECISIONS.md` (D-001 to D-003), `context/SCOPE.md`,
  `context/HOST-REFERENCE.md`, and FEAT-001's `REQUEST.md` and `ITEM.yaml`;
- BillTap at `e7a512b0aaf8094ba3b731859a12f80146a06fd5`, the pinned commit, which is checked out.

Inside the design folder, only `05_APPROACH.md` was opened. The gate did not read `research/`,
`00`–`04` or `05_GATE-r1.md`. It did not open the paths D-003 rules out. One `grep -l` over BillTap
`src/` printed a single file name under `src/services/email-payments/docs/`. That file's content
was not read and nothing from it was used.

| Fact the gate relies on | Evidence |
| --- | --- |
| The workspace is on `item/FEAT-001` and has no `src/` yet | `git branch --show-current`; `ls src` fails |
| Owner rulings: the split (D-001), the lock change (D-002) and the independent implementation (D-003). FEAT-001 builds "only the foundation"; "the executable scenario catalog" belongs to FEAT-002 | `-main/decisions/DECISIONS.md` D-001, D-003 |
| Deviations must pass the Upgrade Test and be recorded as rulings | `-main/AUTHORITY.md`, further owner wording (2026-12-05) |
| The engine does no I/O. The clock and the holiday calendar sit behind replaceable interfaces | spec 02:24 |
| The directory file carries the US banking holiday calendar as data | spec 02:14, 02:81; 03:99; 05:44 |
| "Yes, I paid" (`i_paid`) appears only on the Re-ask, Earlier-cycle-still-open and catch-up cards | spec 07:268-269, 07:276; 01:59-65, 01:135-136 |
| A Decision is keyed to a claim | spec 04:133-146 |
| Every record timestamp comes from an injected clock. Anchored time covers check cutoffs, signature age, settlement, hold ends and stamp freshness | spec 06:57, 06:59 |
| A repeated tap returns `already_applied`, and so does a decision applied twice from different surfaces | spec 07:252; 05:526 |
| BillTap's occurrence key is `[rootBirthId, occurrenceSegmentId, originRawDueDay]` | BillTap `src/domain/bills/sourceTarget.ts:23-45` |

## Assumption Ledger

| # | Assumption (explicit P-n, or implied by item n) | Status | Evidence |
| --- | --- | --- | --- |
| A1 | P-1: the occurrence ID is opaque and stable under amount edits, deferral and one-time reschedules. Upcoming occurrences are re-keyed on anchor or frequency edits. There is no lineage | verified | `sourceTarget.ts:23-45`; `sourceCalendar.ts:273-281` (a new segment only when meaning, cadence or anchor changes); `billSourceCalendarParticipant.ts:157-159`; `currentOccurrenceSlots.ts:68-70` (a one-time reschedule keeps its born target); `:82-98` (materialized chains keep born keys) |
| A2 | Implied by item 11: a key that is absent from a watch read covering its due date stays absent, so displacement is a terminal state | **wrong** | `currentOccurrenceSlots.ts:23-24, 57-67`: a superseded segment still projects its slots through *yesterday* as "uncertain history", under the same key (`:33`). A slot dated on or after the edit day is missing while it is upcoming and is projected again once its date has passed. Downstream, `occurrenceState.ts:162-171, 176-195` flags such histories `BILL_SCHEDULE_CHANGED_REQUIRES_RECONCILIATION`. What the Phase 2 `listOccurrences` adapter will report for them is not established. |
| A3 | P-2: a repeated request returns its stored status, different content throws `payment_request_conflict`, and nothing owed returns `terminal` | verified | `billPaymentLifecycle.ts:110-115, 130` |
| A4 | Item 9: `terminal` is overloaded, so `already_paid` must be reported only when the occurrence exists and owes nothing, and a missing target must be refused | verified | `billPaymentLifecycle.ts:137` (`terminal` when there is no basis); `:374-382` (no basis when the root is missing, inactive or a historical record) |
| A5 | Item 9: a resumed `i_paid` must replay the request byte for byte, so the pending record keeps `paidAt`, `timeZone`, `settlementIntent` and the fingerprint | verified | `paymentAttempt.ts:45-73` (strict schema with `expectedBillFingerprint`, `settlementIntent`, `paidAt`, `postedOn`, `timeZone` and `debtInclusion`); `billPaymentLifecycle.ts:112` (semantic digest compare) |
| A6 | P-3: the locks are non-reentrant with no timeout, taken in the order account lease → topology mutex → sorted bill keys → SQL | verified | `keyedMutex.ts:13-38`; `billDebtWriteAuthority.ts:28-56`; `billService.ts:483-515` |
| A7 | P-4: BillTap lacks the listed host capabilities | partly verified | Verified as missing: the amount kind on bills (`amount_kind` exists only on `workbenchCommitments`, `schema.ts:2568-2592`); a card target; any background-task, backup-exclusion, derived-store or SQLCipher reference in `src/`, `ios/` or `android/`. The obligations reader starts at today (`billCurrentObligations.ts:123-134`). Not checked by this gate: reminder revision checks, fingerprint coverage of in-flight attempts, last paid at any age. |
| A8 | The spec's claim that BillTap's payment path already tells payments apart by date against a stated debt balance is false | verified | `paymentOrchestrationService.ts:648-668`: inclusion comes from an explicit `debtBalanceInclusion` declaration and an equality check on `balanceRevision`, not from a date comparison |
| A9 | P-5: code that compiles under the module's stricter flags compiles under BillTap's app config | unverified | `tsconfig.json:2` extends `@react-native/typescript-config`, which cannot be read because there is no `node_modules`. The TypeScript version matches (`package-lock.json:15847-15848`, 5.8.3). |
| A10 | P-6: BillTap's runtime provides IANA zones through `Intl` | verified (upgrade from "assumed") | BillTap production code already depends on it: `inferenceV2/time/calendar.ts:25-27`; `paymentAttempt.ts:60-67` |
| A11 | P-8: `better-sqlite3` and Jest 29 install here | unverified | Strong lead: BillTap pins the same tools (`package.json:124-131`: `babel-jest ^29.7.0`, `better-sqlite3 11.10.0`, `jest ^29.7.0`), and op-sqlite is the production driver (`package.json:73`) |
| A12 | P-7: the specs are consistent where this stage relies on them | unverified | One spec gap bears directly on this stage: time-driven prompts without a claim have no Decision subject (see M1) |
| A13 | Item 9: the FEAT-001 engine produces the "Yes, I paid" card that exercise 21 needs | **unverified, likely wrong** | `i_paid` is offered only by the Re-ask (D+5), Earlier-cycle-still-open and catch-up cards (spec 07:268-269, 276). None of these is among item 6's engine scope or the twelve outcomes (spec 03:41-56). Catch-up is FEAT-002's. A Decision is claim-keyed (spec 04:133-146), and item 10 derives a decision ID from (claim ID, supersede position), so a prompt with no claim has no ID. |
| A14 | Item 6: runs with no anchor have a defined time source and a defined set of permitted transitions | unverified (internally inconsistent) | `Clock` is "run budgets and notification times only". Yet runs with no anchor (every `act`, `reevaluate` and cold start in this stage) need a "now" for the 7-day Undo window (spec 03:167), D+5 re-ask (03:185), Ask deadlines (03:175) and record timestamps (06:57). The approach forbids only four transitions. |
| A15 | Item 10: requiring both ID and content to match keeps "a repeated tap returns `already_applied`" | unverified | The content the digest covers is not defined. If it includes `decidedAt`, the surface or run metadata, a second surface's identical tap becomes "same ID, different content", reruns, and returns `stale` instead of `already_applied` (spec 07:252; 05:526) |
| A16 | Items 1 and 6: the banking calendar can be in-module code rather than directory data behind an interface | **wrong vs spec** (an unrecorded deviation) | The spec puts the calendar in the directory file (02:14, 02:81, 03:99), behind a replaceable interface (02:24), and has tests read the same shipped file (05:44). The approach states the change as fact and does not label it a deviation. |
| A17 | Item 14: FEAT-001 may build the scenario catalog and its ID guard | **conflicts with ruling** | D-001 gives "the executable scenario catalog" to FEAT-002 and says FEAT-001's slices build "only the foundation". The staged owed-flag also departs from spec 05:107 and 05:533 ("the build fails" on an active ID with no test). |
| A18 | Item 3: the handback must not assume `src/services/email-payments/` is free | verified | D-003 (the paths are occupied; the gate did not open them). Spec 07:482's test-kit import path `@/services/email-payments/testing` collides with that occupied path. Choosing the folder in Phase 2 covers this. |
| A19 | Item 8: running production decision, store and application code under an evidence stand-in is a valid proof of the module portions | verified as fit | Spec 05:13-17's surface layer uses a scripted stand-in that emits *outcomes*. Approach A's stand-in emits *evidence*, so strictly more production code runs. The release fence is analogous to spec 05:77 and 05:535. |

## Verdict & Reasoning

**One verdict: (d) incomplete.**

**What fits.** The direction is sound and matches the architecture as it actually is:
- **Scope.** A contract-first standalone package with every I/O behind a port meets spec 02:24
  and SCOPE.md: repository-owned production logic, a reusable test kit, and host gaps recorded as
  tested obligations. BillTap is never modified (AUTHORITY.md, SCOPE.md).
- **Rulings.** The approach honours D-003 for the handback location and the prohibited paths, and
  D-001 for the foundation split, except for A17.
- **Store.** The `transact` checks match `commitDecision` (spec 06:39) exactly. One store contract
  suite across in-memory, SQLite and async-interleaving drivers suits a production async driver
  (op-sqlite).
- **Host-port extensions.** The added pending-payment fields and the `already_paid` mapping rest on
  BillTap's real lifecycle (A4, A5) and correct the spec's simplification.
- **Shared combine.** One `combineCycle` avoids two implementations of the money arithmetic that
  could drift (alternative E), and it is applied last by construction (spec 07:370).
- **Order.** The risk-early slice order follows spec 07:571.

Nothing needs opening in the architecture (not b). The direction is not wrong (not c). No owner
fork is needed: every gap below falls within the coordinator's standing mandate (AUTHORITY.md
default mandate; STANDING.md), so this is not (e).

**Why not (a).** Three load-bearing elements are missing or rest on a wrong assumption, and the
first sits directly under the stage's own ship criterion:
- **Exercise 21.** The source of the card it needs is undefined (A13).
- **The time seam.** The time contract that FEAT-002's scheduler must honour and FEAT-001's engine
  consumes is not specified exactly (A14).
- **Displacement.** It is designed as terminal, but BillTap re-projects the very key it treats as
  gone (A2).

A gate rule applies here: unverified load-bearing assumptions cannot support (a). The remaining
items are seams and rulings that must be explicit before slices are cut.

**Confidence.** This is a blind mount, so `map_source: inline-unreviewed` does not lower
confidence. It is lowered only for coverage limits:
- spec 02 was read only in part, and spec 00 not at all;
- the path from BillTap's obligation reconstruction into a future `listOccurrences` adapter was
  traced only to `occurrenceState.ts:150-260`;
- that adapter is a Phase 2 artifact.

| Missing element | Confidence |
| --- | --- |
| M1, M5, M6 | high |
| M2 | high that it is underspecified, medium on its harm |
| M3 | medium-high on the code path, medium on how the adapter will surface it |
| M4 | medium |

## Missing Elements

**M1. The "Yes, I paid" card source: time-driven prompts with no claim (blocks the ship
criterion).** Exercise 21 needs a card that offers `i_paid`. In FEAT-001 only the Re-ask at D+5
(with or without a completed check) and the Earlier-cycle-still-open card can offer it. Neither is
in item 6's engine scope, the record model (item 4), the twelve-outcome table, the decision-ID
scheme (item 10) or the card-token and stale contract (item 9). The approach must name:
- the subject of a prompt with no claim (cycle-scoped) and the record it is stored in;
- a stable decision-ID derivation for decisions with no claim, so that MN-52 and MN-65 hold when
  two surfaces answer the same prompt;
- which run raises the prompt, and on what time (see M2);
- the claim-gap resolution. Spec 04 makes `Decision.claimId` mandatory, so this is a recorded
  design decision filling a spec gap (P-7);
- the proof requirement: exercise 21 reaches `i_paid` through this production path, never through a
  card the testbed fabricates. A fabricated card would fail the Shortcut Test.

The three-open-cycles prompt and "Skip" (spec 03:150-151) belong to the same family and need the
same subject.

**M2. The time seam for runs with no anchor.** Specify exactly:
1. What "now" a run with no anchor uses, and which port supplies it. Reconcile this with
   "`Clock`: run budgets and notification times only" and with spec 06:57, under which every record
   timestamp comes from an injected clock.
2. The complete list of deadline-driven transitions such a run may perform and may not perform.
   The approach forbids four: ending a hold, ending a settlement, assuming a payment, and treating a
   stamp as fresh. It must also state the treatment of:
   - Undo-window expiry, which switches `undo` to `remove`;
   - the D+5 re-ask and the earlier-cycle prompt (M1);
   - Ask deadlines;
   - window opening;
   - watch end.
3. What `Decision.inputs` stores (`source`, `skew`, the value used), so that historical replay
   reproduces the decision.

FEAT-002's scheduler is the producer of `AnchoredInstant`, so this is a seam between the two stages,
not an interior detail.

**M3. Reversing a displacement, and whether host lineage is optional.** Item 11 treats an absent
key as gone. But a superseded segment's slots come back under the same key once their date passes
(`currentOccurrenceSlots.ts:33, 57-67`). The approach must state:
- the rule when a displaced key reappears in a later watch read: restore it, keep it displaced, or
  decide it as a conflict;
- how its retained closure, settled amount, balance assertion and suspended allocations count at
  that point. There must be no phantom unpaid slot and no double count with a payment the user has
  already re-allocated through the cycle picker;
- the contract-suite case for anchor and frequency edits with reappearance, with and without
  `replaces`.

The approach must also give its reason for keeping `replaces` optional. Every other P-4 gap is a
required host obligation. A required one would shrink the fallback to a fail-safe Ask. Examples:
lineage on re-keyed occurrences, or occurrences that hold email state keeping their key.

**M4. The idempotency content digest.** Item 10 must define what the decision content digest
covers: semantic content only (claim, outcome, owner, amounts, effects). It must exclude
`decidedAt`, the surface, run metadata and anything else that varies between two surfaces
submitting the same action. Otherwise a second identical tap reruns and returns `stale` where
spec 07:252 and 05:526 require `already_applied`. This seam is shared by every surface and by
FEAT-002's background runs.

**M5. The banking-calendar deviation.** Moving the holiday calendar out of the directory data and
off its interface (A16) must either be:
- recorded as a ruling that passes the Upgrade Test (AUTHORITY.md), with:
  - the FEAT-002 directory contract for "added closures" stated as a seam, and the treatment of a
    holiday that must be withdrawn or corrected;
  - a replay provision: `Decision.inputs` carries the calendar identity or version, or the computed
    settlement and hold ends, so that historical replay does not depend on the app-code version;
- or reshaped to the spec: a calendar interface with a bundled default dataset.

**M6. The catalog allocation against D-001.** Item 14 builds part of what D-001 gives to FEAT-002.
It also replaces spec 05:107 and 05:533's "the build fails" with a staged owed-flag. One of two is
needed:
- a recorded coordinator ruling that cites D-001. It would bring the data file and the ID guard
  forward, leave test wiring and the failing gate to the final stage, and record the staged flag
  as a deviation;
- or removing item 14 from FEAT-001.

**Notes. These do not change the verdict.**
- **P-6.** It can be upgraded to verified (A10).
- **P-5.** Adding `isolatedModules` and `verbatimModuleSyntax` to the module's flags would make P-5
  hold by construction, given Babel's per-file transform and the RN base config.
- **Lock order.** State the invariant that the store's writer queue is never held across a host
  call. Host locks are non-reentrant with no timeout (`keyedMutex.ts:13-38`), so resuming a pending
  payment inside `transact` would invert the lock order.
- **Test-kit import path.** The host-obligations document should list the test-kit import path that
  Phase 2 must choose, because spec 07:482's path is occupied (A18).

## Resolution Record

Gate round 2 of 2 (the method allows one re-gate). Verdict (d). The gate budget is spent: the
findings below are folded directly into `DESIGN.md` revision 2, and the blind review cycles
(red-team, then plan-review-ultimate) judge the result. Recorded by the main designer, 2026-12-05.

| Finding | Truth | Relationship | Closure |
| --- | --- | --- | --- |
| M1 no production path to a "Yes, I paid" card; claim-keyed IDs cannot name a cycle-level prompt | confirmed: in this stage's scope no outcome raises a card offering `i_paid`; 01 F.1-F.2 and F.5 define the D+5 re-ask and the earlier-cycle card as its paths | owed: exercise 21 must run a production path | addressed: DD-22 (cycle-level decisions with a `subject`; the re-ask and earlier-cycle prompts in S4; exercise 21 through the re-ask card in S6) |
| M2 time for runs with no anchor | confirmed | owed: 06 "Anchored time", "Injected clock"; MN-47 | addressed: DD-15 revised (every deadline classified; record timestamps from the injected `Clock`; both instants stored in decision inputs) |
| M3 displacement treated as permanent | confirmed: old-segment slots are re-projected through yesterday (`currentOccurrenceSlots.ts:57-67`, read firsthand), so a displaced key returns once its date passes | owed: DD-09's purpose (no lost or double-counted payment) | addressed: DD-09 revised (suspension ends only by the user's answer or by lineage; a returning key does not un-suspend; the picker lists it); `replaces` lineage is a **required** host obligation (H-03), handled defensively when absent |
| M4 content digest must exclude timestamps, surface and run metadata | confirmed (a second identical tap must read `already_applied`, 07 "One token per card", 05 acceptance) | owed | addressed: DD-12 revised (semantic digest; records a decision creates take IDs derived from the decision ID) |
| M5 banking calendar computed in code as an unlabelled deviation | refuted in part: 02 "Biller directory" says "The engine also computes the Federal Reserve holidays from their fixed rules … the directory file only adds or corrects closures" (read firsthand); confirmed in part: replay must not depend on the app version | owed: 04 "Three replay promises" | addressed: C1 and DD-05 revised (calendar version and every computed deadline stored in decision inputs; replay uses the stored values) |
| M6 the scenario catalog is FEAT-002's under D-001 | confirmed: D-001 lists "the executable scenario catalog" under FEAT-002 (read firsthand) | owed: D-001 | addressed: DD-10 revised: the catalog file and check move to FEAT-002; this stage's tests cite IDs in their titles in the format that check will read |
| P-6 can be verified | confirmed: BillTap's own `dateInZone` uses `Intl.DateTimeFormat` with `timeZone` (`inferenceV2/time/calendar.ts:25-27`) | n/a | premise registry updated: verified in use by the host |
