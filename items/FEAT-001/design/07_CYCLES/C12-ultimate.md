# C12: plan-review-ultimate on FEAT-001 DESIGN.md (revision 13)

Fresh delegated review: the skill was applied directly, with no nested lanes. Target:
`items/FEAT-001/design/DESIGN.md` (frontmatter revision 13). Abbreviations used below:
`DESIGN` is that file. `00`..`07` are the v2.13 specs under
`billtap---emailpayments-src/context/specs/BillTap-Email-Payment-Detection/`. Host paths are in the BillTap
checkout at `e7a512b`. I read none of the excluded email-payments paths.

## Verdict

**Good with targeted amendments.** The architecture holds up: a pure engine, one guarded email-store
commit, a host port re-derived from BillTap's real lifecycle, and a test kit that runs exercises 20, 21 and
22 on the production decision path. The host procedure and lock claims I spot-checked match the code. I
found one High finding and three Medium findings. Each can be fixed with a small change to the design.

- **High:** the frozen `combineCycle` law makes an "Update" overlay read $0 due where 07 exercise 37
  requires $10.
- **Medium:** DD-44 promises behavior after an Undo that the view cannot express.
- **Medium:** a statement's claims can share one decision identity.
- **Medium:** DD-42 can make a bill silently inert.

## Vision and Architecture Read

FEAT-001 (D-001) freezes the whole module's contracts and builds the foundation: the record model with
the E/K split, the store port with memory and SQLite stores, the pure engine, the application layer, the
fake host, the fake mailbox and the testbed. It proves the module portions of exercises 20, 21 and 22.
BillTap is read-only. Its missing capabilities become obligations H-01..H-17.

The design's three load-bearing choices are sound and should be kept:

- **DD-38:** BillTap's own remaining amount is authoritative for BillTap's side.
- **DD-39:** the adapter looks the payment up first, then begins and finalizes in one transaction.
- **DD-23:** revisions come from the write-effect table, with a finalizer stamping inside the transaction.

I traced these against the code and found them sound:

- **Exercise 20.** DD-28's past-due claim leads to a balance assertion, and `combineCycle` step 5 gives $20 due.
- **Exercise 21.** The crash and resume path, and the DD-43 refusal path (a partial hand payment moves the
  fingerprint, and the fake answers `bill_changed`), both check out.
- **Exercise 22.** The Undo raises `cycleRevision`, the finalizer raises `planRevision`, and the reference
  engine drops the older plan.
- **Identity.** IDs derive from salt, subject and position, so two surfaces tapping the same card collapse
  into one `already_applied`.
- **Concurrency.** The C11 interleavings are covered.

## Material Findings

### F1 (High): `combineCycle` ignores an "Update" overlay's amount, so exercise 37 reads $0 due instead of $10

`severity: blocking` · `verdict-class: minor-local` · `area: C4 combineCycle (DD-38), slice S3; H-11 consumers`

- **Evidence:**
  - DESIGN:511-528. In the branch with no expected amount, BillTap's side is `remainingCents` "while every
    BillTap payment still counts".
  - It is recomputed only "when an overlay marks a BillTap payment failed, or a BillTap payment is
    flagged", and then it is "$0 if one of them has intent `settled`".
  - 07:562, exercise 37: "The user enters $100 paid; a verified receipt for $90 arrives; the user taps
    'Update'". The required result is "every surface shows one $90 payment and $10 due".
  - 07:374 and 07:377 say an overlay's amount replaces the entered amount in the amount owed.
  - BillTap's law, `src/utils/billPaymentTarget.ts:211-272` (`resolveSettlement`): a dated payment not
    classed `partial` settles whatever its amount. So the $100 entry reads `remainingCents: 0`.
  - The design never addresses an overlay that changes an amount. SEQ-21 appears only in S3's list at the
    engine layer (DESIGN:891), and the required "settled-short" test (DESIGN:525-527, 888) would encode
    $0 for this same shape.
- **Status:** Verified in code and spec text.
- **What remains sound:** DD-38 is right for BillTap entries no email has amended. The recomputes for a
  failed overlay and a flagged payment also stand, and overlays stay the only email write on user entries.
