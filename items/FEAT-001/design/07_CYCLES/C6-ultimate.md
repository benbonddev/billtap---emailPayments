# Plan review: FEAT-001 foundation stage, DESIGN.md revision 7

Reviewer: plan-review-ultimate 0.2.4, fresh delegated lane. Inputs read: `items/FEAT-001/design/DESIGN.md` (the
only file opened in the design folder), `CLAUDE.md`, `AUTHORITY.md`, `items/FEAT-001/REQUEST.md`,
`context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/DECISIONS.md`, the v2.13 specs 00, 03, 04, 05, 06
and 07, and BillTap at the pinned commit `e7a512b` (read-only; the D-003 paths were not opened).

## Verdict

**Good with targeted amendments.** The architecture is sound and serves D-001: a pure engine, a single-writer
email store with commit identity and expectation guards, a host port that follows 07, and a test kit with
contract suites. The seam census (C10) and interleaving matrix (C11) are filled and closed. Three seam-level
gaps need amendments before S2 freezes the record codecs:

1. **High.** IDs derived from a decision restart once the evidence store is erased or a new store is created.
   BillTap keeps every `operationId` permanently, so a later "Yes, I paid" can be silently lost or made
   impossible to save.
2. **Medium.** `act`'s staleness rule is the same for every card kind and does not say in what order its
   checks run. Read literally, it makes three of S6's own required tests fail.
3. **Medium.** C5 assumes BillTap reports refusals as results and that a known `operationId` always means
   applied. In fact BillTap throws most refusals and replays the attempt's own status, while C5 treats every
   throw as "retry forever".

Each fix is a small amendment to DD-12, C2, C3 or C5. No slice, owner or ordering has to change.

Routable summary: overall verdict-class **minor-local**. Each finding below carries its severity, class and
area.

## Vision and architecture read

- **Goal (D-001).** Design the whole module's contracts. Build the record model and evidence ledger, the pure
  decision engine, the email-store commit, the fake host, fake mailbox and testbed. Prove the module portions
  of exercises 20, 21 and 22.
- **Built beyond that list, and justified.** The app layer (S6) is required to prove the exercises. The SQLite
  store (S7) is the production store.
- **Hard boundaries, all respected.** BillTap is read-only (Phase 2 obligations H-01..H-17). There are no
  runtime dependencies. Seams are module-internal and the test kit is fenced (DD-16). Expected figures come
  from the scenarios gate, never from the code under test.
- **Load-bearing mechanisms**, which I verified are coherent:
  - commit identity (DD-12);
  - expectations on `emailRevision`, connection generation, stamp sequence and directory version;
  - the write-effect table (C3a) and the in-transaction finalizer (DD-23);
  - the rule that no store callback awaits the host, which is what makes `guardedCommit`'s non-reentrant
    BillTap locks safe (verified: `withBindingWriter` then `withBillOccurrenceLocks`,
    `billPaymentLifecycle.ts:195-196`; promise-chain mutex with no timeout, `src/utils/keyedMutex.ts:13-38`);
  - `PendingManualPayment` plus `resume()` for "Yes, I paid" (exercise 21);
  - plan revisions for exercise 22.

The banking-calendar rule matches 02, which says to compute the Federal Reserve rules and add or correct
closures from the directory. The design's Saturday and Sunday observance follows the Federal Reserve's
published practice. The `2026-11-25 + 3` example resolves to `2026-12-01`, which is right.

## Material findings

### F1. IDs derived from a decision are not unique across evidence erasure or a new store, but BillTap keeps every `operationId` forever

- **severity:** blocking (High) · **verdict-class:** minor-local · **area:** DD-12 commit identity; C2
  `PendingManualPayment`, `StoreMeta`; C5 `recordUserPayment`; C10 census
- **Status:** verified on the BillTap side and in the design text; the module-side chain is inferred.

**Evidence**

