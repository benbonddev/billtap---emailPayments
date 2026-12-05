# Plan review: FEAT-001 stage design, cycle 2 (plan-review-ultimate)

Target: `items/FEAT-001/design/DESIGN.md` revision 3, sha256 `0454c782223c20b2030a15c8f441ffa5eba6569b6fdc418f7b0fab69ef2b0d20`, commit `4ce3e93`.
Ground: the v2.13 specs in `context/specs/BillTap-Email-Payment-Detection/`; `AUTHORITY.md`, `context/SCOPE.md`,
`context/HOST-REFERENCE.md`; `decisions/DECISIONS.md` D-001 to D-003 (D-003 as recorded on `main`); BillTap at the
pinned `e7a512b` (read-only; the D-003 paths were not opened). Nothing is built yet, so every point below concerns
**specified** behavior. None of them claims anything is **built** or **available**.

## Verdict

**Good with targeted amendments.** The architecture holds. It has a pure engine, an evidence store and kept
ledger committed through one guarded transaction, ports only for outside capabilities, a fenced test kit, and host
obligations kept apart from what BillTap does today. The slice order proves exercises 20, 21 and 22 on the
production decision, store and app code, which serves D-001. Three seam rules need fixing before S2 and S3 freeze
them. The first is the time rule's behavior with no anchor, together with the re-decision trigger. The second is the
revision and staleness rules. The third is the displacement rule's missing input. One default amount (DD-25) also
overstates a payment, and the proof plan skips type-checking between S1 and the final verification. Every fix is a
bounded amendment, and none changes the direction.

## Vision and Architecture Read

- **Goal.** Under D-001, design the whole module's contracts and build the foundation: records with the E and K
  split, the engine, the email-store commit, the app layer, the fakes, the testbed and the contract suites. Prove the
  module portions of exercises 20, 21 and 22. Detection, mail, the verifier, the directory, the scheduler and the
  mail-dependent API belong to FEAT-002, against the seams frozen here. BillTap stays read-only (AUTHORITY, SCOPE).
- **Load-bearing choices that are sound and should be kept:**
  - The decision engine has no I/O, and `OUTCOME_RULES` is the single ordered table.
  - The S3 enumerator is checked against an independent oracle written from 03's text, never from the code.
  - The store checks identity before expectations, so a repeat answers `already_applied` even after its own commit
    moved the revisions (C3).
  - Nothing inside `guardedCommit`'s callback may call back into the host (P-3, verified below).
  - DD-21 keeps every field a resume needs, so a repeated call is byte-identical.
  - DD-26 makes `resume` awaitable.
  - The banking calendar is computed from the Federal Reserve rules, with the directory's corrections applied on
    top. 02:59 states this explicitly. The Saturday and Sunday observance rule is the Fed's published one.
  - Every decision stores the calendar version and the deadlines it computed.
  - The C10 seam census and the C11 interleaving matrix are filled in and mostly closed.
- **Boundaries respected:**
  - D-003: the design does not use the prior BillTap code, and H-16 keeps the handback off its path.
  - Each host gap is written as an obligation with evidence (H-01 to H-17).
  - FEAT-002's ports are frozen and may be extended only by a ruling.

## Material Findings

### 1. A re-decision with no anchor ends template holds and supersedes open decisions on every call

`severity: blocking (High)` · `verdict-class: minor-local` · `area: C4 time rule (DD-15), C7 reevaluate/resume; slices S4, S6`