- **Impact:** A $100 entry (settled by default) updated to $90 gives:
  - combined remaining $0, so the cycle reads settled;
  - a `reminderPlans` receipt in place of the reminder, while $10 is still owed.

  That is a false "paid" (00:72, principle 7). `combineCycle` is frozen and shared with BillTap's
  `readCombinedBills` (DD-06, H-11), so the wrong figure reaches every surface. If it is found at
  FEAT-002 acceptance, a frozen money contract has to reopen.
- **Helpful amendment:**
  - Add a third recompute trigger. A BillTap payment whose confirmed overlay changes its amount counts at
    the overlay amount, and its `settled` intent no longer settles BillTap's side by date. BillTap's side
    then becomes `owedCents` less the counted BillTap payments at their combined amounts, floored at $0.
    The existing `reconciled` adjustment still applies.
  - If DD-38 is instead meant to override exercise 37, record that as a decision with its rationale against
    principle 7. The design cannot stay silent on it.
  - State the follow-on either way. `userPaymentCeilingCents` is BillTap's remaining, which is $0 here, so
    DD-35's ceiling still refuses an `i_paid` for the $10 (DESIGN:708-711). BillTap's own guard refuses any
    payment above its remaining too (`src/services-v2/services/paymentOrchestrationService.ts:642-646`).
    The design should name how the user clears that $10, for example by editing the entry in BillTap or
    with a whole-bill answer that sets `settledAmount`. That choice is the designer's.
- **Developer handoff:** In S3, add `combineCycle` cases for a $100 bill with a $100 BillTap entry (intent
  `settled`) and a confirmed overlay:
  - $90: remaining 1000, not settled;
  - $100: 0;
  - $110: 0, never negative.

  In S6, add a `[SEQ-21]` test: after Update, `reminderPlans` returns `normal` and `snapshot` shows one $90
  payment and $10 due.

### F2 (Medium): DD-44's "undone" branch has no input, because withdrawn email payments are left out of the view `combineCycle` reads

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C2 PaymentAttempt.withdrawnBy, C7 EmailCycleView, C4 combineCycle (DD-44)`

- **Evidence:**
  - DESIGN:235: a withdrawn payment "is left out of `emailPayments`".
  - DESIGN:399: `combineCycle(host: HostOccurrence, view: EmailDerived<EmailCycleView>)` is pure over those
    two inputs.
  - DESIGN:519-524, DD-44: "when one is returned, failed, cancelled or undone, BillTap's side is computed
    from amounts".
  - 07:185: the view's statuses are `accepted | failed | cancelled` only.
  - The DD-44 test names only the returned variant (DESIGN:526-528).
- **Status:** Verified in the design text. This is an internal contradiction.
- **What remains sound:** DD-44's rule and its returned, failed and cancelled cases, which stay visible
  through `endedOn`. Withdrawn payments rightly count for nothing.
- **Impact:** Take a $60 email payment, then a $40 hand payment in BillTap (default `settled`, dated
  after it), then Undo of the $60. The view no longer contains the $60, so BillTap's `remainingCents` of 0
  governs. The bill reads $0 due with a receipt plan, where DD-44 promises $60 due. "Remove" after 7 days
  behaves the same way. Any fix must not regress DD-30: undoing the email side of a linked pair leaves the
  user's entry as entered (DESIGN:509, DESIGN:977-979).
- **Helpful amendment:** Choose one of two:
  - **(a)** Keep withdrawn payments in `EmailCycleView.emailPayments` as rows that count for nothing:
    `status: 'withdrawn'`, `endedOn` set to the withdrawal date, and `linkedTo` kept. This is an additive
    change to 07's type. DD-44's reliance test then runs over accepted, ended and withdrawn payments that
    are not linked.
  - **(b)** Drop "undone" from DD-44 and record why.

  Option (a) matches DD-44's own text.
- **Developer handoff:** In S3, add the DD-44 case with Undo and with remove ($60 due). Also add a linked
  pair whose email side is undone, which must still show the user's entry as entered.

### F3 (Medium): a past-due statement's claims can share one decision ID

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C2 Claim.eventKey, C3 commit identity, C6 evidence seam (DD-24, DD-28); S2, S3, S6 and FEAT-002's pipeline`

