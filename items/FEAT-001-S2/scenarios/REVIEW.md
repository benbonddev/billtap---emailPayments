# FEAT-001-S2 scenarios: review (second dispatch, authoritative)

Role: scenario-reviewer, second dispatch. Repository `billtap---emailpayments` at `87f8dcc`
(branch `item/FEAT-001-S2`).

**Read:** `CLAUDE.md`; every file in `scenarios/` (the writer's `S-*.inputs.md`, `S-*.md`, `FIXTURES.md`,
`INDEX.md`; the blind reviewer's `REVIEW-BLIND.md`); `build/S2-DESIGN-NOTES.md`; handoff
`items/FEAT-001/design/08_HANDOFF.md` (Conventions, C2, C3, C3a, C10, C11, slice S2); specs 04 (data model,
replay promises, storage discipline), 05 (MN-37, MN-39, MN-51, MN-53, MN-69, SEQ-38), 06 (Ownership,
`commitDecision`, `activateDirectory`, `guardedCommit`), 07 (setting and pause rows); `decisions/IN-FORCE.md`;
`context/CONTRACTS.md`. **Not read:** `src/`, `scripts/`, any BillTap email-payments code or tests.

Everything here is **specified** behavior (handoff and specs) or a **stated choice** of the slice
(`S2-DESIGN-NOTES.md`, written before the build, to be ruled at the slice's close). Nothing here says what is
**built** or **available**.

## How the outcomes are classified

- **Settled (a):** a cited passage fixes the outcome.
- **Reading stated (b):** the passages leave it open and the slice's stated choice N, which I found consistent
  with the passages, fixes it; the scenario now says "reading stated: choice N". If the choice is overruled at
  the slice's close, that outcome is re-opened, nothing else.
- **Pin removed (c):** neither settles it; the scenario no longer asserts it.

Scenario statuses: **agrees** (writer and blind agree, and the passages or a stated choice support them);
**corrected** (a pinned outcome or an input was wrong and is fixed); **pin removed**; **reading stated**
(an outcome the handoff left open now rests on a named choice). A scenario can carry more than one.

## The stated choices against the passages

| Choice | Consistent? | Notes |
| --- | --- | --- |
| 1 API typed by kind; keyed records have no `id`; `StoreMeta` via `r.meta()`, never `put` | Yes | C3 gives per-type `get`/`list`/`put`/`remove`; C2 "except where a key is named". Note: C2 has data controls raise `storeEpoch` and `MonitoringEvent` take `eventSeq`, and C3a lists `StoreMeta` among records "written in the commits that need them", so "never `put`" must still leave the store a write path for those (an obligation on FEAT-002's work, not an S2 conflict). |
| 2 missing `get` → `undefined` | Yes | Conventions "Results, not throws". |
| 3 read before write | Yes | It is C3's own rule, with "new to the writer" defined. |
| 4 FIFO queue; a read waits and sees the committed result | Yes | C3 "one queue"; C11 `read` row. Settles O-14 the same way the passages do (below). |
| 5 starting values | Yes | Not in the passages; nothing contradicts. |
| 6 store-managed fields replaced, ignored in comparison | Yes | Consistent with C3 "Nothing else writes `planRevision`, `planDigest`". The finalizer writes the plan fields through the same `StoreWriter` (C3 `finalize(w, raised)`), so the replacement must not apply to the finalizer's own writes: an implementation caution, not a conflict. |
| 7 one raise per commit, by exactly 1 | Yes | C3a says "raised" only; card stamps compare equality, so +1 per commit serves them. |
| 8 final-content comparison; creation and removal count as changes | Yes | The final-content part is also settled by C3's order ("runs `fn` … Then it compares"). |
| 9 open occurrence = `CycleState` without `closedBy`; a raise for an occurrence with no `CycleState` is skipped | Yes, with a risk | The first half is the only signal the store has (C3: no callback to the host). The skip contradicts no sentence, but for such an occurrence C3a's cycle raises (`PendingManualPayment`, `Allocation`, `PaymentAttempt`, money-changing `Decision`) are lost, so a card stamped for it would not go stale. No scenario reaches it (every occurrence has a `CycleState`). **Needs a ruling at the slice's close:** either the app guarantees a `CycleState` before any card stamps an occurrence, or the store records a revision for an occurrence without one. |
| 10 `Decision.billId`/`occurrence`; classification by `result`; `Overlay` bill only in S2; `minimumDue` guarded; `Card` raises its `billIds` | Partly | The `Decision` fields resolve a real conflict inside the handoff (C3 "every bill-scoped record names its `billId`" vs. C2's `Decision`, which names none), but they **add fields to a C2 shape**, which the handoff calls the module's binding interface; this needs the ruling the notes already plan. **The `Overlay` clause falls short of C3a's `Overlay` row** ("the occurrence of its user payment"): in S2 the store would raise the bill only. It is a deferral forced by C2 (an `Overlay` names no occurrence; O-15), not a different behavior, and no scenario writes an `Overlay`; it must be carried as an S6 obligation and named in the slice's closing ruling. The rest is consistent. |
| 11 `emailRevisions` = every expected bill plus every raised bill | Yes | |
| 12 a commit may raise an unlisted bill | Yes | The queue serializes, so no lost update. |
| 13 `what` names every moved guard once, in the order bill, generation, stamp, directory; identity alone | Yes | Identity-alone is also settled by C3 (step (2) "answers" before "then each expectation"). |
| 14 current stamp = highest stored sequence; current directory = highest stored version; 0 when none | Stamp yes; **directory with a risk** | 04 `DirectoryVersion.complete` ("startup loads the newest complete version") and 06 `activateDirectory` make the active directory the **newest complete** one. If a higher version is ever stored before it is complete, "highest stored" moves the guard before activation: a decision made under the active version would be refused, rerun under the same active version, and refused again until the rerun limit (C10 "≤ 12"). Recommend "highest stored with `complete: true`". No scenario is affected: every stored version in them is complete. |
| 15 a throw rejects `transact` with that error, commits nothing, keeps counters, stores no identity | Yes | Covers `transact` only, not `read`. |
| 16 codec result shape and codes; unknown fields refused at every depth; `encode` throws | Yes | Conventions: an invalid record given to `encode` is a programming error. |

## Findings carried from the blind review

| Blind finding | Disposition |
| --- | --- |
| G1 puts of stored records without `get` | **Input corrected.** Choice 3 and C3 make a blind put throw, so the inputs said something they did not mean. FIXTURES now states convention P1 (get, then put the changed copy) for every such put; S-12, S-13, S-14, S-15 and S-16 spell the `get`s out because their results hinge on them. S-29 op 2 is the one deliberate blind put. |
| G2 "with" relative to the fixture | **Input corrected.** FIXTURES P2: relative to the stored record. |
| G3 a `Decision` names no bill | **Reading stated: choice 10.** FIXTURES `dec-N` now carries `billId:'B1'`, `occurrence:'occ-B1-1'`. S-10 also gains op 2b so its precedence test does not rest on choice 10. |
| G4 `EmailFingerprint` with an `id` | **Input corrected** (S-28). `StoreMeta` with no `id` is right (choice 1). |
| G5 `minimumDue` in no C3a row | **Reading stated: choice 10** (S-25 op 7). |
| G6 A2 and `cycleRevision` | **Reading stated: choice 7.** |
| G7 "+1" is itself a reading | **Reading stated: choice 7** for every exact delta; that a revision rises or does not is from C3a. FIXTURES A2 now says so once for all scenarios. |
| G8 S-25 op 4 writes finalizer fields | **Corrected** (below). |
| G9 harness must prove suspension | **Input corrected** in S-13 to S-16: a `started` promise resolved by the suspended `fn`, awaited before the second operation is issued. FIFO (choice 4) is then not needed for those results. |
| G10 semantic oddities | S-05 op 4's `pc-2` now carries `generation:4` (input corrected; no pin changes). The others (S-01 R3 `payeeName`, S-23 op 3 leaving `al-2` live, S-25 op 6 with nothing to suspend) are harmless at the store layer and left. |

## Fixture literals against C2

| Literal | Result |
| --- | --- |
| `EmailAccount` `acc-1`, `acc-2`; S-01 R1, R2 | Match: every required field, optionals absent or typed as C2 gives. |
| `BillEmailBinding` `bind-1..3`; S-01 R3 | Match. `subjectPatterns[].role`, `statementLabel.meaning`, `offers.usualRange` have no declared value types (O-13); the literals are plausible. |
| `CycleState` `cs-O11..O31`; S-01 R6 | Match; key `occurrence`, no `id`. The `cycleRevision:0` a writer puts is replaced by the store (choice 6). |
| `PaymentAttempt` `pa-1..3` | Match; `revision:0` replaced by the store (choice 6). |
| `Allocation` `al-1`, `al-2`; S-12 `al-new`; S-24, S-29 allocations | Match. |
| `FreshnessStamp` `fs-1`, `fs-2` | Match 04's list plus C2's `id` (no key named). |
| `DirectoryVersion` `dv-1`, `dv-2` | Match 04's list plus `closuresAdded`, `closuresRemoved` and `id`. |
| `PageCheckpoint` `pc-1..3` | Match (`pageToken` absent). |
| `Decision` `dec-N` | **Did not name a bill** (G3). Now carries choice 10's `billId` and `occurrence`; would be unknown fields under C2's table as written. `inputs` is a placeholder: `DecisionInputs` has no field list (O-13), so the test supplies the smallest value the slice's type accepts (an input, not an expected figure). |
| S-01 R4 `Observation`, S-28 `Observation` | Match (embedded `Verdict` per C2). |
| S-01 R5, S-28 `Claim` | Match. |
| S-01 R7, S-26 `PendingManualPayment` | Match; key `operationId`, no `id`. |
| S-01 R8 `StoreMeta` | Match (no `id`, choice 1). `identitySalt` and `storeNonce` have no declared format; if the codec checks one, the test uses a value of that format (input only). |
| S-28 `ReadLogEntry`, `CompletedCheck` | Match (`clockSkewMs` as C2 spells it). |
| S-28 `EmailFingerprint` | **Carried an `id`; corrected** (key `keyedDigest`). |

New standing assumption **A5** (FIXTURES): the store accepts a new record under a literal `id` that did not
come from `newId`. Neither the handoff nor the notes say the store checks this; no expected outcome depends on
the ID text.

## Scenario by scenario

### S-01 Codec round-trip: agrees; reading stated (choice 16)
Writer and blind agree. Round-trip and the typed error are settled by C2 "Schema version 1"; the
`{ok, value}` form is choice 16. No edit.

### S-02 Unknown fields: agrees; reading stated (choice 16)
Agree. U1, U2, U6 to U8 settled by C2; U3 settled by C2 (`Verdict` is a record type); U4, U5 by choice 16
("every depth"). Added the reading-stated pin `error.code === 'unknown_field'` for U1 to U7, and
`'unknown_field'` or `'missing_field'` for U8. `path` form not pinned. Choice 16's "`encode` throws" is not
exercised by any input, so nothing is pinned for it.

### S-03 `committed` raises touched bills: agrees; reading stated (choice 11)
Agree. B3's entry in `emailRevisions` was open (O-3); now `r3` (choice 11).

### S-04 Stale bill: agrees
Agree. G1 applied through FIXTURES P1 (op 2's and op 3's `fn2`).

### S-05 Stale generation: agrees; input corrected
Agree. Op 4's `pc-2` now carries `generation:4` (G10); pins unchanged. `emailRevisions` `{}` is choice 11.

### S-06, S-07 Stale stamp, directory: agree; reading stated (choice 14)
Agree. "Current" as highest stored is choice 14; every reading gives the same result here.

### S-08 Several guards: reading stated (choice 13); input clarified
The writer required "no duplicates" and compared as a set; the blind reviewer would not pin duplicates.
Choice 13 settles both: exact arrays `['bill','generation','stamp','directory']`, `['stamp','directory']`,
`['bill']`. G1 via P1.

### S-09 `already_applied`: agrees; reading stated (choice 10)
Writer pinned B1 `r1+1` after op 1; the blind reviewer could not work it (G3). Under choice 10 the writer is
right. Ops 2 and 3 (`already_applied`, `fn` not run) are settled by C3 and do not depend on it.

### S-10 Identity with another digest: agrees; input corrected; reading stated (choice 10)
Results agree. Op 3's premise ("the bill expectation is also stale") held only if a `Decision` raises its bill
(G3). Added op 2b (B2's binding gets `consecutiveMisses:1`) and B2 to op 3's expectation, so a stale bill
expectation is certain from C3a alone. Op 3's pin (`what` exactly `['identity']`) is unchanged and settled by
C3. B1 values in ops 1, 4, 5 are choice 10.

### S-11 Identity order: agrees; reading stated (choice 10)
All nine cases settled by C3's numbered order. Case h's B1 value is choice 10 (plus choice 7).

### S-12 Throw inside `fn`: corrected; input corrected; reading stated (choices 11, 15)
Agree on all-or-nothing, rollback of `idCounters` and `id1b === id1` (settled by C3: `newId` "inside the
transaction", "nothing on any throw"). Corrections:
- Input: `fn` now `get`s `bind-2` and `cs-O11` before putting them (G1: otherwise a blind-put error ends `fn`
  before `'boom'`); `D0` includes `r.meta()` so the counter rollback is observable.
- Op 1 and op 3: the rejection value is now pinned as the thrown error (choice 15).
- Op 4: `emailRevisions` `{B1: r1+1, B2: r2}` (choice 11).
- Op 5: the writer's "everything else as `D0`" omitted B1's raise and op 4's `PaymentAttempt` counter
  advance; corrected to name both (the blind reviewer's working was right).

### S-13 Concurrent, different bills: agrees; input corrected
Agree. T2 is now issued after a `started1` signal (G9), so the order is settled by C3's one queue without the
FIFO reading.

### S-14 Concurrent, one bill: agrees; input corrected
Agree; settled by C3 (expectations checked inside the queued operation) and 06 `commitDecision` ("no write
lands between its revision check and its commit"). `started1` added (G9).

### S-15 Read during a committing transaction: agrees; input corrected
Agree with both. **O-14 is settled by the passages (a):** C3 ("every store operation, `read` included, runs
through one queue, so a read never observes a transaction in progress") and C11's `read` row ("waits in the
store queue and sees the committed result") agree; S2's test sentence is true of the uncommitted writes, which
is also choice 4's reading. `started` signal and `get`s added.

### S-16 Read during a transaction that throws: agrees; input corrected
Agree. Without `get`s, `fn` would throw a blind-put error before suspending and the scenario would test
nothing (G1); `get`s and a `started` signal added.

### S-17 Identical writes: corrected; reading stated (choice 11)
Agree on every raise. Op 5's final-content comparison is settled by C3's order (and choice 8). Corrections:
`emailRevisions` pinned under choice 11 (`{B1: r1}`, `{B1: r1, B2: r2+1}`, `{B1: r1}`); op 6 compared `D5`
with "the dump after op 4", but op 4 takes no dump: now `D5 = D0` except `bind-2.consecutiveMisses = 1` and
B2 `r2+1`.

### S-18 One occurrence only: agrees
Agree; settled by C3a `CycleState` and `PaymentAttempt` rows. G1 via P1.

### S-19 `read` never writes: pin removed; reading stated (choice 2); input clarified
Agree on everything settled (C3, MN-39, 04). Op 4: "rejects with the thrown error" **removed** as a pin; the
handoff does not say what a failing `read` rejects with and choice 15 covers `transact` only; "rejects" stays.
Op 5: the missing-ID result is `undefined` (choice 2). Input: op 1's dump now includes `r.meta()`, which the
expected "ID counters unchanged" needs.

### S-20 Sender change: agrees
Agree; settled by C3a row 1, with "open" per choice 9. The binding's `revision` is put by the writer (it is not
a store-managed field under choice 6), so the read-back of `revision:2` is the store keeping what was put.

### S-21 Pause and settings: agrees
Agree. Op 4 (resume) is settled after all, not only a reading: 06 `commitDecision` raises the bill on "any …
pause, setting change or user action on the bill", and 07 treats stop and resume checking as one setting
("Stop or resume checking a bill | Binding paused, holds end, payments stay"; `billStatus().settings` "stop or
resume checking"), which is C3a row 1's "pause".

### S-22 Other binding fields, `lastMatchedAt`: agrees; reading stated (choice 11)
Agree. Op 6's `emailRevisions` is `{B1: r1+5}` (choice 11).

### S-23 PaymentAttempt rows: agrees (ops 4, 5 settled)
Agree. The writer marked the attempt's own `revision` in ops 4 and 5 as a reading (O-16); it is settled: op 4
by C11's `markShown` row with C3's `payment_row` stamp; op 5 by C3a's table, which attaches the own-revision
raise to the main `PaymentAttempt` row only.

### S-24 Allocation rows: agrees
Agree; settled by C3a. Op 2 reads the allocation by the ID op 1 allocated (P1).

### S-25 CycleState rows: corrected; reading stated (choices 6, 10)
- **Op 4 corrected.** The writer pinned "stored `planRevision` 1, `planDigest` `'pd-1'`". C3: "Nothing else
  writes `planRevision`, `planDigest` or card stamps" than the finalizer (a no-op here, A4), so the stored plan
  fields keep their prior values (settled). Whether the commit answers `committed` (the put silently becomes an
  identical write) rather than being refused is choice 6: reading stated, `committed`. No revision moves either
  way (both reviewers agree on that).
- Op 7: `minimumDue` guarded is choice 10 (G5).
- Ops 1, 2, 3, 5, 6 settled by C3a.

### S-26 PendingManualPayment and Decision rows: reading stated (choice 10)
Ops 1 and 2 settled by C3a. Ops 3 and 4: the blind reviewer could not work the bill part (G3); under choice 10
the writer's B1 values hold. Op 4's cycle part, left unpinned by the writer, is now pinned: `occ-B1-1` +1 (the
`dec-2` fixture's `occurrence`, classified money-changing by `result:'applied'`). Op 3's `dec-1` also names
`occ-B1-1` and must not raise it, which strengthens the asks-only check. The writer's "other occurrences do not
move" is unchanged.

### S-27 EmailAccount rows: agrees; reading stated (choice 11)
Agree. "Every bill on the account" is read through the bindings' `accountId`, the only link C2 gives. Op 2
relies on P2. `emailRevisions` pinned per choice 11.

### S-28 Records that raise nothing: input corrected; reading stated (choice 11)
Agree on the raises. `EmailFingerprint` literal lost its `id` (G4). `emailRevisions` `{B1: r1}` (choice 11).

### S-29 `newId` and blind put: pin removed; reading stated (choice 7)
Ops 2 and 3 settled by C3. Op 1: the writer pinned consecutive counters (`b = a + 1`); C2 and C3 give the ID
form and a per-kind counter but not its step, and the notes state none: **pin removed**, leaving distinct,
same prefix, `b`'s counter greater than `a`'s compared as numbers (the blind reviewer's working). B1 and
`occ-B1-2` each rise by exactly 1 (choice 7; the writer had only "rose").

## The open points (INDEX O-1 to O-20)

| Point | Disposition |
| --- | --- |
| O-1 | (b) choice 5 |
| O-2 | (b) choice 7, for every revision |
| O-3 | (b) choice 11 |
| O-4 | (a) the store raises them (C3, C2 `PaymentAttempt.revision`); (b) starting values and comparison, choices 5, 6 |
| O-5 | (b) choice 9 (risk noted above) |
| O-6 | (b) choice 10 |
| O-7 | (b) choice 14 (directory risk noted above) |
| O-8 | (a) identity short-circuit, C3; (b) the rest, choice 13 |
| O-9 | (b) choice 4; no longer needed for S-13 to S-16 after the harness fix |
| O-10 | (b) for `transact`, choice 15; (c) for `read` (S-19 pin removed) |
| O-11 | (a) `decode` returns, C2 and Conventions; (b) shape, codes, depth, `encode` throwing, choice 16 |
| O-12 | (b) API, missing `get`, keyed records, choices 1 and 2; (c) `RecordKind` spellings and `idCounters` keys (tests take them from the slice's type: an input, not an expected figure) |
| O-13 | (c) undeclared types stay placeholders; `DecisionInputs` has no field list |
| O-14 | (a) C3 and C11 |
| O-15 | (b) choice 10 defers it; flagged as short of C3a; no scenario writes an `Overlay` |
| O-16 | (a) both `firstShownAt` and evidence stripping; (c) "allocated to" after reverse, suspend or merge (not asserted) |
| O-17 | (b) choice 12 |
| O-18 | (c) not asserted |
| O-19 | (a) in place is what the scenario's own put does; resume, C3a with 06 and 07 |
| O-20 | (a) final-content comparison, C3's order; (c) constructor details are harness, not outcomes |

## Edits made to the writer's files

| File | Edit |
| --- | --- |
| `FIXTURES.md` | Standing assumptions mapped to choices 5, 6, 7; new A5; new conventions P1 to P4; `dec-N` gains `billId:'B1'`, `occurrence:'occ-B1-1'` with the choice-10 note |
| `INDEX.md` | S-08 row wording; pointer to this file |
| `S-02.md` | Reading-stated error codes (choice 16) |
| `S-03.md` | B3 entry and `res2.emailRevisions` (choice 11) |
| `S-05.inputs.md` | Op 4 `pc-2` with `generation:4` |
| `S-08.inputs.md`, `S-08.md` | Exact `what` arrays (choice 13); P1 |
| `S-09.md` | Choice-10 note on op 1 |
| `S-10.inputs.md`, `S-10.md` | Op 0 reads `r2`; new op 2b; B2 added to op 3's expectation; choice-10 notes; op 5 reads B2 |
| `S-11.md` | Case h choice-10 note |
| `S-12.inputs.md`, `S-12.md` | `get`s in op 1; `D0` includes `r.meta()`; rejection value (choice 15); op 4 `emailRevisions`; op 5 corrected |
| `S-13.inputs.md`, `S-13.md` | `started1` signal, `get`s; FIFO note |
| `S-14.inputs.md` | `started1` signal, `get`s |
| `S-15.inputs.md`, `S-15.md` | `started` signal, `get`s; O-14 settled; T's result |
| `S-16.inputs.md` | `started` signal, `get`s |
| `S-17.md` | `emailRevisions` (choice 11); op 5 citation; op 6 corrected |
| `S-19.inputs.md`, `S-19.md` | Dump includes `r.meta()`; op 4 pin removed; op 5 `undefined` (choice 2) |
| `S-21.md` | Op 4 settled (06, 07) |
| `S-22.md` | Op 6 `emailRevisions` (choice 11) |
| `S-23.md` | Ops 4, 5 own revision settled |
| `S-25.md` | Op 4 corrected; op 7 choice 10 |
| `S-26.inputs.md`, `S-26.md` | Decisions carry `billId`/`occurrence`; op 4 cycle pinned (choice 10) |
| `S-27.md` | `emailRevisions` (choice 11) |
| `S-28.inputs.md`, `S-28.md` | `EmailFingerprint` without `id`; `emailRevisions` (choice 11) |
| `S-29.md` | Op 1 consecutive pin removed; exact raises (choice 7) |

## Final expected outcomes that changed

| Scenario, op | Before | Final | Basis |
| --- | --- | --- | --- |
| S-02 U1–U7 | typed error | typed error with `code: 'unknown_field'` | choice 16 |
| S-02 U8 | typed error | `code` `'unknown_field'` or `'missing_field'` | choice 16 |
| S-03 op 1 | B3 if listed = `r3` | `emailRevisions` `{B1: r1+1, B2: r2+1, B3: r3}` | choice 11 |
| S-03 op 2 | `B1: r1+2` | `{B1: r1+2, B2: r2+1, B3: r3}` | choice 11 |
| S-08 (a) | set {bill, generation, stamp, directory} | `['bill','generation','stamp','directory']` | choice 13 |
| S-08 (b) | set {stamp, directory} | `['stamp','directory']` | choice 13 |
| S-08 (c) | set {bill} | `['bill']` | choice 13 |
| S-10 op 2b (new) | — | `committed`; B2 `r2+1` | C3a |
| S-10 op 5 | — | adds B2 = `r2+1` | C3a |
| S-12 ops 1, 3 | rejects (value open) | rejects with the thrown error / rejection reason | choice 15 |
| S-12 op 4 | B1 `r1+1`, B2 `r2` | `emailRevisions` `{B1: r1+1, B2: r2}` | choice 11 |
| S-12 op 5 | everything else as `D0` | as `D0` except `pa-3`, `dec-5`, B1 `r1+1`, `idCounters.PaymentAttempt` advanced | C3 (correction) |
| S-15 T | `committed` | `{B1: r1+1, B2: r2+1}` | choice 11 |
| S-17 ops 1, 5 | empty or `{B1: r1}` | `{B1: r1}` | choice 11 |
| S-17 op 3 | B1 absent or `r1` | `{B1: r1, B2: r2+1}` | choice 11 |
| S-17 op 6 | `D5` = dump after op 4 | `D5` = `D0` except `bind-2` misses 1, B2 `r2+1` | correction |
| S-19 op 4 | rejects with the thrown error | rejects (value not pinned) | pin removed |
| S-19 op 5 | absent value | `undefined` | choice 2 |
| S-22 op 6 | no raised B1 | `{B1: r1+5}` | choice 11 |
| S-25 op 4 | stored `planRevision` 1, `planDigest` `'pd-1'` | `committed`; plan fields unchanged (`0`, `''`) | C3 (correction) + choice 6 |
| S-26 op 4 | cycle not pinned | `occ-B1-1` +1 (total +3) | choice 10 |
| S-27 ops 1–3 | names B1 and B2 | `{B1: r1+1, B2: r2+1}`, `{}`, `{B3: r3+1}` | choice 11 |
| S-28 op 1 | empty or `{B1: r1}` | `{B1: r1}` | choice 11 |
| S-29 op 1 | `b = a + 1`; B1 and `occ-B1-2` "rose" | `b > a` (step not pinned); B1 `r1+1`, `occ-B1-2` +1 | pin removed; choice 7 |

## For the coordinator

1. Rule on choice 10 at the slice's close: it adds `billId` and `occurrence` to C2's `Decision` (a change to
   a binding shape), and its `Overlay` clause leaves C3a's `Overlay` cycle raise to S6; record that as an S6
   obligation. S-09 to S-12 and S-26 rest on it.
2. Rule on choice 14's directory guard: "highest stored" should be "highest stored with `complete: true`"
   (04, 06), or the ruling should say why an incomplete version is never stored.
3. Rule on choice 9's skip for an occurrence with no `CycleState`.
4. S2's Tests ask for codec round-trip and rejection "for every record"; S-01 and S-02 cover eight kinds. The
   build's own tests must cover the rest (`Decision` once choice 10 gives it a shape, `Card`, and the others);
   `DecisionInputs` still has no field list.
5. Nothing here needs the product owner: every open item is a store-contract detail the coordinator can rule
   under the mandate.
