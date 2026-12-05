# FEAT-001 stage design, revision 4: plan review (cycle 3, plan-review-ultimate)

- **Target:** `items/FEAT-001/design/DESIGN.md`, revision 4, sha256 `ed9332668deb8ba6e1ef244a1563dbc0cc0924363731fe544174de7bc6574d61`.
- **Grounded in:** the v2.13 specs (`context/specs/BillTap-Email-Payment-Detection/`), `AUTHORITY.md`, `context/SCOPE.md`,
  `context/HOST-REFERENCE.md`, `decisions/DECISIONS.md` (D-001, D-002) and BillTap at the pinned `e7a512b` (read-only).
  I did not open the D-003 paths.
- **Not read:** the dispatch allowed only `DESIGN.md` in the design folder, so I did not read `04_DECISIONS.md`. Where a finding
  depends on something `DESIGN.md` doesn't state, the finding says so.
- **Labels:** **Verified** means I read it at the cited path. **Inferred** means a causal chain I reasoned out but didn't run.
  **Externally supported** means a primary source outside the repo.

## Verdict

**Good with targeted amendments.** The direction holds. The pure engine proposes changes, and one store transaction checks
identity and expectations before writing. The host's `guardedCommit` sits outside the store, and nothing calls back in.
Two exhaustive tables (C3a revisions, C4a time) govern revisions and time. Ports, fakes and contract suites let FEAT-002
build against frozen seams, and the slice order proves exercises 20 to 22 before the SQLite store.

The design has one blocking problem. C3a puts the plan-revision raise and card stamping after the commit, outside its
atomicity. C3's port gives that step no way back inside the transaction. Settle the port shape before S2 builds it,
because S2 freezes it. The five medium findings tighten contracts at the same seams: card staleness, commit identity,
lock order, displacement and one resume row. Each has a bounded amendment, and none changes the architecture.

## Vision and architecture read

FEAT-001 is the foundation stage under D-001. It designs every inter-component contract for the whole module and builds
these parts:

- the record model and the E/K store
- the pure engine
- the store commit, on memory and SQLite stores
- the application layer that exercises 20, 21 and 22 need
- the test kit: fake host, fake mailbox, testbed and contract suites

FEAT-002 builds detection, the connector, the verifier, the directory, the scheduler and the mail-dependent API. BillTap
stays read-only, and each missing host capability becomes an obligation (H-01 to H-17).

The load-bearing seams are:

- **C3 `transact`:** checks identity, then expectations, then writes and raises revisions.
- **C3a:** sets which revisions each write raises.
- **C5:** `guardedCommit` takes BillTap's locks first and runs the store commit inside them.
- **C7:** `act` uses card tokens with stale detection, and `reminderPlans` carries revisions.
- **C11:** the interleaving matrix.

Scope fidelity against D-001 and SCOPE.md's "First design work" is satisfied: S1–S9 cover the named foundation, and the
toolchain, validation commands and handback format are chosen. The scenario catalog file is placed in FEAT-002 under DD-10,
consistent with D-001.

## Material findings

### 1. High: plan revisions and card stamps are written after the commit, outside its atomicity

`severity: blocking` · `verdict-class: minor-local` · `area: C3 EmailStore port / C3a commit wrapper (S2, S6)`

- **Evidence (Verified in the design):**
  - The C3a wrapper acts "after each commit". It recomputes plans, raises `planRevision`, "then stamps any card written in
    the commit with the post-commit `cycleRevision` values" (`DESIGN.md:297-301`).
  - C3 has the store raise the C3a revisions after `fn` returns and commit at once (`DESIGN.md:288-291`). `fn` has no view
    of those raises, and `TransactResult.committed` returns only `emailRevisions` (`DESIGN.md:267`).
  - `planRevision` has a second writer: C4's `plan_changed` effect "raises `CycleState.planRevision`" (`DESIGN.md:376`),
    while DD-23 says the wrapper owns it (`DESIGN.md:144`).
  - C11's Undo row assumes the opposite. Its crash column reads "Undo committed; plan revision raised" (`DESIGN.md:564`).
- **Spec:** 03 "All or nothing" says the decision, payment attempt, allocations, cycle revision and queued follow-up commit
  together (03 "Applying a decision"). Exercise 22 checks exactly the case where an older plan must lose (07 "Acceptance",
  row 22).
