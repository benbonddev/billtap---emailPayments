# C11: plan-review-ultimate of FEAT-001 DESIGN.md (revision 12)

Reviewer: plan-review-ultimate 0.2.4, fresh delegated session (independent lane, no nested reviewer).
Target: `items/FEAT-001/design/DESIGN.md`, revision 12. In the design folder only that file was opened.
Grounding: specs v2.13 (`context/specs/BillTap-Email-Payment-Detection/` 00, 03, 04, 06 and 07 in full, plus
targeted parts of 01 and 05), `context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/IN-FORCE.md`
(D-001 to D-004), and BillTap at `e7a512b`. Per D-003, nothing under `src/services/email-payments/` or the two
excluded test folders was opened. One grep that would have crossed that path was refused and was then re-run
on the permitted folders only.

## Verdict

**Good with targeted amendments.** The architecture holds up. It has a pure engine and a store with one
commit path. Its identity, revision and write-effect rules are explicit. Host facts are re-derived from
BillTap's code and checked against it. The slices are ordered by real dependencies. Three seams around
"Yes, I paid" and the combined view still need an amendment each. Every one is a contract-tightening fix
(Medium) inside the current direction. None asks for redesign. There are no High findings.

## Vision and architecture read

- **Goal (D-001).** Design the whole module's architecture and every contract between its components. Build
  the foundation: the records, the store with its kept ledger, the pure engine, the application layer, and the
  test kit. Prove the module portions of exercises 20, 21 and 22. The design serves that ask. Scope fidelity
  holds: detection, the connector, the verifier, the directory, the scheduler and the mail-dependent API are
  FEAT-002's, with frozen shapes (C8). The acceptance claim moves to FEAT-002 as D-001 rules.
- **Boundaries kept.** BillTap is read-only. Host gaps become obligations H-01 to H-17. D-003 is honored:
  no handback onto the occupied path (H-16), and no reuse of the earlier code.
- **Load-bearing seams reviewed.** C3 `transact` (identity, then expectations, then finalizer), the C3a
  write-effect table, the `act` order and card stamps, C5 (host port plus the DD-39 adapter procedure),
  `combineCycle` (DD-38), C9 (fake host and suite), and the C11 interleavings.

### Host claims checked at `e7a512b` (all verified unless noted)

| Design claim | Evidence |
| --- | --- |
| A dated payment settles unless classed `partial` (DD-38) | `src/utils/billPaymentTarget.ts:218-245` (`resolveSettlement`) |
| Request fields for DD-39 step 3 (`reconciliation` source, `undoWindowMs` 0, `cashInclusion`, `debtInclusion`, `settlementIntent`, `expectedBillFingerprint`, `postedOn`) | `src/domain/bills/paymentAttempt.ts:44-72` |
| Precedent: begin, then finalize with flush, refused unless `applied` | `src/services-v2/services/billPaymentReversal.ts:742-782` |
| Lock helpers, and "a changed lock set throws" (H-04) | `src/services-v2/services/billDebtWriteAuthority.ts:35`; `src/services-v2/services/billService.ts:484-514` |
| `excluded` debt inclusion means the payment still writes the ledger (H-05 note) | `src/services-v2/services/billPaymentLifecycle.ts:549-556` |
| `op:` + 64 hex is a valid request ID | `src/domain/goals/planningPolicy.ts:15` (`idSchema`, at most 256 characters) |
| Lifecycle replay and terminal order | `src/services-v2/services/billPaymentLifecycle.ts:100-152` (used in M1) |

H-07 cites `src/types/bill.ts:25`. The lifecycle status type is at `:31`. The intended symbol is clear, so this
is a stale line number only, not a finding.

## Material findings

### M1. The adapter checks the fingerprint before "nothing remaining", so a hand payment can never return `already_paid`, which contradicts C9, C11 and S6

- **Severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C5 adapter procedure step 2 (H-05); C9 host suite; S5 ship criterion
- **Evidence (Verified in code):**
  - The step 2 order is target, then the full fingerprint (`bill_changed`), then `blockedBy`, then "settled
    with nothing remaining" (`already_paid`), then the ceiling (`DESIGN.md:587-591`).
  - The C9 suite says "a full hand payment before a resume answers `already_paid`, a partial one
    `bill_changed`" (`DESIGN.md:755-756`). The fake's `recordUserPayment` "follows C5's mapping table row by
    row" (`DESIGN.md:748-749`). C11 says "`refused: bill_changed` (or `already_paid` when nothing is owed)"
    (`DESIGN.md:798`). S6 says "`already_paid` closes the card" (`DESIGN.md:944`). Residual-risk row 2
    (`DESIGN.md:1077`) and DD-26's `already_paid` terminal depend on that path.
  - Any completed BillTap payment moves the full fingerprint:
    - H-02 builds it from BillTap's history fingerprint.
    - BillTap's display fingerprint itself hashes `paidAmount`, `paidDate` and `settlementIntent`
      (`src/domain/bills/paymentAttempt.ts:297-312`).
    - 07's suite lists "the fingerprint changing on a payment" (07 "One contract suite").
    - S6 relies on a partial hand payment moving it (`DESIGN.md:934-935`).
  - BillTap's own lifecycle answers `terminal` before any staleness check. Line 100 reads "Replay precedes
    source/basis staleness". `remainingCents === 0` is `terminal` at `:130`, and `payment_source_changed`
    comes at `:145` (`src/services-v2/services/billPaymentLifecycle.ts:100-145`).