- **Evidence (verified, design and specs):**
  - DD-15 lists "a stamp counting as fresh" among the transitions that "fire only with
    `anchored.source === 'google_date'`" (`DESIGN.md:345-351`).
  - S4 requires that "with `source: 'none'` no hold or settlement ends and nothing is assumed". Its test also drives
    `reevaluate` with no anchor (`DESIGN.md:599-601`).
  - A Pending payment needs "a fresh stamp on a directory-template binding" (`03:61`), and with an older stamp
    "Pending becomes Notice" (`03:75`).
  - `reevaluate` re-decides "claims whose inputs moved", and `resume()` does the same for every bound bill
    (`DESIGN.md:419-423`).
  - `reevaluate` is "decisions only, no mail" (`07:94`), and the deps of `createEmailPayments` carry no anchor source
    (`DESIGN.md:415-418`). So these entry points always run with `source: 'none'`.
  - `DecisionInputs` includes "the device instant and the `AnchoredInstant`" (`DESIGN.md:240-241`), and DD-12 makes
    a content digest over the decision.
  - H-17 requires `resume()` at every cold start (`DESIGN.md:734`).
  - The specs require that "A step that changes nothing writes nothing" (`04:228`; SYNC-18, `05:312`).
- **Status:** the contradiction and the unanchored entry points are verified in the design text. The consequences
  below are inferred.
- **What remains sound:**
  - Anchoring deadline transitions (MN-47, SYNC-29).
  - Never gating event-driven transitions (MN-25).
  - Using the device instant for question deadlines.
  - Re-deciding a carried-forward Pending claim, which 03 requires (`03:134`).
- **Impact:**
  1. **Template holds end.** Re-deciding a template-binding Pending with no anchor finds the stamp "not fresh", so
     the claim becomes a Notice and its hold ends. That is the very case S4's own `source: 'none'` test forbids. A
     cold start (H-17) or a BillTap payment event (H-12, `reevaluate`) would end template holds until the next
     anchored check restored them. The result is reminder flapping, a reminder to a user whose autopay is scheduled
     (Goal 2), and a `planRevision` bump each time.
  2. **Open decisions churn.** "Inputs moved" has no stated test. Because the inputs include the clock, every
     re-decision differs, and a literal reading supersedes every current decision on every `reevaluate` or `resume`.
     Open cards then answer `stale: decision_changed` (`07:252`). That includes a notification action handled just
     after the cold start that ran `resume()`, which is exercise 38's path (`07:563`). Runs that change nothing also
     write. No listed S4 or S6 test runs `resume()` or `reevaluate` against an open Ask or Pending with nothing else
     changed, so the ship criteria would pass this.
- **Helpful amendment (proposed):**
  - (a) **Restate DD-15 in both directions.** Under `source: 'none'`, an anchor-gated condition can neither start an
    automatic action nor end one:
    - Auto, a new Pending and Autopay assumed wait for an anchored run (MN-44, MN-47).
    - An existing Pending or hold keeps the freshness and deadline values recorded on its current decision.
    - Only event-driven transitions act.

    Under `google_date`, both directions apply.
  - (b) **Pin the re-decision rule.**
    - Re-decide a current `held`, `asked` or `reviewed` decision when an input other than the clock changed: host
      facts, email-store records, the binding revision, or the stamp or directory version. In an anchored run, also
      re-decide it when a deadline crossed.
    - Supersede only when the new proposal's outcome, `ruleId`, owner, result, changes or cards differ. Otherwise
      write nothing.
    - Applied, rejected and resolved decisions change only through a new claim or a user action.
  - (c) **Name the module-internal anchored entry.** FEAT-002's scheduler needs an entry point for queued deadline
    work. Place it next to C6, for example `runQueuedWork(deps, { anchored, checkId? })`. `reevaluate` and `resume`
    become its unanchored form. 07's `reevaluate` signature carries no anchor, so without this entry, hold ends and
    Autopay assumed have no caller anywhere in the design.
- **Developer handoff:**
  - S4:
    - A template Pending re-decided with `source: 'none'` and a later device instant keeps its outcome and `ruleId`.
    - A received claim decided under `none` never reaches Auto.
  - S6: run `resume()` twice, and `t.restart()` followed by `resume()`, with nothing else changed. Each time:
    - The store snapshot is identical.
    - An open Ask's token still applies `act(record)`.
    - The Undo on an Auto receipt card still applies.
    - The `reminderPlans` revision is unchanged.

### 2. The revision rules can't evaluate 06's staleness test and leave out what raises the write guard