- **What remains sound:**
  - Revisioned plans with the reference engine dropping older ones (DD-14).
  - C3a raises owned by the store.
  - Cards stamped with post-commit values, which is the right goal: a card must be current when it is written.
- **Impact (Inferred):** C3 offers only one route to post-commit values: a second step after the commit. A queued read or
  `act` can run between the two steps, and a crash can stop the second one.
  - **Plans:** the occurrence's plan has changed but `planRevision` hasn't. `reminderPlans` returns the new plan at the old
    revision, so an older "paid" plan held at the same revision ties with the restored reminder. That is the failure
    exercise 22 and SEQ-23 exist to rule out. After a crash, the tie lasts until the next commit on that occurrence.
  - **Cards:** a card written by the commit carries pre-commit cycle revisions, so `act` answers `stale: cycle_changed`
    although nothing moved. The Ask is stale from the moment it is written.
  - **The alternative fails too:** if the wrapper predicts the raises inside `fn`, C3a's rule exists twice (store and
    wrapper), and only the store's copy is under `describeEmailStore`.
  - **Tests won't catch it:** no test injects a fault between the two steps.

  ```text
  as written                               amended
  transact ─┬─ fn: record writes           transact ─┬─ fn: record writes
            ├─ store: raise C3a                      ├─ store: raise C3a
            └─ COMMIT                                ├─ finalize(raised): plans, planRevision, cards
  wrapper ──┬─ learn which revisions rose            └─ COMMIT   (all or nothing)
            ├─ recompute plans
            ├─ raise planRevision   <- a queued read, act or crash lands here
            └─ stamp cards
  ```

- **Helpful amendment:** give the step one owner and one transaction.
  - Extend C3 so that, after `fn` and after the store computes the C3a raises, the store runs a `finalize(w, raised)` step
    inside the same transaction. `raised` holds the emailRevisions and cycleRevisions that rose. `finalize` may await only
    the driver.
  - The commit wrapper uses `finalize` for four things: recompute plans from store state and the facts the decision
    captured (with no host call), write `planRevision`/`planDigest`, stamp cards, and supersede cards per finding 2.
  - Return the raised cycle revisions in `committed`.
  - Remove C4's `plan_changed` effect, or make it a hint the wrapper ignores, so `planRevision` has one writer.
- **Developer handoff:**
  - **S2:** `describeEmailStore` gains two cases. An injected throw in `finalize` commits nothing (no record, no revision).
    `finalize` receives exactly the raises the store made, so an identical write gives none.
  - **S6:** after every commit in `[EX-22]` and SEQ-23, no read in any later queue slot returns a changed plan at an
    unchanged revision. Every card written by a commit is actionable on the next `act`.

### 2. Medium: a card whose cycle revision moves has no successor, and binding bookkeeping moves it

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C2 Card, C3a binding row, C7 act stale result (S6)`

- **Evidence (Verified in the design):**
  - Cards carry stamped `cycleRevisions` (`DESIGN.md:225`).
  - C3a raises every open occurrence's `cycleRevision` on any `BillEmailBinding` field except `lastMatchedAt`
    (`DESIGN.md:305`). That includes `offers`, `consecutiveMisses`, `statementSeen`, `probation`, `confirmedAt` and
    `positionCandidates`.
  - Stamping covers only "any card written in the commit" (`DESIGN.md:300-301`).
  - C7 says only that `stale.reason` is 07's three (`DESIGN.md:485`). Nothing produces the `current: Card | null` that 07
    returns with `stale` (07:242, 07:252).
- **Spec (Verified):** the Experience doc treats a card as out of date "because the user or a newer email already settled
  it", and opens it with "Already updated." (01 rule 7; 01's wording table).
- **What remains sound:**
  - Cycle revisions as the stale guard.
  - "A new question never stales another card" (`DESIGN.md:315`).
  - The S6 test that an unrelated commit on another cycle leaves an open Ask actionable.
- **Impact (Inferred):** two ordinary binding writes trigger this. Confirming a usual-range Ask writes `offers` (the CYC-02
  and exercise 8 path), and exercise 20's statement flips `statementSeen`. Either write raises the cycle revision of every
  open occurrence on the bill, so every open card on the bill goes stale although nothing settled it.
  - The user taps a card and sees "Already updated."
  - The only card the store holds for that still-open decision is the same stale token, so the Ask can't be answered until
    some later re-decision rewrites it.
  - For fields outside the DecisionInputs digest (`offers`, `consecutiveMisses`, `confirmedAt`), DD-26 never re-decides
    (`DESIGN.md:240-246`, `:381-384`), so the card stays stuck.
  - The S6 "stays actionable" test doesn't cover binding side-effects.
- **Helpful amendment:**
  - **(a) Narrow C3a's binding row.** Only fields that change what an open card's action would do raise `cycleRevision`:
    revision or sender, status or pause, `autoLevel`, `assumeAutopay`, `rangeIsWholeBill`, and any others the designer
    confirms. Bookkeeping fields raise `emailRevision` only.
  - **(b) Add a successor rule.** When a commit raises an occurrence's `cycleRevision`, each open card on it whose decision
    is still current is superseded in the same commit. The new card gets a new token and fresh stamps, and the old card
    becomes `stale` with a link to its successor. `act` on the old token returns the successor as `current`. This needs
    finding 1's in-transaction step.
- **Developer handoff (S6):**
  - Confirming a usual-range Ask leaves another open Ask on the same bill actionable.
  - A money change on a cycle stales its other open card, and `act` returns a different, actionable token as `current`.
  - Acting on that token applies.

### 3. Medium: the commit identity and the ID space are not pinned at the store seam

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C3 CommitIdentity, C2 StoreMeta, DD-12 (S2, S6; FEAT-002 data controls)`

