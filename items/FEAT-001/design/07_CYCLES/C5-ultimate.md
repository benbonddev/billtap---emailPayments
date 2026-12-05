# C5: plan-review-ultimate on FEAT-001 DESIGN.md (revision 6)

Reviewer: plan-review-ultimate 0.2.4, fresh delegated lane (no nested reviewer). Inputs read:
`DESIGN.md` only, from the design folder; the module's `CLAUDE.md`, `AUTHORITY.md`,
`context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/IN-FORCE.md`,
`items/FEAT-001/REQUEST.md`; specs 03, 06 and 07 in full, and 02, 04 and 05 where the design
relies on them; BillTap at the pinned `e7a512b0` (read-only, D-003 paths not opened).

## Verdict

**Good with targeted amendments.** Overall verdict-class: **minor-local**.

The architecture holds up. It uses a pure engine, one queued email store with an identity-first
`transact`, the host's locks wrapped around that commit, a pending manual payment resumed
under one `operationId`, revisions set by an explicit write-effect table, and the test kit
fenced off from the release build. This fits the v2.13 contracts and BillTap as it exists at the
pinned commit. The scope is right for the D-001 foundation stage. I found three gaps, all
**contract-tightening (Medium)** and none blocking, at seams the slices will freeze:

1. One cycle-prompt decision identity is not unique when a displaced occurrence holds two
   payments.
2. The fake host's refusal order leaves out BillTap's "nothing owed" check. That check comes
   before the fingerprint check.
3. Card tokens drop the host fingerprint that 07 puts in them. A host change since the card was
   shown can then never make the card stale.

Each one has a small fix and a test that proves it.

## Vision and Architecture Read

- **Goal (D-001, REQUEST.md "Scope ruling").** Design every contract of the whole module. Build
  the record model and kept ledger, the pure engine, the email-store commit, the fake host,
  fake mailbox and testbed. Prove the module portions of exercises 20, 21 and 22. The design
  does all of this (S1 to S9), and puts what is not built here under C8 and the host
  obligations. Scope fidelity holds. S6's application layer is needed for exercise 21, so it is
  not scope creep.
- **Boundaries kept.** BillTap stays read-only. Host gaps are recorded as H-01..H-17 with
  evidence. D-003 paths are excluded. Expected figures come from the scenarios gate, never
  from the code. The design keeps specified, built and available claims apart (Overview
  paragraph 3).
- **Facts I checked and found sound (verified):**
  - BillTap's replay lookup comes before its fingerprint check (`billPaymentLifecycle.ts:110`
    before `:145-146`), as C9 says.
  - `withBillOccurrencesLocks` takes one sorted root set (`billService.ts:484-512`).
  - `withBindingWriter` takes an account-wide writer lease
    (`billDebtWriteAuthority.ts:35-55`). The Risk Checkpoint's "global writer lock" is
    therefore right.
  - BillTap's occurrence key is `logicalTargetId`, which embeds `rootBirthId`
    (`src/domain/bills/sourceTarget.ts:39-44`). Keying `CycleState` by occurrence alone is
    therefore globally unique across bills.
  - The banking calendar computes Federal Reserve holidays from rules, and the directory only
    adds or corrects closures. This matches 02:59.
  - 03's example (`2026-11-25` + 3 banking days = `2026-12-01`) is right.
  - BillTap refuses overpayment for an in-app payment not linked to a debt
    (`billPaymentLifecycle.ts:543-547`).

## Material Findings

### M1. Two displaced payments on one occurrence share one decision identity

- **Severity:** contract-tightening (Medium). **Verdict-class:** minor-local.
  **Area:** C2 `Decision.subject`, DD-12 commit identity, DD-09 displacement (built in S3 and
  S6).
- **Evidence (verified in the design):**
  - The cycle-prompt subject is `{kind:'cycle', occurrence, prompt}` and carries no payment
    (DESIGN.md:229).
  - The decision ID is `sha256Hex(stableStringify({subject, position}))`. Records a decision
    creates take `${decisionId}:${localIndex}` (DESIGN.md:325-328).
  - Displacement raises "one cycle-picker card per suspended payment" (DESIGN.md:442).
  - Each `needsPlacing` row carries its own `card` (DESIGN.md:523, 568-569).
- **What remains sound:** suspending allocations instead of reversing them, placing payments
  by the user's picker and never by Auto, and the `replaces` lineage path.
- **Impact.** A cycle with two accepted email payments is exercise 20's own setup. After a
  re-keying edit on that cycle, both picker decisions get subject
  `{occurrence, 'displaced_payment'}` at position 0, so they get the same decision ID. Their
  cards both get `${D}:0`. Inside one transaction the second `put` overwrites the first, so
  payment A's row token resolves to B's card. Answering "place A" then re-allocates B, or A
  never gets a card and stays `needsPlacing`, counting for nothing. In both cases the bill
  shows money owed that was paid, and the reminder fires (principle 7 at risk).
  - Reading the design as "one decision per occurrence with N cards" avoids the collision, but
    then the first answer supersedes the shared decision. B's card goes stale even though its
    question still stands. That conflicts with the design's own rule that unrelated answers
    leave an open question actionable.