`severity: blocking (High)` · `verdict-class: minor-local` · `area: C2 Card and CycleState, C3 transaction rule (DD-23); slice S2, consumed by S3-S9 and FEAT-002`

- **Evidence (verified):**
  - **Card snapshot.**
    - `Card` stores `decisionRevision`, `emailRevisions: Record<BillId, number>` and `bindingRevision?`. It has no
      per-occurrence `cycleRevision` (`DESIGN.md:222`).
    - DD-23 adopts "06's staleness predicate" (`DESIGN.md:141`), which is
      `resolveReview(…, decisionRevision, cycleRevision, bindingRevision, …)` (`06:40`).
    - S6 requires that "an unrelated commit on another cycle of the same bill leaves an open Ask actionable"
      (`DESIGN.md:638-639`). That rules out the bill-level `emailRevisions` as the staleness test.
    - C11 nonetheless says a displaced card is stale because "`cycle_changed` raises the email revision"
      (`DESIGN.md:506`).
    - The store raises revisions after it compares the writes (`DESIGN.md:285-289`), and the post-commit
      `emailRevisions` come back only in `TransactResult` (`DESIGN.md:263`).
  - **Write guard.**
    - C3 raises `emailRevision` only for "money or question state" (`DESIGN.md:285-286`).
    - 06 raises the bill's email revision on "any sender change, pause, setting change or user action on the bill"
      (`06:39`).
    - The C11 pause row depends on that wider rule (`DESIGN.md:513`), as do MN-69 (`05:506`), SEQ-38 (`05:379`) and
      exercise 35.
    - S2's store-suite cases (`DESIGN.md:552-559`) include no binding write.
  - **Plan revision.**
    - `planRevision` is raised in two places: by the store's "recomputed plan digest" (`DESIGN.md:287-288`) and by an
      engine `plan_changed` effect (`DESIGN.md:343-344`).
    - No owner is named for the digest.
    - FEAT-002's writers (`DESIGN.md:290-295`) emit no engine effects.
- **Status:** verified in the design text. The impacts are inferred.
- **What remains sound:**
  - Three revisions with separate jobs.
  - "Touched means content changed".
  - `markShown` raises nothing (exercise 38).
  - The store is the one place revisions are raised.
- **Impact:**
  1. **New cards are stale on arrival.** A card is written in the same commit that raises the revision it records.
     An Auto's receipt or Undo card changes its cycle, and an Ask's card is question state. `fn` can't know the
     post-commit values, so a literal implementation records the pre-commit values. Every new card is then stale on
     arrival, and Undo on every Auto receipt answers `stale` (exercises 22 and 38). Without a `cycleRevision` on the
     card, `cycle_changed` can only be worked out from the bill-level revision, which the S6 test forbids.
  2. **Pauses don't trip the guard.** A store built to C3's wording does not raise `emailRevision` on a pause, a
     setting change or a sender change. A background Auto then commits on a paused bill (MN-69). FEAT-002's
     `setBillSettings` and `bindSender` writers will follow C3.
  3. **Older plans can win.** If the app writes `planDigest`, FEAT-002's writers (for example, Disconnect ending a
     hold) do not. `planRevision` stays put, and the drop-older protocol (DD-14, H-13) lets an older plan win. That
     is exercise 22's failure, reached a different way.

  All three rules are fixed at S2 (depth 1) and consumed by every later slice and by FEAT-002, so fixing them after
  S2 reopens the store contract.