- **Evidence (Verified in the design):**
  - `transact` answers `already_applied` only on the same decision ID and digest. The same ID with another digest answers
    `email_changed: ['identity']`, which reruns (`DESIGN.md:265-269`, `:287-288`).
  - `DESIGN.md` states neither what a decision ID is derived from nor what `contentDigest` covers. The DD-12 row gives only
    a title (`DESIGN.md:133`).
  - Clock values sit next to the digest: DecisionInputs holds the device instant and the AnchoredInstant
    (`DESIGN.md:242-243`), and Decision has `decidedAt` (`DESIGN.md:224`).
  - C11 rows 1–2 rest on this identity check, and so does SEQ-29 (`DESIGN.md:560-561`).
  - `transact` takes one `CommitIdentity`, but an email's claims commit several decisions together (`DESIGN.md:368-370`).
  - `StoreMeta` (schemaVersion, installationId, idCounters) is labelled **E** (`DESIGN.md:238`). FEAT-002's data controls
    work "over the E/K split" (`DESIGN.md:550`), and 04's erasure list names no store bookkeeping (04 "Disconnect").
  - `installationId` has no source. `npm run check` bans ambient randomness in `src/` (`DESIGN.md:81-83`), and
    `createEmailPayments` takes no ID or random-source dependency (`DESIGN.md:469-471`).
- **What remains sound:**
  - Identity is checked before expectations.
  - Records a decision creates take IDs derived from the decision.
  - Counters are allocated inside the transaction.
- **Impact (Inferred):**
  - **Identity:** if the digest covers any clock reading or the calling surface, two concurrent `act(record)` calls on one
    token compute different digests (exercise 2, SEQ-29). Both read before either commits, so the second gets `identity`.
    It reruns, computes the same ID with a new digest, and repeats until the 12-rerun limit fails it, instead of answering
    `already_applied`.
  - **ID space:** if FEAT-002's Disconnect erases StoreMeta along with the rest of E, the schema version and counters are
    lost. K still holds records whose IDs came from that space. A derived ID that recurs after reconnect then trips
    "`put` of an already stored ID throws" (`DESIGN.md:292-293`).
- **Helpful amendment:** put the rule in C3. If `04_DECISIONS.md` DD-12 already has it, copy it there, because implementers
  build from this file. State these items:
  - **Decision ID inputs per subject kind.** For example: a claim uses the account, provider message ID, claim index and
    decision revision; an `act` uses the card token and action kind; a cycle decision uses the occurrence, the prompt and the
    cycle revision that raised it.
  - **Digest scope.** `contentDigest` covers the semantic content (outcome, rule, owner, changes, effects, cards). It
    excludes `decidedAt`, the device and anchored instants, and the calling surface.
  - **Multi-decision commits.** Say what `CommitIdentity` names when one commit carries several decisions.
  - **StoreMeta.** Move it out of E. It is store bookkeeping that no data control erases, and its counters never reset.
  - **installationId.** Say where it comes from: a `createEmailPayments` dependency, or derived from `SecretStore`.