- **What remains sound:** look-up first, one writer transaction under the locks, the target check first (a
  missing or re-keyed target is never `already_paid`, DD-09), and the closed transient set.
- **Impact:**
  - With step 2 in its current order, a full hand payment answers `bill_changed`.
  - `already_paid` is then reachable only with an unchanged fingerprint and nothing owed. `act`'s ceiling
    pre-check already refuses that case (ceiling = remaining = 0, so `above_billtap_amount`,
    `DESIGN.md:693-695`), except on linked-card bills, whose ceiling is null.
  - As a result, S5's ship criterion requires two cases that no single fake can pass.
  - A real adapter built to H-05 would fail the C9 case in Phase 2.
  - A user who paid in BillTap sees "Couldn't save this payment" instead of the card closing.
- **Helpful amendment:**
  - Reorder step 2: (a) target missing, canceled or no longer an occurrence → `target_changed`; (b) the target
    exists and BillTap's remaining is 0 → `already_paid`; (c) full fingerprint differs → `bill_changed`;
    (d) `blockedBy`; (e) the ceiling. This mirrors BillTap's own order (terminal before staleness, and before
    `payment_pending` at `:152`).
  - In C9, say that every completed fake payment, full or partial, moves the full fingerprint, so the
    parenthetical at `DESIGN.md:752` cannot be read as "only Undo-window payments".
  - Align the C11 row at `:798` with the new order.
- **Developer handoff (S5, S6):** suite cases for each of these:
  - a full hand payment → `already_paid`
  - a partial hand payment → `bill_changed`
  - a reconciliation edit that still leaves an amount owed → `bill_changed` (C9-1 stands)
  - a reconciliation edit to $0 → `already_paid`
  - a re-keyed target whose new slot owes nothing → `target_changed`

  In S6, a full hand payment before `resume` closes the card, `ResumeReport.alreadyPaid` is 1, and nothing is
  recorded.

### M2. A refused "Yes, I paid" card goes stale under the design's own rules, and nothing mints its replacement

- **Severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C3a and the finalizer; the C4 `act` order; DD-26; S6 exercise 21
- **Evidence:**
  - The specs require the card to stay usable. 07 "What BillTap calls": "if BillTap refuses it, the card
    shows why and stays actionable". 01 "Wording" row "BillTap refused a 'Yes, I paid'" gives "Couldn't save
    this payment", BillTap's reason and "Try again" (`01-Experience.md:161`). SEQ-37
    (`05-Testing-and-scenarios.md:378`) says the same.
  - The design (Verified in text):
    - Every `PendingManualPayment` write raises its occurrence's `cycleRevision` (C3a, `DESIGN.md:325`).
    - The finalizer marks stale every open card whose stamps moved, and never re-stamps a card itself. A
      replacement card comes only from a new decision made with a fresh host read (`DESIGN.md:343-351`).
    - Question cards (`re_ask`, `earlier_open`, …) compare `cycleRevisions` (`DESIGN.md:366`).
    - `act` step (1) skips refused answers. Step (2) answers `stale` when the card's decision has been
      superseded (`DESIGN.md:352-357`).
    - DD-26 re-decides a subject only when its current decision is open (`DESIGN.md:440-444`).
  - 07's button table has no action for "Try again" (07 "Every button has one action").
- **Status:** the rules are verified in the design. The failure chain is inferred from them.
- **What remains sound:**
  - the pending payment is saved in the decision commit
  - a resume reuses the same `operationId`, and a new decision gets a new one
  - step (1) carves out refused answers
  - a replacement card needs a fresh host read
- **Impact:**
  1. `act(i_paid)` commits the pending payment. That raises the cycle's revision, so the re-ask card is marked
     stale unless that commit rewrites it.
  2. The refusal write raises the revision again.
  3. The answer is a new decision on the card's subject (DD-12, position + 1), so step (2) answers `stale` for
     the old token.
  4. The subject's current decision (the user's answer) is not open, so DD-26 never re-decides it, and no
     replacement card is minted.

  Exercise 21's refusal half and SEQ-37 then have no actionable card, or the implementer invents a state rule
  at S6, which is a decision-level deviation on the critical path. "Try again" has no `CardAction`, so the
  wording-table contract test (07) cannot map it.