- **Helpful amendment (proposed):**
  - Make the displaced-payment subject name the payment, for example
    `{kind:'cycle', occurrence, prompt:'displaced_payment', attemptId}`, so each picker has its
    own supersede chain.
  - Stamp picker cards with the suspended attempt's `revision`, as payment-row tokens already
    are (DESIGN.md:225). Answering A then leaves B actionable.
- **Developer handoff.** S3 test: displacement proposals for an occurrence holding two live
  allocations produce two distinct decision and card IDs. S6 test: the exercise-20 setup, then
  `editBill` re-keying without `replaces`. Two `needsPlacing` rows appear, and answering A's
  picker places A only while B's token stays actionable.

### M2. The fake host's refusal order omits BillTap's "nothing owed" result

- **Severity:** contract-tightening (Medium). **Verdict-class:** minor-local.
  **Area:** C5 `recordUserPayment`, C9 `createFakeHost` and `describeBillTapEmailHost`, DD-26
  (built in S5, used by S6 and EX-21).
- **Evidence:**
  - **Verified in code:** BillTap's begin path runs in this order:
    1. account generation (`billPaymentLifecycle.ts:108-109`)
    2. replay by request ID (`:110-115`)
    3. `terminal` when the occurrence owes nothing, or has no basis (`:130`, `:137`)
    4. `payment_target_changed` (`:144`)
    5. `payment_source_changed` on a fingerprint mismatch (`:145-146`)
    6. `payment_pending` (`:152`)
  - **Verified in the design:** C9 tells the fake to look up `operationId` first and then
    refuse `bill_changed` on a fingerprint mismatch "in BillTap's order (110 before 146)". It
    does not say where `already_paid` or `target_changed` fall (DESIGN.md:607-609).
  - The C11 row for a hand payment between the `i_paid` commit and the resume expects
    "`bill_changed` (or `already_paid` when nothing is owed)" (DESIGN.md:649). A fake that
    checks the fingerprint first can never give that answer, because any payment that brings
    the remaining amount to zero also moves the fingerprint.
- **What remains sound:** replay before the fingerprint check, which is what makes
  "a repeat after a bill edit" answer `already_applied`; H-05's deliberate change that a
  missing target answers `target_changed`, never `already_paid`; and `already_paid` as a
  terminal state.
- **Impact.** DD-26 makes the two results look different to the user. `already_paid` closes
  the card. A `refused` result keeps the card open with a reason. When the user marks the bill
  paid in BillTap after saying "Yes, I paid", real BillTap answers `already_paid` and the card
  closes. A fake that checks the fingerprint first answers `bill_changed` and leaves a refusal
  card showing. S6 and EX-21 would pin the fake's behavior, and the shared host suite would
  then encode an order the real adapter has to break in Phase 2.
