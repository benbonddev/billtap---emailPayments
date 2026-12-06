# S3 code review (gate `code-review-S3`)

Method: implement-slices-fable's per-slice gate, a fresh blind Opus reviewer running
`agent-os/kit/skills/review-with-risk/SKILL.md`, dispatched with the minimal handoff (`_shared/reviewer-handoff.md`).
Judge independence: same-model (the build session runs on Opus). S3 is treated as keystone (every later engine and
application slice decides through it), so the skill allows two cycles; D-004 raises the ceiling by eight, to ten, and D-008 (the owner) to twenty-seven.

Record note (2026-12-06): the cycle 15 fold (`7eb1f59`) overwrote this file with cycle 15 alone. Cycles 1 to 14 are
restored verbatim from `6151699`; cycle 15 follows them unchanged.

## Cycle 1: candidate `2312c6f` (reviewer read `acf50c5`, source identical)

Verdict: P0 0, P1 4, P2 5. Overall residual risk HIGH. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3, the decision engine (`src/engine/*`) and `CycleState.statementDate`

**Change intent**: This adds the pure decision engine. It covers the facts, the outcome table, owner resolution, relations and matching, the combined view, applying a proposal's changes between claims, `decide`, displacement and replay. It also adds `CycleState.statementDate` to C2.
**Files reviewed**: all 12 files in the dispatch, in full, at `acf50c5`. The source is identical to `2312c6f`. I read them against 03 (spec), C4/C4a (`08_HANDOFF.md`), `CONTRACTS.md` and `S3-DESIGN-NOTES.md` (including A1–A14), and the engine tests and fixtures.
**Baseline**: typecheck clean; guard clean; full suite 620/620 and engine 293/293 green.
**Findings**: 0 P0 · 4 P1 · 5 P2

I checked every finding below with a probe that runs the real `decide`/`applyChanges`/`combinedOf`. The probes live outside the repo in `/tmp/s3probe`. To run them: `cd /home/claude/billtap---emailpayments && npx jest --config /tmp/s3probe/jest.config.js`. The repo is untouched (`git status` is clean).

---

### [P1] The attach rule upgrades a scheduled payment to paid on evidence the Auto row forbids, and a confirmation-number match ignores the amount

**Impact**: A verified receipt matched to a scheduled (Pending autopay) or assumed payment turns it into an accepted, reported payment. The cycle closes and the hold ends. This happens even when:
- the receipt's amount is generic, from a stale template, or not a paid amount (only "due");
- the HTML and plain-text parts disagree (SIG-23);
- BillTap marks the occurrence uncertain;
- the binding is demoted.

Worst case: a receipt that names the same confirmation number with a different amount closes the cycle at the scheduled amount. Probe P-A: scheduled $100 with confirmation ABC, receipt "paid $60, ABC". Result: `R9.same_payment` with an upgrade, and the cycle is settled with $0 remaining. That is a false "paid" for $40 still owed.

**Evidence**:
- `rules.ts:136-139`: `R9.same_payment` checks only the relation, trust and `owner === 'one'`. The same applies to `R9.user_payment` at `:140-143`.
- `decide.ts:529-540` builds the upgrade.
- `owner.ts:208-212`: a confirmation-number match returns `same_payment` without comparing amounts.
- `owner.ts:198`: the relation uses `paid ?? anyAmount`, so a `due` amount can tie.
- Probes P-B (only a due amount), P-C (`agrees:false`), P-C2 (generic amount) and P-C3 (uncertain) all upgrade the payment and settle the cycle.
- Spec conflict: 03's Auto row ("the amount is a paid amount, never an amount due…", fresh stamp); 03 "The final owner's rules"; 02 "One interpretation"; and 05 SIG-23.
- Design-notes conflict: E1 waives only "one bill and open cycle", "amount matches the remaining" and "no other accepted payment". The rule waives more. The test predicate E1 (`outcomeTable.test.ts:17`) covers every `auto` with these relations, so the table test cannot catch this.

**Fix direction**: Keep the plain evidence-only attach to an accepted payment. When the attach upgrades a scheduled or assumed payment (or confirms an entry), require the Auto conditions E1 does not waive: source, paid, agrees, not uncertain, not demoted, a fresh stamp. Also require the receipt amount to equal the attempt's amount, including on confirmation-number matches. Otherwise ask.

**Confidence**: high

---

### [P1] A second receipt for a payment the user entered and email already confirmed is treated as a new payment

**Impact**: Billers often send both "received" and "posted" emails. Once the first receipt confirms the user's entry, the second one never matches it. It is then placed on the next open cycle as a new payment:
- If that cycle's window has opened, this is Auto: a second payment for one transfer and a false "paid" on the next cycle. Weekly and biweekly bills open the next window 2–4 days after the due date, so this is likely there.
- Otherwise it is an "early payment" Ask on the wrong cycle, which double-counts if the user taps Record.

**Evidence**:
- `owner.ts:232` builds `confirmed` and leaves it out of the entry test at `:236` and the differs test at `:244`. Steps 5–6 then fall through to `newPaymentCycle`.
- Probe P-D: entry p-1 on 10-25 with a confirmed overlay; a receipt dated 10-26 gives `R9.auto`, `create_attempt` and `allocate` on `bill-A@2026-11-15`.
- Email-side payments do not have this asymmetry: step 2 (`owner.ts:215-218`) matches accepted attempts whatever evidence they already have.
- Spec: 03 "How emails relate" ("a receipt or 'posted' email and an accepted receipt… within 5 days"; "two emails about the same $50 payment count once").
- This is built as designed: notes section 4, step 4, says "without a confirming overlay". It is a design-level defect.

**Fix direction**: Let a confirmed entry still take an equal-amount receipt within 5 days as `user_payment_same` (evidence only). Or send it to Ask as the cycle's other accepted payment, never to a new payment.

**Confidence**: high (the behavior); medium on how often the Auto branch fires versus the early Ask

---

### [P1] Every claim of a multi-claim event is decided with the first claim's owner result

**Impact**: Owner resolution runs only for the event's highest-ranked claim (`primaryClaim`). Every other claim of the event reuses that result: its cycle, `early` flag, relation and linked payment. Its own relation tests never run; `relation` and `scheduledRelation` default to `'new'`, and `early` is always false. Demonstrated:
- **P-J, statement + scheduled in one event** (03 explicitly expects statement-then-scheduled in one email): a scheduled payment already known gets a second scheduled attempt, allocation and hold.
- **P-K2, statement + receipt**: a receipt for October's already-recorded payment is Auto-applied as a new payment on the statement's November cycle. November reads settled (a false "paid"), and one transfer is counted twice.
- **P-M, return + receipt for the same payment (C-1) in one event**: the return reopens the cycle, then the receipt is Auto-applied as a new payment. October reads paid again. This breaks 03 "a late receipt never brings a returned attempt back" and the "kept as evidence" rule.

**Evidence**:
- `owner.ts:133-143`: resolves by the primary claim only.
- `decide.ts:71-79`: every claim uses `owner.res`.
- `decide.ts:242`, `:255`: the `?? 'new'` defaults.
- `decide.ts:179`: `early` comes from the primary claim's resolution.

**Open assumption**: whether the evidence seam emits mixed-kind events other than DD-28's statement + past-due pair. That is still open (INDEX-A O-12), and the engine accepts them without a guard.

**Fix direction**: Compute each claim's relation, early flag and links with its own resolver, constrained to the event's single owner. Or reject or split events whose kinds go beyond DD-28's pair.

**Confidence**: medium

---

### [P1] A confirming overlay breaks an existing pair and double-counts one transfer

**Impact**: The combined view counts an unlinked email payment and the user's matching entry once by pairing them, and pairing skips any entry that has an overlay. A receipt that `R9.user_payment` applies to that entry writes a `confirmed` overlay with no amount. That overlay unpairs them, so both now count.
- Probe P-N, on a statement-backed $200 cycle with one $100 transfer recorded on both sides: before, $100 remaining and totals $100; after, $0 remaining, `settled: true`, totals $200. That is a false "paid".
- On a fixed bill, only totals and Analysis double.

**Evidence**:
- `combine.ts:188` (`!r.hasOverlay`); `decide.ts:545-551`.
- The receipt reached step 4 because it was more than 5 days from the email attempt but within 5 of the entry (`owner.ts:215-241`).

**Open assumption**: the pair is still unlinked. S6's DD-27 link commit would prevent this; it is not built.

**Fix direction**: Do not let an overlay with no amount or date exclude an entry from pairing. Or attach the receipt to the email payment that already holds the entry.

**Confidence**: medium

---

### [P2] A second failure notice for an already-failed payment rewrites its failure date and alerts again

**Impact**: 03 says "Failed and cancelled are final, and keep the date they took effect." Probe P-I: a second return notice (confirmation C1, date-as-sent 10-19) for a payment already failed on 10-14 gives:
- `R6.open.alert`;
- `set_attempt_status` setting `endedOn` to 10-19;
- a second high-priority `payment_failed`.

The changed date affects the balance-as-of add-back (`combine.ts:121-124`) and whether a later receipt counts as "on or before" or "after" the failure (`owner.ts:205-206`).