- *Verified, design.*
  - `decisionId = sha256Hex(stableStringify({subject, position}))`, where `position` is the decision's index
    in the subject's supersede chain. Records a decision creates take `${decisionId}:${localIndex}`
    (DESIGN.md:325-328).
  - A cycle-prompt subject is `{kind: 'cycle', occurrence, prompt}`. It contains no installation or store
    component (DESIGN.md:229).
  - `Decision` and `Card` are in the evidence store (E), which Disconnect and Delete email data erase.
    `PendingManualPayment` is in the kept ledger (K) and survives Disconnect (DESIGN.md:228-230; 04 "What each
    control keeps").
  - `operationId` is a named key, and its derivation is never stated (DESIGN.md:215, 228).
  - "`put` of a record whose ID is new to the writer but already stored throws" (DESIGN.md:297-298).
- *Verified, BillTap `e7a512b`.*
  - `beginBillPaymentInTransaction` looks the request up by id before anything else. It returns the stored
    attempt's own status, or throws `payment_request_conflict` when the request content differs
    (`src/services-v2/services/billPaymentLifecycle.ts:110-114`).
  - Attempt rows are never deleted. A `BEFORE DELETE` trigger aborts with `PAYMENT_ATTEMPT_RETAINED`, and only
    account reset drops it (`src/database/billPaymentAttemptSchema.ts:1`;
    `src/services-v2/repositories/billPaymentAttemptRepository.ts:146-151`).
  - `billtap-v2.db` is in the iOS backup, and the email store is excluded (07 "Terms and ownership").

**What remains sound.** Deriving IDs from the subject and position is the right mechanism. It is what makes
two identical taps converge on one ID and digest (SEQ-29), and what makes reruns idempotent. Keep it.

**Impact (inferred chain).**

- *After Disconnect or Delete email data.* The decisions on an occurrence are erased, so its supersede chain
  restarts at position 0. Take a cycle whose earlier "Yes, I paid" was refused (exercise 21's second half),
  or was a partial payment. The D+5 re-ask or earlier-cycle card is raised again, and the user's `i_paid`
  lands at the same position. It therefore derives the same pending-payment ID as the record still in the
  kept ledger. The `put` throws, which breaks "expected outcomes never throw" (07). The user can never answer
  that card on that occurrence, because the position is deterministic.
- *After an iOS restore, or an Android reinstall with restored app data.* The email store is new and empty,
  while BillTap's attempt table comes back. Cycle-prompt IDs contain no store component, so a re-prompt on an
  occurrence that already has a module-originated BillTap attempt produces the same `operationId`. BillTap then
  either:
  - replays the old attempt. The module records `already_applied` with the old `paymentId`, the card closes,
    and the new payment never reaches BillTap. This breaks MN-65, "never lost".
  - throws `payment_request_conflict`. Under C5's "Host throws are unknown outcomes" rule, the module retries
    forever and the card reads "Saving your payment" forever.
- The design's residual-risk row (DESIGN.md:916) looks at re-fetched emails. Those are actually safe, because
  observation counters live in `StoreMeta` and are never erased. It hands the question to FEAT-002. The
  collision is in DD-12 itself, which this stage freezes.

**Helpful amendment (proposed).**

1. Add `StoreMeta.identitySalt` and put it in every decision-ID preimage:
   `sha256Hex(stableStringify({salt, subject, position}))`. Identical taps still converge, because they share
   the salt.
   - Mint the salt when an empty store is created, from host-supplied entropy (for example, require
     `createStore`'s `installationId` to be fresh for every new store file, or add a `SecretStore` method).
     This needs no ambient randomness in `src/`.
   - State that every data control that erases `Decision` records re-derives the salt in the same commit, for
     example `sha256Hex(previousSalt + ':' + disconnectOperationId)`. That is a one-line obligation in C8's
     placement of `resumeDisconnect`.
2. State in C2 that `PendingManualPayment.operationId = ${decisionId}:${localIndex}`. Add the invariant: "an
   `operationId` is never presented to the host twice with different content, and never reused for the life
   of the host's payment-attempt table".
3. Add a C10 row for the identity seam (`StoreMeta.identitySalt`, `installationId`, the fingerprint key). Its
   "Delete / reset" cell should cover Disconnect, Delete email data, account reset, reinstall and restore.
   Also amend `SecretStore`'s "not reinstalls" note: 04 records that Keychain items can outlive the app, so
   identity must not depend on that property.
4. Reword the residual-risk row at DESIGN.md:916 to point at this rule rather than at FEAT-002.

**Developer handoff.** S2 builds the salt into the identity code and the codecs. S5's fake host keeps every
`operationId` it has seen, as BillTap does. S6 proves both erasure paths; the tests are listed under "Proof and
coverage".

### F2. `act`'s staleness rule contradicts the design's own S6 tests: repeat taps, Undo tokens, refused "Yes, I paid"

- **severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C3 "`act` and the
  host"; C2 `Card` stamps; DD-13, DD-23 finalizer; S6
- **Status:** verified in the design text.

**Evidence (verified, design).**

- C3 says `act` answers `stale` when a host fingerprint differs from the card's stamp, when a stamped revision
  moved, or when the card's decision is no longer current (DESIGN.md:340-344). It names no other result and
  no check order.
- Every card is stamped with `cycleRevisions` and `hostFingerprints`. Picker and payment-row cards also carry
  `attemptRevision` (DESIGN.md:230).
- The finalizer replaces only open cards "whose question still stands" (DESIGN.md:338).
- S6 requires three behaviors that conflict with this rule:
  - "a repeat tap after a restart answers `already_applied` (SEQ-29)" (DESIGN.md:804-805; C11 row 2). After
    the first tap commits, the card's decision is superseded and its `cycleRevision` moved, so the rule
    answers `stale`.
  - "an Undo token stays actionable after an unrelated money change on the same cycle" (DESIGN.md:802), and
    Undo from the passive-receipt notification's token (exercise 38; 07 `ReminderPlan.receipt.card`). The
    payment-row card's `cycleRevisions` stamp moves on any money change on the cycle, and no rule re-mints it.
  - "the host refusing → the card shows the reason and stays actionable" (DESIGN.md:784-785). The card is
    `answered` after the `i_paid` commit, and nothing defines how it becomes actionable again.
- 07 "One token per card" says a repeated tap returns `already_applied`, and an outdated card returns `stale`
  with the current card. SEQ-20 says a different action on a superseded card answers `stale`.

**What remains sound.** Cards as store references (DD-13), stamping post-commit revisions inside the
transaction (DD-23), and re-reading the host outside the store queue are all right. Only the decision table is
missing.

**Impact.** The S6 ship criterion cannot pass unless the implementer invents the rule. That invented rule
changes what users see, a seam shared by BillTap's surfaces, the reminder engine (which holds receipt tokens in
scheduled notifications) and FEAT-002's wording. One concrete failure: an unrelated statement or payment on
the cycle makes the receipt notification's Undo answer `stale` instead of undoing.

**Helpful amendment (proposed).** Add a short per-kind table to C3:

- **Check order.**
  1. If the card is already answered by the same action, and that answer's effect still stands (applied,
     saving or recorded), answer `already_applied` with that decision.
  2. Otherwise, if the card is answered or its decision is superseded, answer `stale` with the current card
     (SEQ-20).
  3. Otherwise, run the stamp checks for the card's kind.
  4. Otherwise, decide.
- **Stamps by kind.**
  - Question cards (`ask`, `re_ask`, `earlier_open`, `two_cycles` and the like): the shown occurrences'
    `cycleRevision`, host fingerprint and `bindingRevision`, as today.
  - Payment-row and passive-receipt cards: `attemptRevision` and decision-current only. No `cycleRevision` and
    no host fingerprint, so Undo survives unrelated changes and is never re-minted.
  - Picker cards: `attemptRevision` plus the offered occurrences' `cycleRevision`.
- **Refused `i_paid`.** The resume commit that records the refusal reopens the card's question. Either the card
  goes back to `open` with the refusal reason, or the finalizer mints a fresh card. A new `i_paid` then makes a
  new decision at the next position, and therefore a new `operationId`.

**Developer handoff.** S6 adds one test for each table row. Keep the existing SEQ-20 and SEQ-29 tests and add a
receipt-notification Undo after an unrelated cycle change. The table becomes part of
`context/CONTRACTS.md` (S9).

### F3. C5 misdescribes BillTap's payment lifecycle: replay by status, and refusals that throw

- **severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C5 check order and
  "Host throws"; H-05; S5 fake host and `describeBillTapEmailHost`
- **Status:** verified in code at `e7a512b`; this is an assumed-contract finding, so the class sweep applies to
  C5's evidence.

**Evidence (verified, BillTap).** C5 says "(2) a known `operationId` → `already_applied`" and "(3) the target
occurrence missing → `refused: target_changed` (BillTap today throws `payment_obligation_changed`)". It also
says every host throw is an unknown outcome to retry (DESIGN.md:493-503). BillTap actually behaves as follows:

- **Replay** returns the stored attempt's own status, `{ kind: replay.status }`, and throws
  `payment_request_conflict` on a content mismatch (`billPaymentLifecycle.ts:110-114`). The statuses are
  `provisional | canceled | applied | needs_reconciliation` (`src/domain/bills/paymentAttempt.ts:165-170`).
  Finalize turns reconciliation errors into `needs_reconciliation` (`billPaymentLifecycle.ts:641-655`).
- **A missing or inactive target** usually returns `terminal`: `if (!basis) return { kind: 'terminal' }`
  (`:137`), which C5 maps to `already_paid`. `payment_obligation_changed` is thrown only when a reconciliation
  fact names the target: `readBillPaymentObligation` returns null with no facts and throws only when facts
  exist (`billCurrentObligations.ts:168, 176`).
- **Deterministic refusals throw.** These include `payment_account_changed` (`:109`), `payment_target_changed`
  on a due-date mismatch, which is the re-keying case DD-09 expects to be `refused: target_changed` (`:144`),
  `payment_source_changed` (`:146`), `BILL_PAYMENT_RECORD_UNREADABLE` (`:163`) and
  `BILL_PAYMENT_TARGET_UNPAYABLE` (`:167`).

**What remains sound.** Choosing the lifecycle as the owner of `recordUserPayment` is correct, because it is
idempotent by request id (P-2). The design's intended results are right: never `already_paid` for a missing
target (DD-26), and `target_changed` after a re-key (DD-09). H-05 already names part of the mapping. The fake
host "follows C5's check order exactly" (DESIGN.md:619), so the module's own behavior is consistent.

**Impact.**

- If the Phase 2 adapter follows C5's literal mapping, a replayed `needs_reconciliation` attempt, or a
  `canceled` one when the adapter uses an Undo window, comes back as `already_applied`. The pending payment
  ends `recorded` and its card closes, but BillTap holds no applied payment. That breaks MN-65.
- If any deterministic refusal passes through the adapter as a throw, C5 retries it forever. The card reads
  "Saving your payment" indefinitely, which breaks exercise 21's refusal half.
- The fake host never produces these classes, and the shared suite has no case for them. So the suite cannot
  catch the drift that 07 relies on it to catch ("Because both hosts pass the same suite, the fake can't
  drift").
- S9 would write the wrong "today" evidence into `context/HOST-OBLIGATIONS.md`.

**Helpful amendment (proposed).**

1. In C5, state that every deterministic lifecycle outcome is a returned result, and that a throw means only
   "outcome unknown" (I/O, crash, lost lock). Make converting today's throw codes, listed above, an explicit
   H-05 item.
2. Add replay-by-status to C5:
   - `applied` or `provisional` → `already_applied`;
   - `needs_reconciliation` → `refused: debt_reconciliation_required`, or a reason the designer picks;
   - `canceled` → `refused` with a fixed reason;
   - a known id with different content → `refused: conflict`.
3. Correct the evidence for step (3) in C5 and in H-05's evidence column: today a missing target answers
   `terminal` in the common case.

**Developer handoff.**

- S5: give the fake host a replayed-status behavior and a content-conflict behavior. Add suite cases for:
  - a known `operationId` whose attempt ended `canceled` or `needs_reconciliation` answers `refused`, never
    `already_applied`;
  - a known id with a different request answers `refused: conflict`;
  - a due-date edit answers `target_changed`;
  - every refusal reason comes back as a result, never a throw.
- S9: carry the corrected evidence into `HOST-OBLIGATIONS.md`.

## Dependency readiness

- **BillTap payment lifecycle** (for `recordUserPayment`). This is the right owner. It is ready once the
  adapter obligations in F3 hold, and safe for the module once the uniqueness rule in F1 holds. P-2 and P-3
  are confirmed as stated.
- **`better-sqlite3` as the S7 test driver.** Its `db.transaction()` cannot wrap an async function, so
  `SqlDriver.transaction(fn: (tx) => Promise<T>)` needs explicit `BEGIN`/`COMMIT`/`ROLLBACK` on one
  connection, which the store queue already serializes. This is an S7 interior detail. No plan change is
  needed.

## Final plan assistance

**Must**

1. F1: add `StoreMeta.identitySalt` to the decision-ID preimage and define its mint and re-derive rules. State
   the `operationId` derivation and its uniqueness invariant. Add the identity row to C10. Reword the residual
   row at DESIGN.md:916.
2. F2: add the per-kind stamp table and `act`'s check order to C3, including how a refused `i_paid` reopens
   its question.
3. F3: in C5, state that refusals are results, add replay-by-status, and correct the step (3) evidence. Extend
   H-05 and S5's suite to match.

**Should**

4. In S5's and S8's ship criteria, name the suite cases that must run, as S2 does ("passing every case").
   `npm test -- src/testing/hostSuite` matches only test files whose path contains that string, so a
   `__tests__/` placement yields Jest's "No tests found" and exits non-zero.

## Proof and coverage

- **F1**
  - Testbed: a privileged evidence-erase writer simulates FEAT-002's Disconnect erase and re-derives the salt.
    A re-raised re-ask on an occurrence whose earlier `i_paid` was refused accepts a new `i_paid` with a new
    `operationId`, and nothing throws.
  - Testbed: a fresh-store restart over the same fake host simulates an iOS restore. An `i_paid` on an
    occurrence that already has a module-originated host payment records a second host payment, not
    `already_applied`.
  - Fake host: `operationId`s are retained, as BillTap does.
- **F2**
  - One case per table row:
    - SEQ-29 repeat after restart → `already_applied`;
    - SEQ-20 different action → `stale`;
    - Undo from the receipt token after an unrelated money change on the cycle → applied;
    - a refused `i_paid` then a second `i_paid` → a new `operationId`, recorded once.
- **F3**
  - The suite cases listed in F3's handoff, run against the fake now and against the real adapter in Phase 2.

## Open decisions and residual risk

- **Reason codes.** F3 needs codes for a replayed `canceled` or `needs_reconciliation` attempt. This is a
  designer choice within the mandate and needs no owner question.
- **Reminder-plan revisions after data controls** (residual, FEAT-002 and H-13). `CycleState.planRevision`
  restarts if data controls delete an open cycle's `CycleState`. This is harmless only if BillTap keeps its
  last-delivered email revision in the derived store that data controls clear, as 07's data-controls table
  implies. Say so in H-13's recipe.
- **Newest-wins in BillTap** (residual, H-13). A plan's email revision and BillTap's `sourceFrontier` are read
  at two instants (store snapshot, then host read), so plan pairs are not totally ordered. 07's "checks again
  just before scheduling" is what makes newest-wins hold. Keep that step in H-13's recipe.
- **One store instance per file** (residual, H-08). DD-17's single queue is in-process. If a second process
  (a future extension) ever opens the store, write transactions must take the database write lock at the
  start of the transaction (SQLite's `BEGIN IMMEDIATE`), so checks and writes stay atomic across connections.
- **Test kit under BillTap's app type-check** (residual, P-5 and DD-04). BillTap's `tsconfig.app.json`
  excludes only test globs, so test-only files placed under `src/` would join the app program. The manifest's
  test-only section must land outside it or be excluded at handback.

Terminal: overall verdict-class **minor-local** · verdict **Good with targeted amendments** (1 High, 2 Medium).