- **Evidence:**
  - DESIGN:234: `eventKey` is "the event's index in the email, identical across interpretations".
  - DESIGN:239 and DESIGN:335-337: a claim decision's subject is `{observationId, eventKey}`, and its ID is
    `sha256Hex(stableStringify({salt, subject, position}))`.
  - DESIGN:453-455: "one event yields one decision".
  - DESIGN:429-431: `decide` returns one proposal per claim.
  - DESIGN:456-458, DD-28: one statement arrives as a past-due claim and a statement claim.
  - 02:237: "Each amount and date belongs to the event its wording describes".
  - 02:239: a statement's own claim can come with a past-due claim and a scheduled claim.
  - 06:36: `extractClaims` tags each field with "the event it belongs to".
- **Status:** Verified in the design and spec text. Whether a collision happens depends on how FEAT-002
  numbers events (Inferred).
- **What remains sound:** The way identity is derived, and DD-24's rule that interpretations of one event
  share a key.
- **Impact:** Suppose the pipeline gives a statement's past-due and statement claims (or its scheduled
  claim) the statement's single event index, which is a natural reading of 02. Then:
  - `decide` emits two proposals with the same subject and position;
  - they get one decision ID with two digests, in one commit;
  - C3 defines identity conflicts only against stored records, so the second write overwrites the first,
    or throws.

  This is the path exercises 20 and 29 take. The testbed's stand-in and FEAT-002 can each pick a different
  convention, so S6 passing proves nothing for FEAT-002.
- **Helpful amendment:**
  - In C2 and C6, state that `eventKey` identifies one claim within an interpretation, and the same claim
    keeps it across interpretations.
  - State that a statement's statement, past-due and scheduled claims carry distinct keys. Alternatively,
    add the claim kind to the subject.
  - In C3, state that a commit whose `identities` repeat a decision ID throws as a programming error.
- **Developer handoff:**
  - S2: add a store-suite case for a duplicate identity in one commit.
  - S3: the DD-28 test asserts two distinct decision IDs.
  - S6: `t.evidence.statement` follows the C6 rule.

### F4 (Medium): DD-42 can leave a bound bill silently inert, and how many bills it affects is unmeasured

`severity: contract-tightening` · `verdict-class: needs-investigation` · `area: DD-42, C5 HostBill.captureComplete, C7 EmailBillStatus.notes, H-01`

- **Evidence:**
  - DESIGN:157 and DESIGN:589-591: an incomplete capture means no money decision and no card, and
    reminders stay normal "until a later read is complete". C7 adds no note for this state, and 07:173's
    `notes` list has none.
  - Host, `src/domain/bills/openObligations.ts:271-303`: attestable codes stay open unless every slot
    before `from` has a recorded payment, a cancellation or a reconciliation. Any open question makes
    `currentOutstandingComplete` false.
  - `src/domain/bills/occurrenceState.ts:171` and `:173` raise these codes on any due-date or recurrence
    change and on any amount change.
  - `:189-194` adds `BILL_SOURCE_MEANING_REQUIRES_RECONCILIATION` whenever `sourceCalendar` is missing or
    is not `dated_obligation`. That code is not attestable, so it never clears.
    `src/domain/bills/sourceCalendar.ts` also defines `repayment_container` and `undated`.
  - 00:70, principle 5: "When rules cannot decide, BillTap asks a one-tap question."
- **Status:** The triggers are verified in code. How many bills they affect is inferred, since no
  deployment facts were supplied (AUTHORITY.md).
- **What remains sound:** Refusing money decisions on an unreliable BillTap remaining (principle 7), and
  scoping that refusal to one bill.
- **Impact:** Two kinds of bill read `captureComplete: false` on every run:
  - a variable bill whose amount was ever edited and that has one unmarked past slot;
  - any bill without a `dated_obligation` calendar.

  For those bills the module never records, holds or asks, and never tells the user why. The exercises use
  a fake host with `captureComplete: true`, so nothing in FEAT-001 would reveal how many bills this hits.
- **Helpful amendment:**
  1. Make the state visible with an additive `EmailBillStatus` note (for example `'billtap_needs_review'`).
  2. As the next evidence step in H-01, classify each BillTap question code. Some make the occurrences the
     module reads unreliable. Others concern only series history the module never consumes and need not
     block.
  3. Add a Residual Risks row with a Phase 2 measurement over real bills.
  4. The designer chooses whether an incomplete bill degrades to Ask-only (no Auto, no hold, no `i_paid`
     pre-fill) instead of doing nothing.