**Evidence**: `owner.ts:300` (the pool excludes only withdrawn payments); `:304-306` (a number match ignores the payment's status); `decide.ts:298-302`; `state.ts:101-102`.

**Fix direction**: Treat a correction tied to a payment that has already ended as evidence only: attach it, keep `endedOn`, raise no alert.

**Confidence**: high

---

### [P2] "Still current" reads every event in the email, but replay reads only the decided event

**Impact**: Replay diverges from the stored decision, which breaks 04's replay promise and Principle 3. It also lets another bill's cancellation in the same email downgrade this bill's hold. Probe P-E: event 0 is a bill-B cancellation of $100; event 1 is a bill-A scheduled payment of $100. `decide` gives `R8.notice` (`current:false`); `replay` of the same inputs gives `R8.pending`.

**Evidence**: `decide.ts:59` (claims from all events); `decide.ts:251-253` (amount and date match, any event); `replay.ts:37` (this event's interpretations only). The fixtures' after-each replay check would catch this, but no scenario has a cancellation in another event.

**Fix direction**: Restrict the check to the same event and the same bill, or record the claims it reads in `DecisionContext`.

**Confidence**: high

---

### [P2] A past-due "Reopen" on a cycle closed by a closure reason leaves the cycle closed

**Impact**: Applies to a cycle closed by `skipped`, `settled_per_statement` or `nothing_due`. The outcome is Reopen with a high-priority `payment_reopened` and a `past_due_after_payments` card. But no change clears `closedBy`, and the combined view returns `closed` first. The cycle stays settled at $0 and its reminder is not restored, while the user is told it reopened.
- 03 "Old open cycles" says "a later past-due statement reopens it".
- Probe P-L2: a skipped October plus a past due of $100 gives `R6.past_due.reopen`; October afterwards is `basis: 'closed'`, `settled: true`.

**Evidence**: `decide.ts:696-711`; `combine.ts:108-113`; `state.ts:142-143` and `types.ts:155` (`set_closure` can only set).

**Probability**: lower than the P1s. The past-due claim has to land on the closed cycle (C15-4 placement), for example through a delayed or backfilled statement.

**Fix direction**: Add a change that clears a closure on Reopen, or decide a different outcome for cycles closed this way.

**Confidence**: high

---

### [P2] A receipt after the user's own payment failed is confirmed automatically instead of asked about

**Impact**: Step 4 does not exclude an entry with a failed overlay or a failed DD-30 pair. A biller's retry receipt dated after the failure becomes `R9.user_payment` (Auto, applied, `payment_confirmed`) instead of E19's `receipt_after_return` Ask.
- Probe P-F2 (DD-30 pair failed; retry receipt within 5 days of the entry but not of the email attempt): the decision is applied, yet October still owes $100. The retry's payment is recorded nowhere, and an applied decision is never re-decided (DD-26).
- Probe P-F (failed overlay only): leaves two conflicting overlays. `combine.ts:74`/`:158` use whichever is last, so the result depends on store order.

**Evidence**: `owner.ts:232-241`; `state.ts:181`.

**Fix direction**: In step 4, give failed entries (failed overlay or failed pair) the failed-payment relation, as step 3 does for email payments.

**Confidence**: high (the pair case); medium (the store-order case)

---

### [P2] Records created earlier in the same call are referenced by provisional ID in later proposals

**Impact**: Notes item 16 says cross-proposal references take the form `{ proposal, local }`. The engine never emits that form. It references records from earlier proposals as `{ id: '@0:0' }`, and bare `allocationId` strings can hold `@n:m` too. S6 will resolve these as stored IDs unless it rewrites every `@`-prefixed string. Probe P-G (receipt plus credit in one email): the credit card's `attempts` holds `{ id: '@0:0' }`.

**Evidence**: `decide.ts:117` with `state.ts:9-16`; the `{ id }` references at `decide.ts:446`, `:535`, `:586`, `:601-604`; `allocationId` at `:304`.

**Fix direction**: Emit `{ proposal, local }` for records created in this call, or record the rewrite rule as an explicit S6 obligation in `CONTRACTS.md`.

**Confidence**: high (the behavior); medium (the impact, which depends on S6)

---

## Test Gaps

- `rules.ts` `R9.same_payment` / `decide.ts:autoChanges`: the upgrade is not tested with a generic, due-only, disagreeing, uncertain, stale-stamp or demoted receipt, or with a confirmation-number match where the amount differs.
- `owner.ts:resolveCandidate` / `decide.ts:unitsOf`: no test of a mixed-kind event other than DD-28's pair.
- `owner.ts:resolveReceived` step 4: no test of a receipt against an entry already confirmed, or one that has failed (overlay or DD-30 pair).
- `combine.ts:heldByBilltap`: no test that `R9.user_payment` keeps an existing pair.
- `decide.ts:pastDueChanges`: no Reopen test on a cycle closed by `skipped`, `settled_per_statement` or `nothing_due`.
- Replay: no multi-event email with a cancellation, which is where P-E diverges.
- `resolveCorrection`: no test of a second notice for an attempt that has already ended.

## Residual Risk

**Overall**: HIGH

The table is exhaustive and the 293 engine tests pass. But four separate routes can produce a false "paid" or a double count. Severity of two P1s depends on open assumptions:
- whether the parser emits mixed-kind events (O-12);
- when S6 commits DD-27 links.

Not fully checked:
- how S6 applies displacement moves;
- the `RA.*` settlement-end rows (S4 drives them);
- combined-view arithmetic beyond the paths I probed.

The `statementDate` addition to C2 is low risk: it is optional, and the codec suite is green.

## Dismissed

- **Re-resolution ordering in `decide`** (`decide.ts:105-118`): re-resolving at an event's first claim cannot change the claim kinds in any realistic path I found.
- **Statement placement** ("first occurrence due on or after its date"): correct whenever the statement is issued less than one cycle before its due date. An earlier-dated probe was my own error.
- **Crash paths**: the enumerator proves `firstMatch` always finds a rule. `cycleStateOrNew` is only reached with keys from the host read.
- **A schedule ID reused across months** matching last month's payment: depends on the parser's ID semantics, so not raised.
- **Two lower-severity items left out** under the skill's P3 rule:
  - a Notice that several cycles of one bill could own raises no `payment_scheduled` (probe P-H);
  - `ownerLocator` and `templateDigest` are taken from the first amount rather than the amount decided on.
````

### Cycle 1 dispositions

Every finding was confirmed (each was demonstrated by the reviewer's probe against the real code) and fixed at its
root; the fixes are design notes A15, and `src/engine/__tests__/reviewCycle1.test.ts` holds one regression test per
finding, each asserting the spec's requirement (a must-not or a rule of 03), never a figure from the code.

| Finding | Disposition |
| --- | --- |
| P1 attach upgrades on evidence the Auto row forbids; a number match ignores the amount | Fixed: only a paid amount ties; a number match with another amount asks; confirming a scheduled or assumed payment (relation `confirms_scheduled`) or the user's entry needs the Auto row's evidence conditions, else asks (A15 (1), (2)). E1 narrowed accordingly. |
| P1 a second receipt for a confirmed entry becomes a new payment | Fixed: a confirmed entry still takes an equal-amount receipt within 5 days (A15 (3)). A design defect of notes section 4 step 4, corrected there. |
| P1 every claim of an event used the first claim's resolution | Fixed: each claim other than the statement and past-due pair is resolved on its own against the state it is decided in (A15 (4)). |
| P1 a confirming overlay breaks a pair and double-counts | Fixed: only an overlay that changes the entry takes it out of pairing (A15 (5)). |
| P2 a second failure notice rewrites the failure date and alerts again | Fixed: rule `R6.already_ended` keeps it as evidence (A15 (6); exception E21). |
| P2 "still current" read every event, replay one | Fixed: the candidate's own claims of the event only (A15 (7)). |
| P2 a past-due Reopen leaves a reason-closed cycle closed | Fixed: `clear_closure` on Reopen (A15 (8)). |
| P2 a receipt after the user's own payment failed is confirmed | Fixed: a failed entry is a failed payment for the receipt (A15 (3)). |
| P2 provisional IDs in later proposals | Fixed for record references (`{ proposal, local }`); an `allocationId` naming a provisional ID is S6's to map, recorded as an obligation (A15 (9)). |
| P3 (dismissed by the reviewer) several-cycle Notice event; locator from the first amount | Fixed alongside. |

Validation after the fold: `npm run typecheck` clean, `npm test` 635/635, `npm run check` ok.

## Cycle 2: candidate `27c5482`

Verdict: P0 0, P1 1, P2 4. Overall residual risk MEDIUM. The reviewer read the cycle 1 record on disk to check the
fold and says its findings are new. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3, the decision engine (`src/engine/*`) and `CycleState.statementDate`, at `27c5482` (after the cycle 1 fold)

**Change intent**: This slice adds the pure decision engine: facts, the outcome table, owner resolution, relations and matching, the combined view, in-memory change application, `decide`, displacement and replay. It also adds `CycleState.statementDate` to C2. `27c5482` folds code-review cycle 1 (design notes A15).

**Files reviewed**: all 12 dispatched files, read in full at `27c5482` (branch `item/FEAT-001-S3`, working tree clean). I read them against:
- 03 (Decisions and scheduling);
- `S3-DESIGN-NOTES.md`, A1 to A15;
- DESIGN.md C4 and C4a;
- the host port (`src/ports/host.ts`);
- the engine tests and fixtures.

**Independence note**: `items/FEAT-001-S3/build/S3-REVIEW.md` (the cycle 1 review and its dispositions) is on disk, and I read it. I used it to check the fold. The findings below are new; none repeats a cycle 1 finding.

**Baseline**: `npm run typecheck` is clean, `npm test` passes 635/635 (engine 308/308) and `npm run check` is ok. I changed nothing in the repo.

**Probes**: every finding below was demonstrated by a probe that calls the real `decide`, `applyChanges` and `combineFacts`, using the repo's `fixturesA` builders. The probes are in `/tmp/s3probe2/` (outside the repo). Run them with `cd /home/claude/billtap---emailpayments && npx jest --config /tmp/s3probe2/jest.config.js`.

**Findings**: 0 P0 · 1 P1 · 4 P2

---

### [P1] A receipt dated after the owner cycle's D+5 and before the next window opens is Auto-applied to a cycle that already has a payment

**Impact**: The Auto row's "the cycle has no other accepted payment" is skipped for any receipt dated after a cycle's D+5 and before the next cycle's window opens. The same goes for 03's "a receipt that differs from a payment the user marked goes to Ask".

The window is about D+5 to D+9 for a monthly bill with no statement. When the next window opens at its statement date, it is longer (8 days or more in the probe).

The receipt gets relation `new`, owner `one` on the still-open cycle, and `R9.auto`. The cycle closes with no question asked. One day earlier the same receipt asks.

Probes in `gap.test.ts`:
- **G1** (October has a $60 email payment and owes $40; a $40 receipt dated Oct 14): `R9.auto`, and October is settled. The control **G1b**, the same receipt dated Oct 11, gets `R9.ask` with `another_payment_email`.
- **G2** (statement-backed $200 cycle; a $100 email payment on Oct 1; a $100 "posted" email dated Oct 14): `R9.auto`, and the cycle is settled with totals $200. If that email describes the same transfer, one transfer counts twice and the cycle reads falsely "paid".
- **G3** (the user's own partial entry of $60 on Oct 5; a $40 receipt dated Oct 14): `R9.auto` instead of the `receipt_differs` Ask.
- **G4** (November's window opened by a statement dated Oct 25; the receipt is dated Oct 20): `R9.auto`.

**Evidence**:
- `owner.ts:169-175`: `receiptCycle` only counts a cycle while the receipt's date is on or before D+5 (A13 (5) and A14).
- `owner.ts:268-282`: steps 4b ("differs") and 5 ("another accepted payment") read only `receiptCycle`, which here is `null`.
- `owner.ts:284-291` and `:186-195`: step 6's `newPaymentCycle` has no D+5 limit, so it places the receipt on the same partly paid open cycle as a single, non-early owner.
- `rules.ts:170-176`: `R9.auto` has no "no other accepted payment" condition. It relies entirely on the relation being `other_accepted`.
- `decide.ts:575-580` then creates the attempt and the allocation.
- A13 (5) was written for a cycle that is already paid (CYC-44). A cycle that is still open is not handled.

**Fix direction**: Run steps 4b and 5 against the cycle that `newPaymentCycle` would choose, or against every open cycle the receipt could land on, not only the `receiptCycle`. Alternatively, add a fact for "the owner cycle has another accepted payment or user entry" that `R9.auto` must see as false.

**Confidence**: high

---

### [P2] When only the current revision's view is supplied, an earlier sender's correction is matched against the current revision's payments

**Impact**: S3 notes item 5 documents this fallback: with only the current revision known, an older revision's interpretation is still judged. In that fallback, the correction pool is filtered by the current revision number instead of the interpretation's. Two things go wrong:
- **E1 probe**: the old sender's verified return, naming its own payment by confirmation number, gets `R6.no_owner` (Ignore). The false "paid" stays.
- **E2 probe**: the old sender's unnumbered return matches, by amount, a payment recorded under the new revision. It gets `R6.failed.reopen` and marks the new sender's payment failed. That breaks 03 "An earlier sender" ("Its claims can only correct those payments") and 02 ("no binding inherits another's authority").

The control, with the earlier view supplied, behaves correctly in both cases. E2 is reachable only when the two revisions share a signing domain, for example a sender repair at the same domain. With different domains, the fallback's trust check produces Review instead.

**Evidence**:
- `owner.ts:71-72`: falls back to the current view.
- `owner.ts:78`: `earlier` is true.
- `owner.ts:327-329`: `a.bindingRevision === cand.view.revision`, where the view is the current one.
- `owner.ts:355`.
- `decideCorrections.test.ts:277` covers only the case where the earlier view is supplied.

**Fix direction**: Keep the interpretation's own revision on `Candidate` and filter the pool by it. Or reject the fallback outright and make supplying earlier views a hard S6 precondition.

**Confidence**: high on the behavior; medium on reachability, which depends on S6 and FEAT-002 always supplying earlier views.

---

### [P2] A return dated after a $0.00 past-due statement leaves a cycle closed `settled_per_statement` "paid"

**Impact**: Take a partly paid cycle that a later statement closed as `settled_per_statement`. When the payment it rested on is returned after that statement's date, the decision is `R6.failed.correct`: "the bill stays paid" (`payment_corrected`, medium priority), and the cycle remains $0 and settled. Under 03 "Balance as of the statement", a return dated after the statement adds its amount back. Here $60 is owed again.

Probe **C1** (`closure.test.ts`): `R6.failed.correct`; October afterwards has remaining $0, settled, basis `closed`. Only a later past-due statement would reopen it.

**Evidence**:
- `decide.ts:330-331`: coverage is `combinedOf(after).settled`.
- `combine.ts:109-114`: a cycle with `closedBy` always reads settled, whatever its payments, so every failure on a cycle closed for a reason is "covered".
- `decide.ts:745-747`: the closure is cleared only on Reopen.

**Fix direction**: For a cycle closed `settled_per_statement`, compute coverage as a $0 balance assertion on that statement's date, so a return dated after it adds back. Or treat such a closure as not covering when one of its payments fails.

**Confidence**: medium. The behavior is proven; the reading combines 03's "Balance as of the statement" with "Old open cycles".

---

### [P2] Deferred and "Mark to Cancel" occurrences are Auto-applied; 03 says a receipt there asks

**Impact**: 03's "Bill edits" table says that for "Defer, or Mark to Cancel", a receipt that arrives asks. The engine never reads `HostOccurrence.deferred` or `cancelling`, so a verified receipt on such an occurrence gets `R9.auto`. Probe `defer.test.ts` shows `R9.auto` for both flags.

**Evidence**:
- `ports/host.ts:20-21` carries both flags (H-01).
- A grep of `src/engine/` finds no read of either.
- `relate.ts:58-62`: `isOpen` checks only `state === 'canceled'`.
- No design note, rule or oracle dimension covers this, so it is a design-level omission, not a coding slip.

**Fix direction**: Treat `deferred` or `cancelling` like `uncertain` (no Auto and no hold), or add a fact that blocks `R9.auto` and `R8.pending`. Record which slice owns it.

**Confidence**: high on the behavior; medium on whether S3 is the right owner.

---

### [P2] Asks about the user's own entry do not say which entry they concern

**Impact**: The engine works out which BillTap payment a receipt relates to (`res.paymentId`), then drops it.

| Relation | Card | What the card carries |
| --- | --- | --- |
| `user_payment_differs` | `receipt_differs` (actions include `update_entry`) | no reference |
| `user_payment_same` when the evidence fails (new in cycle 1) | `another_payment_email` | `attempts: []` |
| a failed entry | `receipt_after_return` | `attempts: []` |

The proposal's owner is only `{ occurrence }`. Probes **K1** and **K2** (`cards.test.ts`) use an occurrence with two entries, p-1 and p-2: no field of either proposal names the entry, although K2's engine matched p-2. `update_entry` writes an overlay keyed by payment ID, so S6 must guess or re-derive the entry. A wrong guess changes the wrong payment's amount and date.

**Evidence**:
- `owner.ts:259-264`, `:273`: `paymentId` is set.
- `decide.ts:618-631`: the cards are built without it.
- `types.ts:188-202` (`CardSpec`) and `:237-255` (`DecisionProposal`) have no field for it.
- 07's `CardAction` `update_entry` carries no payment ID.

**Fix direction**: Put the user's payment ID on the card spec, or on the proposal, for the relations that concern an entry.

**Confidence**: medium. The impact lands in S6, which is not built.

---

## Test Gaps

- `outcomeTable.test.ts:17`: predicate E1 still accepts every `auto` for `same_payment`, `confirms_scheduled` and `user_payment_same`, whatever the evidence. The enumerator therefore cannot catch a regression of the A15 (2) `autoEvidence` gate. The cycle 1 disposition says "E1 narrowed accordingly"; the fold widened it instead, by adding `confirms_scheduled`. The document and the code disagree.
- `R9.user_payment`: no test where the evidence fails (generic, due-only, disagreeing, uncertain, demoted, or a stale template). `reviewCycle1.test.ts` covers these only for `confirms_scheduled`.
- `owner.ts` `resolveReceived`: no test of a receipt dated between D+5 and the next window on a cycle that already holds a payment (the P1).
- `resolveCorrection`: no test of an earlier sender when only the current revision's view is supplied.
- No test of a deferred or cancelling occurrence.
- No test of a failure on a cycle closed `settled_per_statement`.

## Residual Risk

**Overall**: MEDIUM

The cycle 1 fixes hold. I checked each of the nine by reading the code against A15, and their regression tests pass.

The P1 is a new route to a false "paid" or a double count by Auto. It needs a cycle with an existing payment and a receipt dated in the gap after D+5, so it is moderately likely, and it should be fixed before merge.

The severity of two P2s depends on open assumptions:
- whether S6 always supplies earlier revisions' views (the earlier-sender finding);
- how S6 resolves `update_entry` (the entry-reference finding).

Not fully verified:
- the `RA.*` settlement-end rows (S4 drives them);
- how S6 applies displacement moves and provisional `allocationId`s;
- combined-view arithmetic beyond the paths probed.

## Dismissed

- **Confirming a scheduled payment without the Auto row's "binding has a recorded payment" (`history`)**: low risk. The hold already rested on the owner's label or an eligible template, and the receipt must match the scheduled amount exactly.
- **The hold's "enough money" ignores amounts already scheduled** (a second $100 scheduled on a $100 bill can hold): left out under the P3 rule. It is not a false "paid"; a later receipt asks because it matches two payments.
- **A14 "attaches on whatever cycle" on weekly bills**: the worst case is a missed detection, which is the safe direction (principle 7), and A14 chose it deliberately.
- **`decide`'s fallback that decides all of an event's remaining units together when re-resolution changes the claim kinds** (`decide.ts:112`): I found no realistic path where the owner changes between the provisional and the re-resolved order.
- **`refineUnit` and replay**: I traced each claim kind through `replay`, and no path diverges. Every test also replays every proposal, directly and after a JSON round trip.
- **A cancellation in another event of the same email no longer stops a hold being "current"**: this follows A15 (7) as designed, and 03's order decides the cancellation first.
- **`displace` proposes `end_hold` on a cycle with no hold**: harmless, because `applyChanges` does nothing in that case.
````

### Cycle 2 dispositions

All five confirmed and fixed (design notes A16); `src/engine/__tests__/reviewCycle2.test.ts` holds the regression tests,
each asserting the spec's requirement.

| Finding | Disposition |
| --- | --- |
| P1 a receipt after D+5 is Auto-applied to a cycle that already holds a payment | **Re-grounded, not re-patched**: the third defect in "which cycle a receipt is about" (cycle 1, Dispute 1, here). One rule now (`assignReceipt`, A16): a receipt not tied to a known payment goes to the oldest open cycle whose window has opened (no D+5 limit, 03 "Window closes for extra checks at D+5. Later emails are still assigned by the rules below"); only when none has does a paid cycle whose window still holds the date take it; else early. The "differs" and "another accepted payment" checks then run on the cycle it was assigned to, so Auto never lands on a cycle with a payment. S-23, the re-settled S-31 and every other scenario hold under it. |
| P2 earlier sender matched against the current revision's payments | Fixed: the candidate keeps the interpretation's revision and the pool is filtered by it. |
| P2 a return after a $0.00 statement leaves a statement-settled cycle paid | Fixed: a `settled_per_statement` closure records its statement's date (`closedAsOf`, addition to C2; `set_closure.asOf`); coverage and Reopen treat it as the $0.00 balance it stands for, so a later-dated return adds back (03 "Balance as of the statement"). |
| P2 deferred and cancelling occurrences Auto-applied | Fixed in S3: on such an occurrence a receipt asks (03 "Bill edits"); folded into the received facts' `uncertain`, so exception E9 covers it. Holds and statements are not changed (03 names receipts only). |
| P2 asks about the user's entry do not name it | Fixed: `CardSpec.payments` names the entry for differs, confirm-failed and failed-entry cards. |
| Test gap: E1 too wide | Fixed: E1 now covers a confirm or entry attach only when the Auto row's evidence conditions hold, so the enumerator catches a regression of the gate. |

Validation after the fold: `npm run typecheck` clean, `npm test` 646/646, `npm run check` ok.

## Cycle 3: candidate `7f8cd93`

Verdict: P0 0, P1 1, P2 5. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 decision engine (`src/engine/*`) and the CycleState additions (`src/records/records.ts`)

**What the change does**: Adds the pure decision engine. It turns an email's claims into proposals (facts, then the first matching rule in 03's order, then changes, cards and effects), plus the combined view, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`.
**Files reviewed**: all 12 dispatched files, read in full at `7f8cd93` (branch `item/FEAT-001-S3`, clean tree). I also read their direct dependencies (`ports/host.ts`, `records/schema.ts`, `core/emailDerived.ts`), the engine tests, `fixturesA.ts` and `oracle.ts`.
**Findings**: P0: 0 · P1: 1 · P2: 5

**Baseline**: both `tsc` configs pass with no errors. All 390 engine and records tests pass. Every engine test also replays every proposal (`fixturesA.ts:292-321`).

**How the findings were confirmed**: each one was reproduced with throwaway jest probes built on the repo's own fixtures, run from `/tmp` and then deleted. Nothing was written to the repo.

**What was not checked**:
- **Specified**: not checked. 03, the S3 design notes and `S3-REVIEW.md` were not in my dispatch, and `AGENTS.md` limits workers to what the dispatch names. There is no `context/REVIEW.md` or `.claude/REVIEW.md`. Some findings may repeat items earlier cycles already settled.
- **Built**: yes. Every finding below is behaviour the code at `7f8cd93` actually produces.
- **Available**: not yet. Nothing outside `src/engine/` imports the engine and there is no `src/index.ts`, so none of this reaches a user today.

---

### [P1] An email that both schedules and cancels a payment holds the reminder for the cancelled payment, or records it as still scheduled

**Impact**:
- **Cancellation in a separate event of the same email**: the scheduled claim gets `R8.pending`. That creates a scheduled attempt, allocates it and sets a hold, so the reminder is suppressed for a payment that will not happen. This is the late-fee risk principle 7 guards against.
- **Both claims in one event**: the scheduled claim gets `R8.notice`, which still creates and allocates a live scheduled attempt.
- **Either shape**: the cancellation is decided first, finds nothing to link to, and fires `R6.open.alert`, a high-priority `payment_failed` alert for a payment that was never recorded.
- **Control**: when the scheduled attempt already exists, the cancellation correctly cancels it.

**Evidence**:
- `owner.ts:55-57`: the kind order puts cancelled (3) before scheduled (5), so the cancellation is decided first and has nothing to link to (`owner.ts:336-364`). With the cycle open, `rules.ts:119-124` gives it `alert`.
- `decide.ts:254-256`: the "still current" check reads only `res.cand.claims`, the same reading of the same event.
- `decide.ts:46-47,59`: `env.allClaims`, documented as "Every claim of the email, for 03's 'still current'", is never read.
- `decide.ts:691-701`: a verified single-owner notice also creates and allocates the attempt.

**Fix direction**:
- Judge "still current" across every claim in the email.
- Either link a same-email cancellation to the scheduled claim it names, or decide it after that claim.
- Record whatever email-wide fact is used in `DecisionInputs`. Today replay rebuilds `allClaims` from the one event only (`replay.ts:37`), so replay would otherwise give a different answer.

**Confidence**: medium. The behaviour is proven by probe. How often the extraction step emits both claims, and in which event shape, can't be checked from the files in scope; 03's "still current" rule implies it happens.

---

### [P2] Reopening a cycle closed "settled per statement" ignores the newer $0.00 balance when an older balance assertion exists

**Impact**: a failure that the later $0.00 statement already reflects is treated as uncovered. The outcome flips from `correct` to `reopen`, a high-priority `payment_reopened` fires, and the cycle is left owing the older assertion's amount, contradicting the newest statement.

**Evidence**:
- `decide.ts:524` adds the $0.00 assertion as of `closedAsOf` only when `cs.balanceAssertion === undefined`. Otherwise the older assertion survives and the combined view uses it (`combine.ts:118-128`).
- The same `unclose` drives coverage (`decide.ts:319-322,339-340`).
- Probe: a cycle with a 09-10 $50.00 assertion, closed settled-per-statement as of 10-01, and a $30.00 payment that failed on 09-25. With the old assertion it gets `R6.failed.reopen`; without it, `R6.failed.correct`.

**Fix direction**: when unclosing, keep whichever balance is newer by statement date.

**Confidence**: high

---

### [P2] A receipt dated in a canceled occurrence's window is auto-applied to that canceled occurrence

**Impact**: the payment is recorded silently against a cycle BillTap has canceled. A receipt on an occurrence that is merely *marked* to cancel asks instead (A16). The open cycle the money may belong to is left unpaid.

**Evidence**:
- `owner.ts:171-177`: the paid-cycle fallback in receipt assignment does not exclude `state === 'canceled'`, unlike `isOpen` (`relate.ts:59`).
- `decide.ts:241-243`: only deferred or cancelling occurrences force an ask.
- Probe: September canceled, October open but its window not yet opened, and a receipt dated 09-08 gives `R9.auto` allocated to `bill-A@2026-09-07`.

**Fix direction**: exclude canceled occurrences from receipt-cycle assignment, or treat them like `cancelling` and ask.

**Confidence**: medium. The host type allows canceled occurrences and `isOpen` expects them; whether BillTap actually returns them is unverified.

---

### [P2] A payment the user undid or removed is silently recorded again by a later, different receipt for it

**Impact**: the user's explicit undo or remove is reversed with no question asked. A biller's "payment posted" email arriving after "payment received", with the same confirmation number, gives `R9.auto`.

**Evidence**:
- `owner.ts:216`: withdrawn attempts are dropped before every relation test, including the confirmation-number match at `owner.ts:228-234`, so the receipt falls through to `relation: 'new'`.
- Probe, for both `undo` and `remove`: `R9.auto` creates a new attempt and allocation.
- S-11 (`decideCorrections.test.ts:160-197`) covers only *copies* of the undone email, which are caught as copies (`R1.copy`).

**Fix direction**: give withdrawn attempts a relation of their own (for example, matched by confirmation number or the same-payment test) so the receipt goes to Ask.

**Confidence**: medium. Behaviour confirmed; the spec's position on a different email (not a copy) about a withdrawn payment is unknown, so this is a gap rather than a proven violation.

---

### [P2] Cancelling a scheduled payment erases the user's "skipped" closure on that cycle

**Impact**: a user who skipped a cycle and cancelled its scheduled payment gets the skip cleared and a high-priority `payment_reopened` alert. The cancelled payment never counted toward that cycle.

**Evidence**:
- `rules.ts:106-109`: the cancellation row reopens a closed cycle without looking at coverage. This matches 03 as quoted in `oracle.ts:138-139`.
- `decide.ts:520-523`: `unclose` clears any `closedBy`, including `skipped` and `nothing_due`. The comment it cites (`types.ts:162`) grounds clearing on 03's past-due rule.
- Probe: a `skipped` cycle plus a verified cancellation of the scheduled payment produces `set_attempt_status`, `reverse_allocation`, `clear_closure` and `payment_reopened/high`.

**Fix direction**: decide which closure reasons a Reopen may clear; at minimum keep the user's own `skipped`.

**Confidence**: medium-low. This depends on how 03's Reopen applies to closures the user made.

---

### [P2] A merged allocation still counts an accepted payment in the combined view

**Impact**: if a merged allocation means the payment is now represented elsewhere, the same money is counted twice, making the cycle look paid when it isn't.

**Evidence**:
- `combine.ts:271-272`: accepted attempts are skipped only when `reversedAt` is set.
- Three other places treat `mergedAt` as not live: `relate.ts:87`, `displace.ts:37`, and the scheduled branch at `combine.ts:261`.
- Probe: an accepted payment whose only allocation is merged leaves the cycle `settled: true` with the payment counted.

**Fix direction**: define what `mergedAt` means and apply it the same way in all readers.

**Confidence**: low. S3 never writes `mergedAt` and its meaning isn't in the files reviewed; the finding rests on the internal inconsistency.

---

## Test Gaps
- No test for an email carrying both a scheduled claim and a cancellation, in either the same event or separate events (P1).
- No test of `unclose` or coverage when `closedAsOf` sits alongside an existing `balanceAssertion`; `reviewCycle2.test.ts:119` covers only the case without one.
- No decide test uses a `canceled` host occurrence.
- No test of a different (non-copy) receipt for a withdrawn attempt.
- No test of a cancellation against a `skipped` or `nothing_due` closure.

## Residual Risk
**Overall**: MEDIUM

It rises to HIGH if the email-parsing step emits a scheduled claim and its cancellation from one email; the P1 then suppresses reminders for cancelled payments. Conformance to the spec was not checked (03 and the S3 notes were out of dispatch), so the rule table is trusted only as far as the independent oracle and enumeration tests show. Nothing here is reachable by a consumer yet.

## Dismissed
- **Last-overlay-wins ordering in `combine.ts` and `entryEnded`**: refuted for current flows. A confirmed overlay comes only from `user_payment_same`, which steps 1-3 take first whenever a paired attempt exists, and a failed entry never reaches confirmation.
- **A Notice recording a scheduled attempt**: intended, per settled scenarios S-23 B and S-26 A (`decideOutcomes.test.ts:474,502`).
- **Coverage-blind cancellation Reopen on its own**: matches 03 as quoted in the oracle. Only the closure clearing is raised above.
- **Replay fidelity with the bill-filtered context**: every read stays within the candidate bills, and every test replays every proposal.
- **Units gained on re-resolution decided last (`decide.ts:120-127`)**: out of 03's order in theory, but I couldn't build a realistic trigger.
- **New optional `CycleState` fields without a `SCHEMA_VERSION` bump under the strict codec**: there is no shipped data yet, so rollout skew doesn't apply.
````

### Cycle 3 dispositions

All six confirmed and fixed (design notes A17); `src/engine/__tests__/reviewCycle3.test.ts` holds the regression tests.

| Finding | Disposition |
| --- | --- |
| P1 an email that schedules and cancels a payment holds it, or records it, and alerts | Fixed: "still current" reads every claim the email gives for the bill (any event), recorded as `DecisionContext.otherEvents` so replay reads the same; a failure or cancellation naming a payment the same email schedules has link `same_email` and is kept as evidence (rule `R6.same_email`, exception E22); a Notice of a payment the same email cancels records nothing scheduled. This also corrects cycle 1's narrowing of "still current" (A15 (7)), which fixed replay by reading too little; the cross-bill concern of cycle 1 stays fixed (only the candidate bill's readings count). |
| P2 unclosing ignores the newer $0.00 balance | Fixed: the newer statement's balance stands. |
| P2 a receipt applied to a cancelled occurrence | Fixed: a cancelled occurrence never takes a receipt. |
| P2 a different email about a withdrawn payment records it again | Fixed: it asks (`another_payment_email`), never records it by itself. |
| P2 a cancellation erases the user's skip | Fixed: a cancellation reopens only when the cycle is no longer covered; on a cycle still covered (by payments, or by its closure) it is Correct and the closure stands (exception E5 widened to say so). A past-due Reopen still clears a closure (the biller says money is owed). |
| P2 a merged allocation counts on its own | Fixed: a merged allocation counts only as the user's entry it merged into. |

Validation after the fold: `npm run typecheck` clean, `npm test` 653/653, `npm run check` ok.

## Cycle 4: candidate `728ec58` (reviewer read `b953af5`, source identical)

Verdict: P0 0, P1 3, P2 1. Overall residual risk HIGH. The reviewer read the earlier cycles' record on disk and says
none of its findings repeats one. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 decision engine (`src/engine/*`) and the `CycleState` additions (`src/records/records.ts`), code review cycle 4

**Change intent**: This slice adds the pure decision engine. It covers facts, the outcome table in 03's order, owner resolution and matching, the combined view, in-memory change application, `decide`, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`. The candidate is `728ec58`, which folds cycle 3 (A17).

**Files reviewed**: all 12 dispatched files, read in full. HEAD is `b953af5`; its only difference from `728ec58` is `NEXT.md`, so the source is the same. I also read their direct dependencies (`ports/host.ts`, `core/bankingCalendar.ts`) and the engine tests (`fixturesA.ts` and `reviewCycle1/2/3.test.ts`, plus the notice and correction scenarios).

**Baseline**: `npm run typecheck` is clean, `npm test` passes 653/653 and `npm run check` is ok. The working tree is clean, and nothing was written to the repo.

**Independence and scope**:
- Before I noticed the AGENTS.md worker rule, I read `items/FEAT-001-S3/build/S3-REVIEW.md` (cycles 1–3 and their dispositions), `NEXT.md` and `ITEM.yaml`. I used the review record only to avoid repeating findings already settled; none below repeats one.
- I did not read 03, the S3 design notes, DESIGN.md or CONTRACTS.md.

**Three claims, kept apart**:
- **Specified**: not checked against 03 directly. The findings rest on internal inconsistencies, the engine's own comments, and principles 5 and 7 (quoted verbatim in CLAUDE.md).
- **Built**: every finding is behavior the code at `728ec58` produces, reproduced by probes against the real `decide`, `applyChanges`, `combineFacts` and `replay`.
- **Available**: not yet. Nothing outside `src/engine/` imports the engine.

**Probes**: they are in `/tmp/s3probe4/` (outside the repo) and use the repo's `fixturesA` builders. Run them with `cd /home/claude/billtap---emailpayments && npx jest --config /tmp/s3probe4/jest.config.js`.

**Findings**: P0 0 · P1 3 · P2 1

---

### [P1] A scheduled notice for a payment BillTap already knows becomes a new scheduled payment on the next cycle; a later receipt then marks that cycle "paid"

**Impact**: A notice of a payment already recorded is placed on the next open cycle as a new scheduled payment. This applies whether the payment was recorded from a receipt or by the user marking the bill paid. Downstream:
- **A6**: the user marks October paid (entry p-1, $100, Oct 3), then the biller's "scheduled for Oct 5, $100" email arrives. The result is `R8.notice`, with `create_attempt` and `allocate` on November. November then reads `notYetScheduledCents: 0`.
- **A3 / A6 with November's window open** (a statement already seen, or a late payment): the result is `R8.pending` with `set_hold` on November. November's reminder is suppressed for a payment that settled October, which is the late-fee case principle 7 guards against.
- **A8**: the biller's receipt for the user's October payment (Oct 5, $100) matches the phantom first (step 2 runs before step 4, the user's entries). It gives `R9.same_payment` with an upgrade, and November becomes `settled: true` with $0 remaining. That is a false "paid" on November.
- **A1 / A2** (the receipt recorded first, in a separate email or the same event): the same phantom on November, even when the notice carries the payment's own confirmation number.
- **A4 / A7**: a later return of the real payment is misrouted.
  - Where the real payment is an email attempt (A4): with the phantom, the return goes to `R6.several` (a medium "which payment"); without it, `R6.failed.reopen` with high `payment_reopened`.
  - Where it is the user's entry (A7): with the phantom, `R6.open.alert` fails the phantom and raises high `payment_failed` on November; without it, October reconciles. October stays "paid" either way.

**Evidence**:
- `owner.ts:337-348`: `resolveScheduled`'s `known` matches only by `scheduleId`, or by a *scheduled* attempt with the same amount and date. It never reads `confirmationNumber`, never runs the same-payment test against accepted attempts, and never looks at the user's entries. Attempts recorded from receipts carry no `scheduleId` (`decide.ts:601-605`).
- `owner.ts:349` and `:197-206`: `newPaymentCycle` takes only open cycles, so it skips the cycle the payment settled and takes the next one, as `early` or as `one` once its window is open.
- `decide.ts:689-705`: the notice records and allocates the attempt; `rules.ts:141-146` (`R8.pending`) adds the hold.
- `owner.ts:263-267`: step 2 matches the phantom before step 4 (`:278-297`).
- Receipts get confirmation-number, same-payment and user-entry relations (`owner.ts:255-297`); scheduled claims get none of them.
- S-23 B (`decideOutcomes.test.ts:474`) is not contradicted. Its entry is 8 days before the notice, outside a 5-day same-payment test.

**Fix direction**: Before placing a scheduled claim as new, test it as a receipt is tested:
- a confirmation number or schedule ID naming a known payment;
- the same-payment test against accepted email payments;
- an equal-amount user entry within 5 days.

A match is `same_payment`, kept as evidence with no attempt and no hold. Otherwise ask.

**Confidence**: high on the behavior (seven probes). Medium on frequency: the path needs the user's entry, or the receipt, to be recorded before the notice is processed. Marking a bill paid when scheduling it makes that ordinary.

---

### [P1] A failure of the user's own payment is silently dropped when the same email schedules a retry of the same amount

**Impact**: Take an email of the form "your $100 payment was returned; we will retry $100 on Oct 10". When BillTap knows the failed payment only as the user's entry, the email is taken as cancelling its own retry:
- **B1 / B2** (one event or two): the return gets `R6.same_email`, so it is ignored with no card and no effect. The retry is recorded as an early scheduled payment on November, because October still reads settled on the returned entry.
- **B6**: when the retry's receipt arrives (Oct 10), it confirms the November phantom (`R9.same_payment` with an upgrade). October and November both read `settled: true`, with one $100 that was itself returned once. That is a false "paid" on both cycles.
- **B5** (`failed` instead of `returned`): the failure is ignored and the retry records nothing either. Nothing tells the user.
- **Control B0** (the same return without the retry line): `R6.failed.reconcile`, with a `which_payment_failed` card.

**Evidence**:
- `owner.ts:359-374`: the correction pool is email attempts only, so a payment known only as the user's BillTap entry never links.
- `owner.ts:389-396`: it then reaches the same-email test.
- `owner.ts:209-214`: with no schedule IDs, `namesScheduled` ties a correction to any scheduled claim of equal amount. It does not compare dates (Oct 6 return, Oct 10 retry) or confirmation numbers.
- `rules.ts:82-85` gives `ignore`, and `decide.ts:473-477` adds nothing.
- This route was added by the cycle 3 fold (A17). Its regression test covers only a cancellation naming the same `scheduleId` and date (`reviewCycle3.test.ts:26-45`).

**Fix direction**: Treat a correction as being about a same-email scheduled claim only when it names that payment: a schedule ID or confirmation number, or the same date as well as the same amount. A correction about an earlier payment (an earlier date) keeps its normal route (link none, reconcile or alert).

**Confidence**: high on the behavior. Medium on frequency, which depends on extraction emitting the retry line as a scheduled claim; "returned, will retry" is a common pattern for automatic payments.

---

### [P1] An email that schedules a payment and reports it *returned* still holds the reminder for it

**Impact**: This is the cycle 3 P1 outcome, still present for the `returned` kind (D1, one event or two events): the return gets `R6.same_email` (ignored), and the scheduled claim gets `R8.pending`, with `create_attempt`, `allocate` and `set_hold` on October. The reminder is suppressed for a payment the email says was returned. With `failed` or `cancelled` in the same shapes, nothing is held (`R8.notice` with no changes), which is what the fold intended.

**Evidence**:
- `decide.ts:255-256`: "still current" counts only `c.kind === 'cancelled' || c.kind === 'failed'`.
- `owner.ts:391`: the correction side treats any correction kind, `returned` included, as naming the same-email scheduled claim. The two sides disagree, so the return is dropped as "about this payment" while the payment is held as if nothing named it.
- `reviewCycle3.test.ts:26-45` tests only `cancelled`.

**Fix direction**: Use one predicate for both sides, with `returned` included in `scheduledFacts`' check.

**Confidence**: high on the defect (the inconsistency is direct and probed). Medium on how often extraction emits a scheduled claim alongside a return of the same payment.

---

### [P2] Replay diverges when two bindings of one bill read different events of one email

**Impact**: This breaks 04's replay promise (principle 3). Probe E1: event 0 is read by `bnd-A2` (a cancellation, S-1), and event 1 by `bnd-A1` (scheduled, S-1), both of `bill-A`.

| Decision | `decide` gives | `replay` gives |
| --- | --- | --- |
| The cancellation | `R6.same_email` | `R6.open.alert` |
| The scheduled claim | `R8.notice` | `R8.pending` |

**Evidence**: In `decide`, `owner.ts:85-89` collects `emailClaims` from every binding in `state.bindings` that belongs to the bill. But `contextOf` (`decide.ts:792-803`) records `otherEvents`, and `state.bindings`, filtered to *this event's* binding IDs. Replay (`replay.ts:37-40`) therefore cannot see the other binding's claims. The fixtures' replay check would catch this, but no test has two bindings of one bill.

**Fix direction**: Record the email's other claims by bill, with the bindings they need, or build `emailClaims` from the same set `contextOf` records.

**Confidence**: medium. The behavior is proven. Reachability depends on whether FEAT-002 can interpret different events of one email with different bindings of the same bill, which I could not check.

---

## Test Gaps

- `owner.ts:resolveScheduled`: no test of a scheduled claim for a payment already known: an accepted attempt by confirmation number, or by amount and date, or the user's entry within 5 days (P1 1).
- `owner.ts:resolveCorrection`, the same-email link: no test where the email's scheduled claim is a retry with a different date, or where the failed payment is the user's entry (P1 2).
- `reviewCycle3.test.ts:26-45`: covers `cancelled` only; `returned` and `failed` are untested (P1 3).
- Replay: no email whose events are read by two bindings of one bill (P2).

## Residual Risk

**Overall**: HIGH

These are three new routes to a false "paid" or a wrongly held reminder. Two of them sit in the same-email logic that the cycle 3 fold added (A17). Each P1 depends on an input shape S3 does not control: the order in which a user entry, a receipt and a notice are processed, and whether extraction emits a retry or scheduled claim alongside a correction. The behavior is proven in every case.

Not verified:
- conformance to 03 and the design notes (not read);
- the `RA.*` settlement-end rows, including what S4 does with a phantom scheduled attempt (assume it paid, or ask);
- how S6 applies changes, provisional `allocationId`s and displacement moves;
- combined-view arithmetic beyond the probed paths.

## Dismissed

- **Auto onto a cycle closed by a reason** (`skipped`, `settled_per_statement`): a varies bill in range with `rangeIsWholeBill` gives `R9.auto` on the closed cycle through `assignReceipt`'s paid-cycle fallback (probe C1). No open cycle reads falsely paid; it records a payment where the user skipped, without asking. It is below P2. Whether 03's Auto row requires an open cycle is unverified.
- **Step 0 (a withdrawn match) runs before a confirmation-number match on a live payment**: it can send an ordinary second receipt to Ask. That is the safe direction (principle 7).
- **Two claims of one kind in one event share an `eventKey`**: C2's `eventKey` format implies the seam never emits that.
- **A failure linked to a payment whose only allocation is on a displaced occurrence**: no crash (`cycleStateOrNew` finds the stored cycle). It alerts naming the displaced key, which is cosmetic.
- **A cycle 1–3 fix regressing elsewhere**: no other route found. The `newer statement`, cancelled-occurrence, withdrawn, skip and merged-allocation fixes hold on the paths probed.
````

### Cycle 4 dispositions

All four confirmed and fixed (design notes A18); `src/engine/__tests__/reviewCycle4.test.ts` holds the regression tests.

| Finding | Disposition |
| --- | --- |
| P1 a notice of a known payment becomes a new scheduled payment on the next cycle | **Re-grounded with the next two**: the defect class "how a claim relates to payments already known" recurred (cycles 1, 2, 3 for receipts and same-email claims, here for notices and corrections), so the relation tests are now one rule set applied to every claim kind (A18). A notice is tested as a receipt is: an attempt it names by schedule ID or confirmation number, a scheduled one of equal amount on the same date, an accepted one of equal amount within 5 days, or the user's entry of equal amount within 5 days; a match is that payment, kept as evidence. |
| P1 a return of the user's payment is dropped when the email schedules a retry | Fixed by the same rule: a correction names a same-email scheduled claim only by schedule ID or confirmation number, or the same amount on the same date; a return of an earlier payment keeps its route (here Reconcile, whose card now also lists the cycle's user entries). And confirming a scheduled payment whose cycle's window has not opened is an early payment, so a retry placed on the next cycle never pays it by itself (03: an early payment never reaches Auto). |
| P1 a return in the same email does not stop the hold | Fixed: "still current" and the correction's same-email link use the one predicate, with failed, returned and cancelled alike. |
| P2 replay diverges for two bindings of one bill | Fixed: the decision's context records every binding of the candidate bills and the other events they read. |

Validation after the fold: `npm run typecheck` clean, `npm test` 658/658, `npm run check` ok.

## Cycle 5: candidate `8e82bb2`

Verdict: P0 0, P1 2, P2 4. Overall residual risk HIGH. The reviewer read 03, the design notes and the earlier cycles'
record and says none of its findings repeats one. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 decision engine (`src/engine/*`) and the `CycleState` additions, code review cycle 5 (candidate `8e82bb2`)

**Change intent**: This slice adds the pure decision engine: facts, the outcome table in 03's order, owner resolution and matching, the combined view, in-memory change application, `decide`, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`. `8e82bb2` folds cycle 4 (A18): one rule for "a claim is about a payment already known", early confirmation of a scheduled payment, user entries on the Reconcile card, and the replay context recording every binding.

**Files reviewed**: all 12 dispatched files, read in full at `8e82bb2` (branch `item/FEAT-001-S3`, working tree clean). I also read their dependencies (`ports/host.ts`, the store's ID format and list order), `fixturesA.ts` and `reviewCycle4.test.ts`.

**Context read**:
- 03 in full, and the S3 design notes in full.
- The 05 catalog rows on cancellations and credits.
- 07 "The combined view", and the handoff's DD-27 and DD-30 text.
- `build/S3-REVIEW.md`, read only to avoid repeating cycles 1–4. None of the findings below repeats one of theirs.

**Baseline**: `npm run typecheck` is clean, `npm test` passes 658/658 and `npm run check` is ok. Nothing was written to the repo.

**Probes**: in `/tmp/s3probe5/a..g.probe.ts`, outside the repo; they will likely be cleaned up. Run them with `cd /home/claude/billtap---emailpayments && npx jest --config /tmp/s3probe5/jest.config.js`.

**Findings**: P0 0 · P1 2 · P2 4. Under D-004 the gate does not pass this cycle.

**Three claims, kept apart**:
- **Specified**: each finding cites 03, a 05 catalog row or principle 3.
- **Built**: each finding is behavior the code at `8e82bb2` produces, shown by a probe against the real `decide`, `applyChanges`, `combinedOf` and `replay`.
- **Available**: nothing outside `src/engine/` consumes the engine yet. Effects that run through S4 or S6 are marked conditional.

---

### [P1] A cancellation sent before the scheduled date, with no schedule ID or confirmation number, never ties to the scheduled payment

**Impact**: This is 05 ROLE-09's own example ("Your scheduled payment of $89.99 was cancelled." → Cancelled, ends any hold, Alert). The setup: a stored Pending $100 payment for Nov 3, allocated to the Nov 7 cycle, with S4's hold instants stored; October is paid.

| Cancellation | What the engine does |
| --- | --- |
| Dated Oct 15, before November's window opens on Oct 17 | `R6.not_contradicted`: Ignore, no change. The hold on November stays and the payment stays scheduled. The reminder is held for a payment the biller says was cancelled: principle 7's late-fee case. |
| Dated Oct 20, or Oct 28 by sent date | `R6.open.alert` with `end_hold`, but no `set_attempt_status`. The attempt stays `scheduled` with a live allocation, so November still reads $100 scheduled (`notYetScheduledCents: 0`). |
| Control: dated Nov 3, the scheduled date | `set_attempt_status` cancelled, `reverse_allocation` and `end_hold`, as intended. |

- **Conditional on S4**: `RA.assumed` needs "no failed, returned or cancellation claim for the payment". A cancellation that is not tied to the payment gives S4 nothing to find, so the assume-autopay setting could close the cycle as assumed paid.

**Evidence**:
- `owner.ts:393-395` links only by confirmation number, or by schedule ID for a cancellation.
- The amount fallback (`owner.ts:398-401`) requires `a.effectiveDate <= claim.effectiveDate`. A payment scheduled after the cancellation's date can never fit.
  - The design notes, section 4 "Corrections", say the same "dated on or before the claim".
  - S-16's inputs date a cancellation by "the date the cancellation took effect". For a payment cancelled before it goes out, that date is earlier than the scheduled date.
- With no link, the claim falls to the home cycle with link `none` (`owner.ts:426-428`):
  - Before November's window opens, the home cycle is October, which is paid, so `rules.ts:130` gives Ignore.
  - After it opens, `rules.ts:124-129` gives Alert. `correctionOutcome` (`decide.ts:776-785`) marks only a linked payment, so nothing is marked cancelled.
- `combine.ts:264-268` keeps counting the live allocation as scheduled.
- A failure notice sent before the scheduled date follows the same path.
- Every cancellation test carries a schedule ID, except `reviewCycle1.test.ts:179`, which has no stored scheduled payment.

**Fix direction**: For a cancellation, or a failure, of a scheduled payment, also match scheduled attempts of equal amount whose scheduled date is on or after the claim's date (bounded), so that exactly one gives link `one` and several give `several`.

**Confidence**: high on the behavior (probes A1–A4). Medium on how often it happens: that depends on extraction dating a cancellation by when it took effect, as the scenarios do.

---

### [P1] A notice that changes a known scheduled payment's amount or date is ignored as a repeat, and the hold stands

**Impact**: 03's hold rule requires the payment to be "Still current. No later claim has cancelled or changed it." The setup: a stored Pending $100 payment, `SCH-1`, for Oct 5, with its hold stored on October.

| New notice | What the engine does |
| --- | --- |
| `SCH-1` is now $50 | `R8.same_payment`: Ignore, `attach_evidence` only. The hold stays on $100 though only $50 will go, so the reminder is suppressed for a bill that will be underpaid. |
| Control: the same $50 under a new schedule ID | `R8.notice`: the reminder stays on for the $50 not yet scheduled. |
| `SCH-1` moved to Oct 12 | The same Ignore. The hold, its settlement end and its backup keep the Oct 5 date. |

- **Conditional on S4**: with the assume-autopay setting, settlement end could close the cycle as assumed paid at $100.

**Evidence**:
- `owner.ts:355-366`: `known` matches by schedule ID or confirmation number with no amount or date test, and returns `same_payment`.
- `rules.ts:137-140` turns that into Ignore, and `decide.ts:474-476` writes evidence only.
- A1 in the design notes introduced this rule for a *repeated* notice. A18 widened it to confirmation numbers.
- No test has a matching ID with a different amount or date.

**Fix direction**: An ID match whose amount or date differs is a change, not `same_payment`. End or re-decide the hold, and decide the new notice on its own.

**Confidence**: high on the behavior (probes G1–G3). Medium on how often bill-pay "your scheduled payment was updated" emails carry the same reference.

---

### [P2] A statement or past-due claim dated by its due date is read as the statement date

**Impact**: This was probed with a fixed bill (the default fixture).
- **E1**: a verified November statement dated only by its due date (Nov 7, `dateMeaning: 'due'`) records `statementDate` Nov 7, so November's window opens on its due date. After it:
  - an exact verified receipt on Nov 2 goes to `R9.ask` as an early payment;
  - a Nov 3 autopay notice becomes an early Notice, with no hold.
  - The control (the same statement dated Oct 15) gives `R9.auto`. Without any statement, the window would have opened Oct 17 (D−21), so receiving the statement makes this bill worse.
- **E2**: the same email's past due ($100 for October, dated Nov 7) against an Oct 20 payment gives `R6.past_due.reopen`, with high `payment_reopened` and a `past_due_after_payments` card. The payment came after the real statement. 05 SEQ-13 says that is not a contradiction, and 03 "Statements" says "When the dates can't be read, Ask".

**Evidence**:
- The statement date is set from `effectiveDate` (`decide.ts:724`) and opens the window (`relate.ts:65-67`).
- The past due uses `effectiveDate` too (`decide.ts:351-361` and `:762`).
- `dateMeaning` is read only at `decide.ts:343`, for corrections dated `sent`.
- The notes, at line 332, say "whatever its dateMeaning" for the assertion only; they say nothing about windows.

**Fix direction**: Only a statement-dated or sent-dated claim sets `statementDate` or a balance date. A due-dated past due counts as dates that can't be read, so it asks.

**Confidence**: medium. The behavior is proven. Reachability depends on FEAT-002 emitting `due` on statement claims, which the claim schema allows.

---

### [P2] The combined view uses whichever overlay of a payment comes last in its input, so a failed entry can read as paid

**Impact**:
- **Probe B1**: one user entry with a confirmed overlay (`…:Decision:9:0`) and a failed overlay (`…:Decision:10:0`), passed in store key order (failed first). The cycle reads settled, $0 owed, with the entry counted.
- **B2**: the same two overlays in the reverse order read $100 owed.
- **Exposure**: the user's "It didn't go through" on a Review or Reconcile card for their own entry (an S6 write), after `R9.user_payment` or a DD-27 link has written a confirming overlay. That gives a false "paid" after the user said it failed. 03: "Failed is final."

**Evidence**:
- `combine.ts:73-74` and `:158-159` take the last overlay for the payment; `owner.ts:224-227` (`entryEnded`) does the same.
- `state.ts:197` replaces only an overlay of the same status, so a confirmed and a failed overlay coexist (B3). `cycleFacts` keeps input order (`combine.ts:286-296`).
- The store lists records sorted by key (`memory.ts:21`, `kernel.ts:264`). IDs are unpadded counters (`port.ts:48`), so decision 10's overlay sorts before decision 9's.
- The engine's own failed overlays always come with a failed pair, which `combine.ts:68-71` reads whatever the order, so the exposure is through S6's writes.

**Fix direction**: A failed overlay wins over a confirmed one whatever its position, or `put_overlay` replaces every overlay of that payment.

**Confidence**: medium. This depends on S6 mirroring `applyChanges`, as the notes oblige it to.

---

### [P2] A verified refund equal to the user's own marked payment is ignored, never asked about

**Impact**:
- **Probe F1**: a user entry of $89.99 on Oct 3 and a verified $89.99 credit on Oct 6 give `R4.credit.ignore` with no card. The cycle stays paid after a full refund and the user is never asked.
- **Control F2**: the same refund of an email payment gives `R4.credit.ask` with a `refund_matches` card.

**Evidence**:
- `resolveCredit` (`owner.ts:432-446`) checks only email attempts. `matchesPayment` is `existing_attempt` (`decide.ts:210`), so a refund of the user's entry reaches `rules.ts:66`.
- 03 counts a hand-marked payment as an attempt (line 15) and keeps watching after any paid mark, manual included (line 155). 03 rule 4 and 05 ROLE-14 then ask.

**Fix direction**: Test a credit against the user's entries too (equal amount, inside the watch period), as receipt step 4 and the A18 Reconcile card already do.

**Confidence**: medium. This rests on reading 03's "accepted payment" as including the user's entries, which its record model supports.

---

### [P2] Replay throws for an earlier sender's event with two corrections

**Impact**: This breaks 04's replay promise (principle 3), and replay raises an exception. In probe C1, an interpretation names revision 1 while the current view is revision 2. `att-1` (revision 1, accepted, $100, Oct 3) is the stored payment. The event is [returned $100 Oct 6, cancelled $100 Oct 6], with no confirmation numbers.
- `decide` gives `0:returned` → `R6.failed.reopen` and `0:cancelled` → `R6.no_owner`.
- Replaying the second decision throws "the stored inputs do not give the decision they were recorded for".

**Evidence**:
- `decide.ts:107-111` resolves an event's units once, at its first unit. Later claims keep that owner kind and are only re-resolved on their own (`refineUnit`, `decide.ts:382-390`).
- `replay.ts:40-42` re-resolves the whole event against the later state. Once `att-1` has failed, the amount link finds nothing, and an earlier sender with no link has no owner (`owner.ts:418`). Replay then finds only an `:owner` unit.
- Reach is narrow (an earlier sender, two corrections, no numbers), but the root cause is general.

**Fix direction**: Record the unit's owner kind in the context, or have `decide` resolve at each unit's state as replay does.

**Confidence**: high on the behavior; low on frequency.

---

## Test Gaps

- `owner.ts:resolveCorrection`: no ID-less cancellation or failure of a stored scheduled payment dated before its scheduled date. ROLE-09 is not covered (P1 1).
- `owner.ts:resolveScheduled` / `R8.same_payment`: no ID match with a changed amount or date (P1 2).
- No statement or past-due claim with `dateMeaning: 'due'` (P2 1).
- `combine.ts`: no entry carrying both a confirmed and a failed overlay, in either order (P2 2).
- `resolveCredit`: no credit against the user's own entry (P2 3).
- Replay: no multi-claim event whose primary resolution changes after its first claim (P2 4).

## Residual Risk

**Overall**: HIGH

Both P1s leave a reminder held for a payment that will not go through as recorded, the late-fee case principle 7 guards against. Their frequency depends on input shapes the slice does not control: how extraction dates a cancellation, and whether billers reuse a schedule reference when they change a payment.

Not verified:
- S4 and S6 behavior: hold instants, how `RA.*` facts are computed, overlay writes.
- FEAT-002's date meanings.
- Displacement beyond reading the code.
- Cycle 1–4 fixes beyond what the passing `reviewCycle1–4` tests show.

## Dismissed

- **A statement dated on or before an earlier occurrence's due date is assigned to that occurrence.** Probe D: a $120 November statement dated Oct 7 sets October's expected amount, so October, paid at $100, reads $20 owed, and November gets none. This follows A9's recorded reading ("the first occurrence due on or after its date"); only the boundary is questionable. It is worth a look by the design owner.
- **A18's user-entry match for notices** (`owner.ts:367-377`) ignores whether the entry failed. A retry notice within 5 days of a returned entry is ignored, which is the safe direction: the reminder stays on.
- **A18's early confirmation** asks when the previous cycle's paid mark postdates the autopay. That is the safe direction and matches 03.
- **Twin bindings**: every correction reconciles, because a candidate with no link still owns its home cycle. That is the safe direction and follows DD-47.
- **`R8.same_payment` against an accepted payment of an adjacent cycle within 5 days** (short-cycle bills): Ignore, the safe direction.
````

### Cycle 5 dispositions

All six confirmed and fixed (design notes A19); `src/engine/__tests__/reviewCycle5.test.ts` holds the regression tests.

| Finding | Disposition |
| --- | --- |
| P1 a cancellation before the scheduled date, with no reference, never ties | Fixed: a failure or cancellation also matches a scheduled payment of equal amount dated within 35 days either side (05 ROLE-09); one → link one (cancelled, hold ended), several → Reconcile. |
| P1 a notice changing a scheduled payment's amount or date is ignored | Fixed: a notice naming a scheduled payment with another amount or date replaces it: the old schedule is cancelled, its allocation reversed and its hold ended, and the notice is decided on its own (03 "Still current": "changed it"). |
| P2 a due-dated statement or past due read as the statement date | Fixed: only a statement or sent date sets `statementDate` (`apply_statement.statementDate` is optional); a due-dated past due cannot be dated against payments and reconciles (new rule `R6.past_due.date_unknown`; facts gain `dateKnown` for past due; exception E4 covers it). |
| P2 the last overlay wins | Fixed: a failed overlay speaks for the entry whatever its position (`overlayFor`). |
| P2 a refund of the user's own payment is ignored | Fixed: a credit is tested against the user's entries too (equal amount, within 35 days after it), and asks. |
| P2 replay throws for an earlier sender's two corrections | Fixed: the context records the unit's owner as the event gave it (`unitOwner`), and replay rebuilds that unit when the event, resolved again at the later state, no longer gives it. |

Validation after the fold: `npm run typecheck` clean, `npm test` 664/664, `npm run check` ok.

## Cycle 6: candidate `e69c995`

Verdict: P0 0, P1 2, P2 2. Overall residual risk HIGH. The reviewer did not open this record (a fresh read). Returned
verbatim below; dispositions after it, folded by the successor session after checking each finding against the
earlier dispositions.

````text
# Risk Review: FEAT-001-S3 engine (`src/engine/*`, `src/records/records.ts`)

**Branch / commit:** `item/FEAT-001-S3` at `e69c995` (clean tree). Diff `main..HEAD` adds the 11 engine files plus 2 optional fields in `records.ts`.

**What the change does:** The pure decision engine. It resolves each email event's owner once, reduces each claim to role-typed facts, and picks the outcome with 03's first-match rule table. It then builds changes, cards and effects, and provides the combined view, displacement and replay.

**Files reviewed in full:** all 12 named files. For context I also read `ports/host.ts`, `core/civilDate.ts` and part of `bankingCalendar.ts`. To know the intended behaviour I read spec 03 and `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md` (A1–A19), plus the test fixtures and the relevant tests.

I did not open `S3-REVIEW.md`, so this is a fresh read. The coordinator should check whether any finding below was already given a disposition in an earlier cycle.

**Baseline:** 337 engine tests pass and `tsc --noEmit` is clean. I ran all probes from `/tmp/probe/` with the repo's own fixtures; I wrote nothing in the workspace.

**Findings:** P0: 0 · P1: 2 · P2: 2

---

### [P1] A due date stands in for the statement date in the balance-as-of arithmetic

**Impact:** A past-due amount dated only by its due date (`dateMeaning: 'due'`) on an open cycle writes a balance assertion dated at that future due date.
- Payments made on or before the due date are then never subtracted. The cycle keeps reading "owed" after the user pays on time, which drives reminders, totals and the paycheck view, and risks the user paying twice.
- The same substitution reaches the "$0.00 past due settles earlier cycles" closure. There it produces a false "paid": a return dated after the real statement date is read as already covered.
- What the spec says: 03 "Statements": when the dates can't be read, Ask. The cycle-5 fix (`decide.ts:738`) already stops a due date from opening a window.

**Evidence:**
- `rules.ts:107-110`: `R6.past_due.date_unknown` fires only when `cycle === 'closed'`. On an open cycle the claim falls to `R6.open.alert` (`rules.ts:129-134`).
- `decide.ts:775`: `pastDueChanges` writes `set_balance_assertion` with `statementDate: claim.effectiveDate` whatever the `dateMeaning`.
- `combine.ts:130-139`: the balance basis subtracts only payments with `paidOn > asOf`.
- Probe 1: P is open at $100; a statement and past-due claim, both dated "due 2026-11-15", are processed on 10-26. Result: `R6.open.alert` writes `{10000, 2026-11-15}`. The user then pays $100 on 11-05 (host shows settled). The combined view still gives `remaining 10000, settled false, basis balance`.
- Second site, `decide.ts:764`: `set_closure settled_per_statement, asOf: claim.effectiveDate`. `unclose` (`decide.ts:522-532`) turns that into a $0 balance as of that date, and the add-back at `combine.ts:133-134` needs `failedOn > asOf`.
- Probe 2: a template statement with $0.00 past due, dated "due 11-15", closes P (which holds a $60 accepted payment from 10-10) with `asOf 2026-11-15`. A return of the $60, effective 11-01, then gives `R6.failed.correct` with coverage `covered`, so the cycle stays paid.

**Fix direction:** Never use a due date as the balance assertion's or the closure's statement date. Treat an undatable past due as "dates can't be read" on open cycles too, and give the $0.00 past-due closure the same treatment.

**Confidence:** high

---

### [P1] A verified notice that names a known scheduled payment but carries no usable amount cancels that payment for good

**Impact:**
- The real scheduled payment is marked `cancelled`, which is final under 03.
- Its allocation is reversed and its hold ends, so the reminder fires.
- The verified receipt for that payment, if dated on or before the scheduled date, is then silently ignored as "kept as evidence". The bill reads unpaid with no card at all, which breaks "the user is the fallback", and the user may pay twice.

**Evidence:**
- `owner.ts:354`: with no usable amount, `amount` is `undefined`.
- `owner.ts:362-363`: `a.amountCents !== amount` is then true, so the notice counts as `changed`.
- `owner.ts:364` suppresses `known`, and `owner.ts:388` sets `replaces`.
- `decide.ts:702-710` cancels the old attempt, reverses its allocation and ends its hold, whether or not a replacement is created. The replacement at `decide.ts:712` needs `amount !== undefined`.
- When the receipt arrives, `owner.ts:286-289` ties it to the now-cancelled attempt with `endedOn` set to the notice's date. That gives `failed_on_or_before`, which matches `R9.kept_as_evidence` (`rules.ts:169-172`).
- Probe: a scheduled $100 payment `SCH-1` for 11-10 with a hold. A verified notice for `SCH-1`, dated 11-10, with its amount in an unsupported currency, gives `R8.notice` with `set_attempt_status cancelled`, `reverse_allocation` and `end_hold`. A verified $100 receipt dated 11-10 then gives `R9.kept_as_evidence`: ignore, no changes, no card.
- What the spec says: 03 "Still current" covers a later claim that "cancelled or changed" the payment. A missing amount states neither.

**Fix direction:** Treat a notice as changing a schedule only when it carries a usable amount (and date) that actually differs.

**Confidence:** high

---

### [P2] Auto records a payment on a cycle closed without a payment (variable bill)

**Impact:**
- On a variable bill with "treat the usual range as the whole bill" turned on, a receipt dated inside a skipped or settled-per-statement cycle's window is applied by Auto to that closed cycle, together with a settled amount.
- The genuinely open next cycle keeps reminding.
- 03's Auto row requires "exactly one bill and open cycle". With no opened open cycle, the spec makes it an early-payment Ask. A fixed bill in the same setup asks.

**Evidence:**
- `owner.ts:343-344`: `assignReceipt` falls back to `receiptCycle` (`owner.ts:182-188`), which never checks whether the cycle is open or closed. The final branch at `owner.ts:346` behaves the same way.
- `owner.ts:321-325`: the relation stays `new` when the cycle has no user entry and no accepted email payment.
- `relate.ts:150-161`: a closure alone is not statement-backed, so a `varies` bill with no statement gets `in_range_on`.
- `rules.ts:179-186`: `R9.auto` has no open-cycle condition, and the facts carry none.
- Probe: a `varies` bill with `rangeIsWholeBill`. P (due 10-15) is closed as skipped; N (due 11-15) has its window opening 10-25. A $98 receipt on 10-18 gives `R9.auto`, owner P, with `create_attempt`, `allocate` and `set_settled_amount` on P. The fixed-bill control gives `R9.ask`.

**Fix direction:** Do not let a receipt placed on a closed or settled cycle reach Auto (for example, carry "the owner cycle is open" into the facts).

**Confidence:** high

---

### [P2] When several bills could own an event, the picker card shows another claim's amount and date

**Impact:**
- When an event several bills could own carries more than one claim kind, the `two_bills`, `which_payment_failed` and `failure_unverified` cards show the first claim's amount and date, not those of the claim being decided.
- The user is asked to place the wrong payment.
- Unverified: if S6's `act` reads the card's amount, the wrong amount would also be recorded.

**Evidence:**
- `decide.ts:562-563`: `claim = list[0]?.cand.claims[0]`. The unit's kind comes from `SEVERAL_PRECEDENCE` (`decide.ts:81-84`), not from `claims[0]`.
- Probe: two bills, one event holding [a statement of $250 dated 10-25, a receipt of $100 dated 11-02], read by both bindings. Result: `0:owner`, `R9.ask`, role `received`, and a `two_bills` card with `amountCents 25000, paidOn 2026-10-25`.

**Fix direction:** Take the card's amount from a claim of the unit's decided kind.

**Confidence:** high for the mechanism; medium for the downstream impact.

---

## Test Gaps

- `rules.ts` `R6.open.alert` and `decide.ts` `pastDueChanges`: no test for a past due dated only by its due date on an open cycle. `reviewCycle5.test.ts:38-53` covers the closed cycle only. (P1 #1)
- `decide.ts` `statementChanges`: no test for the $0.00 past-due closure on a statement with `dateMeaning: 'due'`. (P1 #1)
- `owner.ts` `resolveScheduled` `changed`: no test for a notice naming a known schedule with no usable amount. `reviewCycle5` covers only a differing amount. (P1 #2)
- `owner.ts` `assignReceipt` and `receiptCycle`: no test for a `varies` bill whose cycle is closed without a payment. The existing skipped-cycle tests use fixed bills or corrections. (P2 #3)
- `decide.ts` `several()`: no test where the event carries more than one claim kind. (P2 #4)

## Residual Risk

**Overall:** HIGH

There are two P1 money-state defects, one producing a false "unpaid" (with a false "paid" at its second site) and one silently ignoring a verified receipt. Their real-world frequency depends on three open assumptions:
- whether FEAT-002 emits past-due amounts dated only by a due date, and scheduled claims with no usable amount;
- whether S6's card handling records amounts from `CardSpec`;
- whether host occurrences can be settled with no payments, which widens P2 #3.

**Not verified here:**
- S6's obligation to write a `CycleState` before any allocation. `displace` only scans stored cycles, so an allocation on a cycle with no stored state would never be displaced.
- The hold lifecycle (S4).

## Dismissed

- **Units decided twice or skipped in `decide()`.** Refuted: `decided` is keyed by `eventKey`, and the `left` pass decides units an event gains when it is resolved again (`decide.ts:103-127`).
- **`applyChanges` mutating its input state.** Refuted: every array is sliced and every record is copied before it is changed (`state.ts:50-80`).
- **`cycleStateOrNew` throwing for an occurrence outside the host read.** Refuted for decide's paths: changes to a cycle target either host occurrences or stored cycle states, because `unclose` and `endHold` only act on stored state.
- **Replay rebuilding with a different single binding.** Theoretically possible, but no path found: it needs twin bindings whose primary claim's owner flips between the email's start state and the unit's state, and a primary claim is decided at the state it was resolved against.
- **A cancellation tied to no payment on a closed cycle is Ignored.** This matches 03 rule 6 as written: Reconcile names only failed or returned claims.

P3 items are left out under the skill's rule, since higher-severity findings exist.
````

### Cycle 6 dispositions

Each finding was first checked against cycles 1 to 5. None had a disposition already: each is a site an earlier fix
did not reach (P1 1: A19 (3) covered the window and a closed cycle only; P1 2: a gap in A19 (2) itself; P2 3: A16 (1)'s
paid-cycle fallback and its last fallback; P2 4: A15 (4) re-resolved each claim but left the picker card reading the
first). All four confirmed (each reviewer probe reproduces on `e69c995`) and fixed at the root (design notes A20);
`src/engine/__tests__/reviewCycle6.test.ts` holds eight regression tests, each asserting the spec's requirement, and
each fails on `e69c995`. Three of the four are the recurring class (how claims relate to known payments and dates);
the fold re-grounds the date half of it as one rule for a statement's date rather than another patch at one site.

| Finding | Disposition |
| --- | --- |
| P1 a due date stands for the statement date in the balance-as-of arithmetic | **Fixed at the root: one rule for a statement's date** (`statementDateOf`, A20 (1)): only a statement or sent date is the date a balance is as of, used by every reader (the window, the balance assertion, the $0.00 closure, the past-due facts). A past due with no readable date asserts no balance; it is read against every payment as if the statement came first; on a closed cycle, or an open one holding a payment (new fact `paymentsHeld`), it asks (`R6.past_due.date_unknown` now on either cycle; E4 widened); on an open cycle holding none it alerts. Second site: an explicit $0.00 past due on such a statement settles no earlier cycle and asks about each (`earlier_open`, `earlier_open_date_unknown`). |
| P1 a notice naming a known schedule with no usable amount cancels it | Fixed (A20 (2)): a notice changes a known schedule only when it states a usable amount and a scheduled date; otherwise it is that payment, kept as evidence, so the hold, the allocation and the later receipt are untouched. A notice dated only by its sent date is covered by the same rule. |
| P2 Auto records a payment on a cycle closed without a payment | Fixed (A20 (3)): A16's paid-cycle fallback takes a receipt only for a cycle holding a payment, so a skipped or statement-settled cycle never takes one and the receipt is the open cycle's early payment (Ask naming it); a new receipt placed on any cycle that is not open asks (folded into `uncertain`, as A16 (4)). |
| P2 the picker card shows another claim's amount and date | Fixed (A20 (4)): the card takes a claim of the decided kind. |
| Test gaps (5) | Each covered by the regression tests above. |
| Not verified by the reviewer: S6 writes a `CycleState` before any allocation | Already an S6 obligation (CONTRACTS.md, S2's records; the close draft carries it). No change. |

Validation after the fold: `npm run typecheck` clean, `npm test` 672/672, `npm run check` ok.

## Cycle 7: candidate `e3e2498` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 2, P2 2. Overall residual risk HIGH. Returned verbatim below; dispositions after it. All four are
the recurring class (how corrections, notices and receipts relate to known payments and dates), so, as cycle 6's
plan set out, the class is re-grounded in one pass over `owner.ts`'s relation rules before cycle 8, not patched.

````text
# Risk Review: FEAT-001-S3 pure decision engine (`src/engine/*`, `CycleState.statementDate`/`closedAsOf`)

**Change Intent**: A pure engine that resolves each email claim's owner, reduces it to role-typed facts, applies spec 03's ordered outcome table, and emits the changes, cards and effects for each decision. It also covers the combined view, displacement and replay.
**Files Reviewed**: all 12 named files, read in full under `/home/claude/benbonddev/billtap---emailpayments-c7/`: `src/engine/{types,facts,rules,owner,relate,decide,combine,state,displace,replay,index}.ts` and `src/records/records.ts`. Context: spec `03-Decisions-and-scheduling.md`, `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, the test fixtures. I did not open the earlier review record (`S3-REVIEW.md`), so this cycle stays blind.
**Findings**: P0: 0 · P1: 2 · P2: 2

How it was checked: the engine suite passes (15 suites, 345 tests). Each finding below was reproduced by a probe test run in a throwaway copy at `/tmp/c7probe`, which I then deleted. The reviewed checkout is unchanged (`git status` shows only the untracked `node_modules` symlink).

All four findings are in one area: how corrections and receipts relate to payments already known, and to dates.

---

### [P1] A receipt and the return of that same payment in one email: the receipt is recorded and the cycle closes

**Impact**: Suppose one email (for example an activity summary) carries both "payment $100 received Oct 10, conf C1" and "payment C1 returned Oct 14". The engine records the returned payment as accepted and closes the cycle. That is a false "paid", the outcome 03 principle 7 exists to prevent. 03 says "a late receipt never brings a returned attempt back", and a receipt dated on or before the failure "is kept as evidence".
**Evidence**:
- 03's order decides corrections before receipts (`decide.ts:96-129`, `KIND_RANK` at `owner.ts:61`). So the return is resolved first, while no payment exists yet. `resolveCorrection` (`owner.ts:403-446`) only sees stored attempts, finds none, and gives `link: 'none'`. On the open cycle that is `R6.open.alert`, with no change and no stored trace of the failure.
- The receipt is decided next. Step 1 of `resolveReceived` (`owner.ts:276-282`) finds no attempt for C1, so the relation is `new`, and `R9.auto` emits `create_attempt` and `allocate`.
- The same-email guard added for corrections (`owner.ts:437`, `scheduledHere`) covers only scheduled claims. Nothing does the reverse: no check makes a receipt look at a failure or return of the same payment in the same email.
- Reproduced in both shapes. One event `[received C1 10-10, returned C1 10-14]` gives `0:returned R6.open.alert` (no changes), then `0:received R9.auto create_attempt,allocate`. Two events give the same result.
- The same gap exists across emails: a return processed before its receipt arrives also ends in Auto, because `EngineState` holds no unlinked corrections. 03 says "Arrival order never decides what happened to the money". Whether S6 re-deciding past claims would cover the cross-email case is unverified.

**Fix direction**: When a receipt is decided, treat a failure, return or cancellation for the same payment (by confirmation number, or by amount and date) elsewhere in the email as tied to it. Apply 03's rule: dated on or before the failure, the receipt is kept as evidence.
**Confidence**: high for the same-email behavior (demonstrated). The cross-email variant depends on unbuilt S6 behavior.

---

### [P1] A verified return of the user's own BillTap payment is attributed to the next cycle; the cycle it paid stays "paid"

**Impact**: Example: the user marks the Oct 15 cycle paid with a $100 entry on Oct 20. A verified "$100 returned" email arrives dated Oct 27. The engine raises a high-priority Alert on the *Nov 15* cycle, which holds no payment. The Oct cycle stays settled in the combined view, and no card names the user's entry. That is a false "paid" on the cycle actually owed.
**Evidence**:
- `resolveCorrection` (`owner.ts:404-420`) matches only `state.attempts`; host entries (`HostOccurrence.payments`) are never candidates. 03's records table says "A payment the user marks by hand is an attempt too", and "Who owns a claim" matches returns against existing payments in any cycle.
- With no link, the owner is `homeCycle(claim date)` (`owner.ts:443-445`, `198-203`): the latest cycle whose window opened by that date. Once the next cycle's window has opened (here Oct 25), that is the next cycle. It is open, so `R6.open.alert` fires (`rules.ts:129-135`) with no card.
- Reproduced:
  - paid 10-12, returned 10-16: `R6.failed.reconcile` on Oct, with a card naming `p-oct`. Acceptable.
  - paid 10-20, returned 10-27: `R6.open.alert` on `bill-A@2026-11-15`, no card.
  - paid 10-12, returned 10-27: same as above.

**Fix direction**: Let correction linking consider the bill's host entries (equal amount, dated on or before the return, within the same lookback as attempts). At the very least, pick the cycle from the matching entry rather than from the claim's date window.
**Confidence**: medium. The behavior is demonstrated. The open assumption is whether 03 intends the user's entry to be linkable for corrections; design notes section 4 limits linking to attempts, but nothing sanctions sending the return to the next cycle.

---

### [P2] A return dated only by its sent date, on a cycle settled per statement: Reopen where 03 says Reconcile

**Impact**: 03 "Balance as of the statement": a return dated only by its sent date, sent after the statement, "its date can't be told, and it goes to Reconcile". On a cycle closed as `settled_per_statement`, the engine instead reopens the cycle for the returned amount, with no question. If the return actually took effect before that statement, its $0.00 past due already reflected it and the reopen is wrong.
**Evidence**:
- `dateKnown` (`decide.ts:346-347`) compares only against the stored `balanceAssertion`. A cycle settled per statement carries `closedAsOf` and usually no assertion, so `dateKnown` is true.
- Coverage (`decide.ts:343`) then applies `unclose`, which sets a $0 assertion as of `closedAsOf` (`decide.ts:531-541`). The return's sent date falls after it and is added back, so the cycle is uncovered and `R6.failed.reopen` fires.
- Reproduced: P closed per statement as of 10-26, an email payment of $50 on 10-10 (conf C1), a return of C1 sent 11-02. Result: `R6.failed.reopen` with `set_attempt_status, reverse_allocation, clear_closure, set_balance_assertion`.
- The mirror case: assertion as of 10-20, `closedAsOf` 10-26, return sent 10-23. This gives `R6.date_unknown`, though the governing statement (10-26) places the return on or before it. That case is conservative, but it comes from the same mismatch.

**Fix direction**: Compute `dateKnown` against the same as-of date the coverage test uses after `unclose`: the newer of `balanceAssertion.statementDate` and `closedAsOf`.
**Confidence**: high

---

### [P2] A failure naming a scheduled payment by its schedule ID, with no amount, is not linked; the payment stays "scheduled"

**Impact**: A verified "your scheduled payment SCH-1 failed" email with no readable amount raises an Alert but leaves the scheduled attempt `scheduled`, with its allocation live. The combined view still shows the $100 as scheduled, so the not-yet-scheduled amount stays $0. Anything that later reads that attempt (S4's settlement end, the paycheck view's planned amount) sees a payment the biller said failed.
**Evidence**:
- Linking by ID (`owner.ts:408-410`) uses `scheduleId` only when `claim.kind === 'cancelled'`. A `failed` or `returned` claim falls back to the amount test (`owner.ts:412-419`), which needs an amount.
- This is inconsistent with `namesScheduled` (`owner.ts:222-230`), which honors `scheduleId` for any correction kind.
- Reproduced: failed with no amount gives `R6.open.alert` with no changes, and `cycleFacts.scheduled` stays `{10000, 2026-10-15}`. The same claim as a cancellation gives `set_attempt_status, reverse_allocation`.

**Fix direction**: Link by `scheduleId` for failed and returned claims too, as for cancellations.
**Confidence**: high

---

## Test Gaps

- `decide.ts:decide` / `owner.ts:resolveReceived`: no test where one email carries a receipt and a failure or return of the same payment (relates to the first P1). Existing same-email tests cover only scheduled plus cancellation.
- `owner.ts:resolveCorrection`: no test of a verified return matching only a user-entered BillTap payment, dated after the next cycle's window opens (relates to the second P1).
- `decide.ts:correctionFacts`: no test of a sent-dated return on a `settled_per_statement` cycle. The existing sent-date test (`reviewCycle1.test.ts:149`) uses a stored balance assertion.
- `owner.ts:resolveCorrection`: no test of a `failed`/`returned` claim carrying only a `scheduleId`.

## Residual Risk

**Overall**: HIGH

Two P1s produce or keep a false "paid" on ordinary inputs, which is the outcome the module's principles rank worst. Severity of the second P1 depends on whether 03's "a manual mark is an attempt too" governs correction linking. Not fully verified: displacement with a successor that already has a CycleState, replay when twin bindings re-resolve differently, and the cross-email form of the first P1, which may depend on S6's re-decision.

## Dismissed

- **An event whose receipt fits two cycles drops its other claims** (`decide.ts:74-79`): reproduced, but DD-47 (amended) rules that an event with no single owner is one `:owner` decision that asks.
- **Two $50 receipts without confirmation numbers within 5 days merge**: this is 03's own same-payment test (same cycle and amount, within 5 days, no conflicting number).
- **`cycleStateOrNew` throwing for an occurrence missing from the host read**: every cycle-writing change targets a host occurrence or is guarded by `cycleOf` (`endHold`, `unclose`).
- **A return that also matches next month's scheduled payment within ±35 days goes to Reconcile**: it asks rather than guesses, consistent with principle 7.
- **`R9.kept_as_evidence` / `R9.unverified_evidence` add nothing to the attempt's `evidenceIds`** (`decide.ts:484`): provenance survives on the decision's owner. Hygiene only, P3, so not ranked above.
````

### Cycle 7 dispositions

Each finding was checked against cycles 1 to 6: none had a disposition. All four confirmed (each reproduces on
`e3e2498`) and in the recurring class, the fourth cycle running in which it recurred, so the class was **re-grounded,
not patched** (design notes A21): one pass over `owner.ts`'s relation rules against 03 "How emails relate", "Who owns a
claim", "Watch period" and "Statements". The pass found the common root (each relation test read only part of the
payments BillTap knows) and three more sites of it that no reviewer had reported, fixed with the four. Regression
tests: `src/engine/__tests__/reviewCycle7.test.ts`, nine tests, each asserting the spec's requirement and each failing
on `e3e2498`.

| Finding | Disposition |
| --- | --- |
| P1 a receipt and the return of that payment in one email: recorded, cycle closed | Fixed (A21 (1), (2)): a correction naming a payment the same email reports received is `same_email`; a receipt tied to a failure the email reports, or to one read earlier that tied to no payment (`EngineState.reportedFailures`, an S6 obligation), is a failed payment's receipt: on or before it kept as evidence, after it asks. The cross-email form is covered by the same rule once S6 supplies the reported failures. |
| P1 a return of the user's own payment goes to the next cycle | Fixed (A21 (1)): corrections tie to the user's entries as to email payments, within the payment's watch period; the entry is marked failed (overlay) and coverage decides; ambiguous ones reconcile listing entries too. The watch period replaces the flat 35-day lookback for accepted payments, so last month's equal payment no longer competes with this month's scheduled one (S-08 holds). |
| P2 a sent-dated return on a cycle settled per statement reopens | Fixed (A21 (5)): the date test reads the date the balance is as of (`balanceAsOf`: the later of the assertion and the settling statement), the one coverage reads; the mirror case is fixed by the same rule. |
| P2 a failure naming a scheduled payment by schedule ID alone is not linked | Fixed (A21 (1)): identifiers tie whatever the correction's kind. |
| Found by the pass (not reported) | A notice naming a cancelled or failed payment scheduled it again (now that payment, kept); "still current" ignored a cancellation read earlier (now read); a refund tied to the user's entry with a flat 35 days, not its watch period (now its watch). |
| Test gaps (4) | Each covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 681/681, `npm run check` ok.

## Cycle 8: candidate `7142561` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 2, P2 1. Overall residual risk MEDIUM-HIGH. Returned verbatim below; dispositions after it. This
reviewer read the worker rule of `AGENTS.md` as ruling out `context/specs/` and judged intent from the code's own
citations; earlier reviewers read spec 03. Its findings were checked against 03 at the fold.

````text
# Risk Review: FEAT-001-S3 engine I (state at commit 7142561, after cycle 7 was folded)

**What the change does**: This is the pure decision engine. It resolves which bill, cycle or payment each email claim is about, reduces each decision to facts that the ordered outcome table reads, and emits changes, cards and effects that can be applied to state and replayed. `records.ts` adds two optional `CycleState` fields, `statementDate` and `closedAsOf`.

**Files reviewed**: All 12 files in the dispatch, read in full under `/home/claude/benbonddev/billtap---emailpayments-c8/src/`. I also read `src/ports/host.ts` and the test kit (`src/engine/__tests__/fixturesA.ts`, `reviewCycle7.test.ts`).

**Findings**: P0 0, P1 2, P2 1

**How I checked**:
- The working tree is clean at HEAD, so I reviewed the files as they stand.
- `tsc --noEmit` passes, and all 16 engine test suites pass (354 tests).
- I confirmed each finding with a throwaway jest test that used the existing fixtures. I then deleted it, and the tree is clean again.
- There is no `context/REVIEW.md`.
- Following AGENTS.md's worker rule, I did not open `context/specs/` or the item's build notes. I judged spec intent only from the rules the code quotes and from its own regression tests.

---

### [P1] A second failure notice for a payment that has already failed raises a new alert, or a "which payment failed" card that offers only the good payments

**Impact**: Two emails about the same failure are common: a bank "failed" notice and a biller "returned" notice, usually without a confirmation number. When the second one arrives:
- **If the cycle is open**, it raises another high-priority `payment_failed`.
- **If the cycle is still covered by other payments**, it raises a `which_payment_failed` card. The card cannot offer the payment that actually failed. It offers only the user's good entries, so one tap marks a real payment as failed. That corrupts the cycle's record and contradicts "failed and cancelled are final", which `R6.already_ended` exists to enforce.

**Evidence**:
- `owner.ts:479-483`: matching by amount and date keeps only `accepted` attempts (within their watch period) and `scheduled` ones. An attempt already `failed` or `cancelled` can never become `link: 'one'`, so `R6.already_ended` (`rules.ts:86-89`) never fires on this path. It fires only through a confirmation number or schedule ID (`owner.ts:467-469`).
- The user's entries, by contrast, are matched even when already failed (`owner.ts:491-496`; `ended` via `entryEnded`, `decide.ts:383-384`). So the asymmetry applies only to email attempts.
- The claim then falls to `link: 'none'` (`owner.ts:530-532`), which leads to `R6.open.alert` (`rules.ts:129-135`) or `R6.failed.reconcile` (`rules.ts:102-105`).
- The card's payment list is built from `acceptedOn` and `entriesOn` (`decide.ts:543-544, 580-588`). These exclude the failed attempt.
- Probe A: accepted attempt of $100 on OCT. The first `failed` notice gives `R6.failed.reopen`. A second `returned` notice two days later gives `R6.open.alert`, `payment_failed:high`.
- Probe B: OCT is covered by the user's p-1 of $100, plus attempt att-1 of $25. The first failure gives `R6.failed.correct`. The second gives `R6.failed.reconcile` with card `which_payment_failed`, `attempts: []`, `payments: ["p-1"]`.

**Fix direction**: Let a correction match `failed` and `cancelled` email attempts by amount and date the way entries already are, so it reaches `R6.already_ended`.

**Confidence**: high

---

### [P1] A return that carries a confirmation number, for a payment the user entered by hand, leaves the paid cycle "paid" and alerts on the next cycle

**Impact**: A biller's return notice usually cites a reference number, but the user's own BillTap entries never have one. In that case the entry is never matched. The cycle it paid stays settled: a false "paid", the costliest error under principle 7. Meanwhile a high-priority `payment_failed` lands on a different, open cycle. Cycle 7's own regression test asserts that the same return without a number concerns the entry's cycle and unsettles it. Adding a reference number reverses that outcome.

**Evidence**:
- `owner.ts:489`: entries are considered only when `claim.confirmationNumber === undefined`.
- A number that matches no email attempt (`owner.ts:467-471`) therefore skips the entries and falls to `homeCycle(claim.effectiveDate)` (`owner.ts:530-532`).
- Probe C: OCT is settled by p-oct, $100 paid 10-20. A `returned` notice for $100 dated 10-27:
  - Without a number: `R6.failed.reopen` on OCT, with `put_overlay failed` on p-oct.
  - With number `R-9`: `R6.open.alert` on NOV, no changes. OCT stays settled.

**Fix direction**: When a number matches no stored attempt, still try the user's entries by amount and watch period. Or, if keeping the exclusion is deliberate, send the claim to Reconcile rather than to the home cycle.

**Confidence**: medium. The behaviour is proven, but I could not check against spec text whether excluding numbered claims from entries is a recorded rule.

---

### [P2] An older "scheduled" notice read after its update rolls the schedule back

**Impact**: Suppose the newer notice, rescheduled to 11-05, is read first and stored. If the original 11-03 notice is read later (for example during a backfill or first scan), the engine cancels the correct 11-05 attempt. It then creates an 11-03 attempt and sets a hold that ends on the wrong date. This lets arrival order decide what happened to the money, which the code's own comments rule out.

**Evidence**:
- `owner.ts:423-425`: any verified notice that names a scheduled attempt and states a different amount or date counts as `changed`.
- `decide.ts:748-768` then cancels the old attempt, reverses its allocation, and creates and holds the new one.
- `DecideInput` (`types.ts:92-100`) carries no sent time for the observation or the stored attempt, so the engine cannot tell which notice is newer.
- Probe D: stored attempt att-new, 11-05, SCH-1. A notice naming SCH-1 dated 11-03 gives `R8.pending` with `set_attempt_status cancelled` on att-new, `create_attempt` 11-03, and `set_hold` 11-03.

**Fix direction**: Give the engine each notice's sent time (on the observation, and the stored evidence's on the attempt), and let a notice replace only an attempt backed by an older one.

**Confidence**: medium. S6 does not exist yet, so nothing shows whether S6 will guarantee sent-time ordering. Nothing outside `src/engine/` calls `decide` yet.

---

## Test Gaps

- `owner.ts:resolveCorrection`: no test for a second failure or return notice, without a confirmation number, about an email attempt that is already failed (P1 #1).
- `owner.ts:resolveCorrection`: no test for a numbered return of the user's own entry. `reviewCycle7.test.ts` covers only the unnumbered case (P1 #2).
- `owner.ts:resolveScheduled` / `decide.ts:scheduledChanges`: the replace path (`reviewCycle5.test.ts:29`) is tested only in arrival order. There is no out-of-order case (P2).

## Residual Risk

**Overall**: MEDIUM-HIGH

Two of the findings break the "never a false paid; failed is final" guarantees on realistic mail. The third depends on how S6 orders processing, which is not built yet.

I could not check the outcome table against the text of spec 03. Two asymmetries in it might be intended, and I set them aside rather than report them:
- A `cancelled` claim that matches no payment, on a closed cycle, is silently ignored (`R6.not_contradicted`), while a `failed` one asks (`R6.failed.reconcile`).
- A qualifying $0 statement's `nothing_due` closure is never cleared by a later corrected statement for the same cycle (`state.ts:133-141`).

What is built versus available: the engine is built and tested, but nothing outside `src/engine/` reaches it yet.

## Dismissed

- **Two claims of the same kind in one event collide on `eventKey`** (`decide.ts:80`). Both are still decided. Whether the store accepts a duplicate key depends on FEAT-002's parser contract, which is out of scope.
- **Replay's placeholder resolution** (`replay.ts:45-55`). It is reached only for non-primary claims, which `refineUnit` resolves again. A primary claim decided after a different state from the one it was resolved at needs the `left` path, which needs a statement plus a correction under an owner that changed from "several" to "single". That is too narrow to report, and `resolveStatement` does not read state anyway.
- **The hold is invisible within one decide call** (`state.ts:161-163`). Within one email, a receipt (rank 4) is always decided before a notice (rank 5), so no hold set earlier in the same call needs ending.
- **Pairing a failed email payment with the user's entry** (`decide.ts:295-321`, `combine.ts:132-139`). The add-back counts it once: the email side is excluded once `linkedTo` is set, and the entry's failed overlay adds it back.
- **The new `CycleState` fields** (`records.ts:187, 197`). Both are optional, and the store is driven by the schema (`store/kernel.ts`), so there is no migration risk.
````

### Cycle 8 dispositions

Each finding was checked against cycles 1 to 7 and against 03 (this reviewer did not read the specs). None had a
disposition. P1 1 and P1 2 are gaps in A21's own known-payment set, which left out email payments that had already
ended and, for a numbered claim, the user's entries; P2 3 is 03's own requirement that claims keep their sent times so
arrival order never decides. All three confirmed (each reproduces on `7142561`) and fixed at the root (design notes
A22); `src/engine/__tests__/reviewCycle8.test.ts` holds five regression tests (four fail on `7142561`; the fifth guards
that a newer notice still changes a schedule).

| Finding | Disposition |
| --- | --- |
| P1 a second failure notice for an already-failed payment alerts again, or asks to fail a good payment | Fixed (A22 (1)): an ended email payment is matched by amount and date as before it ended, so the notice reaches `R6.already_ended` and is kept as evidence. |
| P1 a numbered return of the user's entry leaves its cycle paid | Fixed (A22 (2)): a number that names no email payment does not rule out the user's entries, which carry none. |
| P2 an older notice read after its update rolls the schedule back | Fixed (A22 (3)): the observation's sent time and the scheduled payment's notice time order them; an older notice is kept as evidence. S6 owes both times (obligation in the close). |
| Set aside by the reviewer: a cancellation tied to no payment on a closed cycle is Ignore | Already dismissed in cycle 6: 03 rule 6 names only failed and returned claims for Reconcile. No change. |
| Set aside by the reviewer: a `nothing_due` closure is not cleared by a later statement for the same cycle | Not a finding. 03 names no corrected statement for a cycle; recorded as a residual with its obligation at the close. |
| Test gaps (3) | Each covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 686/686, `npm run check` ok.

## Cycle 9: candidate `55b9adb` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 2, P2 2. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it. Like cycle 8's,
this reviewer did not read the specs; its findings were checked against 03 at the fold.

````text
# Risk review, cycle 9: FEAT-001-S3 engine (`src/engine/*`, `src/records/records.ts`)

**Worktree:** `/home/claude/benbonddev/billtap---emailpayments-c9` at `55b9adb`. Detached, the same commit as `item/FEAT-001-S3`. The working tree is clean.

**What the code is meant to do:** this is the pure decision engine for S3. It resolves which bill, cycle and payment each claim is about, then the ordered outcome table decides, and the engine produces the proposal's changes, cards and effects. It also covers the combined view, displacement and replay. `records.ts` adds `CycleState.statementDate` and `closedAsOf`, and `PaymentAttempt.noticeSentAt`.

**Files reviewed:** all 12 named files, read in full. Beyond them I read `src/ports/host.ts`, `src/engine/__tests__/fixturesA.ts` and the review-cycle 5, 6 and 8 tests (for context and test gaps), and `CLAUDE.md`. At the start I also opened `items/FEAT-001-S3/NEXT.md` and `ITEM.yaml` to orient, which summarise earlier cycles in one line each. I did **not** read `S3-REVIEW.md`, `S3-DESIGN-NOTES.md` or the specs in `context/specs/`. So I checked against the code's own stated rules and real-world payment logic, not against the text of spec 03. There is no `context/REVIEW.md`.

**Checks:** `npm run typecheck` is clean and `npx jest` passes 686 of 686. Every finding below was confirmed with a throwaway probe test using the repo's own fixtures; the probes were run outside the repo and deleted.

**Findings:** P1: 2, P2: 2. This cycle does **not** meet the gate (nothing above P3).

---

### [P1] A changed schedule's replacement shares the old one's IDs, so later emails about it reach the cancelled attempt

**Impact:** whenever a notice changes a scheduled payment, the cancelled old attempt and the live new one share a schedule ID, and a confirmation number if the notice had one. Every later email naming that ID or number finds the dead attempt first:
- **A verified cancellation of the live schedule** gives `R6.several` with a "which payment failed" card that offers the already-cancelled attempt too. Nothing changes, so the live schedule and its hold stay. The reminder stays held for a payment that will not happen, which is the late-fee direction.
- **A second change notice** gives `R8.same_payment` and is ignored; the evidence attaches to the dead attempt. The schedule and hold stay on the stale amount and date.
- **The biller's verified receipt carrying the confirmation number** gives `R9.kept_as_evidence` and is ignored. The live payment is never confirmed.

**Evidence:**
- `decide.ts:750-768`: the replacement copies `claim.scheduleId` and `confirmationNumber` onto the new attempt. It sets the old attempt's `endedOn` to the *new* scheduled date (`claim.effectiveDate`), not the date it was cancelled.
- `owner.ts:276-279` sorts attempts by date, so the older, cancelled attempt comes first. Then:
  - `owner.ts:313-315` (receipt, step 1): `attempts.find` by confirmation number returns the cancelled attempt. `failedRelation(endedOn)` gives `failed_on_or_before` whenever the receipt is dated on or before the new date.
  - `owner.ts:418-423` (notice): the `ended` check runs before `changed` and `known`, so a further change is treated as the same payment.
  - `owner.ts:476-478` (correction): linking by number or schedule ID gets two attempts, so `link: 'several'`.
- Probe: start with a $100 schedule on Nov 5 (SCH-1, C-1), then a change to $120 on Nov 10. The receipt "$120, C-1, Nov 10" was ignored as `R9.kept_as_evidence` against the old attempt. A change to $130 on Nov 12 was ignored as `R8.same_payment`. "Cancelled SCH-1" gave `R6.several` with no changes and a card listing both attempts.

**Fix direction:** when an ID or number names both an ended attempt and a live one, the live one should win. The replaced schedule's `endedOn` should not be the new date.

**Confidence:** high.

---

### [P1] A return dated before a scheduled payment's date can be tied to it and mark it failed

**Impact:** suppose a late return of an older payment arrives after that payment's watch period, and the same amount is scheduled within the next 35 days. The return ties to the future schedule alone (`link: 'one'`). That schedule is marked failed, which is final; its allocation is reversed and its hold ended, and the user gets a **high "payment_failed" alert** about a payment that has not been made yet. When that payment really goes through, its receipt only asks (`failed_after`). The user may pay twice.

**Evidence:** `owner.ts:492` and `owner.ts:496`: `neverOut` attempts match from 35 days before the claim to 35 days after it, for every correction kind. A `returned` claim is not excluded, though money that never went out cannot be returned. Probe: accepted $100 on Oct 3 (its watch ends Oct 25), scheduled $100 on Nov 3, then a `returned` $100 dated Oct 28. Result: `R6.open.alert`, `set_attempt_status att-nov failed` with `endedOn` Oct 28, `reverse_allocation`, `end_hold`, and `payment_failed` at high priority.

**Fix direction:** a `returned` claim should not tie to a payment still scheduled after the claim's date. The window "before its date" belongs to cancelled and failed claims, which is the case the code comment cites (05 ROLE-09).

**Confidence:** medium. The behaviour is certain; the one assumption is that 03 does not intend returns to use the "either side" window, which I could not check against the spec.

---

### [P2] Arrival order decides whether an earlier cycle's receipt counts (step 3b)

**Impact:** the step uses a flat window of 35 days before a failure, not the watch-period rule that stored payments use. So a genuine receipt from the previous cycle is silently ignored if a failure from this cycle was read first. Read the other way round, it is recorded. The code states it follows "Arrival order never decides what happened to the money". If FEAT-002 reads its backlog newest-first, this is the normal first-sync order.

**Evidence:** `owner.ts:337-346` ties a receipt to a known failure when its date is between 35 days before and 5 days after the failure. Stored accepted payments and the user's entries instead tie only within the watch period (`owner.ts:486-495`, `509`). Probe on a fixed $100 bill:
- Receipt (Oct 3) read first: `R9.auto` records October. The failure (Nov 4) then gets `R6.open.alert`, because Oct 3 is outside its watch.
- Failure read first, so it sits in `reportedFailures`: the Oct 3 receipt then gets `R9.kept_as_evidence` and **is ignored**.

**Fix direction:** tie a receipt to a known failure by the same watch-period rule a stored payment would get.

**Confidence:** high.

---

### [P2] Payment matching ignores the user's corrected amount and date on their entries

**Impact:** the combined view counts the user's entry at its corrected amount (an overlay with `amountCents` or `effectiveDate`). Payment matching still uses BillTap's original amount and date. After the user takes "update entry" on a "receipt differs" card:
- another receipt of the same payment shows "receipt differs" again;
- a failure of that payment cannot be tied to the entry, so it goes to "which payment failed" (`R6.failed.reconcile`) instead of reopening the cycle.

**Evidence:** the code that applies the corrected values is `combine.ts:86-95`, `171-172` and `300-305`. The matching that ignores them is `owner.ts:356` (receipt step 4), `owner.ts:446` (notice), `owner.ts:509` (corrections) and `owner.ts:566` (credits). All of them read `p.amountCents` and `p.paidOn` straight from BillTap.

Probe: entry $100 on Nov 10, corrected to $95; the combined view reads it as settled at $95. A receipt of $95 on Nov 10 gives `R9.ask` with a `receipt_differs` card. A return of $95 gives `R6.failed.reconcile`.

Related, lower confidence: `state.ts:198` replaces any confirmed overlay with a new confirmed one that has no amount, so an `R9.user_payment` on a corrected entry would undo the correction.

**Fix direction:** match against the entry's amount and date after corrections, as `combineFacts` does.

**Confidence:** high on the behaviour, medium on how often it happens (it needs S6's update-entry overlay).

---

## Test gaps

- Changed schedule, then a later cancellation, change notice or numbered receipt naming the shared schedule ID or confirmation number. `reviewCycle5.test.ts:29` stops at the change itself.
- `returned` against a scheduled payment dated after the return, with no other candidate in its watch.
- Step 3b against a receipt from the previous cycle, in both reading orders. `reviewCycle7.test.ts` covers `reportedFailures` only around the same payment.
- Owner resolution against entries whose amount or date the user corrected. `combined.test.ts` covers this only for the combined arithmetic.

## Residual risk

**Overall: MEDIUM.** The two P1s hit routine flows (a schedule changed by the biller; a monthly fixed bill) and can leave a hold standing or invent a failure. Not verified, because the specs were outside this brief:
- whether 03 allows a `failed` claim to tie, by amount alone, to a schedule up to 35 days later (the same mechanism as P1 #2);
- whether a later statement should override the user's own answer: `state.ts:137-140` deletes `settledAmount` even when its basis is `user`, which silently reopens a cycle the user said was paid in full;
- `unitsOf` (`decide.ts:75-80`) decides only the first claim when one bill has several open cycles, dropping any other claims in that event.

## Dismissed

- **A hold left after a schedule and its receipt in one email** (`set_hold` changes nothing in S3). Dismissed: the receipt is decided before the scheduled notice, so the notice is then known as the same payment and no hold is set.
- **Replay diverging after a claim is re-resolved.** Dismissed: `refineUnit` re-resolves every claim after the first against the state it is decided in. Replay rebuilds from the recorded owner (`replay.ts:47-57`), and the suite's replay check after every test passes.
- **Correction coverage on cycles closed as `nothing_due` or `skipped`.** Dismissed as a finding: the closure keeps them covered, so they are corrected, not reopened. That looks intended.

## For the coordinator

The NEXT.md gate rule ("passes when a cycle finds nothing above P3") is not met. D-004 allows ten cycles and this was the ninth. I changed no repository files; the probes lived in `/tmp` and are deleted.
````

### Cycle 9 dispositions

Each finding was checked against cycles 1 to 8 and against 03. None had a disposition. P1 1 is a defect of A19 (2)'s
mechanism (cancel and create), which 03's own record model rules out: one transfer is one attempt whose state follows
its latest claim; P1 2 and P2 3 are windows A19 (1) and A21 (2) drew too wide or too flat; P2 4 is a reading of the
user's entry that the relation tests and the combined view did not share. All four confirmed (each reproduces on
`55b9adb`) and fixed at the root (design notes A23); `src/engine/__tests__/reviewCycle9.test.ts` holds eight
regression tests, each failing on `55b9adb`. Two earlier regression tests (cycle 5's "a notice changing a scheduled
payment's amount never leaves the old hold standing", and cycle 8's "a newer notice still changes it") asserted the
replaced mechanism (`set_attempt_status` on the old payment); their assertions now state the same requirement through
the new one (the payment is changed; the old hold ends). No scenario figure changed.

| Finding | Disposition |
| --- | --- |
| P1 a changed schedule's twin shares its identifiers; later emails reach the cancelled one | Fixed at the root (A23 (1)): a change reschedules the same attempt (`reschedule_attempt`), so no twin exists; an identifier naming a live and an ended payment names the live one. |
| P1 a return dated before a scheduled payment's date marks it failed | Fixed (A23 (2)): a return ties only to a payment whose date has come. |
| P2 arrival order decides whether an earlier cycle's receipt counts | Fixed (A23 (3)): the watch-period rule, for reported failures and same-email receipts alike. |
| P2 matching ignores the user's corrected entry | Fixed (A23 (4)): `entryNow` in every relation test; an overlay put by the engine keeps the user's correction. |
| Not verified by the reviewer: a later statement removes a settled amount whose basis is the user's | Not a defect: 03 "Matching rules": a settled amount changes only by "a later verified statement or a user correction, each as a new recorded decision". No change. |
| Not verified by the reviewer: several open cycles decide only the first claim of the event | DD-47 (amended): an event with no single owner is one `:owner` decision that asks (dismissed in cycle 7). No change. |
| Test gaps (4) | Each covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 694/694, `npm run check` ok.

## Cycle 10: candidate `68fbcb6` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 2, P2 1. Overall residual risk HIGH. The tenth cycle, the last D-004 allows; it found findings
above P3, so the gate did not pass within the ceiling and the slice parks for the owner (D-004: "exhaustion at the
new ceiling still parks for the owner"). Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 decision engine (code review cycle 10)

**What the change does:** It adds a pure decision engine. The engine sorts an email's claims into an order, finds which payment or cycle each claim is about, reduces each one to facts, and matches those facts against an ordered outcome table. It then proposes record changes, cards and monitoring events. It also includes the combined cycle view, displacement and replay. `CycleState.statementDate`, `CycleState.closedAsOf` and `PaymentAttempt.noticeSentAt` are new.

**Files reviewed (all read in full):** `src/engine/{types,facts,rules,owner,relate,decide,combine,state,displace,replay,index}.ts` and `src/records/records.ts`. I also read the test fixture kit `src/engine/__tests__/fixturesA.ts` and the cycle-9 regression tests to learn how the tests build their inputs.

**How I worked:** This was a blind review. I did not open `S3-REVIEW.md`, the design notes or the specs. There is no `context/REVIEW.md`. The suite is green at 694/694 tests. I confirmed each finding below with a throwaway jest probe using the repo's fixtures, run from `/tmp` and then deleted. The working tree is unchanged.

**Findings:** P0 0, P1 2, P2 1. That is above P3, so under D-004 this cycle does not pass the gate.

---

### [P1] Marking a corrected user payment failed drops the user's corrected amount and date, so later claims match the wrong figures

**Impact:** Once the engine marks a user's entry failed, it reads the entry at the host's original amount and date, not the user's correction.
- A second notice of the same failure no longer ties to the entry. Instead of being ignored as evidence (`R6.already_ended`), it raises another high-priority `payment_failed` alert (`R6.open.alert`). If the cycle is closed it opens a "which payment failed" card instead.
- Worse case: if the user has already re-paid the corrected amount, a later notice of the first failure ties only to the retry. The engine then marks the good retry failed and reopens the cycle. Without the correction, the same input asks which payment failed (`R6.several`).

**Evidence:**
- `src/engine/state.ts:208-213`: for a `put_overlay` with status `failed`, the code copies amount and date only from an earlier overlay that is also failed (`(x.status === 'failed') === failed`). The user's correction overlay has status `confirmed` (or none), so its `amountCents`/`effectiveDate` are never copied into the failure overlay.
- `src/engine/combine.ts:43-53`: `overlayFor` always returns a failed overlay first.
- So `entryNow` (`owner.ts:272-275`) falls back to `p.amountCents`/`p.paidOn`. Every path that relies on it then reads the original figures: corrections (`owner.ts:537-541`), receipts (`:378`), scheduled notices (`:470`) and credits (`:597`).
- The comment at `state.ts:206-207` says "a confirmation or failure keeps it". The code does that only for confirmations.
- Probes:
  - Entry of 10000 corrected to 9500, then a return of 9500. The first notice gives `R6.failed.reopen`. A second identical notice gives `R6.open.alert` with `payment_failed/high`; the uncorrected control gives `R6.already_ended`.
  - p-1 corrected to 9500 and already failed, plus a retry p-2 of 9500 on Nov 16, then a return of 9500 dated Nov 18. Result: `R6.failed.reopen` with `put_overlay(p-2, failed)`. The control gives `R6.several`/`reconcile`.
- Both failure writers are affected: `decide.ts:319-322` (the paired DD-30 entry) and `decide.ts:328-332`.

**Fix direction:** When writing a failure overlay, carry over the corrected amount and date from the entry's current non-failed overlay as well.

**Confidence:** high

---

### [P1] An older past-due statement read after a newer one reopens a cycle the newer one settled, and replaces the newer balance

**Impact:** The outcome depends on the order the emails arrive in. Suppose a cycle was settled per a statement dated Oct 20 (an explicit $0.00 past due), and a past-due statement dated Sep 20 for the same cycle is read afterwards (history backfill, mail out of spam, a late delivery). The engine:
- reopens the cycle (`R6.past_due.reopen`)
- shows the high-priority `past_due_after_payments` card
- raises `payment_reopened/high`
- writes a balance of $100 as of Sep 20, so the cycle shows $100 owed.

On an open cycle that already holds a newer balance, the older statement replaces it and raises `payment_failed/high`. The code itself describes reopening as "a later past-due statement reopens it" (`types.ts:192`), and an older statement is not later.

**Evidence:**
- `decide.ts:392-408` (`pastDueFacts`): `contradicts` only compares the past-due amount with payments dated after the statement. It never compares the statement's date with the cycle's `closedAsOf` or `balanceAssertion.statementDate`.
- `rules.ts:112-115` then reopens.
- `decide.ts:838-840`: `set_balance_assertion` is written with no older-or-newer check. By contrast, `unclose` (`decide.ts:573-577`) does check whether the newer statement's balance should stand.
- Probes:
  - Sep 7 cycle `closedBy: settled_per_statement, closedAsOf: 2026-10-20`, then a past due of 10000 dated 2026-09-20. Result: `R6.past_due.reopen` with `[set_balance_assertion, clear_closure]`. Afterwards `remainingCents` is 10000 and the assertion is `{10000, 2026-09-20}`.
  - Open cycle with assertion `{2500, 2026-10-20}`, then the same older past due. Result: `R6.open.alert`, and the assertion is overwritten to `{10000, 2026-09-20}`.

**Fix direction:** Compare the past-due statement's date with the cycle's latest "balance as of" date (`balanceAsOf`, `decide.ts:347`). An older statement should neither contradict nor assert a balance.

**Confidence:** high

---

### [P2] When a statement balance is in force, the combined view adds back a failed entry at the host's original amount and date, ignoring the user's correction

**Impact:** Take a cycle whose remaining amount is based on a statement balance, holding a user entry that the user corrected and that failed after the statement's date. The amount owed is restored at the host's original figure, not the corrected one. In the probe, an entry of 10000 corrected to 9500 that fails after a $0 statement gives 10000 remaining, where the corrected payment was 9500. A date correction across the statement's date likewise changes whether the payment is added back at all. Within the same step, payments after the statement are counted at the corrected figures (`combine.ts:138`), so the arithmetic contradicts itself.

**Evidence:** `combine.ts:134-135` uses `r.originalOn`/`r.originalCents`, which are the host's own figures (`combine.ts:92-93`). `combine.ts:138` uses the corrected `paidOn`/`amountCents`. Probe: `combineFacts` with `balanceAsOf {0, 2026-11-12}`, a confirmed overlay of 9500 and a failed overlay dated 11-14 returns `remainingCents` 10000.

**Fix direction:** Add back the entry as corrected (overlay amount and date), the same way step 5 counts it.

**Confidence:** medium. That the statement reflected the corrected amount is inferred from how the code itself treats corrections; I did not read the spec text.

---

## Test Gaps

- `state.ts` `put_overlay` with `status: 'failed'` over a user-correction overlay: no test reads the entry after its failure (P1 #1). The cycle-9 test "a return of the corrected amount ties to the entry" stops at the first notice.
- `decide.ts` `pastDueFacts`/`pastDueChanges`: no test of a past-due statement older than the cycle's `closedAsOf` or `balanceAssertion` (P1 #2).
- `combine.ts` step 5 add-back: no test with a corrected and then failed entry (P2).

## Residual Risk

**Overall: HIGH**

Both P1s are reachable through ordinary sequences: a duplicate failure notice, or emails read out of order during backfill. One marks a successful payment failed; the other reopens a settled cycle with a high-priority alert. Both are in the area where arrival order and the user's own corrections meet, and earlier cycles kept finding problems there.

Assumptions I could not verify from my brief:
- that user corrections are stored as overlays with status `confirmed` or none (the cycle-9 tests do this)
- the exact spec wording for "later" past-due statements and for the step-5 add-back.

## Dismissed

- **A rescheduled payment can be left with no live allocation** when the new date has several open cycles, or when the notice is not current (`decide.ts:752-766`). This matches the stated intent ("allocated and held again as this notice's outcome allows"). The outcome is a notice, and later receipts still find the payment by its identifiers.
- **Comparing `sentAt` and `noticeSentAt` as strings** (`owner.ts:456`) is only wrong if instants are not normalized. I have no evidence that they aren't.
- **A same-amount correction matching both an already-failed entry and a live one gives `R6.several`/reconcile.** Asking is the cautious outcome, not a defect.
- **A cancellation of an assumed autopay payment dated before its mark goes unmatched** (`owner.ts:518-522`). Whether this matters depends on the shape of S4's assumed records, which I couldn't check.
- **Two claims of the same kind in one interpretation would share an `eventKey`** (`decide.ts:80`). Nothing shows the extraction contract (C6) ever produces this.
````

### Cycle 10 dispositions

Each finding was checked against cycles 1 to 9 and against 03: none had a disposition. All three confirmed (each
reproduces on `68fbcb6`) and fixed at the root (design notes A24); `src/engine/__tests__/reviewCycle10.test.ts` holds
four regression tests, each failing on `68fbcb6`. The fold is **not reviewed**: D-004's ten cycles are used, so the
gate `code-review-S3` stays pending and the slice parks for the owner (decision card DC-2 in `NEXT.md`).

| Finding | Disposition |
| --- | --- |
| P1 a failure overlay drops the user's corrected amount and date | Fixed (A24 (1)): one reading of the user's correction (`correctionFor`), shared by the combined view and every relation test; overlays put by the engine keep it whatever their status. |
| P1 an older past-due statement read after a newer one reopens or replaces | Fixed (A24 (3)): a statement older than the cycle's balance date contradicts nothing. |
| P2 the add-back uses the host's original figures | Fixed (A24 (2)): the entry as corrected, as it is counted. |
| Test gaps (3) | Each covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 698/698, `npm run check` ok.

### Where the review stands (for the owner's card)

Ten blind cycles. Findings above P3 per cycle: 9, 5, 6, 4, 6, 4, 4, 3, 4, 3. From cycle 4 on, every finding was in one
class (how corrections, notices and receipts relate to known payments, the user's entries and dates, and the order
emails are read in); it was re-grounded rather than patched four times (A16, A18, A20 (1), A21), and A22 to A24
completed that model. Each finding was confirmed by a probe and fixed with a regression test asserting 03's
requirement. Two cycle 9 findings were defects introduced by earlier folds (A19 (2)'s cancel-and-create; A21's flat
window). The find rate has fallen but not reached zero.

## Cycle 11: candidate `1cc888f` (reviewer read a detached checkout of it)

The first cycle under D-008 (the owner allowed up to seventeen more; ceiling 27). Verdict: P0 0, P1 2, P2 1. Overall
residual risk HIGH. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 pure engine (src/engine/*, records.ts additions), at 1cc888f

**Change intent**: This is the pure decision engine. It resolves owners, builds role-typed facts and runs an ordered outcome table, then emits each proposal's changes, cards and effects. It also computes the combined cycle view, displacement and replay, and adds `CycleState.statementDate`/`closedAsOf` and `PaymentAttempt.noticeSentAt`.
**Files reviewed**: all 12 named files, read in full. `src/ports/host.ts` and the test fixtures were read for context. Typecheck is clean and `jest src/engine` passes (19 suites, 371 tests).
**Findings**: P0 0, P1 2, P2 1, P3 0

How it was verified: each finding was reproduced with scratch Jest probes built on `fixturesA` (including its replay check after each test). The probes ran from /tmp and have been deleted. The repo is unchanged (`git status` clean apart from the `node_modules` symlink).

Process note: before narrowing to the dispatch, I read `items/FEAT-001-S3/ITEM.yaml`, `NEXT.md`, `REQUEST.md` and `git log`. I did not open the design notes, `S3-REVIEW.md`, the scenarios or the specs. `context/REVIEW.md` does not exist.

---

### [P1] An older statement read after a newer one overwrites the cycle's expected amount and can close it as "nothing due"

**Impact**: A false "paid" (the failure principle 7 names). If two statements resolve to the same cycle and the older one is processed second, the older one wins:
- If the older one says $0.00, the cycle is closed `nothing_due`.
- If it states a lower amount, a later receipt of that lower amount reaches Auto and settles the cycle while the newer balance is still owed.

**Evidence**:
- `decide.ts:793-816` (`statementChanges`) always emits `apply_statement` with the claim's date and expected amount. It emits `set_closure nothing_due` for `qualifying_zero`. Nothing compares the claim's date with the cycle's stored `statementDate`.
- `state.ts:142-150` overwrites `statementDate` and `expected` unconditionally.
- Repro: cycle Nov 15 has `statementDate 2026-10-25` and `expected 12000`. A verified statement dated 2026-10-20 then gives:
  - $0 → `R7.statement`, `apply_statement {expected 0}` plus `set_closure nothing_due`, and the combined view shows `settled: true`.
  - $80 → expected 8000; a $80 receipt then fires `R9.auto` and the cycle shows `settled: true, remainingCents 0`.
- The cycle 10 fix (A24, "an older statement contradicts nothing") guards only the past-due path (`decide.ts:401-409`). The statement path has the same arrival-order problem.

**Fix direction**: When the cycle already holds a `statementDate` later than the claim's statement date, apply nothing from the older statement: no `expected`, `statementDate` or closure.
**Confidence**: The mechanism is demonstrated (high). How often it happens is medium: it needs two statements for one cycle (a reissued or corrected statement, or a reminder classified as a statement) to be processed out of order.

---

### [P1] A rescheduling notice that resolves to several open cycles leaves the payment counted on no cycle; a later receipt then Auto-confirms it there

**Impact**:
- The scheduled payment drops off every cycle and its hold ends, but no card asks the user where it belongs.
- When the receipt arrives, `R9.same_payment` upgrades the attempt to accepted and raises `payment_confirmed`, yet no cycle counts it. Both cycles keep showing the full amount owed.
- The Auto decision names a cycle that does not hold the payment, which breaks "to which payment and bill" (principle 3).

**Evidence**:
- `owner.ts:479-485`: `newPaymentCycle` returns `cycles` when more than one open cycle's window has opened. A rescheduled-later date often does this, because the original cycle stays open while the payment is only scheduled.
- `decide.ts:761-775`: `reschedule_attempt` and `reverse_allocation` are emitted whenever the notice is verified. `allocate` is emitted only when `single` (owner one or early), so with several cycles nothing re-allocates.
- `owner.ts:341-343` then matches the receipt to the still-scheduled attempt (`confirms_scheduled`). `relate.ts:85-89` (`occurrenceOfAttempt`) falls back to the reversed allocation's cycle. `decide.ts:640-655` upgrades the attempt without allocating it.
- `combine.ts:304` skips reversed allocations of accepted attempts.
- Repro: Oct 15 and Nov 15 cycles are both open. `att-s` (scheduled Oct 10, allocated to Oct 15). A notice moves it to Oct 28 → `R8.notice`, `reschedule_attempt` plus `reverse_allocation`, no `allocate`, no card. A receipt on Oct 28 → `R9.auto`/`R9.same_payment` with `attach_evidence` upgrade and `payment_confirmed` on Oct 15. Both cycles then show `remainingCents 10000` and no counted payments.

**Fix direction**: When the notice cannot place the payment on a single cycle, either leave the old allocation in place or reach a placing decision (a picker). A receipt that confirms an attempt with no live allocation should not Auto-apply without allocating it.
**Confidence**: high

---

### [P2] Statement windows and replay depend on the same arrival order

**Impact**: The overwrite in the first finding also moves `statementDate` earlier. `windowOpens` (`relate.ts:65-67`) reads that date, so the cycle's window opens earlier. That changes which cycle later receipts are placed on, and early versus not early. The effect is wrong ownership rather than wrong money; it is the second-order effect of the same root cause.
**Evidence**: `state.ts:144`; `relate.ts:66`; `owner.ts:420`.
**Fix direction**: The same guard as the first finding.
**Confidence**: medium

---

## Test Gaps

- `decide.ts:statementChanges` has no test of a statement older than the cycle's stored `statementDate`, either $0 or a lower amount. This relates to the first finding.
- `decide.ts:scheduledChanges` has no test of a reschedule whose new date resolves to several cycles, or of a receipt confirming an attempt whose allocation is reversed. This relates to the second finding. The existing reschedule tests (`reviewCycle5`, `reviewCycle8`, `reviewCycle9`) cover only single-cycle owners.

## Residual Risk

**Overall**: HIGH

Two P1s are demonstrated and both fail on the money side. The second finding needs only a late reschedule while the previous cycle is unpaid. The first needs two statements for one cycle processed out of order.

Areas not fully verified:
- `displace.ts` `move_cycle_state` (`state.ts:184-198`) overwrites any email state the successor occurrence already holds. I could not show this is reachable.
- The combined view's `hasOverlay` and `amountChanged` (`combine.ts:119-120`) read only the speaking overlay, while `correctionFor` reads all overlays (A24). This is consistent only because `put_overlay` copies the correction forward. Overlays written outside the engine (S6, not yet built) could make them disagree.
- Code commits did not reach the remote (per NEXT.md), so this review is of the local workspace at `1cc888f`.

## Dismissed

- **Older past-due statement reopening a newer-settled cycle**: refuted. Guarded at `decide.ts:401-409` and tested in `reviewCycle10`.
- **Double counting a failed paired attempt in the balance add-back**: refuted. `correctionChanges` links the pair (`decide.ts:309-322`), and add-back excludes linked email rows (`combine.ts:155`).
- **Step 4 of `resolveReceived` picks the first of several equal-amount entries** (`owner.ts:374-389`): real but low impact. It only confirms an entry, with no money change.
- **Duplicate, misplaced JSDoc above `correctionFor`** (`combine.ts:42`): style only.
````

### Cycle 11 dispositions

Each finding was checked against cycles 1 to 10 and against 03: none had a disposition. P1 1 and P2 3 are one root,
the statement counterpart of A24 (3); P1 2 is a case A23 (1)'s reschedule left open. All confirmed (each reproduces on
`1cc888f`) and fixed at the root (design notes A25); `src/engine/__tests__/reviewCycle11.test.ts` holds four
regression tests, each failing on `1cc888f`.

| Finding | Disposition |
| --- | --- |
| P1 an older statement overwrites the cycle's expected amount, or closes it `nothing_due` | Fixed (A25 (1)): an older statement changes nothing about the cycle. |
| P1 a payment moved where several cycles could own it is later confirmed uncounted | Fixed (A25 (2)): its receipt places it (allocates on one cycle, asks with several). |
| P2 the older statement's date moves the window | Fixed by A25 (1). |
| Dismissed by the reviewer: a misplaced comment above `correctionFor` | Tidied. |
| Not verified by the reviewer: `hasOverlay` and `amountChanged` read the speaking overlay while `correctionFor` reads all | Consistent within the engine (`put_overlay` carries the correction forward, A24 (1)); recorded for the close as an S6 obligation: overlays S6 writes carry the entry's correction forward the same way. |
| Test gaps (2) | Covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 702/702, `npm run check` ok.

## Cycle 12: candidate `807dc37` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 1, P2 4. Overall residual risk MEDIUM. Returned verbatim below; dispositions after it.

````text
# Risk Review: emailPayments decision engine (FEAT-001-S3, at commit 807dc37, after cycle 11 was folded)

**Change intent**: This is the pure decision engine (C4). It covers owner resolution, the facts the outcome table reads, the ordered outcome rules, proposals, the combined view, state application, displacement and replay. The newest change (cycle 11, A25) makes two behaviours new. A statement older than the one a cycle already rests on now changes nothing. A receipt that confirms a scheduled payment counted on no cycle now places that payment on a cycle.

**Files reviewed**: all 12 named files in full: `src/engine/{types,facts,rules,owner,relate,decide,combine,state,displace,replay,index}.ts` and `src/records/records.ts`. I also read the cycle-11 diff (`git diff HEAD~1`).

**Findings**: P0 0 · P1 1 · P2 4

**How far this review reached**: `CLAUDE.md` says a worker reads only what its dispatch names, so I did not open the specs, decisions, `S3-REVIEW.md`, the test fixtures, or `src/core` / `src/ports` / `src/app`. Where a finding cites 03, the wording comes from the code's own comments, not the spec text. The full suite passes (`npx jest`: 28 suites, 702 tests), and `tsc --noEmit` is clean. No context/REVIEW.md exists.

---

### [P1] A receipt now places a displaced payment a second time while its DD-09 picker is still open (regression from cycle 11)

**Impact**: Take a scheduled or assumed payment whose allocation was suspended by displacement (DD-09). When its receipt arrives, the payment gets a new live allocation, but the suspended allocation and its open `displaced_payment` picker stay. Right after the receipt, the payment is counted on the new cycle and also listed in that cycle's `needsPlacing`. If the user then answers the picker, the same transfer would sit on two cycles.

**Evidence**:
- `owner.ts:308-309`: the new A25 test calls a payment "unplaced" when it has no allocation that is live. A live allocation means one with no `reversedAt`, no `suspendedAt` and no `mergedAt`, so a suspended allocation counts as "unplaced" too.
- `displace.ts:76`: `displace` suspends every live allocation on a displaced cycle, whatever the attempt's state, scheduled ones included.
- `decide.ts:653-655`: the receipt therefore takes the `places` path and emits `allocate` on `res.occurrence`, next to `attach_evidence` with an upgrade to `accepted`.
- `combine.ts:352-361`: once the attempt is `accepted`, its suspended allocation appears in `needsPlacing` on every other open occurrence of the bill. That includes the one it has just been allocated to, because the suspended allocation still carries the old key.
- Before cycle 11 the payment went to its suspended allocation's old key (`occurrenceOfAttempt`, `relate.ts:85-89`, falls back to the latest allocation). The upgrade then made no allocation, and the picker placed the payment once.

**Fix direction**: Limit the "unplaced" test to attempts whose allocations are all reversed, or leave suspended allocations to the DD-09 picker.

**Confidence**: high that the state is inconsistent after the receipt; medium on the double count after the picker is answered, because the answer handler is outside this scope.

---

### [P2] A placed payment skips the checks a new payment gets, so it can be auto-allocated to a paid or closed cycle

**Impact**: A25's comment (`owner.ts:306-307`) says the receipt places the payment "as a new payment would be … one cycle, or ask". A new payment, though, asks when:
- its cycle already holds the user's entry or an accepted email payment (`owner.ts:413-416`), or
- the cycle is not open (`decide.ts:249`, `notOpen` applies only when the relation is `new`).

The `places` path keeps the relation `confirms_scheduled` and makes the owner `existing_attempt`. So `R9.same_payment` (`rules.ts:162-164`) auto-allocates when:
- `assignReceipt` returns a cycle that is already paid (`owner.ts:435-436`, `receiptCycle`), or
- it returns the latest cycle when no cycle is open, which may be closed `nothing_due` or `settled_per_statement` (`owner.ts:438-439`).

The result is a silent extra payment on a settled cycle, where the rules for a new receipt would ask.

**Evidence**: `owner.ts:310-314` (no relation check after placing); `decide.ts:249` (`notOpen` only for `relation === 'new'`); `decide.ts:653-654`.

**Fix direction**: When placing, apply the same cycle-holds-a-payment and not-open checks a new receipt gets, so these cases go to Ask.

**Confidence**: high

---

### [P2] When two cycles could own a placed payment, the card does not name the payment

**Impact**: If `assignReceipt` returns several cycles, the unit asks with a `two_cycles` card. The card carries only bill and cycle options and no `attempts` reference. An answer to that card cannot allocate the existing scheduled attempt. The likely result is a new payment recorded beside it, while the original stays `scheduled` and on no cycle. Because it is still `scheduled`, later failures and cancellations can still tie to it within ±35 days (`owner.ts:531-537`), which can turn a clean `link: 'one'` into `several`.

**Evidence**: `owner.ts:313` (the `places` result with `cycles`, `attemptIds: [a.id]`); `decide.ts:706-711` (the `two_cycles` card is built from `base` only, without `res.attemptIds`). The cycle-11 test accepts `outcome === 'ask'` without checking the card.

**Fix direction**: Carry `attempts: res.attemptIds.map(refTo)` on the `two_cycles` card when `res.places` is set.

**Confidence**: medium (how the card is answered is outside this scope)

---

### [P2] A reschedule can end the hold on the wrong cycle

**Impact**: After a payment has been rescheduled once, a second reschedule can end the hold on the cycle the payment had already left. The cycle it is leaving keeps its hold, so that cycle's reminder stays suppressed although nothing is scheduled on it any more. That matters for principle 7 (a missed reminder can cost a late fee).

**Evidence**: `decide.ts:774-775`: `oldOcc = state.allocations.find((a) => a.attemptId === id)?.occurrence` takes the first allocation, live or reversed. After one reschedule, the attempt has a reversed allocation on its old cycle and a live one on its current cycle. Which one is found first depends on the order `state.allocations` is read in. `occurrenceOfAttempt` (`relate.ts:85-89`) already prefers the live allocation; this code does not use it.

**Fix direction**: End the hold on the occurrence of the attempt's live allocation (`occurrenceOfAttempt`).

**Confidence**: medium (depends on the order allocations are read in)

---

### [P2] A statement dated only by its due date gets past the new "older statement" guard and can overwrite a newer one

**Impact**: Two harms follow when a cycle already rests on a dated statement and a qualifying statement dated only by its due date arrives:
- Its amount replaces the dated statement's `expected` amount.
- If that amount is $0.00, it closes the cycle `nothing_due`.

Its age cannot be read, so it may be the older one. The cycle-11 rule is that an older statement changes nothing, and the code's own comments say "When the dates can't be read, Ask". Today it overwrites silently.

**Evidence**: `decide.ts:808` and `decide.ts:813`: `older` is true only when `statementDate !== undefined`, and `statementDateOf` (`relate.ts:142-144`) returns `undefined` for `dateMeaning: 'due'`. As a result, `decide.ts:814-823` pushes `apply_statement` with `expected` and possibly `set_closure`. `state.ts:145-148` then overwrites `expected` and deletes `settledAmount`.

**Fix direction**: When the cycle already has a `statementDate` and the incoming statement has none, do not replace `expected` and do not close the cycle; ask, or treat it as older.

**Confidence**: medium (I did not read 03's text; this rests on the code's quotations of it)

---

## Test Gaps

- `owner.ts` `resolveReceived`, the `places` path, and `decide.ts` `autoChanges`: there is no test where the attempt's allocation is suspended rather than reversed (relates to the P1).
- The `places` path landing on a cycle that already holds a payment, or on a closed cycle (P2).
- The first cycle-11 test (`reviewCycle11.test.ts`) accepts `ask` without checking that the card names the attempt (P2).
- `scheduledChanges`, the reschedule branch: no test of a second reschedule after an earlier allocation was reversed, checking which cycle's hold ends.
- `statementChanges`: no test of a due-date-only statement arriving after a dated one.

(Only the cycle-11 test file was read, through the diff. The other gaps are inferred from the code paths, not checked against the suite.)

## Residual Risk

**Overall**: MEDIUM

The P1 is a cycle-11 regression on the DD-09 displacement path. It leaves the combined view inconsistent: the payment is both counted and listed as needing placement. The impact of the P1 and of the `two_cycles` finding depends on how S5/S6 answer the picker and card. That code was not in scope. Specs, decisions and fixtures were not read, so no finding is checked against the text of 03; the spec claims rest on the code's quotations.

One edge I did not raise as a finding: the `older` comparison (`decide.ts:813`) sets a sent date, which can run later than the real statement date, against a statement date. A genuinely newer statement dated a day or two after an older one that was dated only by when it was sent could be skipped as "older". This is plausible only when a biller reissues a statement; low confidence.

## Dismissed

- **Replay placeholder with `occurrence: ''`** (`replay.ts:51-55`): Refuted. The placeholder is used only for a non-primary claim. `refineUnit` re-resolves such a claim (`decide.ts:441-442`), and the primary claim is always the event's first unit, so replay re-resolves it the same way.
- **`put_overlay` dropping the user's correction of an entry** (`state.ts:206-216`): Refuted. It copies the amount and date before filtering, and it keeps the overlay of the other status, so `overlayFor` still prefers the failed one.
- **The new `records.ts` fields breaking stored records**: Refuted. `statementDate`, `closedAsOf` and `noticeSentAt` are all `opt(...)` under schema version 1, so records stored before them still decode.
- **`correctionChanges` reversing a suspended allocation**: Not a defect. The filter allows it (`decide.ts:315`); reversing a displaced allocation when its payment fails is correct.
````

### Cycle 12 dispositions

Each finding was checked against cycles 1 to 11 and against 03: none had a disposition. The P1 and two P2s are cases
A25 (2) left open (a regression on the DD-09 path, and the checks a placed receipt skipped); the reschedule finding is
in A23 (1)'s code; the statement finding is A25 (1)'s guard missing the undatable case. All five confirmed and fixed
(design notes A26); `src/engine/__tests__/reviewCycle12.test.ts` holds five regression tests, each failing on
`807dc37`.

| Finding | Disposition |
| --- | --- |
| P1 a displaced payment is placed again by its receipt | Fixed (A26 (1)): only a payment whose every allocation is reversed is placed by a receipt. |
| P2 a placed payment skips a new receipt's checks | Fixed (A26 (2)): a cycle not open or already holding a payment asks. |
| P2 the `two_cycles` card does not name the payment | Fixed (A26 (2)). |
| P2 a reschedule ends the hold on the wrong cycle | Fixed (A26 (3)). |
| P2 an undatable statement passes the older-statement guard | Fixed (A26 (4)). |
| Not raised by the reviewer: a sent-dated statement compared with a statement-dated one | 03 accepts a sent date as a statement's date (A20 (1)); a reissued statement is the edge the reviewer names, at low confidence. No change; noted for the close as a residual. |
| Test gaps (5) | Covered by the regression tests above. |

Validation after the fold: `npm run typecheck` clean, `npm test` 707/707, `npm run check` ok.

## Cycle 13: candidate `37bf839` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 1, P2 0, P3 1. Overall residual risk MEDIUM. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the minimal handoff of the 12 slice files; dispatched by the successor session of 2026-12-06.
Returned verbatim below (its closing note about memory, addressed to its caller, left out); dispositions after it.

````text
# Risk Review: FEAT-001-S3 engine I (the `src/engine/` files and the `CycleState` additions)

**What the change does:** It adds the pure decision engine. The engine works out who owns each claim, turns it into facts, picks the outcome with the ordered rules, writes each proposal's changes, cards and effects, and also does the combined view, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`.

**Files reviewed:** all 12 files in the dispatch, read in full. I also read `src/ports/host.ts` and the test fixtures (`fixturesA.ts`, `reviewCycle12.test.ts`) for context.

**Findings:** P0 0 · P1 1 · P2 0 · P3 1

**Checks:** `npm run typecheck` is clean and `npx jest src/engine` passes (21 suites, 380 tests). I confirmed the P1 with a throwaway test in `/tmp`, outside the repo; it is now deleted and I wrote nothing in the workspace.

---

### [P1] A statement read after a newer past-due notice closes a cycle that notice reopened, so the cycle shows as paid

**Impact:** The result depends on the order the two emails are read in. The engine's own comments cite 03's rules "Arrival order never decides what happened to the money" and "A newer statement replaces the assertion". In this case a cycle that a newer verified past-due notice says still owes money ends up closed and settled. That is a false "paid", the error principle 7 ranks worst, and the user's reminder for that cycle goes quiet.

**Reproduced (bill-A, cycles due Oct 15 and Nov 15, binding with `autoBasis` digest `dg`, freshness fresh):**
- **Path 1, earlier cycle settled.** A notice dated Oct 28 says $100 past due on the Oct cycle (`R6.open.alert`, which writes `balanceAssertion {10000, 2026-10-28}`). Then a statement dated Oct 20, owning the Nov cycle, is read. It has a template `past_due` amount of $0.00 and decides as `R7.statement`. Its changes include `set_closure {Oct cycle, settled_per_statement, asOf 2026-10-20}`. The Oct cycle's combined view is then `settled: true, basis: 'closed'`, even though its newer balance assertion is $100.
  - Read in the other order (statement, then notice), `R6.past_due.reopen` clears the closure and the cycle stays open with $100 remaining.
- **Path 2, the statement's own cycle closed "nothing due".** A notice dated Nov 25 says $50 past due on the Nov cycle. Then a statement dated Oct 20 for the Nov cycle with a $0 template statement balance is read. It writes `expected: 0` and `set_closure {Nov cycle, nothing_due}`, so the Nov cycle becomes settled. Read in the other order, the cycle is reopened with $50 owed.

**Evidence:**
- `src/engine/decide.ts:815-818`: `older` compares the statement's date only with the stored `CycleState.statementDate` of the statement's own cycle. That field is undefined when the newer evidence was a past-due claim, which writes only `balanceAssertion` on the previous cycle (`decide.ts:861`).
- `decide.ts:824-829`: the `apply_statement` and `nothing_due` closure checks look only at `older`, never at the cycle's `balanceAsOf` (`decide.ts:347-354`).
- `decide.ts:830-852`: the loop that settles earlier cycles on a $0.00 past due checks neither `older` nor each earlier cycle's `balanceAsOf`. At `:848` it writes `set_closure settled_per_statement` on any open earlier cycle due before the statement's date.
- `combine.ts:139-144`: any `closed` state returns `settled: true`, so the closure overrides the newer balance assertion.
- The past-due direction already has this guard (`decide.ts:401-409`, an older statement contradicts nothing). The statement direction does not.
- No test covers the statement direction. `reviewCycle10.test.ts` covers only an older past-due claim against a newer closure.

**Fix direction:** Do not let a statement close or settle a cycle, or set its expected amount, when that cycle's balance already rests on a newer date (`balanceAsOf(state, key) > statementDate`, and also when the statement has no readable date). This applies to the statement's own cycle (`nothing_due` and `expected`) and to each earlier cycle in the $0.00 past-due loop. Also skip that loop when `older` is true.

**Confidence:** high (both paths reproduced).

---

### [P3] Displacement skips a cycle whose only email-side state is its statement date or minimum due

**Impact:** Suppose a cycle's only email-side data is a `statementDate` (left by a statement whose amount did not qualify) or a `minimumDue`, and the host re-keys that occurrence. The lineage move never runs, so the replacing occurrence loses the statement date. Its check window then falls back to the default lead time (`relate.ts:65-68`), and the minimum due used for the `card_below_balance` choice is lost. Nothing is counted wrongly; only the window and the card wording are affected.

**Evidence:** `displace.ts:40-44` (`holdsEmailState`) checks allocations, `expected`, `settledAmount`, `balanceAssertion`, `closedBy` and holds, but not `statementDate` or `minimumDue`. `state.ts:27-30` (`MOVED_FIELDS`) does carry both fields, so the move would preserve them if it ran. `displace.ts:55` skips the cycle before reaching that move.

**Fix direction:** Count `statementDate` and `minimumDue` as email state in `holdsEmailState`, at least when a successor exists.

**Confidence:** medium (from reading the code; not run).

---

## Test Gaps

- `decide.ts` `statementChanges`: no test that a statement read after a newer past-due or balance assertion leaves the cycle open, for either the `nothing_due` path or the $0.00 past-due settlement path. This is the P1 above.
- `displace.ts` `displace`: no test of a displaced cycle that holds only `statementDate` or `minimumDue`.

## Residual Risk

**Overall: MEDIUM**

- **The P1 is real and reproduces.** It needs the newer past-due evidence to be read before the older statement. That can happen whenever S6 or backfill processes mail out of date order, which S3 does not control. The P1 blocks the "nothing above P3" gate.
- **Severity was judged without the specs.** Following the dispatch's minimal handoff, I did not open `context/specs`, the S3 design notes or the earlier review records. I judged severity against the 03 rules quoted in the code's own comments.
- **Not fully verified:**
  - Replay when one email's events change owner between their first and later units. The fallback in `replay.ts:47-57` covers the single-owner case only.
  - When several open cycles could own an event (`unitsOf`, `decide.ts:76-80`), only its first claim is decided. This is harmless if each event carries one payment's claims, which the per-kind `eventKey` format suggests.
- **Files read beyond the named ones:** to find the diff base, I read `items/FEAT-001-S3/NEXT.md` and `ITEM.yaml` at the start. They hold status only, not findings.

## Dismissed

- **Two claims of one kind in one event would share an `eventKey`.** Refuted: the stored key format `<eventIndex>:<kind>` (`records.ts:101`, `storeSuite.ts`) means one claim per kind per event.
- **`set_attempt_status` could re-end an attempt that has already failed.** Refuted: `R6.already_ended` (`rules.ts:86-89`) runs first and only attaches the evidence.
- **`applyChanges` could throw on an occurrence missing from the host read.** Refuted: every change the engine writes targets an occurrence from the host read, and `end_hold` only touches cycles already stored (`state.ts:174`).
- **A notice that reschedules a payment could create a duplicate attempt.** Refuted: `scheduledChanges` writes `reschedule_attempt` and never `create_attempt` when `reschedules` is set (`decide.ts:767-783`).
- **A cancelled payment on a "nothing due" cycle would never reopen it.** Intended: that closure holds after the failure, so the outcome is `correct`, not `reopen`. This matches the coverage rule.
````

### Cycle 13 dispositions

Checked against cycles 1 to 12 and against 03: neither finding had a disposition. The P1 is the recurring class
(evidence about a cycle's balance read out of date order) that A24 (3), A25 (1) and A26 (4) each patched for one field
and one direction. It is re-grounded rather than patched again (design notes A27): one rule, `balanceRestsOn`, the newest
statement evidence a cycle's balance rests on (its own statement's date, its balance assertion's, or the statement
that settled it), and one test, `olderThanBalance`, now read by every statement-borne claim about a balance: a past due
(replacing A24 (3)'s narrower comparison), a statement's expected amount, minimum due and "nothing due" closure on its
own cycle, and the $0.00 past due's settling of (or asking about) each earlier open cycle, each judged by that cycle's
own evidence. A statement's date still opens its cycle's window unless a newer statement of the same cycle did (A25
(1)), since a past due or a settlement opens none. `src/engine/__tests__/reviewCycle13.test.ts` holds three regression
tests, each asserting 03's requirement (reading order never changes the outcome) and each failing on `37bf839`.

| Finding | Disposition |
| --- | --- |
| P1 a statement read after a newer past due closes or settles a cycle that past due says still owes | Fixed at the root (A27): one rule for what a cycle's balance rests on, read by statements and past dues alike. The reviewer's "skip the loop when the statement is older" is not taken: each earlier cycle is judged by its own evidence, which covers that case and leaves 03's settlement where the earlier cycle rests on nothing newer. |
| P3 displacement skips a cycle holding only a statement date or minimum due | Fixed (A27 (2)): both count as email state, as `MOVED_FIELDS` already carries them. |
| Test gaps (2) | Covered by the regression tests above. |
| Residual: replay when one email's events change owner between units; only the first claim of a several-owner event is decided | Not findings; the reviewer did not reach them. Carried to the close's residuals. |

Validation after the fold: `npm run typecheck` clean, `npm test` 710/710, `npm run check` ok.

## Cycle 14: candidate `d6fd4fc` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 4, P2 1. Overall residual risk HIGH. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below (its closing note about memory, addressed to its
caller, left out); dispositions after it.

````text
# Risk Review: FEAT-001-S3 engine I (ownership, outcomes, money), the 12 files named in the dispatch

**Change Intent**: These files add the pure decision engine. It takes an email's claims, works out which bill, cycle or known payment each one belongs to, picks an outcome from the ordered rule table, and proposes record changes, cards and effects. It also adds the combined "paid / still owed" view, displacement and replay, plus `statementDate` and `closedAsOf` on `CycleState`.
**Files Reviewed**: `src/engine/{types,facts,rules,owner,relate,decide,combine,state,displace,replay,index}.ts`, `src/records/records.ts`. I also read the callers and helpers they use (`src/ports/host.ts`, `src/core/civilDate.ts`, `src/engine/__tests__/fixturesA.ts`, `reviewCycle12/13.test.ts`) and spec 03 (`context/specs/.../03-Decisions-and-scheduling.md`), using the spec to judge what the code is meant to do.
**Findings**: P0 0 · P1 4 · P2 1
**Baseline**: `tsc --noEmit` is clean. `jest src/engine` passes: 22 suites, 383 tests. The working tree is unchanged.

The repository has no `context/REVIEW.md`. I ran every finding below in throwaway Jest tests in a scratch copy under `/tmp/probe`, which I have deleted. All figures quoted come from running the engine on the inputs described.

---

### [P1] A newer statement never lifts an older statement's "nothing due" closure, so reading order decides whether the cycle is paid

**Impact**: Two verified, qualifying statements for one cycle: an older $0.00 statement dated Oct 20 and a newer $50.00 statement dated Oct 25.
- Read older-first: the cycle stays closed as nothing due and shows settled with $0 remaining. The reminder is cancelled even though the newest statement says $50 is owed, so the user can miss the payment.
- Read newer-first: the cycle owes $50, because the older statement is correctly treated as stale.

This breaks 03 "Arrival order never decides what happened to the money" and "A newer statement replaces the assertion". It is the same class as the past-due fix in cycle 13 (A27), in the opposite direction.

**Evidence**:
- `src/engine/decide.ts:844-854`: a newer statement with a non-zero qualifying amount pushes only `apply_statement` with `expected`. Nothing clears the existing `closedBy: 'nothing_due'`.
- `src/engine/state.ts:142-151`: `apply_statement` deletes `settledAmount` but never `closedBy`.
- `src/engine/combine.ts:139-144`: any `closed` state returns owed 0 and settled.
- Probe results: older-first gave `{settled:true, remainingCents:0, basis:'closed'}`; newer-first gave `{settled:false, remainingCents:5000, basis:'expected'}`.

**Fix direction**: When a statement that is not stale sets a non-zero expected amount on a cycle closed `nothing_due` by an older statement, the proposal should also clear that closure.
**Confidence**: high

---

### [P1] Confirming a scheduled payment skips "the cycle has no other accepted payment", so the cycle can be falsely settled or double-counted

**Impact**: The case is a scheduled email payment allocated to a cycle that already holds the user's own entry, or another accepted payment, which the receipt does not attach to.
- The receipt is applied automatically and counted next to the entry instead of asking "same payment, or a second one?".
- Probe: on a fixed $200 bill, the user's entry of $120 on Nov 3 plus a scheduled $100 for Nov 10 became `R9.same_payment` (outcome Auto, match `above`). The cycle became settled with total payments of $220.
- If the user's entry was in fact this same transfer, recorded with a different amount, or dated more than 5 days away (users often mark "paid" on the day they schedule), the bill is falsely paid. Spending totals are double-counted either way.
- 03 lines 33–34: "A receipt for a cycle that already has an accepted payment, and doesn't attach to it by the same-payment test, always goes to Ask", and a receipt that differs from a hand-marked payment goes to Ask.

**Evidence**:
- `src/engine/owner.ts:316-319`: the branch where the receipt places a payment that is on no cycle (`places`) already asks when the cycle is not open or `holdsPayment`. Its comment cites this very rule.
- `src/engine/owner.ts:322-329`: the ordinary branch, where the scheduled payment is still allocated, has no such check.
- Step 2 (`owner.ts:358-361`) runs before step 4, which handles the user's entries (`owner.ts:392-408`), so the entry is never considered.
- `src/engine/rules.ts:162-165`: `R9.same_payment` for `confirms_scheduled` checks only `autoEvidence`.
- Result: the same receipt asks or is applied automatically depending only on whether the scheduled payment's allocation happens to have been reversed.

**Fix direction**: Apply the same "cycle not open, or holds another payment" check to the ordinary confirm branch, and route those cases to Ask (relation `other_accepted` or `user_payment_differs`).
**Confidence**: high (behaviour reproduced; the rule's wording is explicit)

---

### [P1] For a card whose user tracks the statement balance, the minimum due becomes the expected amount, so paying the minimum is recorded as paying the bill in full

**Impact**: The case is a card where `cardTarget: 'statement_balance'` and the statement gives only a qualifying minimum-due amount (for example, a binding label whose meaning is minimum due).
- The minimum is stored as `expected {basis: 'statement'}`.
- Probe: a $35 minimum on a card with $1,200 owed, then a $35 receipt, gave `R9.auto` with match `equal`. The cycle was settled with $0 remaining.
- 03 line 82: for a card, the amount is "the amount the user tracks, the statement balance or the minimum if they chose it". Line 112: a payment at or above the minimum but below the statement balance goes to Ask ("Paid minimum").
- The opposite case is already safe: 03 line 149 says "$0.00 past due proves only the minimum" for these users, and the minimum-tracker branch never substitutes the larger amount.

**Evidence**:
- `src/engine/decide.ts:274-277`: `statementAmount` falls back `statement_balance → due → minimum_due` for statement-balance trackers.
- `decide.ts:845`: the basis is `'statement'` whenever the chosen amount is not a minimum for a minimum tracker.
- `relate.ts:162-167` then matches equality against that figure.

**Fix direction**: For a statement-balance tracker, a minimum-due amount alone should not set the expected amount. It can still be stored as `minimumDueCents`.
**Confidence**: medium. The behaviour is reproduced, but the S3 design notes' "Expected amount" section, which I did not open, may record this fallback deliberately. If so, it conflicts with 03 and principle 7.

---

### [P1] A past-due notice about the last cycle in the host read has no owner and is silently ignored

**Impact**: A verified past-due notice dated after the latest due date in the read (a one-time bill, a bill's final cycle, or any read that does not include the next cycle) gets `R6.no_owner`, outcome Ignore.
- Probe: a settled one-time cycle due Nov 15 and a $100.00 past-due notice dated Nov 25 (statement-dated or sent-dated) gave `ignore / R6.no_owner`. The bill stays falsely paid, which is the late-fee risk principle 7 guards against.
- 03 "No owner" is for claims that "no bill could own"; here one bill clearly could.

**Evidence**:
- `src/engine/owner.ts:174-179`: `resolveStatement` returns null when no occurrence is due on or after the claim's date.
- `src/engine/decide.ts:218-221` and `524-527`: the past-due cycle is defined as `previousOccurrence` of that owner.
- So the most recent occurrence can never be the subject of a past-due notice dated after its due date.

**Fix direction**: When no occurrence is due on or after a past-due claim's date, use the latest occurrence due before that date.
**Confidence**: medium. It is certain for one-time and final cycles. For recurring bills it depends on whether S6's host read always includes the next occurrence, which is not built or specified here.

---

### [P2] Confirming a scheduled payment also skips the amount match and the variable-bill settlement

**Impact**:
- **Variable bill** with the usual-range setting on: a receipt confirming a scheduled $92 payment leaves the cycle owing $8, measured against BillTap's $100 estimate (`basis 'billtap'`), so reminders continue. The same receipt with no scheduled payment gives `R9.auto` and settles at the paid amount, as the 03 Auto row requires ("the cycle closes at the paid amount, as assumed from the usual range").
- **Fixed bill**: a confirmed $92 against $100 owed is recorded silently as a partial payment, with no partial Ask offering "That was the whole bill".
- The cost is an extra reminder, not a false "paid", hence P2.

**Evidence**:
- `src/engine/rules.ts:40-41` and `162-165`: `autoEvidence` leaves out `match`.
- `src/engine/decide.ts:663-683`: the upgrade path never emits `set_settled_amount`, unlike the `R9.auto` path at `decide.ts:699-708`.
- Probe results — varies: confirm `R9.same_payment` (`in_range_on`) gave `remainingCents 800`, while a new receipt gave `R9.auto` settled. Fixed: confirm (`below`) gave `remainingCents 800`, while a new receipt gave `R9.ask`.

**Fix direction**: Run the matching rule on the confirm path too. On a variable bill with no statement, add the same settled-amount change as `R9.auto`; send below or above amounts to Ask.
**Confidence**: high on behaviour, medium on intent (the `autoEvidence` comment limits the check to "evidence conditions" on purpose, after cycle 1).

---

## Test Gaps

- `decide.ts:statementChanges`: no test reads two qualifying statements for one cycle in both orders where the older one is $0.00 (finding 1).
- `owner.ts:resolveReceived` confirm branch: no test of a receipt confirming an allocated scheduled payment on a cycle that already holds a user entry or another accepted payment (findings 2 and 5). The cycle 12 test covers only the `places` branch.
- `decide.ts:statementAmount`: the existing `cardTarget: 'statement_balance'` tests (`decideStatements.test.ts:136`, `decideOutcomes.test.ts:184`) never give a statement with only a minimum due (finding 3).
- `owner.ts:resolveStatement`: no test of a past-due notice dated after the latest occurrence in the read (finding 4).

## Residual Risk

**Overall**: HIGH

There are four P1s on money paths, three of which can leave a bill falsely shown as paid. Findings 3 and 4 rest on one open assumption each: that the S3 design notes do not deliberately allow the minimum-due fallback, and that S6's host read for recurring bills may stop at the current cycle. The review did not cover the S4 hold timing (`set_hold` is a no-op here), how S6 maps proposals to record writes, or what `displace` does when the successor occurrence already has its own email state.

## Dismissed

- **Same-payment test ignores "same cycle"** (`relate.ts:116-129`): a receipt within 5 days of an accepted payment for the previous cycle is attached as evidence. Refuted as a defect: reading "same cycle" by the receipt's date would turn the usual "posted" follow-up email into a new payment on the next cycle (a false paid). The cycle-blind test is the safer reading, and the worst case is a missed detection.
- **Failed row reappears on a cycle the payment left** (`combine.ts:288-313`): an attempt rescheduled or placed elsewhere, then confirmed and failed, still shows as failed on its first cycle, through its reversed allocation. This only matters if that cycle has a balance assertion dated between the payment and the failure. Too contrived to rank.
- **Re-reading a past due with the same date raises a second high alert**: exact copies are caught by `R1.copy`. A different email with the same date only repeats the effect and changes no balance.

## Process notes

- Early on I opened `items/FEAT-001-S3/ITEM.yaml`, `NEXT.md` and `REQUEST.md` before noticing the worker rule to read only what the dispatch names. They hold status counts only, no earlier findings. I did not open `S3-REVIEW.md`, the design notes or the scenarios.
- I wrote nothing in the repository; `git status` is clean.
````

### Cycle 14 dispositions

Each finding was checked against cycles 1 to 13, the design notes and 03; none had a disposition. All five confirmed
and fixed at their roots (design notes A28); `src/engine/__tests__/reviewCycle14.test.ts` holds six regression tests,
each asserting 03's requirement and each failing on `d6fd4fc`. Two are recurring classes and are re-grounded, not
re-patched: the statement-order class of A24 to A27 (a newer statement now replaces what an older one wrote, as an
older one already changed nothing), and the class of a receipt path missing a new receipt's checks (A16, A26 (2)),
now one test (`heldPayment`, `confirmChecks`) read by every receipt counted on a cycle.

| Finding | Disposition |
| --- | --- |
| P1 a newer statement never lifts an older one's "nothing due" | Fixed (A28 (1)): a statement not older than what the cycle rests on, setting an amount owed, lifts a "nothing due" closure. The user's own closures are untouched. |
| P1 confirming a scheduled payment skips "the cycle has no other accepted payment" | Fixed at the root (A28 (2)): one test for every receipt counted on a cycle, new, placing or confirming; an entry the receipt attaches to by the same-payment test is that payment, not another. |
| P1 a statement-balance card takes the minimum as the expected amount | Fixed (A28 (3)): the code's fallback to the minimum was not in the design notes ("the statement balance, else the amount due"); a statement-balance tracker never takes the minimum as expected. A non-card bill keeps the fallback (03's statement row lists "minimum due" among the meanings that set the amount). |
| P1 a past due after the last occurrence in the read has no owner | Fixed (A28 (4)): one rule for the cycle a past due concerns (`pastDueCycle`, the latest occurrence due before its date), read by the facts, the changes and the owner alike. |
| P2 confirming skips the amount match and the variable-bill settlement | Fixed (A28 (5)): the confirmed payment is matched against the cycle apart from itself; below or above a fixed or statement-backed amount asks; on a variable bill the Auto writes the same settlement as a new receipt's (one `variableSettlement`). A variable range keeps E1's reading. |
| Test gaps (4) | Covered by the regression tests above. |
| Residual: S4 hold timing, S6's record writes, `displace` onto a successor holding its own email state | Outside S3 (S4, S6) or not reached; the last is carried to the close's residuals. |

Validation after the fold: `npm run typecheck` clean, `npm test` 716/716 (the outcome-table enumerator and its oracle
included), `npm run check` ok.

## Cycle 15: candidate `6151699` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 3, P2 2. Overall residual risk HIGH. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 engine I (`src/engine/*`, `src/records/records.ts`), review cycle 15

**Change Intent**: This adds the pure decision engine. It turns an email's claims into facts, picks the first matching outcome rule, and builds proposals: changes, cards and effects. It also adds owner resolution, the combined cycle view, applying state, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`.
**Files Reviewed**: types.ts, facts.ts, rules.ts, owner.ts, relate.ts, decide.ts, combine.ts, state.ts, displace.ts, replay.ts, index.ts (all under `src/engine/`), and `src/records/records.ts`. Checked out at `6151699` (detached HEAD), compared with the S2 base `c257dc5`.
**Findings**: P1: 3 · P2: 2 · P3: 0

**Baseline**: `tsc --noEmit` is clean and `jest` passes 716 of 716. Every finding below was reproduced with a throwaway Jest probe in `/tmp` that uses the repo's `fixturesA` builders. The probes are deleted and the repo is unchanged (`git status` is clean).

---

### [P1] A confirmed scheduled payment on a variable bill closes the cycle as "assumed from the usual range" with the setting off, or with an out-of-range amount

**Impact**: This produces a false "paid". Take a variable bill with no statement, last paid $100, with the usual-range setting off. A verified notice for $40 creates a scheduled attempt (`R8.notice`, money `below`). When its receipt arrives, the rule is `R9.same_payment`, the outcome is `auto`, and the change is `set_settled_amount {4000, basis: 'assumed_from_range', replacedCents: 10000}`. The cycle then reads `settled: true, remainingCents: 0`, so the reminder for the roughly $60 still owed is suppressed. The same happens for `in_range_off` and `no_basis`, and for a $200 payment against a $100 last-paid amount (`out_of_range`).

The spec gives that basis only "with the user's setting on". See 03 line 18 (Settled amount) and line 110 ("It stays off unless the user turns it on … With it on, Auto … closes the cycle"). See also line 87: a partial scheduled amount counts toward the balance, so it should not settle the bill.

**Evidence**:
- `src/engine/rules.ts:49`: `confirmMatch` only rejects `below` and `above`, so `in_range_off`, `out_of_range` and `no_basis` all reach `R9.same_payment` (`:170-173`).
- `src/engine/decide.ts:674-681`: `variableSettlement` checks only `amount.kind === 'varies'` and that no expected, settled or asserted amount exists. It never reads `binding.rangeIsWholeBill` or the match.
- `decide.ts:702` applies it on every upgrade.
- `R9.auto` is safe only because its rule requires `in_range_on` for this case. The cycle 14 extension to confirmations did not carry that condition over.
- The only test is `reviewCycle14.test.ts:84-96`, which uses `rangeIsWholeBill: true`.

**Fix direction**: Settle a confirmation on a variable bill only under the same conditions R9.auto needs (setting on and `in_range_on`). Otherwise count the payment without writing a settled amount, or ask.
**Confidence**: high

---

### [P1] A past-due claim that comes with a statement claim in the same event is ignored when no occurrence is due on or after the statement date

**Impact**: Cycle 14 made a past due on the last cycle in the read reopen the cycle. That works only when the past-due claim is alone in its event. In a normal statement email that carries both a statement claim and a past-due claim, the statement claim (rank 0) is the primary claim. `resolveStatement` returns null for it, so the event has no owner and the unit is decided as `0:owner`, `R6.no_owner`, `ignore`.

Reproduced with a settled one-time bill due Nov 15, paid Nov 10, and a $100 past due dated Nov 24:
- Past-due claim alone: `R6.past_due.reopen`, with `set_balance_assertion` and a `past_due_after_payments` card.
- Statement and past-due claims together: `R6.no_owner`, `ignore`.

The false "paid" stands, which breaks principle 7.

**Evidence**:
- `src/engine/owner.ts:178-185`: the "latest occurrence due before it" fallback applies only when `claim.kind === 'past_due'`.
- Ownership is judged by `primaryClaim` (`owner.ts:113-115`, `resolveCandidate` at `:156-160`).
- `decide.ts:75-89` and `refineUnit` at `decide.ts:473` deliberately keep the past-due claim on the event's resolution (C15-4), so it never gets its own fallback.
- The only test is `reviewCycle14.test.ts:116-131`, which covers the lone claim.

**Fix direction**: When the statement claim resolves to no occurrence but its event also carries a past-due claim, resolve the past-due claim by the A28 fallback rather than dropping the whole event.
**Confidence**: high

---

### [P1] The combined view lists a failed email payment once per allocation it ever had, which double-counts the add-back against a statement balance

**Impact**: `cycleFacts` pushes one failed or cancelled row for every allocation of the attempt on the cycle, including allocations that were reversed before the failure.

The ordinary flow produces two allocations on one cycle: a notice moves the date within the cycle, which reverses the first allocation and creates a new one (`decide.ts:811-819`). Reproduced end to end on a $100 bill:
1. The notice moves the payment from Nov 10 to Nov 12 (`R8.pending`, reverse then allocate on the same cycle).
2. The receipt confirms it (`R9.same_payment`).
3. A past due as of Nov 20 reopens the cycle with a balance of 10000.
4. A return dated Nov 25 arrives.

`cycleFacts(NOV).emailPayments` then holds two identical `att-s` failed rows, and `combineFacts` gives `remainingCents: 30000`. By the add-back formula (balance 10000 + payment 10000) it should be 20000, so the user is told they owe an extra full payment. Surfaces that read the same rows also show the duplicate.

**Evidence**:
- `src/engine/combine.ts:300-312`: the accepted branch skips reversed allocations (`:304`), but the failed or cancelled branch (`:308-311`) has no such filter and nothing removes duplicates by `ref`.
- The add-back sums every row: `combine.ts:155-156`.

**Fix direction**: Emit at most one row per attempt per cycle for ended attempts, for example from its last allocation.
**Confidence**: high

---

### [P2] A receipt or notice for the next cycle is matched to a payment in an earlier cycle within 5 days (weekly bills)

**Impact**: Take a weekly bill: the user marked $50 paid on Nov 3 for the cycle due Nov 4, and the next cycle is due Nov 11.
- A verified $50 receipt dated Nov 8 gives `R9.user_payment`, `auto`, and puts a `confirmed` overlay on the Nov 3 entry. The new payment is never recorded.
- A verified $50 notice scheduled for Nov 8 gives `R8.same_payment` and is ignored, so no scheduled attempt and no hold are recorded.

03 line 33 and line 28 require "the same cycle and amount". The cost is a missed detection: the reminder fires, and the wrong payment carries the evidence.

**Evidence**:
- `src/engine/owner.ts:451-467` (receipt step 4: "on whatever cycle").
- `owner.ts:543-553` (scheduled claim against the user's entries) and `owner.ts:534-536` (accepted attempts, `near`).
- `relate.ts:128` (`samePaymentAsAttempt` for accepted attempts, with no cycle condition).

**Fix direction**: Tie the ±5-day test to the claim's cycle, or at least exclude a payment on a cycle other than the one whose window holds the claim's date.
**Confidence**: high (reproduced). The impact is smaller on monthly bills.

---

### [P2] A failed user entry counts as a "held" payment, so a retry receipt asks "receipt differs / update entry" instead of being recorded

**Impact**: Take a $100 fixed bill where the user's Nov 1 entry failed (failed overlay dated Nov 4) and the cycle is open. A verified $100 receipt dated Nov 12 gives `R9.ask` with a `receipt_differs` card whose actions include `update_entry`. The user is offered to rewrite a payment that failed. The Auto row's condition is "the cycle has no other accepted payment", and a failed entry is not accepted. The email side of the same check does filter to `status === 'accepted'`.

**Evidence**:
- `src/engine/owner.ts:325-329`: `heldPayment` takes any entry in `o.payments`, with no failed-overlay, failed-pair or flagged filter.
- The email side at `:330` does filter.
- `holdsPayment` (`owner.ts:220-222`), used by `receiptCycle` and `assignReceipt`, also counts failed entries.

**Fix direction**: Skip entries that `entryEnded` reports as ended, and any not counted, in both places.
**Confidence**: high

---

## Test Gaps

- `decide.ts:variableSettlement` / `rules.ts:confirmMatch`: no confirmation test on a variable bill with `rangeIsWholeBill: false` or an out-of-range amount (P1 #1).
- `owner.ts:resolveStatement`: no test for a statement and past-due pair on the last cycle in the read (P1 #2).
- `combine.ts:cycleFacts`: no test for an attempt with more than one allocation on one cycle, whether rescheduled within the cycle or placed again after reversal, that then fails or is cancelled. The test should also check the balance-path add-back (P1 #3).
- `owner.ts` steps 4 and 5 and `resolveScheduled`: no test on a weekly or biweekly bill where a next-cycle claim falls within 5 days of the previous cycle's payment (P2 #4).
- `owner.ts:heldPayment`: no test for a new receipt on a cycle whose only entry failed (P2 #5).

## Residual Risk

**Overall**: HIGH

There are three P1s in money-flow paths: a false settlement, a past due silently dropped, and an overstated remaining amount. Each was reproduced through `decide` and `applyChanges`. Severity assumes S6 maps `set_settled_amount` and the combined view to surfaces unchanged. Two areas were not fully verified. One is replay fidelity when units an event gains on re-resolution are decided in the "left" pass against a stale owner (`decide.ts:126-133`, `replay.ts:43-57`). The other is displacement of cycles that hold only cycle-state fields alongside payments.

## Dismissed

- **`statementChanges` clears a `nothing_due` closure from an older statement only through `sets`**: Refuted as a defect. A generic or unqualified amount must not change the bill (principle 4).
- **`unclose` overwrites a newer balance assertion**: Refuted. `decide.ts:615` keeps the newer one.
- **`put_overlay` loses the user's own correction on failure**: Refuted. `state.ts:210-214` carries the amount and date forward.
- **An early receipt confirming a scheduled payment shows "same payment or a second one?" rather than the early-payment card (`askCard`, `decide.ts:753-775`)**: It still asks and never reaches Auto, so it meets 03 line 142. Wording only, not a risk.

---

**Process note for the coordinator**: Besides the dispatched files and `CLAUDE.md`, I read the review skill and the engine tests and fixtures (for the probes). I also grepped spec files 03 and 05 for the rows quoted above. I opened `items/FEAT-001-S3/NEXT.md` once while finding the base commit. It summarises earlier cycles only by count and theme. I did not open `build/S3-REVIEW.md`, `S3-DESIGN-NOTES.md` or the scenario files. No file in the workspace was written.
````

### Cycle 15 dispositions

Each finding was checked against cycles 1 to 14, the design notes and 03. Two P1s are gaps A28 left (its variable
settlement lacked R9.auto's condition; its past-due rule missed a past due that shares its event with a statement),
and one P1 is older (a failed payment's rows per allocation). All five confirmed and fixed (design notes A29);
`src/engine/__tests__/reviewCycle15.test.ts` holds seven tests: six regression tests, each failing on `6151699`, and
one preservation test (a monthly "posted" receipt inside its own cycle stays that payment's evidence, the reading
cycle 14's reviewer dismissed P2 #4's concern on).

| Finding | Disposition |
| --- | --- |
| P1 a confirmed payment on a variable bill settles with the setting off or out of range | Fixed (A29 (1)): one settlement, written only with the setting on and the amount in the usual range, the amount matched against the cycle apart from the payment confirmed. |
| P1 a statement's past due on the last cycle in the read is ignored | Fixed (A29 (2)): an event whose statement no occurrence follows resolves by its past due (A28 (4)); the statement is decided with no owner. |
| P1 a failed payment is listed once per allocation it had | Fixed (A29 (3)): an ended or withdrawn payment is one row per cycle, from the allocation that last held it. |
| P2 a receipt for the next cycle attaches to the last cycle's payment within 5 days | Fixed (A29 (4)): 03's "for the same cycle" is read on receipts as a possible match: within 5 days of a payment counted on one cycle, a receipt whose date already falls in a later open cycle's window asks ("same payment, or a second one?"), never attaching silently nor recording a second payment; a posted receipt inside the paid cycle's window stays its evidence. A scheduled notice keeps the cycle-blind test: holding the next cycle's reminder on a payment that may be the last cycle's would be the riskier error (principle 4). |
| P2 a failed entry counts as a held payment | Fixed (A29 (5)): one notion of the user's entries that still stand (`liveEntries`), read by the held-payment test and the paid-cycle fallback alike. |
| Test gaps (5) | Covered by the tests above. |
| Residual: replay of units an event gains on re-resolution; displacement of cycles holding only cycle-state fields beside payments | Not findings; carried to the close's residuals. |

Validation after the fold: `npm run typecheck` clean, `npm test` 723/723 (the enumerator and its oracle included),
`npm run check` ok.

## Cycle 16: candidate `eee9c7e` (source identical to `7eb1f59`; reviewer read a detached checkout of it)

Verdict: P0 0, P1 1, P2 1, P3 1. Overall residual risk MEDIUM. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below; dispositions after it.

````text
# Risk Review: emailPayments engine (FEAT-001-S3), as of the cycle-15 fold

**What I reviewed:** The worktree at `/home/claude/billtap---emailpayments-c16` is checked out at `eee9c7e`, with nothing uncommitted. I read every file named in full, and the A29 diff (`73a94d5..7eb1f59`) closely.

**How I checked it:**
- `npm run typecheck` is clean.
- `jest`: 32 suites, 723 tests, all passing.
- I ran throwaway probes against a copy in `/tmp`. The copy is deleted, and nothing in the worktree was written.
- There is no `context/REVIEW.md`. Following the worker rule, I didn't read the specs. I grepped the S3 design notes and the review log only to check whether a candidate had already been ruled on.

**Change intent:** A pure decision engine: owner resolution, an ordered outcome table, proposed changes, the combined cycle view, displacement and replay. A29 adds four things:
- a statement that no occurrence follows is decided with no owner, and the event resolves by its past due;
- a confirmed payment on a variable bill settles the cycle only when the amount is in the usual range;
- an ended payment gives one row per cycle;
- a receipt that falls in a later open cycle's window asks.

**Findings:** P1: 1, P2: 1, P3: 1

---

### [P1] A return after a $0.00 statement leaves the cycle closed and paid
**Impact:** The app shows the bill as paid when the money came back. That is the "false paid" principle 7 forbids, and it can cost a late fee. I reproduced it end to end using only engine output:
1. A $100.00 fixed bill, due Nov 15. A verified receipt dated Oct 26 is recorded by `R9.auto`.
2. A verified statement dated Oct 28 says $0.00 due, so the cycle is closed as `nothing_due`.
3. The $100.00 payment is returned on Nov 2. The outcome is `correct` (rule `R6.failed.correct`), and the cycle stays `{settled: true, remaining 0, basis: closed}`.

**Evidence:**
- `decide.ts:880-883` closes the cycle as `nothing_due` and writes no balance as of the statement's date.
- `decide.ts:389-392` (`settledPerStatementAsBalance`) treats only `settled_per_statement` as a $0.00 balance as of a date.
- So the coverage test at `decide.ts:410-411` still sees a closed cycle, and `combine.ts:139-144` makes a closed cycle owe nothing. The result is `coverage: 'covered'`, then `R6.failed.correct` (`rules.ts:107-109`).
- `correctionOutcome` (`decide.ts:931-939`) unclosed the cycle only on `reopen`. Even `unclose` (`decide.ts:615-625`) would only clear the closure. The `expected: 0` from step 2 would still give 0 remaining (`combine.ts:160-163`).
- The same path covers a cancellation of an accepted payment (`R6.cancelled.correct`).
- The engine's own cited rule says otherwise. The comment at `decide.ts:611-613` reads "a return dated after the statement adds its amount back", and the cycle-15 test cites the same rule.
- There is no prior ruling on this in `S3-REVIEW.md` or the design notes.

**Fix direction:** When a `nothing_due` cycle has a statement date, treat its closure as a $0.00 balance as of that date in both the coverage test and the reopen, as A16 already does for `settled_per_statement`.

**Confidence:** high on the mechanics. The one assumption, which I haven't checked against the specs, is that 03's "balance as of the statement" rule covers a "nothing due" statement as well as a past due.

---

### [P2] A receipt that matches two of the user's entries confirms the first one without asking
**Impact:** An automatic action ties the email to the wrong payment. Principle 3 requires an answer to "to which payment", and 03's "Possible match" rule says to ask when a receipt could belong to more than one payment. The money totals don't change: a confirmed overlay changes no amount. But the evidence chain is wrong for any later failure, credit or undo of that payment.

I reproduced it with a weekly $50.00 bill:
- Entry `p-1` was paid Nov 3, on the cycle due Nov 4. Entry `p-2` was paid Nov 8, on the cycle due Nov 11. Both cycles are settled.
- A verified $50.00 receipt dated Nov 7 is 4 days from `p-1` and 1 day from `p-2`.
- Result: `R9.user_payment`, which puts a `confirmed` overlay on `p-1`.

The same happens when one cycle holds two equal partial entries.

**Evidence:**
- `owner.ts:485-503` (step 4) returns the first matching entry in occurrence order.
- The A29 guard `laterCycle` (`owner.ts:244-251`) asks only when the later cycle is open. Here it is settled by the user's own entry, so the guard doesn't fire.
- Contrast step 2 for email payments (`owner.ts:455-458`), which asks when several match.
- The confirmation is written at `decide.ts:716-722`.

**Fix direction:** Collect every entry that is not ended and matches. With more than one, resolve the way step 2 does (`other_accepted`, offering all the matched entries).

**Confidence:** high

---

### [P3] A failed or withdrawn payment still shows a row on a cycle it moved off
**Impact:** A29 keeps one row per cycle, not one row on the cycle that last held the payment. A payment that was moved from cycle B to cycle A (by a reschedule), then confirmed, then failed, shows a failed row on B as well as on A.

I reproduced it: reschedule from Dec to Nov, confirm, then return. Nov reopens correctly. Dec also carries a ghost failed row. With a balance on Dec as of a date between the payment and its return, Dec's remaining goes from $100 to $200.

On real dates that add-back is unlikely. Balances as of a date sit on the cycle before the statement, and the 35-day watch limits which returns are tied to a payment. The other effect is more reachable: `stillSettles` breaks on B (`combine.ts:256-257`), which can reopen a cycle where the user marked a partial payment as settled.

**Evidence:**
- `combine.ts:291-326`: `lastHeld` is computed only over allocations on the current cycle.
- The reschedule leaves a reversed allocation on the old cycle (`decide.ts:819-821`).
- The add-back is at `combine.ts:151-156`.

**Fix direction:** Pick an ended or withdrawn payment's single row across all its allocations, then show it only on that allocation's cycle.

**Confidence:** high that the ghost row exists; low on how much practical impact it has.

---

## Test Gaps
- None of the three findings above has a test.
- `nothing_due` closure followed by a return or cancellation of a payment dated before the statement (P1).
- A receipt that matches two of the user's entries on step 4 (P2).
- `cycleFacts` for an ended payment whose allocations span two cycles (P3).

## Residual Risk
**Overall: MEDIUM.** P1 is a live false-paid path, built from engine output alone. The open assumption is whether 03 treats a "nothing due" statement as a balance as of its date. I didn't read the specs, so the coordinator should confirm that.

What I couldn't check:
- S6's mapping of the changes the engine proposes to stored records.
- That the host read covers the previous cycle, which past-due ownership needs.
- `displace` when the successor cycle already has its own state: the move would overwrite its fields with the old cycle's.

## Dismissed
- **Provisional `allocationId` (`@p:l`) in `reverse_allocation`:** reachable with two scheduled notices in one email, but `S3-DESIGN-NOTES.md:567-568` already records it as an S6 obligation.
- **A posted receipt asks once the next cycle's stored statement date has opened its window:** this is the intended A29 behaviour, it only asks (the safe direction), and it needs an unusual statement date.
- **A receipt confirming a scheduled payment the user also marked by hand asks:** conservative, and that's what A28 chose.
- **A29's statement-with-no-owner and its replay:** the statement is always decided first and its owner doesn't depend on state, so replay rebuilds the same unit. The full suite's replay check passes.
- **`variableSettlement` with `matchedIn`:** consistent with how the R9 rules read the amount.

Nothing here came from memory.
````

### Cycle 16 dispositions

Each finding was checked against cycles 1 to 15, the design notes and 03. The P1's assumption holds: 03's Statement
row closes a cycle on an explicit $0.00 due, and "Balance as of the statement" reads statement evidence as a balance
as of its date, which A16 already applied to "settled per statement" and not to "nothing due". The P3 is A29 (3) left
incomplete (one row per cycle, not one row in all); it is fixed at its root with the rest rather than carried. All
three confirmed and fixed (design notes A30); `src/engine/__tests__/reviewCycle16.test.ts` holds nine tests: seven
regression tests, each failing on `eee9c7e`, and two negative cases of the extensions (a return dated on or before
the $0.00 statement stays in its balance; a receipt within 5 days of one entry only stays that entry's evidence).

| Finding | Disposition |
| --- | --- |
| P1 a return after a $0.00 statement leaves the cycle closed and paid | Fixed (A30 (1)): one reading for a statement's closure, nothing due or settled per statement, as a $0.00 balance as of the statement's date, in coverage, the date test and Reopen; carried over with every condition of A16's path (a newer balance assertion stands; a sent-dated return after it reconciles), and its negative case tested. A closure with no readable date reconciles a failure tied to one payment. |
| P2 a receipt matching two of the user's entries confirms the first | Fixed (A30 (2)): several standing entries matched by the same-payment test ask, naming them, as several email payments do. |
| P3 a failed payment shows a row on a cycle it moved off | Fixed (A30 (3)): one row in all, on the cycle of the allocation that last held it. |
| Test gaps (3) | Covered by the tests above. |
| Residual: S6's mapping of changes, the host read covering the previous cycle, `displace` onto a successor holding its own state | Not findings; S6 obligations and the close's residuals (the last already carried from cycle 14). |

Validation after the fold: `npm run typecheck` clean, `npm test` 732/732 (the enumerator and its oracle included),
`npm run check` ok.

## Cycle 17: candidate `98aa454` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 1, P2 1, P3 0. Overall residual risk MEDIUM. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 engine at 98aa454 (review cycle 17)

**Change Intent**: The pure decision engine of slice S3 (ownership, outcome rules, money and the combined view), as it stands after the cycle 16 fold (A30). A30 treats a "nothing due" closure as a $0.00 balance as of the statement's date. It sends a failure on a cycle closed by an undated statement to Reconcile. It asks when a receipt matches several of the user's entries that still stand. And it shows an ended payment as one row across cycles.
**Files Reviewed**: all 12 dispatched files in full: `src/engine/{types,facts,rules,owner,relate,decide,combine,state,displace,replay,index}.ts` and `src/records/records.ts`. I also read the diff of the cycle 16 fold (7754b57..98aa454).
**Findings**: P0 0, P1 1, P2 1, P3 0

**Baseline**: 732 tests pass (33 suites) and `npm run typecheck` is clean at 98aa454. Both findings were reproduced with throwaway Jest probes kept outside the repo (since deleted), built from `src/engine/__tests__/fixturesA.ts`. Nothing in the repo was written or changed.

**Blindness note**: while getting oriented I opened `items/FEAT-001-S3/NEXT.md` and `ITEM.yaml`, which summarise earlier cycles. I did not open `S3-REVIEW.md`, the design notes or the specs. The two findings come from the code and the probes, not from those files.

---

### [P1] A cancellation of an accepted payment on a cycle closed by an undated $0.00 statement is applied as Correct, and the cycle stays paid

**Impact**: A30's rule is that when a statement closed the cycle but gave no date its balance is as of, "whether a failed or returned payment was in that $0.00 can't be told, so the failure goes to Reconcile". That rule was only carried to failed and returned claims, not to cancellations, although a cancellation of an accepted payment is that payment's failure (E5, `owner.ts:657-658`).
- Result: the payment is marked cancelled and the cycle stays closed, settled, with $0.00 remaining. Only a medium `payment_corrected` event is raised, with no card.
- If the cancelled payment is what made the statement read $0.00, the user is shown a bill as paid that is not. That is the false "paid" that principle 7 rules out.
- The same root shows in a milder, cautious direction: a cancellation dated only by its send date, after a dated closure, reopens the cycle for the full amount. A return in the same position reconciles (`R6.date_unknown`).

**Evidence**:
- `rules.ts:98-101`: `R6.date_unknown` applies only to `failedOrReturned`, so a cancellation never reads `dateKnown`.
- `decide.ts:397-401`: `statementClosureAsBalance` returns `[]` when `closedAsOf` is undefined. The coverage test at `decide.ts:429-430` therefore keeps the closure, the combined view returns `settled` (`combine.ts:139-143`), and coverage is `covered`.
- `rules.ts:133-136`: `R6.cancelled.correct` fires and gives the outcome `correct`. `correctionOutcome` (`decide.ts:953-961`) does not unclose for `correct`, so `closedBy: 'nothing_due'` remains.
- Reproduced (the cycle 16 test's setup: a $100.00 fixed bill due Nov 15, a verified $100.00 receipt of Oct 26, then a $0.00-due statement of Oct 28 with `dateMeaning: 'due'`, then a correction of Nov 2):
  - `returned`: R6.date_unknown → reconcile
  - `failed`: R6.date_unknown → reconcile
  - `cancelled`: **R6.cancelled.correct → correct, cycle `{settled: true, remainingCents: 0}`**
  - With a statement-dated closure, all three reopen to $100.00 owed, as expected.
  - A `cancelled` with `dateMeaning: 'sent'` after a dated closure → R6.cancelled.accepted → reopen with $100.00 owed. A `returned` in the same case → reconcile.
- `reviewCycle16.test.ts` covers the undated-closure case for `returned` only.

**Fix direction**: Give a cancellation of an accepted payment (`target: 'accepted'`) the same date-unknown handling as a failure or return. That means the undated statement closure and the send-dated-after-the-balance case both go to Reconcile. Add the negative tests for a cancellation of a scheduled payment.
**Confidence**: high

---

### [P2] A receipt that matches both a failed entry and a standing one is decided by the host's payment order

**Impact**: A30 says "An entry is never chosen by the order the cycles are read in", and 03 "Possible match" says to ask when a receipt could belong to more than one payment.
- The new check (`owner.ts:489-504`) asks only when two or more matching entries still stand.
- With one failed entry and one standing entry, both within 5 days and of equal amount, the second loop (`owner.ts:505-520`) returns whichever it meets first.
- Within a cycle that is `o.payments` in host order, which is never sorted. So the same email, state and verdict give different outcomes depending only on the order the host lists the payments, against principle 3.
- Neither outcome asks. One attaches a confirmation to an entry from evidence that may describe the failed payment. The other drops the receipt.
- No money figure changes: the entry is already counted. This is evidence and explainability, not a balance error.

**Evidence**: Reproduced with a $100.00 bill due Nov 15 and the user's entries p-1 ($50.00, Nov 3, failed overlay Nov 6) and p-2 ($50.00, Nov 8), plus a verified $50.00 receipt of Nov 5.
- Payments listed `[p-1, p-2]`: `R9.kept_as_evidence`, ignore, no changes.
- Payments listed `[p-2, p-1]`: `R9.user_payment`, auto, `put_overlay` confirmed on p-2.

`occurrencesInOrder` (`relate.ts:48-51`) sorts cycles but not the payments within a cycle.

**Fix direction**: Treat a receipt that ties to more than one entry, whether ended or standing, as several payments and ask, or else order a cycle's entries by a stable key before choosing.
**Confidence**: high (nondeterminism confirmed); medium on the outcome 03 wants

---

## Test Gaps

- `rules.ts` / `decide.ts:correctionFacts`: no test for a `cancelled` claim on a cycle closed by an undated `nothing_due` statement, or for a send-dated `cancelled` after a dated closure (relates to the P1).
- `owner.ts:resolveReceived` step 4: no test where one ended and one standing entry both match a receipt, and none that reverses the host's payment order (relates to the P2).

## Residual Risk

**Overall**: MEDIUM

The P1 lets a cycle stay "paid" after its only payment is cancelled. It needs an undated $0.00 statement, which is rare, but it is the exact case A30 set out to close. Open assumptions:
- I rate P1 on the premise that a cancellation of an accepted payment is its failure for the date test, as E5 and the code's own comment say.
- If the spec deliberately exempts cancellations from 03 "Balance as of the statement", the undated case drops to P2 and the send-dated case is not a defect.

I did not verify the following against the specs (blind review): the card that the several-entries Ask produces, `another_payment_email` with actions `same_payment`/`separate_payment` and two `payments`, gives the user no way to pick which entry. Nor did I verify the S6 mapping of `Change` to record writes.

## Dismissed

- **`occurrenceOfAttempt` against the A30 `lastHeld` ranking**: the first picks the last allocation in array order, the second the one reversed last, so they could disagree on an ended payment's cycle. Not reproducible in the engine: every reschedule or correction reverses all of an attempt's open allocations, so creation order and reversal order agree.
- **A failure sent after a dated `nothing_due` closure, for a payment made after that statement, now reconciles** (because A30 widened `balanceAsOf`): the extra ask is cautious and costs one tap. Not a defect.
- **Old stored `nothing_due` closures without `closedAsOf` now read as undated**: no store has shipped (S7 not built), so there is no rollout or migration risk.
````

### Cycle 17 dispositions

Both findings are conditions the A30 fold did not carry to a neighbouring path (the note NEXT.md keeps for every
fold): its date test reached failures and returns but not a cancellation of an accepted payment, which E5 makes that
payment's failure; and its several-entries ask counted standing entries only, so a standing and an ended entry were
still chosen between by the host's order. Both confirmed and fixed at that root (design notes A31);
The P2's nondeterminism is a class, not one site: every reading of the user's entries took the host's order, so the
fold re-grounds it as one stable order for all of them (A31 (3)) and names every entry a credit could refund.
`src/engine/__tests__/reviewCycle17.test.ts` holds twelve tests: eight regression tests, each failing on `98aa454`
(three of them the re-grounded class: a receipt differing from two entries and a credit matching two, in reversed host
order, and the credit naming both), and four preservation or negative cases (a cancelled scheduled payment is not
sent to the date test; a receipt tied to one failed entry alone stays its evidence; a notice near two entries; a
credit matching one entry names that one).

| Finding | Disposition |
| --- | --- |
| P1 a cancellation of an accepted payment on an undated $0.00 closure stays Correct | Fixed (A31 (1)): rule 14 reads a cancellation of an accepted payment as a failure; undated closures and sent-dated cancellations after the balance's date reconcile, changing nothing until answered. |
| P2 a receipt matching a failed and a standing entry is decided by host order | Fixed at the root (A31 (2), (3)): every entry tied, standing or ended, counts, and several ask, naming them; every reading of the user's entries takes one stable order, and a credit that could refund several names them all. |
| Test gaps (2) | Covered by the tests above, including the reversed host order. |
| Residual: the several-payments card offers no way to pick one; S6's mapping of changes | The card shape is the design's (`another_payment_email`, as step 2 already gives several email payments); S6's `act` owes it: a `same_payment` answer on a card naming several payments asks which. Recorded as an S6 obligation in the close. |

Validation after the fold: `npm run typecheck` clean, `npm test` 744/744 (the enumerator and its oracle included),
`npm run check` ok.

## Cycle 18: candidate `f91b06b` (source identical to `32851b2`; reviewer read a detached checkout of it)

Verdict: P0 0, P1 1, P2 4, P3 1. Overall residual risk HIGH. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below. By the owner's instruction (2026-12-06), its
findings are designed through agent-os `design-fix-plan-next-deep`, in `items/FEAT-001-S3/fix-C18/`; dispositions
follow the deep run.

````text
# Risk review: FEAT-001-S3 decision engine, as of commit f91b06b (after review cycle 17)

**What the change does:** This is the pure decision engine. It resolves who owns each claim, picks the outcome from the rule table, works out what is paid and what is still owed for a cycle, applies the changes, moves email state when a bill's schedule changes, and replays stored decisions. `records.ts` adds `statementDate`, `closedAsOf` and `noticeSentAt`.

**Files reviewed in full:** all 12 named files.

**Findings:** 1 P1, 4 P2, 1 P3.

**Baseline:** the worktree is clean, `npm run typecheck` passes, and all 26 engine suites (417 tests) pass.

**How I checked the findings:** I proved each one with throwaway jest probes built on the existing `fixturesA` helpers. They lived in `/tmp/s3probe` and are deleted. Nothing in the workspace was written.

**What I read beyond the dispatch:** a few test helpers and tests (`fixturesA.ts`, `reviewCycle17.test.ts`, part of `displace.test.ts`), plus a grep of `src/core/types.ts` and `src/ports/host.ts` for type shapes. There is no `context/REVIEW.md`. I did not read the specs or the S3 notes because the dispatch didn't name them. So every finding below is about what is **built**, not checked against what is **specified**. Nothing is **available** yet: nothing outside `src/engine` imports the engine.

---

### [P1] Moving a cycle to its replacement drops ended payments, so the new cycle can show as paid while money is owed
**Impact:** Take a cycle whose balance comes from a statement, with a payment that was returned after that statement. When a schedule change moves it to a replacement cycle (DD-09), the replacement shows settled with $0 remaining. Before the move it owed $100. That is a false "paid": the reminder is suppressed and a late fee becomes possible (principle 7).

**Evidence:**
- `displace.ts:60-61` collects only live allocations (`here`). The move (`:63-69`) reallocates those and moves the cycle's fields with `move_cycle_state`, including the `balanceAssertion` (`state.ts:27-30, 184-198`).
- An ended payment's row sits on the cycle of the allocation that last held it, which is a reversed allocation (`combine.ts:288-298, 321-325`). That row is never moved.
- The balance arithmetic adds an ended payment back only from those rows (`combine.ts:151-156`).

**Probe:** a $100 receipt on Oct 26 (R9.auto), then a $0.00 statement on Oct 28 (R7.statement), then a return on Nov 2 (R6.failed.reopen). Before the move the cycle reads remaining 10000, basis balance. After `displace` and applying its moves, the replacement cycle reads `settled: true, remaining: 0`, with an empty `emailPayments`.

**Fix direction:** have the move carry every allocation that places a row on the cycle under the "last held" rule, not only live ones. Or have row placement follow `replaces`.

**Confidence:** high

---

### [P2] When several failures are on record, the order they're supplied in decides whether a receipt is ignored or asked about
**Impact:** Take a $100 receipt dated Nov 10 when two earlier failures are on record that tied to no payment: a failure on Nov 12 and a return on Nov 8.
- Supplied as [Nov 12, Nov 8]: rule R9.kept_as_evidence, and the receipt is silently ignored.
- Supplied as [Nov 8, Nov 12]: rule R9.ask with a `receipt_after_return` card.

So the same email and stored records give different outcomes depending on the order S6 hands them over (principle 3). One order silently drops what is probably a retry payment. Replay does not catch this because the context stores the same order.

**Evidence:**
- `owner.ts:468-477` takes `.find()` over `reportedFailuresOf` (`:307-313`), with no sort and no several-match case. The chosen failure's date then drives the relation (`:477`).
- The order of `EngineState.reportedFailures` is not specified anywhere (`types.ts:61-67`).
- Cycles 16 and 17 (A30, A31) settled that several possible payments should ask rather than pick one by order. This path is a member of that same class that was missed.

**Fix direction:** when more than one reported failure fits, treat it as several and ask, or at least sort into one fixed order before matching.

**Confidence:** high

---

### [P2] A payment the user undid takes priority over a live payment the receipt names by confirmation number
**Impact:** The user undid a $100 payment of Nov 1 that had no confirmation number. There is also a live $100 payment of Nov 4 with confirmation C123. A verified receipt naming C123 then asks about the undone payment (`another_payment_email` card, attempt `att-w`). It should attach as evidence to `att-l`. The user is asked about the wrong payment. This breaks the cycle-9 rule that an identifier naming a live payment and an ended one names the live one (`owner.ts:436`).

**Evidence:** step 0 (`owner.ts:423-433`) matches the undone payment on amount within 5 days whenever it has no conflicting number. It runs before the confirmation-number step (`:434-443`). Confirmed by probe: `R9.ask`, card attempts `[{"id":"att-w"}]`.

**Fix direction:** in step 0, don't match on amount when the claim's confirmation number names a live attempt. Or run the number step first.

**Confidence:** high

---

### [P2] A failure that could belong to payments on two cycles gets a card that names only the first cycle
**Impact:** A failure that fits an email payment on the Oct cycle and the user's entry on the Nov cycle reconciles (R6.several) with a `which_payment_failed` card. That card lists `occurrences: [Oct]` only and has no `options`, even though it offers entry `p-1` on Nov. The proposal's `candidates` is `[]` while its `owner` lists both cycles. The Card record stamps the revision of each cycle it names (`records.ts:154-155`). So a change to the Nov cycle presumably won't make this card stale, and its answer acts on a cycle the card never named.

**Evidence:**
- The link-several result (`owner.ts:679-687`) feeds the reconcile card (`decide.ts:607-613`, `occurrences: [occ ?? res.occurrence]`).
- `decide.ts:524` gives `[]` for a single owner without `cycles`.
- Compare the several-bills path, which carries every occurrence plus `options` (`decide.ts:672-690`).
- Review cards with link several have the same shape (`decide.ts:616-621`).

**Fix direction:** fill the card's `occurrences` and `options`, and the proposal's `candidates`, from `res.owner.options` when the link is several.

**Confidence:** medium. Whether the card goes stale depends on S6/S7, which aren't built.

---

### [P2] Two claims of the same kind in one event share a decision key, and replay rebuilds the wrong one
**Impact:** An interpretation with two `received` claims ($100 then $40) gives two proposals that are both keyed `0:received`. Recorded rules are R9.auto and R9.ask, but the second one replays as `R9.same_payment`. This breaks the replay promise, and the duplicate key could make the store overwrite one decision with the other.

**Evidence:**
- `decide.ts:79-83` builds the key from event index and kind only.
- `decide.ts:118-123` decides both units.
- `replay.ts:43` picks the first unit of that kind.
- Confirmed by probe: `[["0:received","R9.ask","R9.same_payment"]]`.

**Fix direction:** make the key unique per claim (for example, include the claim's position) and record it so replay picks the same claim. Or reject such events at the seam, if C6 forbids them.

**Confidence:** medium. Whether the parser contract (C6) allows two claims of one kind per interpretation is the open question; I did not read C6.

---

### [P3] Two different rules for which allocation is an attempt's "latest"
**Impact:** For an ended attempt with two reversed allocations (Oct reversed first, Nov reversed later), swapping the array order changes the decision's recorded `occurrence` from Nov to Oct. Meanwhile the combined view keeps the failed row on Nov in both orders.
- In the probe this changed only the recorded occurrence; the outcome stayed R6.already_ended.
- On the path where a live attempt's only allocation is suspended (from a schedule change), the wrong cycle would feed `correctionFacts` and `unclose`.

There is also a second weakness: the ranking uses device-clock `reversedAt` (`decide.ts:325, 841`), so a clock that moves backwards can flip it.

**Evidence:** `relate.ts:94-98` uses the array's last element when nothing is live. `combine.ts:293-298` ranks by `reversedAt`/`mergedAt`, then by id.

**Fix direction:** use one shared rule for both, preferably one that doesn't depend on the device clock.

**Confidence:** medium

---

## Test gaps
- `displace` with a successor where the cycle holds a reversed allocation of an ended payment plus a balance assertion. There is no test of the combined view after the move (P1).
- `reportedFailures` with more than one entry that fits. Every existing test supplies exactly one (`reviewCycle7`, `reviewCycle9`) (P2).
- A receipt with a confirmation number of a live attempt while an undone attempt of equal amount is within 5 days (P2).
- A link-several correction whose candidates span two cycles: the card's occurrences, options and the proposal's candidates (P2).
- An event with two claims of one kind (P2), if C6 allows it.

## Residual risk
**Overall: HIGH**, driven by the P1, which is a false "settled" on the schedule-change path.

- The P2s on order and identity reopen the determinism class that cycles 16–17 closed for user entries. They apply to failures on record and to decision keys.
- Open assumptions that could change severity:
  - the order and ID scheme S6 uses when supplying records;
  - whether C6 allows same-kind claims in one interpretation;
  - how S6/S7 decide a card is stale.
- I did not check against the specs, scenarios or S3 notes. Findings are about internal consistency and the money paths only.

## Dismissed
- **Picking a failed attempt by first match** (`owner.ts:459-462`). Deterministic: `billAttempts` sorts by date then id, and the earliest match leads to Ask, the safer direction.
- **S-64 case e** (a cycle with only a reversed allocation is not displaced). This matches the stated scenario; it is not a defect.
- **The cycle-17 date check for cancellations of accepted payments** (`rules.ts:101-103`) and the ended check for entries (`decide.ts:437-438`). Consistent; covered by the `reviewCycle17` tests.
- **`checkFacts` and `decodeDecisionInputs` key counts.** They match the 13 context fields and the domain tables.
- **The `records.ts` additions.** All are optional; `clear_closure` and `set_closure` without a date delete `closedAsOf`, and `MOVED_FIELDS` carries it.

Nothing new to save to memory.
````
