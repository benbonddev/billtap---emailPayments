# S3 code review (gate `code-review-S3`)

Method: implement-slices-fable's per-slice gate, a fresh blind Opus reviewer running
`agent-os/kit/skills/review-with-risk/SKILL.md`, dispatched with the minimal handoff (`_shared/reviewer-handoff.md`).
Judge independence: same-model (the build session runs on Opus). S3 is treated as keystone (every later engine and
application slice decides through it), so the skill allows two cycles; D-004 raises the ceiling by eight, to ten.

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