- **Developer handoff:**
  - **S2 store suite:** the same ID and digest computed at two clock instants answers `already_applied`.
  - **S6:** two `act(record)` calls on one token at different instants, interleaved so both read before either commits,
    record one payment, and the second answers `already_applied`.
  - **E-erasure test:** a test that removes every E record and then decides new evidence gets no ID collision with kept
    records, and the store reopens at schema version 1.

### 4. Medium: the no-host-call rule covers `transact` but not `read`

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C3/C5 lock order (S2, S6; H-04)`

- **Evidence:**
  - **Verified in the design:** only `transact`'s `fn` may await nothing but the driver (`DESIGN.md:288-289`). `read` runs
    in the same single queue (`DESIGN.md:272`, `:285-286`). `guardedCommit` holds BillTap's global writer lock while the
    store queue runs the commit (`DESIGN.md:775-777`).
  - **Verified in code:** `withBindingWriter` takes an account-wide writer lease and one topology mutex
    (`src/services-v2/services/billDebtWriteAuthority.ts:29-55`). BillTap's transactions run through one scoped queue, and
    "an owner callback must never invoke another owner" (`src/database/awaitedTransactionOwner.ts:43-47`).
- **What remains sound:** BillTap's locks come first, then the store queue, and commits stay short.
- **Impact (Inferred):** app code can await `listOccurrences` inside a `store.read` callback, which holds the email-store
  queue while it waits on BillTap. Meanwhile a concurrent `guardedCommit` holds BillTap's lease and waits for the
  email-store queue. If the adapter also keeps its fingerprint transaction open across `commit`, it holds BillTap's
  transaction queue as well. The two then wait on each other, and every money write stops.
  - The fake host never blocks reads, so S6 can't show this.
  - It would first appear in Phase 2, on the device.
- **Helpful amendment:** C3 states that no callback the store runs (`read`, `transact`, or `finalize` from finding 1) awaits
  the host or any port. The lock order is BillTap first, then the email store, and never the reverse.
- **Developer handoff:**
  - Add a fake-host option under which `holdLocks` also blocks `listOccurrences`, to model the real adapter.
  - In S6, a `reevaluate` running beside a held `guardedCommit` completes once the locks are released.

### 5. Medium: displacement reads a deleted or cancelled bill as a re-keyed one

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C4 displace (DD-09), CycleState.lastListedAt, placement of 07's delete/cancel rule (S3, S6)`

- **Evidence (Verified in the design and spec):**
  - `displace` marks every occurrence due on or after today that holds email state and is missing from a covering watch
    read. It proposes one picker card per suspended payment, over the bill's open occurrences (`DESIGN.md:411-418`,
    `:492-493`). Its input carries `HostBill.status`, but no rule reads it.
  - 07 has `listOccurrences` report a deleted or cancelled bill "by status, so the module can erase its binding"
    (`07:333`). Its data controls erase that bill's binding and evidence (`07:474`; 03 "Bill edits").
  - The design places Disconnect and Delete email data (C8, `DESIGN.md:516-522`) but not this rule.
  - The fake host has `deleteBill` (`DESIGN.md:528`), and no S3 or S6 test covers what the module does next.
  - `CycleState.lastListedAt` is written "from each watch read" (`DESIGN.md:233`). S6 requires that "a `reevaluate` with
    nothing changed writes nothing" (`DESIGN.md:705-706`).
- **What remains sound:**
  - Displacement only suspends and asks.
  - An occurrence merely outside the window is never displaced.
  - Suspension ends only by the user's answer or by lineage.
- **Impact (Inferred):**
  - **Deleted bills:** the user deletes a bill that has an email-closed or early-paid occurrence due after today. On the
    next `reevaluate`, its occurrences are missing, so allocations are suspended and a picker card appears that offers no
    occurrence. `needsPlacing` rows then point at a bill that no longer exists. BillTap's soft cancel does the same.
  - **`lastListedAt`:** either every `reevaluate` writes it, breaking 04's "a step that changes nothing writes nothing", or
    the S6 test fails.