- **Developer handoff:** S6's DD-42 test also asserts the note. S5's fake accepts `captureComplete: false`
  per bill.

## Dependency Readiness

- **BillTap's payment lifecycle, settlement law and locks:** affirmed as the right owners, with nothing to
  repair. I verified:
  - the order of the replay, terminal and staleness checks in begin
    (`billPaymentLifecycle.ts:101-189`);
  - the finalize refusal set (`:641-656`);
  - the request schema (`src/domain/bills/paymentAttempt.ts:45-73`);
  - the non-reentrant mutex (`src/utils/keyedMutex.ts:13-38`);
  - the rollback precedent (`src/services-v2/services/billPaymentReversal.ts:741-780`);
  - the overpayment and debt-inclusion guards (`src/services-v2/services/paymentOrchestrationService.ts:642-669`).

  DD-39's lookup-first step correctly avoids `payment_request_conflict` (`billPaymentLifecycle.ts:110-114`).
- **H-04 note (not a finding):**
  - `withBillOccurrencesLocks` re-runs its operation up to three times when
    `BillOccurrenceLockSetChangedError` escapes it (`src/services-v2/services/billService.ts:489-511`).
  - `assertOccurrenceLocks` throws that error from inside operations (`:524-532`).
  - So if the adapter asserts locks after `commit` has run, `commit` runs again, and the identity check
    answers `already_applied`.
  - That is safe, but `act` would then report `already_applied` for its own first tap. H-04 should say the
    adapter asserts its locks before it calls `commit`.

## Final Plan Assistance

**Must:**

1. **F1:** add the overlay-amount trigger, or record the deviation from exercise 37, and name how the user
   clears the remaining $10.
2. **F2:** keep withdrawn payments visible to `combineCycle` (option a), or narrow DD-44 (option b).
3. **F3:** pin `eventKey` uniqueness in C2 and C6, and add the duplicate-identity guard in C3.

**Should:**

4. **F4:** add the note, the per-code classification, and the residual-risk row with its Phase 2
   measurement.

**Optional:**

5. Name the `Random` port in C1, in `createStore`'s parameters and in H-10 (see residual risk).
6. Recompute the plan digest when an occurrence's question cards open or close (see residual risk).

## Proof and Coverage

- **S3 (`combineCycle`):**
  - overlay amounts below, equal to and above the entry (F1);
  - DD-44 under Undo and under remove, plus a linked pair undone (F2);
  - DD-28 producing two distinct decision IDs (F3).
- **S2:** a commit whose identities repeat an ID throws (F3).
- **S6:**
  - `[SEQ-21]` with Update gives $10 due and the `normal` plan (F1);
  - the DD-42 test asserts the visible note (F4).

## Open Decisions and Residual Risk

- **Designer decisions:**
  - how the user clears the $10 that F1 leaves while BillTap holds a settled entry;
  - whether F4 degrades an incomplete bill to Ask-only.
- **The `Random` port is named only in the `StoreMeta` row (DESIGN:253).** It is missing from:
  - the C1 ports (DESIGN:193-202);
  - `createStore` (DESIGN:345);
  - the `createEmailPayments` dependencies (DESIGN:648-650);
  - H-10 (DESIGN:1076).

  DD-40 relies on it being a cryptographically secure source. BillTap already ships
  `react-native-get-random-values` (`package.json:93`), so the risk is low. Still, the obligation should
  name that property.
- **Plan revisions do not move when only question cards change.**
  - DD-29's digest includes open question cards (DESIGN:347-349).
  - The finalizer recomputes it only when `cycleRevision` rises or binding settings change (DESIGN:348-350).
  - Question cards raise no `cycleRevision` (DESIGN:329).

  So an answered Ask's notification can survive an older schedule carrying the same revision. The harm is
  one tap that answers `already_applied`. The fix is one line: add card open and close to the finalizer's
  recompute triggers.

---

Verdict: Good with targeted amendments · overall verdict-class: needs-investigation (bounded to F4) ·
findings: High 1, Medium 3.