- **Helpful amendment (one rule at the seam):**
  - A deterministic refusal leaves the subject's decision open: a successor decision with result `asked` and
    reason = the refusal code.
  - In the same `resume` run, after a fresh watch read for that bill (taken outside the store queue, as DD-26
    already does), re-decide the subject. That mints the "Couldn't save this payment" card with its reason,
    with "Try again" mapped to `i_paid`.
  - A tap on the old token then answers `stale` with this card (`cycle_changed`). A tap on the new card
    reaches step (4) and makes a new decision with a new `operationId`.
  - This keeps the finalizer rule intact, because the replacement comes from a decision with a fresh read.
  - If the designer prefers not to add a successor decision, an equivalent fix is to state that a decision
    whose only successor is a refused `i_paid` answer counts as current for step (2) and as open for DD-26.
    The refusal commit must then write the card. Either way, state it once, in C4 `act` and in C3a's notes.
- **Developer handoff (S6):** for EX-21's refusal half, assert all of these:
  - after `resume`, `billStatus().cards` holds exactly one open card for the cycle, showing the refusal reason
    and an `i_paid` action
  - the token from before the refusal answers `stale` with that card
  - tapping the new card records once, with a new `operationId`

  Add one refusal with the host unchanged (for example, the fake's `debt_reconciliation_required`). It should
  reach step (4) on the next tap without a `stale` round trip.

### M3. A BillTap payment entered while an email payment counts settles BillTap's side, so if that email payment is later returned or undone, the cycle still reads "paid"

- **Severity:** contract-tightening (Medium) · **verdict-class:** minor-local · **area:** C4 `combineCycle` (DD-38) and rule 6's coverage test; symmetry with DD-34 and DD-35
- **Evidence:**
  - With no expected amount, owed = BillTap's side less the counted email payments BillTap does not hold.
    BillTap's side is `remainingCents` "while every BillTap payment still counts". It is recomputed only when
    an overlay fails or a BillTap payment is flagged (`DESIGN.md:503-512`).
  - BillTap's law: a valid payment date settles; only an explicit `partial` restores arithmetic
    (`src/utils/billPaymentTarget.ts:218-245`). Verified.
  - DD-35 already names this hazard for the module's own write path. The intent is `partial` "whenever the
    decision counted an email payment … so its remaining must stay arithmetic for a later return to reopen
    the cycle" (`DESIGN.md:696-698`). BillTap's own sheet, widget and notification payments are not covered.
  - DD-27: a later BillTap payment that fails the same-payment test raises "Receipt differs", and its "It's a
    separate payment" answer keeps both payments counting (`DESIGN.md:491-496`).
  - Spec: the cycle "reopens only if the remaining payments no longer cover it" (03 "Watch period and
    corrections"). 07's steps 4 and 5 use arithmetic. Principle 7 says "A false 'paid' can cost a late fee."
- **Status:** the rules are verified (design and BillTap). The chain is inferred from them.
- **Impact (failure chain):** a $100 fixed bill with no statement.
  1. A verified $60 receipt → Ask → "Partial" → the $60 email payment counts, with no expected amount set.
  2. The user pays the remaining $40 through BillTap's sheet, a widget or a notification. BillTap's default
     intent is settled. DD-27 sees different amounts and raises "Receipt differs"; the user answers "It's a
     separate payment".
  3. Combined result: BillTap's side is $0 and $0 is owed. That is correct so far.
  4. A verified return of the $60 arrives. Rule 6's coverage test still sees BillTap's side at $0, so it picks
     Correct ("the bill stays paid") instead of Reopen.
  5. `combineCycle` shows $0 owed and the reminder stays suppressed, while $60 is in fact unpaid. An Undo of
     the $60 (a misread) ends the same way.

  Under 07's arithmetic the cycle would reopen for $60.
- **What remains sound:** DD-38's core choice is right. BillTap's own settle-by-date law governs BillTap's side
  and keeps the combined view consistent with what BillTap shows. DD-34 and DD-35 are right for `i_paid`.
- **Helpful amendment (a rule to record; recommended default):**
  - Extend DD-38 with one rule. A BillTap payment with intent `settled` settles BillTap's side only while a
    particular email payment counts, when two things hold:
    - its `paidOn` is on or after the effective date of an email payment that counted on the cycle
    - BillTap does not hold that email payment
  - Once that email payment stops counting (failed, cancelled or withdrawn), BillTap's side for the combined
    view and for rule 6 becomes `owedCents` less the BillTap payments that still count, with today's
    reconciled cap.
  - This applies DD-35's rationale to BillTap's own payment paths. It stays inside the pure engine, needs no
    host change and writes nothing to `billtap-v2.db`. The inputs (`payments[].paidOn` and `intent`, and the
    attempt's effective date and lifecycle) are already in `HostOccurrence` and the view, so replay holds.
  - Weaker alternatives:
    - A host obligation H-18: BillTap's own payment paths record `partial` on a cycle where the combined view
      counts an email payment. This depends on Phase 2, and on surfaces that 07 keeps out of the writer path.
    - Accept the risk. Then add a Residual Risks row with its flip cost: a false "paid" with a Correct notice
      only.
- **Developer handoff:**
  - S3 `combineCycle` cases:
    - (i) the chain above → $60 owed after the return
    - (ii) a BillTap settling payment dated before the email payment → the return keeps $0 (the user's own
      earlier settlement stands)
    - (iii) an Undo of the email payment in (i) → $60 owed
  - S6: in (i), rule 6 picks Reopen, not Correct, and the plan returns to the reminder.

## Dependency readiness

| Selected component | Right owner? | Ready for this plan? | Action |
| --- | --- | --- | --- |
| BillTap payment lifecycle (`beginBillPaymentInTransaction`, finalize) | Yes | Yes. Its replay and terminal order already supports M1's reordering (`billPaymentLifecycle.ts:100-152`) | Mirror its order in the adapter procedure (M1) |
| BillTap settlement law (`resolveSettlement`) | Yes, for BillTap's side | Behaves as DD-38 states | No host repair. Add M3's guard in the module |
| Lock helpers (`withBindingWriter`, `withBillOccurrencesLocks`) | Yes | Yes. A changed lock set retries 3 times, then throws, which matches H-04's "throws" | None |
| Reconciliation-source replacement precedent | Yes | Yes (`billPaymentReversal.ts:742-782`) | None |
| Fake host (C9) | Yes | Conditional: its fingerprint rule must be unambiguous (M1) | State that completed payments move the full fingerprint |

## Final plan assistance

**Must**
1. M1: reorder C5 step 2 (`already_paid` after the target check and before the fingerprint), clarify C9's
   fingerprint rule, and align C11 `:798`.
2. M2: define the transition for a refused `i_paid` (an open successor decision, re-decided with a fresh read,
   minting the "Couldn't save" card), and map "Try again" to `i_paid`.
3. M3: record the DD-38 extension (recommended) or one of the stated alternatives, with the S3 and S6 cases.

**Optional**
- 05 "Checks after every step" runs eleven invariants after every step of every scenario. The testbed could
  check the module-level ones after each exercise step, at low cost: Allocation, Trust direction, Field
  ownership, One owner, and Residency as "the fake host's records change only through
  `recordUserPayment`". The design runs only Replay after each step (`DESIGN.md:967-968`). This is not a
  finding, because the harness and catalog are FEAT-002's under D-001.

## Proof and coverage

The amendments add cases to existing slices only. No new slice is needed.
- **S5:** the five `recordUserPayment` ordering cases listed under M1.
- **S6:** EX-21's refusal half with a stale old token and a working new card, plus the refusal with the host
  unchanged (M2); a full hand payment before `resume` closes the card (M1); M3 case (i) at the app layer,
  where the rule picks Reopen and the reminder returns.
- **S3:** M3 cases (i) to (iii) on `combineCycle`, with expected figures hand-worked from 07's arithmetic and
  BillTap's law, never from the code.

## Open decisions and residual risk

- **M3 is product-shaped.** It decides whether a BillTap "settled" mark made while an email payment counted
  is the user's own whole-bill assertion. The recommended default follows the design's answer for `i_paid`
  (DD-35). If DD-38's register entry (`04_DECISIONS.md`, not opened under this review's boundary) already
  decides it, then the public face in DESIGN.md must carry the rule, because `combineCycle` is a seam
  BillTap's reader will call (H-11).
- **Nonce source (below the bar):**
  - DD-40 draws 128 random bits when the store is created.
  - C1 has no randomness port, and `npm run check` bans `crypto.getRandomValues` outside the `Clock` file.
  - The testbed also needs a fixed nonce for reproducible IDs.
  - The S2 implementer can add a `nonce` input to `createStore`, or a port. BillTap already loads the
    `getRandomValues` polyfill (`index.js:5`).
- **Checked and found sound:**
  - the transaction rule (identity, then expectations, then finalizer)
  - the C3a staleness scopes for unrelated commits
  - the `act` stale-reason precedence
  - the DD-12 and DD-40 identity derivation, including that `op:` IDs fit BillTap's ID schema
  - the guarded-commit lock order, with no host call inside a store callback, so no deadlock path was found
  - the banking-calendar example (`2026-11-25` is a Wednesday; settlement ends Tuesday `2026-12-01`)
  - the DD-39 request fields against BillTap's schema
  - the S1 to S9 dependency edges and the critical path

**Verdict line:** Good with targeted amendments · overall verdict-class: minor-local · High 0 · Medium 3