- **Helpful amendment (proposed):**
  - (a) **Classify every record type, once.** Put a per-record-type table in `src/records/`, shared by both stores.
    - Changes that raise `emailRevision`:
      - allocations, and an attempt's status or amount;
      - overlays;
      - CycleState's money, closure and hold fields;
      - current decisions and cards;
      - pending manual payments;
      - a BillEmailBinding's revision, status or settings (`06:39`).
    - Changes that raise `cycleRevision`: the same changes, counted per occurrence.
    - Changes that raise neither: `firstShownAt`, the read log, processed marks, and connector or scheduler records.
  - (b) **Make the card's staleness test exact.**
    - Add `cycleRevisions: Record<OccurrenceKey, number>` to `Card`.
    - The decision is no longer current, or its revision differs → `decision_changed`.
    - Any listed occurrence's `cycleRevision` differs → `cycle_changed`.
    - `bindingRevision` differs → `sender_changed`.
    - `emailRevisions` becomes only the act's expectation snapshot, or is dropped.
    - Have the store stamp each card with the values its own commit produces. One option is a writer accessor for the
      revisions after the commit; another is a store commit sequence that the staleness test compares. Pick one and
      put it in C3.
  - (c) **Give `planRevision` one owner.**
    - The store raises it when a pure digest of the occurrence's email-side plan inputs changes. The digest lives in
      shared code.
    - Every writer through `transact` then raises it.
    - Drop `plan_changed`, or make it advisory.
    - Raising it too often is harmless; raising it too rarely is exercise 22's failure.
- **Developer handoff:**
  - New `describeEmailStore` cases:
    - A binding pause, setting change or new revision raises that bill's `emailRevision`.
    - Writing `firstShownAt` raises nothing.
    - A card written in a commit that raises its occurrence's `cycleRevision` is current right after that commit.
    - A write that ends a hold with no engine effect raises `planRevision`.
  - The testbed gets privileged pause and setting helpers that write through `transact`, like `t.bind`. Then S6's
    SEQ-38 pause case can run before FEAT-002 builds `setBillSettings`.

### 3. Displacement (DD-09) needs a due date that no record keeps

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: C2 CycleState, C4 displace; slices S2, S3`

- **Evidence (verified):**
  - `displace({ cycles, allocations, watchRead, today })` marks "each occurrence due on or after `today` that holds
    email state and is absent from a watch read covering its due date" (`DESIGN.md:358-364`).
  - `Allocation`, `PendingManualPayment` and `CycleState` carry an `occurrence` but no due date
    (`DESIGN.md:219-220, 230`).
  - The key is opaque and stored as-is (P-1, `DESIGN.md:164`). BillTap's key does embed a due day
    (`src/domain/bills/sourceTarget.ts:39-44`), but P-1 forbids parsing it.
  - The watch read reaches back at most 35 days (`07:340`).
  - Decision inputs do hold cycle facts, but decisions are evidence-store records that Disconnect erases (`04:31`).
- **Status:** the record shapes are verified. The impact is inferred.
- **What remains sound:**
  - Suspending allocations rather than moving them.
  - The picker.
  - Lineage when the host provides it (H-03).
  - Never un-suspending when an old key comes back.
- **Impact:** When a key is missing from the watch read, the module has no due date to compare with `today` or with
  the window. The implementer then has two bad options:
  - Parse the opaque key. That breaks P-1, and a change to the host's key format would break it silently.
  - Treat every missing key that holds email state as displaced. Then a cycle paid by email more than 35 days ago,
    which is missing only because it is outside the window, has its allocation suspended. The paid cycle shows as
    owed again, with a "needs placing" card.
- **Helpful amendment (proposed):**
  - Add `dueDate: CivilDate` to `CycleState`. This is BillTap's own fact, refreshed whenever a watch read lists the
    key.
  - Write a `CycleState` for every occurrence any record names.
  - Pass `displace` the window `{ from, through }`, and judge only from `CycleState.dueDate`.
- **Developer handoff (S3 tests):**
  - A cycle paid by email 40 days ago and missing from the watch read is never displaced.
  - An upcoming re-keyed cycle is displaced.
  - A due-date change seen in a later watch read updates `dueDate`.

### 4. "Yes, I paid" with no amount typed overstates the payment when email has already paid part of the cycle (DD-25)

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: C7 i_paid default (DD-25), DD-22 earlier-cycle card; slices S4, S6`

