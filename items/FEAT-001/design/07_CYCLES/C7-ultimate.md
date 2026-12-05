# C7: plan-review-ultimate, FEAT-001 DESIGN.md revision 8

Target: `items/FEAT-001/design/DESIGN.md`, revision 8, sha256 `1fa73fcc456e5c2a1084240fa296cbeeac90f1879b26dc60e8fc79455221a980`.
Grounding: the v2.13 specs in `context/specs/BillTap-Email-Payment-Detection/` (03, 05, 06 and 07 read in
full; 01, 04 and 05 read in the sections that bear on this review); `AUTHORITY.md`, `context/SCOPE.md`,
`context/HOST-REFERENCE.md`, `decisions/DECISIONS.md`, the item request; BillTap at `e7a512b`
(read only). Inside the design folder, only `DESIGN.md` was opened.

## Verdict

**Good with targeted amendments.** The architecture stands: the two-store split, the pure engine, one
store queue with identity before expectations, `guardedCommit` around a store commit that never calls
the host, revisions computed by the store from diffs (C3a), the anchored-time transition table and the
slice order all hold up against the specs and the host code. Two seams still need contract text before
S3 and S6 are built:

1. **High.** DD-27 says how a BillTap payment is linked to an email payment, but nothing says what
   happens to the linked pair afterward. Under 03's literal rules, a verified return of that one
   transfer gives Correct and the bill stays paid. That is the false "paid" the specs treat as the
   costliest defect.
2. **Medium.** `act` has no way to produce a fresh card after a host-only change. The design's own
   C11 row says a "Yes, I paid" refused with `bill_changed` "stays actionable", but no path the design
   names makes it actionable again.

Both have small, local fixes. Overall verdict-class: `minor-local`.

## Vision and Architecture Read

The foundation stage (D-001) designs the whole module's contracts and builds the record model, the
pure engine, the email-store commit, the application layer the exercises need and the test kit. It
proves the module halves of exercises 20, 21 and 22 and leaves BillTap read-only (Phase 2 obligations
H-01 to H-17). The design is a sound basis for that. I checked these points and found no problem:

- **No deadlock between the store queue and the host locks.** No store callback awaits the host
  (C3, DESIGN.md:360-362), and BillTap writers never read the combined view (07:387).
- **Decision IDs are safe across store re-creation.** IDs and `operationId`s are derived and include
  a salt (DESIGN.md:325-334). If a new store reuses an old salt, a repeated `operationId` meets
  BillTap's replay check, which compares the request's semantic digest
  (`src/services-v2/services/billPaymentLifecycle.ts:110-114`, `payment_request_conflict`). The
  result is `refused: conflict`, not a silently swallowed payment.
- **Exercise 22 is built correctly.** The finalizer raises `planRevision` from an email-side digest
  (DESIGN.md:335-342), and `reminderPlans` takes its email snapshot before the host read, so
  drop-older-by-revision works for the module's half.
- **Exercise 20 has a complete path.** DD-28 splits a past-due statement into two claims; rule 6
  then reopens the cycle for $20 and raises the `past_due_after_payments` card.

## Material Findings

### High: a verified return of a linked email payment leaves the bill paid

- **Severity:** blocking (High) · **verdict-class:** minor-local · **area:** DD-27 linked pairs.
  This touches C4 "Linking a BillTap payment", rule 6's coverage test (S3) and `combineCycle` (C4/C7,
  H-11).
- **Evidence (verified in the design and specs):**
  - DD-27 defines only how a link is made: it sets `linkedPaymentId`, sets the email allocation's
    `mergedAt` and writes a confirming overlay (DESIGN.md:473-477). After that, "a linked email
    payment counts for nothing in `combineCycle`, and the user's entry counts once"
    (DESIGN.md:569-571).
  - No other text in the design covers a linked attempt. A search for "link" finds nothing on
    corrections, Undo or the user payment disappearing.
  - A return that carries the email payment's confirmation number is owned by the existing attempt
    (03:122 and 03:157). Rule 6 then picks Correct when "other payments still cover the cycle"
    (03:47 and 03:68).