- **Helpful amendment (proposed):** State the full order in C5 and C9:
  1. account changed
  2. `operationId` replay → `already_applied`
  3. a missing target → `refused: target_changed` (the H-05 change from today's `:137`)
  4. an existing target owing nothing → `already_paid`
  5. a fingerprint mismatch → `refused: bill_changed`
  6. an active attempt → H-05's retry rule

  Record step 3 as the one intended difference from BillTap's current order.
- **Developer handoff.** Add a host-suite case and an S6 case. Commit `i_paid`, then
  `payByHand` the full remaining amount on the same occurrence, then `resume()`. The result is
  `already_paid`, the card closes, and no second payment exists. Keep the existing "repeat
  after a bill edit" case.

### M3. Card tokens drop the host fingerprint, so a BillTap change never makes a card stale

- **Severity:** contract-tightening (Medium). **Verdict-class:** minor-local.
  **Area:** C2 `Card` and DD-13 (card tokens), C7 `act`, DD-25 (`i_paid` amount), and DD-21
  (`expectedFingerprint`) (built in S6).
- **Evidence:**
  - **Verified in the specs:** 07 defines `CardToken` as "what the card or row showed, with its
    decision, revisions and fingerprint" (07:72). It also says a tap on an outdated card
    "returns `stale` with the current card, records no money" (07:252).
  - **Verified in the design:** the `Card` record stores the decision, `cycleRevisions` and
    `bindingRevision?`, with no host fingerprint (DESIGN.md:230). Card staleness comes only from
    email-side revisions (C3a, DESIGN.md:306-323), and a BillTap write never touches the email
    store.
  - `act` re-reads the host and passes that fresh fingerprint to `guardedCommit`, so the only
    changes it catches are ones that land between its own read and its commit (C11 row 4,
    DESIGN.md:644).
  - Re-decision on host changes runs only in `reevaluate` and `resume` (DD-26). H-17 requires
    `reevaluate` only after BillTap payment events (DESIGN.md:888), and 07:57 says correctness
    never depends on that nudge.
  - DD-25 has the card offer `remainingCents` "from the decision's own watch read"
    (DESIGN.md:565-567). C5 sets `expectedFingerprint` to "the HostOccurrence.fingerprint read"
    without saying which read (DESIGN.md:474).
- **What remains sound:** tokens as store references, staleness driven by `cycleRevision` for
  email-side changes, payment-row tokens stamped by the attempt's revision, and DD-25's rule
  that the amount is never email-derived.
- **Impact (inferred, with a concrete chain).**
  1. A re-ask card at D+5 shows "I paid $100".
  2. The user edits that occurrence's amount in BillTap, or records part of the payment there.
     No `reevaluate` runs.
  3. The user taps "I paid" on the notification. The card is not stale.
  4. One of two things happens, depending on how a developer resolves the ambiguous wording.
     - The amount comes from the card and the fingerprint from the fresh read. BillTap then
       accepts a stale amount and settlement intent into `billtap-v2.db`, or refuses it as an
       overpayment (`billPaymentLifecycle.ts:543-547`).
     - Both come from the card's read. BillTap refuses `bill_changed`. The finalizer then
       re-issues the card, but it cannot read the host, so the new card shows the same stale
       amount.

  BillTap's guards limit wrong writes. The cost is mainly that the `stale` answer 07 promises
  never happens for host-side changes, and that the one write into BillTap's records can carry
  figures the user did not see.
- **Helpful amendment (proposed):**
  - Stamp each question card with the occurrence fingerprint or fingerprints its decision read.
  - In `act`, compare that stamp with the fresh watch read before deciding. If it differs,
    re-decide that card's decision through the DD-26 eligibility path, and answer
    `stale: decision_changed` with the current card, writing no pending payment.
    - A finer variant compares the decision's non-clock host-input digest instead of the raw
      fingerprint.
  - Leave Undo tokens on payment rows and passive receipts under their attempt-revision rule.
  - State that DD-25's offered amount and DD-21's `expectedFingerprint` come from one read,
    which `act` has just confirmed is current.
- **Developer handoff.** S6 test: mint a re-ask card, `editBill` the owed amount on the same
  occurrence with no `reevaluate`, then `act(i_paid)`. It returns `stale` with a current card
  showing the new remaining amount, and `recordUserPayment` is not called. Control: the same
  change on another occurrence of the bill leaves the card actionable.

## Final Plan Assistance

**Must** (before S3 and S5 freeze the seams):
1. M1: give the displaced-payment subject the attempt, and stamp picker cards with the attempt
   revision. Add the two-payment tests.
2. M2: write the fake's full refusal order into C5 and C9, with the deliberate H-05 difference
   recorded. Add the "hand payment settles the occurrence before resume" case.
3. M3: put the host fingerprint (or the host-input digest) on question cards, check it in
   `act`, and tie DD-25's amount and DD-21's fingerprint to one read. Add the stale-on-host-edit
   test.

**Should:**
- In S6's SEQ-29 test, include the *sequential* repeat after a restart, not only the concurrent
  race. C11 row 2 claims `already_applied` for both, and only the concurrent race follows from
  DD-12's digest equality alone. A sequential repeat needs `act` to derive `position` from the
  token's decision, not from the current length of the supersede chain.

## Proof and Coverage

The ship criteria are concrete and mostly complete. The three amendments above each add one
test that tells the correct behavior apart from the defect. No other material behavior lacks
proof.

## Open Decisions and Residual Risk

- **Observation, premise check requested: `already_paid` while the combined view still owes.**
  BillTap answers `terminal` from its own remaining amount (`billPaymentLifecycle.ts:130`). A
  statement-backed `expected` above BillTap's owed amount can leave the combined view owing,
  for example $20, after BillTap says nothing is owed. DD-26 would close the card, while 07's
  writers never read the combined view, so the user's "Yes, I paid" for the difference has
  nowhere to land. This tension is in the specs (07 defines `already_paid` this way), not a
  design defect. The design should either record it as a host-obligation candidate under H-05
  or H-14, or keep a card when the combined view still owes after `already_paid`. That is the
  owner's or designer's call.
- **Inferred, FEAT-002 data controls: cycle-prompt decision IDs after Disconnect.** Disconnect
  erases decisions (E), so a cycle-prompt chain restarts at position 0 and produces the same IDs
  as the erased chain. Kept records derived from those IDs, such as a `PendingManualPayment`'s
  `operationId`, could then collide with new ones. The trigger is narrow: the same occurrence is
  asked again and answered `i_paid` again after Disconnect. Add it to the Disconnect residual
  risk row for FEAT-002's data-controls design.