- **Evidence (verified):**
  - When no amount is typed, `i_paid` records `HostOccurrence.remainingCents` from the watch read
    (`DESIGN.md:144, 435-436`). That figure is `max(0, owedCents − adjustmentCents − the payments below)`, where the
    payments are BillTap's own only (`07:322`).
  - The earlier-cycle card offers `i_paid` (`DESIGN.md:356-357`) while the earlier cycle is "still open past D+5"
    (`03:150`, `01:65`).
  - A partial payment leaves the rest due, and separate payments add up (`03:109`).
  - Exercise 20 reopens a $100 cycle for $20 and keeps both $50 email payments (`07:545`).
  - S6 asserts that the amount equals the user's input or the host's remaining amount (`DESIGN.md:640-641`), which
    locks this behavior in.
- **Status:** the rule and its inputs are verified. The impact is inferred.
- **What remains sound:** DD-25's intent that no email-derived figure is written into BillTap's records (`07:36`,
  residency).
- **Impact:**
  - **Partial payment.** An $89.99 cycle has a $50 email partial and is still open when the next cycle opens. One tap
    on "I paid it" records $89.99 in `billtap-v2.db`. The combined view then counts $139.99 against $89.99, and the
    overstatement stays in the user's own history and spending totals.
  - **After exercise 20.** The same card on the $100 cycle reopened for $20 records $100.
- **Helpful amendment (proposed):**
  - When the cycle carries email state that changes what is owed, the card offers no default amount. That state is a
    counted email payment, an overlay amount, a settled amount or a balance assertion.
  - In that case, `act(i_paid)` without `amountCents` answers `refused` with a fixed code such as `amount_required`,
    and the card asks for the amount.
  - DD-25's residency rule stands.
  - The other option is a residency policy choice for the owner or coordinator under the mandate: count the user's
    confirmation of the combined remaining as the user's own fact.
- **Developer handoff (S4 and S6 tests):**
  - An earlier-cycle card on a cycle with an email partial offers no default.
  - With an amount typed, it records exactly that amount.
  - On a cycle with no email state, it still defaults to the host's remaining amount.

### 5. Type-checking and the guard script run only at S1 and at final verification

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: ship criteria S2-S9, DD-03, WORKSPACE validation`

- **Evidence (verified):**
  - S1 runs all three commands (`DESIGN.md:540-541`).
  - S2 to S8 run only a scoped `npm test` (`DESIGN.md:560, 585, 604, 615, 644, 661, 673`).
  - S9 runs `handback:manifest` and `check`, with no `typecheck` and no full `test` (`DESIGN.md:687`).
  - Jest runs through babel-jest, which strips types without checking them (`DESIGN.md:76-78`).
  - `WORKSPACE.yaml` keeps `validation: []` until S9 writes it (`DESIGN.md:680, 687-688`).
  - The coordinator re-runs the validation commands after every slice (`module-coordinator.md:86-87`,
    `module-build.md:93-95`). Until S9, that list is empty.
- **Status:** verified.
- **What remains sound:** the three commands themselves, the guard's rule set, and scoped test runs as a fast signal.
- **Impact:** Between S1 and final verification, no slice proves type correctness. The strict compiler options are
  where the seams are enforced: the `OwnerResolution` union, the `EmailDerived` box and the optional fields. The guard
  doesn't run either, so ambient time in `src/engine` or a production import of `src/testing` would go unnoticed. And
  because the coordinator's per-slice re-run is empty, a slice that breaks an earlier slice's suite outside its own
  test path goes unseen until after those slices' reviews have cleared.
- **Helpful amendment (proposed):**
  - The coordinator writes `validation: [npm run typecheck, npm test, npm run check]` into `WORKSPACE.yaml` when S1
    lands.
  - Every ship criterion ends with `npm run typecheck && npm test && npm run check`. The scoped runs stay as an extra
    check.
  - S9 then only sets `handback: subtree`.

### 6. Record IDs can be issued twice after a restart (C1 IdSource, StoreMeta, C3 put)

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: C1 IdSource, C2 StoreMeta, C3 StoreWriter; slice S2, consumed by FEAT-002 writers`