- **Impact (inferred from those contracts):**
  1. An Auto $75 payment A is committed.
  2. The user also records $75 in BillTap (P), for example from a widget, which 07:364 expects.
  3. `reevaluate` links A to P.
  4. A verified return names A's confirmation number.

  A is the attempt that gets marked failed, but it already counted for nothing. P is the same
  transfer, yet it still "covers" the cycle, so the outcome is Correct: the bill stays paid and the
  user is told it is fine. This breaks MN-04's intent, the "Reopen" half of exercise 9 (07:534), and
  exercise 17's "A returned-payment email reprices the debt" (07:542). All of these contracts are
  frozen here.

  There is a second, order-dependent case. If the user later reverses P in BillTap, the result depends
  on timing:
  - **Before the link is recorded:** `combineCycle` counts A (07:374, step 1), so the bill reads paid.
  - **After the link is recorded:** nothing counts, so the bill reads $75 due.

  The same evidence and host state then give different combined answers depending on when
  `reevaluate` ran.
- **What remains sound:** linking instead of double-counting is right (01 H.3, 07:364), and so are
  the overlay and `mergedAt` records.
- **Helpful amendment (proposed):** add one rule to DD-27: *a link records that A and P are one
  transfer.*
  - **Corrections land on P.** A failed, returned or cancellation claim resolved to a linked A
    writes a failed overlay on P (`failedOn` set to the claim's effective date). A records the same
    lifecycle and `endedOn` for history.
  - **Rule 6 treats the pair as one payment.** Neither A nor P counts as "another payment" covering
    the cycle.
  - **No double add-back in step 5.** `combineCycle` never counts a linked A and never adds it back
    in step 5 (07:378), so the pair is added back once, through P's overlay.
  - **A counts again when P is gone.** When `linkedPaymentId` is absent from the occurrence's host
    payments, A counts as it did before the link. `reevaluate` records the unlink by clearing
    `mergedAt` in a recorded decision.
  - **Undo of A withdraws the confirming overlay.** Undo or remove of a linked A also withdraws the
    overlay that confirmed P.
  - **The same rule applies before the link is recorded.** Rule 6's coverage test must use the same
    same-payment pairing as the combined reader (07:374, step 1).

  If the coordinator would rather ask the user than count A again when P disappears, that is a
  product choice to record as a ruling. Either way, one rule must be written down, because two
  implementers would otherwise diverge.
- **Developer handoff:**
  - **S3 tests:**
    - a return resolved to a linked attempt with no separate payment gives Reopen, $75 due and the
      reminder back;
    - the same return with a genuinely separate covering payment gives Correct;
    - a statement add-back over a linked pair counts $75 once, not $150.
  - **S6 test:** Auto, `payByHand`, `reevaluate` (link), a verified return, then a check that the
    snapshot owes $75 and P shows failed.
  - **S6 variant:** link, then reverse P in the fake host; the snapshot must equal the pre-link
    snapshot.
  - **Phase 2 note:** H-14's combined debt view must read P's failed overlay so the debt reprices.

### Medium: `act` cannot produce the current card after a host-only change or a refused "Yes, I paid"

- **Severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C3
  "`act` order" with DD-13, DD-26 and the finalizer.
- **Evidence (verified in the design and specs):**
  - **Step 3 checks a host stamp.** It compares a question card's `hostFingerprints` with a fresh
    host read and returns "`stale` with the current card" on a mismatch (DESIGN.md:343-357).
  - **The finalizer cannot refresh that stamp.** It re-mints a card only when a store revision moves,
    and it may not call the host (DESIGN.md:335-342, 360-362).
  - **Re-decision does not see the fingerprint.** `reevaluate`/`resume` re-decide only an open
    decision whose input digest changed (DESIGN.md:423-426). `DecisionInputs` lists the host facts
    used (owed, adjustments, payments, amount kind and range, card target, last paid, remaining) but
    not the fingerprint (DESIGN.md:245-251).
  - **The fingerprint moves on more than those facts.** H-02 adds in-flight attempts and their Undo
    window (DESIGN.md:925). The 07 suite moves it on reconciliation edits (07:508). BillTap's own
    fingerprint hashes every reconciliation fact plus the resolved occurrence
    (`billCurrentObligations.ts:179`).
  - **The refusal path contradicts steps 1 and 2.** After `i_paid`, the card's decision is answered
    and superseded. Step 1 returns `already_applied` and step 2 returns `stale`. That contradicts "a
    deterministic refusal … leaves the card open and actionable … tapping again makes a new decision"
    (DESIGN.md:347-348) and 01's "Couldn't save this payment … 'Try again'" (01:161).
  - **C11 relies on the missing path.** Its row for a hand payment before `resume` expects
    `refused: bill_changed` with "the card stays actionable" (DESIGN.md:696). The fingerprint has
    moved by definition in that case.
- **Impact (inferred):** two realistic sequences strand a card.
  - **Host-only change.** The user starts a BillTap payment and then undoes it inside its Undo window,
    or makes a reconciliation edit that leaves `remaining` unchanged. Every tap on the open Ask then
    returns `stale` with the same card. Nothing refreshes the card until some decision input changes.
  - **Refusal.** After `bill_changed`, "Try again" returns `already_applied`, or returns `stale`
    with the same card.

  No money is wrong, but 07's "stale with the current card" (07:252) and EX-21's "stays actionable"
  half are not delivered. The fake host's refusal-by-configuration can also hide this in tests,
  because it refuses without moving the fingerprint.
- **What remains sound:** stamping cards with host fingerprints, and refusing to act on an outdated
  card.
- **Helpful amendment (proposed; either option closes it):**
  - **Option (a), preferred because it keeps `act` self-sufficient:** in step 3, when the store stamps
    match and only `hostFingerprints` differ, or the card's question still stands after a refused
    pending payment, re-run that subject's decision against the fresh host read. Write it as a new
    decision with a new card and token (and, for `i_paid`, a new `operationId`), skipping the "same
    digest writes nothing" rule because the stamps are new. Return `stale` (`cycle_changed`) with
    that card.
  - **Option (b):** add each stamped occurrence fingerprint to the re-decision digest, and make steps
    1 and 2 skip an answer whose pending payment ended `refused`. This relies on a later `reevaluate`.

  Either way, also state what a repeat tap returns while the payment is still `saving`. `ActResult`
  has `saving` (07:241), and 01:160 says the card can't be tapped again until BillTap confirms.
- **Developer handoff (S6 tests):**
  - **[EX-21] refusal half, using a refusal that moves the fingerprint:** a partial `payByHand`
    before `resume` gives `bill_changed`. Then "Try again" on the returned or current token records
    once, under a new `operationId`.
  - **Host-only staleness:** `startUndoWindowPayment`, then its Undo. `act(record)` returns `stale`
    with a card whose token differs, and the next tap on it applies.

## Dependency Readiness

The BillTap components the design relies on (`withBindingWriter`/`withBillOccurrencesLocks`, the
lifecycle's request-ID replay, the obligation fingerprint) were spot-checked at `e7a512b` and match
how the design uses them. Their gaps are already host obligations (H-02, H-04, H-05). Nothing
module-side needs to be repaired before integration.

## Final Plan Assistance

- **Must (before S3):** add the DD-27 linked-pair rule from the High finding to C4. Make rule 6's
  coverage test and `combineCycle` step 5 treat a linked or same-payment-paired A+P as one transfer.
  Add the S3 tests listed there.
- **Must (before S6):** close the `act` re-mint path with option (a) or (b) from the Medium finding.
  Then reconcile steps 1 and 2 with the refusal rule, and the C11 hand-payment-before-resume row with
  that path.
- **Should:** add the S6 tests named in both handoffs. Use a fingerprint-moving refusal in the EX-21
  refusal variant so the fake host's refuse-by-configuration cannot hide the stranding.

## Proof and Coverage

- **High finding:** S3 tests for Reopen vs Correct on a linked attempt, and step-5 add-back once per
  pair. S6 tests for EX-17's module half without debt (link, return, $75 due) and for the
  reversal-after-link case matching the pre-link snapshot.
- **Medium finding:** S6 tests for "Try again" after `bill_changed` (records once, new
  `operationId`), and for a host-only fingerprint move followed by a fresh card that applies.

## Open Decisions and Residual Risk

- **Product choice (under the standing mandate):** when a linked user payment disappears from BillTap,
  count the email payment again (the recommended default, matching the pre-link combined view) or
  ask. Record it as a ruling.
- **Unchanged from the design's residual table:** host-side ordering for plans that change only on
  the BillTap side rests on H-13's `sourceFrontier`. The module half (email `planRevision`) is sound.