- **Helpful amendment:**
  - Displacement and the cycle-level decisions consider only bills the watch read reports active. A paused bill keeps its
    listed occurrences, so it counts here too (H-07).
  - A bill reported deleted or cancelled goes to 07's deletion rule. Place that rule in C8 as FEAT-002's data-controls
    work. In FEAT-001, suppress displacement, cards and cycle decisions for such a bill.
  - Write `lastListedAt` only when the listed `dueDate` changes, or drop it if DD-09 doesn't need it.
- **Developer handoff:**
  - **S3:** a displacement case with a deleted bill produces no suspension and no card.
  - **S6:** `deleteBill` after an email close, then `reevaluate`, suspends and asks nothing. A no-change `reevaluate` that
    runs a real watch read writes nothing.

### 6. Medium: the C11 resume row lets a pending "Yes, I paid" apply on top of a partial hand payment

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C11 resume row; C5 recordUserPayment; fake host (S5) and S6`

- **Evidence:**
  - **Verified in the design:** the C11 row says the host answers "`already_paid` (or `applied` when BillTap still owes)"
    (`DESIGN.md:568`). DD-21's `expectedOccurrenceFingerprint` exists to catch this change (`DESIGN.md:435`).
  - **Verified in code:** BillTap's begin returns `terminal` only when the occurrence is paid or the bill is inactive
    (`src/services-v2/services/billPaymentLifecycle.ts:130`, `:137`, `:375-382`). Otherwise a changed fingerprint makes it
    refuse with `payment_source_changed` (`:145-146`). The display fingerprint covers the paid amount and date
    (`src/domain/bills/paymentAttempt.ts:297-322`).
- **What remains sound:**
  - The pending payment stores the fingerprint (DD-21).
  - H-05 requires looking the request up by `operationId` first.
  - A refusal keeps the card actionable.
- **Impact:** suppose the user taps "Yes, I paid" and then also records part of the payment by hand before the resume.
  - **Fake host:** if built to this row, the fake applies the full pending amount on top of the hand payment, so BillTap
    holds the user's one payment twice (MN-52, MN-65). S6 would pass that behavior.
  - **Real adapter:** it refuses instead, so the fake and the real host disagree on a money path.
  - **Detection:** the shared suite won't run against the real adapter until Phase 2.
- **Helpful amendment:** the C11 row should read: "`already_paid` when BillTap owes nothing; otherwise
  `refused: bill_changed`, because the stored fingerprint no longer matches; never `applied`."
- **Developer handoff:**
  - **`describeBillTapEmailHost`:** `recordUserPayment` with a fingerprint taken before a partial `payByHand` answers
    `refused: bill_changed`. Taken before a full `payByHand`, it answers `already_paid`.
  - **S6:** a pending `i_paid`, then a partial hand payment, then `resume`. The card shows the reason and stays actionable,
    and BillTap holds one payment.

## Dependency readiness

- **BillTap payment lifecycle (P-2):** it's the right owner for `recordUserPayment`.
  - Replay by request ID exists (`billPaymentLifecycle.ts:110-113`). It runs only after the account-generation check
    (`:108-109`), and it compares a digest of the whole request, including the debt-inclusion balance revision
    (`paymentAttempt.ts:227-231`).
  - So a resume request rebuilt from current BillTap state after a successful first call answers
    `payment_request_conflict`.
  - That makes H-05's "look up by `operationId` first" required, not optional. Keep it as a required host-suite case
    (Verified in code).
- **Lock primitives (P-3):** `withBindingWriter` is account-wide, and `keyedMutex` isn't reentrant
  (`src/utils/keyedMutex.ts:13-38`). This matches the Risk Checkpoint, and it is the basis of finding 4 (Verified in code).
- **Toolchain (P-5, P-8):** BillTap's lockfile pins TypeScript 5.8.3 and better-sqlite3 11.10.0, the versions the design
  picks (Verified in code).
- **Intl zones (P-6):** BillTap's payment schema validates zones with `Intl.DateTimeFormat`
  (`paymentAttempt.ts`, `timeZone` refine). Checking `ZoneCalendar` on Hermes stays as H-10 (Verified in code).
- **Banking calendar (DD-05):** the observance rule matches the Federal Reserve's
  [Holidays Observed (K.8)](https://www.federalreserve.gov/aboutthefed/k8.htm) (Externally supported). For a Saturday
  holiday, Reserve Banks stay open the Friday before, and only the Board closes. A Sunday holiday closes the following
  Monday.
  - S1's hand-worked list should include July 3, 2026 and December 24, 2027 as banking days.
  - It should include July 5, 2027 as closed.

## Final plan assistance

**Must, before S2 freezes C3:**
1. Add the in-transaction `finalize` step, return the raised cycle revisions, and give `planRevision` one owner
   (finding 1).
2. Pin the decision-ID inputs, the `contentDigest` scope and the multi-decision identity. Move StoreMeta out of E, and say
   where `installationId` comes from (finding 3).
3. Extend the no-port-call rule to every store callback (finding 4).

**Must, before S6:**
4. Narrow C3a's binding row, and add the card successor rule (finding 2).
5. Gate displacement on bill status, place 07's delete/cancel rule, and set the `lastListedAt` write rule (finding 5).
6. Correct the C11 resume row, and add the host-suite cases (finding 6).

**Should:** update C11's Undo and resume rows so they describe the amended mechanisms. Reviewers and S6's interleaving tests
read those rows as the oracle.

## Proof and coverage

- **S2 (`describeEmailStore`):**
  - A throw in `finalize` commits nothing.
  - `finalize` receives exactly the raises the store made.
  - The same ID and digest at two clock instants answers `already_applied`.
- **S3:** displacement with a deleted bill produces no suspension and no card.
- **S5 (`describeBillTapEmailHost`):**
  - A partial hand payment before the resume answers `refused: bill_changed`.
  - A full hand payment answers `already_paid`.
  - A repeat after a successful first call returns the replay, even after BillTap's state changed. This proves the
    look-up-first rule.
- **S6:**
  - **Exercise 22 and SEQ-23:** no read ever sees a changed plan at an unchanged revision.
  - **Card currency:** cards written by a commit are actionable.
  - **Bookkeeping writes:** a binding bookkeeping write leaves other open Asks actionable.
  - **Stale cards:** `act` on a stale card returns an actionable successor.
  - **Concurrent `act`:** two concurrent `act(record)` calls on one token give one payment and `already_applied`.
  - **Lock order:** `reevaluate` beside a held `guardedCommit` completes, with `holdLocks` also blocking reads.
  - **Deleted bill:** `deleteBill` then `reevaluate` suspends and asks nothing.
  - **No-change `reevaluate`:** with a watch read, it writes nothing.
  - **Resume after a partial hand payment:** one payment in BillTap, and the card stays actionable.

## Open decisions and residual risk

- **Statement rule conflict:** 03 rule 7 makes a verified, single-owner statement claim a Statement, while the Statement
  row requires "no past-due amount, or $0.00" (03:54, 03:63). Exercise 20's past-due statement hits this case.
  - The S3 enumerator will report it, and the After-S3 Risk Checkpoint already routes such a case to a recorded decision.
  - S3's ship criterion says "zero combinations whose first-match outcome violates the 03 oracle". Make it read "zero not
    covered by a recorded decision", so the checkpoint and the criterion agree.
- **Disconnect and decision IDs:** schema 1 types the decision references on K records as non-nullable
  (`Overlay.decisionId`, `CycleState.*.decisionId`, `PendingManualPayment.decisionId`; `DESIGN.md:221-233`).
  - The accepted Disconnect residual says kept references must end "valid or null" (`DESIGN.md:814`), so as written it
    implies a schema-2 migration in FEAT-002.
  - Making those references nullable now is cheaper. Leaving them as they are is acceptable if the residual's flip cost
    says so.
- **`setBillSettings` scope:** Non-goals lists it as mail-dependent (`DESIGN.md:63`), while C7 and S6 build and test it
  (`DESIGN.md:473`, `:703`). Follow C7 and fix the Non-goals line.
- **Stub return types:** the "`refused: not_available`" stubs answer with a variant that 07's `ConnectResult`,
  `BindResult` and `void` returns don't have. Settle the stub shape when C7 is coded, because those signatures are
  "frozen as 07 gives them" (`DESIGN.md:64-65`).

Overall verdict-class: **minor-local**. One blocking finding (1), five contract-tightening (2 to 6).