- **Evidence (verified):**
  - `IdSource { next(kind): string }` is synchronous and sits outside the store (`DESIGN.md:178`).
  - The counters live in `StoreMeta.idCounters` (`DESIGN.md:235`).
  - Every record not keyed by name and not derived from a decision ID takes its ID from IdSource
    (`DESIGN.md:207-208, 244-245`).
  - `put(record)` is an upsert (`DESIGN.md:278-280`).
  - Restarts are on the plan's own path: `t.restart()` (`DESIGN.md:484`), EX-21 (`DESIGN.md:629-631`) and
    exercise 3.
  - FEAT-002's connector, scheduler, directory and data controls also write records (`DESIGN.md:290-295`).
- **Status:** the shapes are verified. The impact is inferred.
- **What remains sound:** 06's fixed identity (installation ID plus counter), and derived IDs for records a decision
  creates (DD-12), which already survive a restart.
- **Impact:** Nothing says when a counter reaches `StoreMeta`. A synchronous `next()` can't write the store, so
  persistence depends on every writer remembering to write `StoreMeta` in its own transaction. If one writer doesn't
  (a FEAT-002 writer included), a restart can issue an ID that is already committed. `put` then silently overwrites
  the earlier Observation, Claim, read-log entry or completed check. That breaks replay (principle 3) and "What
  BillTap read".
- **Helpful amendment (proposed):**
  - Allocate IDs in the transaction through a new `StoreWriter.nextId(kind)`. The counter then commits or rolls back
    with the records that use it.
  - Keep `IdSource` for the installation ID and for test seeding.
  - Another option: the store raises each counter to the highest committed ID when it opens.
  - State the chosen rule in C3, so both stores and FEAT-002's writers follow it.
- **Developer handoff:** add a `describeEmailStore` case. IDs committed before a close and reopen are never issued
  again; IDs from a rolled-back transaction may be.

## Dependency Readiness

- **BillTap's manual-payment lifecycle (P-2) is the right owner for `recordUserPayment`.** It looks up a repeated
  request ID before its terminal and staleness checks (`src/services-v2/services/billPaymentLifecycle.ts:110-113`,
  ahead of `:130` and `:137`). So a resumed `operationId` returns its first result, which is what DD-21 and DD-26 rely
  on. Two notes for H-05's adapter recipe:
  - `:137` answers `terminal` when the subject can't be resolved. H-05 already maps a missing target to
    `refused: target_changed`; keep that.
  - `:152` answers `payment_pending` while another attempt is inside its Undo window, which is at most 8 seconds
    (`src/domain/bills/paymentAttempt.ts:68`). Map it by retrying after the window, not to a final `refused`.
    Otherwise the card reads "Couldn't save this payment" for a payment that is about to land.
- **Lock order (P-3).**
  - BillTap takes `withBindingWriter`, then `withBillOccurrencesLocks` (`billService.ts:484`), over a mutex that can't
    be re-entered (`src/utils/keyedMutex.ts:13-38`). C5's rule that the commit never calls the host is the right
    guard.
  - Add the reverse rule: no store `read` or `transact` callback waits on the host. The store's one queue also
    serializes reads (`DESIGN.md:281-283`), while `guardedCommit` waits on that queue holding BillTap's locks.
- **Occurrence keys (P-1).** The key contains the bill root, the segment and the due day
  (`src/domain/bills/sourceTarget.ts:39-44`). So it is unique across bills, and a segment change re-keys an
  occurrence. That supports DD-09; finding 3 covers why the module still must not parse it.
- **Time zones (P-6).** BillTap already uses `Intl.DateTimeFormat(...).formatToParts` with a time zone
  (`src/services/brain/inferenceV2/time/calendar.ts:27-32`), which supports the default `ZoneCalendar`.
- **TypeScript version (P-5).** BillTap uses `typescript ^5.5.4` (`package.json:136`). This is an accepted residual
  risk, as the design states.
- **Installs (P-8).** `better-sqlite3@11.10.0` resolves from the npm registry in this environment, and Node v22 is
  installed.

## Final Plan Assistance

**Must** (before S2 and S3 are built):
1. Finding 1: restate DD-15 for both directions, pin the re-decision trigger and the supersede rule, and name the
   internal anchored entry. Add the S4 and S6 tests.
2. Finding 2: add the classification table, `Card.cycleRevisions` with the exact staleness test and store-stamped
   snapshots, and a single owner for `planRevision`. Add the store-suite cases and the testbed's pause and setting
   helpers.
3. Finding 3: add `CycleState.dueDate`, write a CycleState for every occurrence a record names, and pass the window
   to `displace`.
4. Finding 5: set the workspace validation commands at S1, and end every ship criterion with all three commands.
5. Finding 4: no default `i_paid` amount when email state changes what is owed, or record the owner's residency
   ruling instead.

**Should:**
6. Finding 6: allocate IDs through `StoreWriter` (or have the store reconcile counters at open), and add the
   store-suite case.
7. Pin `combineCycle`'s inputs to what the host can actually get:
   - `HostOccurrence` = `HostBill['occurrences'][number]`;
   - the email side = the boxed `EmailDerived<EmailCycleView>` that `cycleViews` returns.

   As written, `EmailCycleFacts` is never defined (`DESIGN.md:307, 432-434`). An unboxed parameter would push the
   host's combined reader to call `readEmailDerived` outside the uses H-11 allows (`DESIGN.md:728`).
8. Add the reverse lock-order rule from Dependency Readiness to C5, and add a C11 row: a store callback waiting on
   the host while `guardedCommit` waits on the store queue.
9. Change H-05's recipe to retry `payment_pending` after the Undo window.

**Optional:**
10. S4's MN-25 case uses `payByHand`, `reevaluate` and `act(record)` (`DESIGN.md:600-601`). Those exist only after S5
    and S6, while S4 depends only on S3. State the case at the engine layer in S4 (an event-driven close as input),
    and keep the app-level version in S6.

## Proof and Coverage

The amendments add these tests. Each one ties to a behavior a finding names:
- **Unanchored runs:**
  - A template Pending re-decided under `none` keeps its outcome and `ruleId`.
  - `resume()` and `restart()` + `resume()` with no other change write nothing.
  - After those runs, an open Ask and an Auto receipt card still act (findings 1, 2).
- **Store suite:**
  - A binding pause raises `emailRevision`.
  - `firstShownAt` raises nothing.
  - A card is current right after the commit that wrote it.
  - A write that ends a hold with no engine effect raises `planRevision`.
  - IDs are never issued twice after a reopen (findings 2, 6).
- **Displacement:** a 40-day-old cycle paid by email is never displaced, and an upcoming re-keyed cycle is
  (finding 3).
- **`i_paid`:** a cycle partly paid by email offers no default, and a typed amount is recorded exactly (finding 4).
- **Every slice:** the ship criterion ends with typecheck, the full test suite and the guard (finding 5).

Expected figures in these tests come from the specs' worked rules and the scenarios gate, not from the code.

## Open Decisions and Residual Risk

- **DD-25 alternative (finding 4).** Whether a user's confirmation of the combined remaining counts as the user's own
  fact is a residency policy choice for the owner or coordinator. The conservative amendment needs no ruling.
- **Kept-ledger links into the erased evidence store (FEAT-002).** Some kept-ledger records point at evidence-store
  records that Disconnect erases (`04:31`, `04:223`):
  - `Overlay.decisionId`;
  - the `decisionId` inside CycleState's settled amount and balance assertion;
  - `PendingManualPayment.decisionId` (`DESIGN.md:218-230`);
  - the card tokens on payment rows, since `Card` and `Decision` are evidence-store records.

  FEAT-002's Disconnect must strip or tolerate these links. It must also decide whether Undo and removing a payment
  still work after Disconnect, because `EmailCycleView.emailPayments[].card` is required (`07:181`). The record model
  allows either answer, so this does not block FEAT-001.
- **Missing lineage (H-03).** Until BillTap provides `replaces` lineage, every re-keying edit after an email close
  costs the user one picker tap and possibly one reminder. That is accepted under principle 7.

Overall verdict-class: minor-local
