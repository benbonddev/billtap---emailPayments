# SOURCE: FEAT-001-S3 code-review cycle 18 findings

Recorded verbatim. Nothing here is the designer's own.

## Request

The owner, in the coordinator session of 2026-12-06 (the session's opening instruction, the part that governs folds):

> Run code-review cycle 16 of 27 (ruling D-008) with the same minimal blind reviewer handoff. Fold each finding at its
> root with a regression test asserting the spec's requirement; re-ground a recurring defect class rather than
> re-patch it. When a fold extends a rule to another path, carry over every condition the original path holds and test
> the extension's negative cases. The gate passes when a cycle finds nothing above P3; then verification, the close
> from build/S3-CLOSE-DRAFT.md (its ruling is D-009), the final merge, and end the slice.

The owner, in the same session, 2026-12-06 05:57 (America/New_York):

> I want you to stay with this and handle bugs from code reviews using design fix next deep skill from agent-os

Scope constraints in force (AUTHORITY.md, item mandate FEAT-001, 2026-12-04):

> Develop the emailPayments module from the v2.13 design. BillTap may be inspected for contracts and current behavior.
> BillTap modifications are the owner's later Phase 2 and are out of scope for this session; retain that boundary on
> resume until the owner changes it. See `context/SCOPE.md` and `context/HOST-REFERENCE.md`.

## Findings

The findings are code-review cycle 18 of slice FEAT-001-S3 (the pure decision engine, `src/engine/` and
`src/records/records.ts`), a blind `review-with-risk` review of commit `f91b06b`. Their ids here, in the review's order:
F1 = [P1] moving a cycle to its replacement drops ended payments; F2 = [P2] several reported failures, order decides;
F3 = [P2] an undone payment takes priority over a live payment named by confirmation number; F4 = [P2] a failure that
could belong to payments on two cycles gets a card naming only the first cycle; F5 = [P2] two claims of the same kind
in one event share a decision key; F6 = [P3] two different rules for an attempt's latest allocation. The review,
verbatim:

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

## Acceptance cases

None beyond the findings: each finding's probe is its reproduction. The slice's gate (D-008, below) passes when a
blind review cycle finds nothing above P3.

## Rulings

- **D-015** (coordinator, under the owner's mandate, 2026-12-06, `decisions/DECISIONS.md` on `main` at 0677e29),
  verbatim: "The cycle 18 fix (`items/FEAT-001-S3/fix-C18/`) raises its impact rounds per candidate from 4 to 6. Triage 3
  stands as the triage of the open work the policy requires before a ceiling is raised. The other counters are unchanged
  (re-gates 2; dispatches 150, 51 used). The two rounds are a ceiling, not a plan: the revised entries take one round,
  and the second is held for what that round's settle finds. If both are spent with a mechanism still changing, the run
  stops as the policy says and the stop goes to the owner."
- **D-014** (coordinator, under the owner's mandate, 2026-12-06, `decisions/DECISIONS.md` on `main` at 0677e29),
  verbatim: "A verified statement with a statement date and an explicit $0.00 amount closes its cycle as "nothing due"
  (and the earlier cycles a $0.00 past due would close, as "settled per statement") only when the cycle owes nothing as
  of that date: read as a $0.00 balance of that date would read it, its remaining amount is zero. Otherwise the
  statement records $0.00 as the cycle's balance as of its date and closes nothing, so a payment that took effect on or
  before the date and failed after it is owed whichever order the statement and the failure are read in. A flagged
  payment alone does not stop a closure. 03's Statement row closes on an explicit $0.00 without that condition; in the
  statement-first order the cycle already ends owing the payment today, so the rule makes the other order agree with
  it. This is a proposed rule, listed for the owner at S3's close."
- **D-013** (coordinator, under the owner's mandate, 2026-12-06, `decisions/DECISIONS.md` on `main` at 0677e29;
  supersedes D-012's sentence "A figure of the same date as the stored one leaves the stored one in force (a proposed
  tie-break, so processing the same statement again changes nothing)"), verbatim: "The same figure read again (a
  statement of the stored figure's date and amount) changes nothing. A statement of the stored figure's date that
  states an amount due, where the stored figure is a $0.00 "nothing due" closure, is treated as a statement lifting that
  closure (D-012): its amount becomes the cycle's balance as of its date. Other conflicts between two figures of one
  date stay as the engine decides them today; one tie rule for every place a figure is stored is the fix's ticket
  T-X15, which waits on the owner's answer to this rule. This remains a proposed rule, listed for the owner at S3's
  close."
- **D-012** (coordinator, under the owner's mandate, 2026-12-06, `decisions/DECISIONS.md` on `main` at bb0282d;
  supersedes D-011's clause "so what the cycle owes then follows 07 "The combined view" step 5 without a statement
  balance"), verbatim: "When a verified statement sets a cycle's expected amount and the cycle's balance already rests
  on an earlier statement figure (a balance assertion dated before this statement, or a "nothing due" closure the
  statement lifts), the newer statement's amount becomes the cycle's balance as of the newer statement's date,
  replacing the older figure. The combined view's balance rule then applies to it unchanged: payments that took effect
  on or before its date are already in it and are never subtracted again, a payment that took effect on or before it
  and failed after it adds back, and counted payments after it reduce it. A figure of the same date as the stored one
  leaves the stored one in force (a proposed tie-break, so processing the same statement again changes nothing). This
  is a proposed rule, listed for the owner at S3's close, because specs 03 (glossary), 07:205 and 07:378 describe a
  statement balance as set by a past-due statement only. A plain second statement on a cycle with no earlier statement
  figure is not covered here (chipped in the fix's `CHIPS.md`): the engine cannot tell a net amount due from a restated
  one there."
- **D-011** (coordinator, under the owner's mandate, 2026-12-06, `decisions/DECISIONS.md` on `main` at f2ff55c),
  verbatim: "The cycle 18 fix design (`items/FEAT-001-S3/fix-C18/`) carries T-X1 as part of its required behavior: a
  newer verified statement replaces a cycle's balance assertion (spec 03 "Balance as of the statement", last
  sentence), so what the cycle owes then follows 07 "The combined view" step 5 without a statement balance. The reason
  is order and cost: S3 cannot close with a known false "settled" in its own engine, and the fix's impact round is
  already running over the same files, where a separate run later would repeat research, gate and review. The other
  tickets of that triage (T-X2, T-X3, T-X4, T-X6, T-X7) stay outside the repair; each is recorded with its owner at
  S3's close."
- **D-008** (owner, coordinator session of 2026-12-05, `decisions/DECISIONS.md`): "FEAT-001-S3's `code-review-S3` loop
  may run up to seventeen cycles beyond the ten D-004 allowed: twenty-seven in all. The gate is unchanged: it passes
  when a cycle finds nothing above P3, and that cycle's P3s are recorded as residuals with obligations in
  `context/CONTRACTS.md`. Every cycle still runs as before (a blind reviewer, dispositions, a fold with regression
  tests), and a defect class that recurs is re-grounded, not re-patched. Exhaustion at the new ceiling parks the slice
  for the owner again."
- **D-004** (owner, coordinator session of 2026-12-05, `decisions/DECISIONS.md`): "Every review-cycle ceiling that
  applies to this module's work is eight cycles higher than the method's default." (the owner's words: "I raise all
  review cycles by 8 more")
- **D-003** (owner, 2026-12-05, `decisions/DECISIONS.md`): "The module is an independent implementation; the prior
  BillTap code is neither inspected nor copied."

## Deployment facts

From `AUTHORITY.md`, "Deployment facts", as of the workspace's setup (2026-12-04), verbatim:

> No deployment facts were supplied. This workspace started from design documents without module implementation.
> This makes no assertion about existing BillTap users or data. Do not create a host migration or presume a host
> deployment state; record necessary external facts and future integration checks while advancing independent module
> work.

## Historical application roots (initial review and first freeze)

- `/home/claude/billtap---emailpayments-src/src` at `f91b06b` (the module's source, as reviewed)
- `/home/claude/billtap---emailpayments-src/context` at `f91b06b`, read-only (the module's specs in `specs/`, its
  contracts in `CONTRACTS.md`, its scope and host reference)
- `/home/claude/billtap---emailpayments-design`, read-only (added by the designer, 2026-12-06, after round p1 found the
  governing design texts out of reach): fixed copies from `f91b06b` of the frozen FEAT-001 design (`08_HANDOFF.md`,
  `04_DECISIONS.md`) and slice S3's design notes

## Application roots (active e1 recovery, 2026-12-07)

This operational binding supersedes the historical machine paths above for re-entry 1;
the owner's wording, findings, rulings and historical root list are retained verbatim.
The current application Git root is a detached, clean checkout at
`7fede5571de0c24d696acc5c96f7fd839d2dc526`. Its permitted research subdirectories are
`src/` and `context/`. `CONTEXT.md` gives the portable creation command and the separate
historical parent-design inputs at `f91b06b`.

Before the first replacement-session dispatch, create or verify the detached root,
resolve its absolute path on that host, and record that path and revision in this active
section and in `CONTEXT.md`. Commit those binding inputs with the new dispatch. Until
that host binding is recorded, this is a recovery instruction, not a dispatch-ready
absolute mount. No `/home/claude/` path above is an active prerequisite.

Every later closer performs the pinned orchestration's source-state audit against this
active application Git root: HEAD must be `7fede55` unless a later source change is
explicitly recorded and researched, and its clean/dirty state and any changed-file
hashes are recorded as the method requires. The older `f91b06b` source remains historical
review evidence and is not substituted for e1. Historical design documents are read-only
reference inputs with their saved hashes, not a second current application source.

## Resolved roots for the replacement session (2026-12-07T16:45:46Z)

- Active application Git root: `/workspace/scratch/628c0886f810/emailpayments-resume-src` at `7fede5571de0c24d696acc5c96f7fd839d2dc526`; detached and clean.
- Read-only source root: `/workspace/scratch/628c0886f810/emailpayments-resume-src/src`.
- Read-only governing context: `/workspace/scratch/628c0886f810/emailpayments-resume-src/context`.
- Historical parent-design root: `/workspace/scratch/628c0886f810/emailpayments-resume-design`; only the three fixed files below, from `f91b06bc17197723cd85dcfa5470a7666c38262e`.
- `08_HANDOFF.md`: SHA-256 `8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1`.
- `04_DECISIONS.md`: SHA-256 `00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df`.
- `S3-DESIGN-NOTES.md`: SHA-256 `818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5`.

## Owner instruction to resume (2026-12-07)

Owner, current coordinator session, verbatim:

> Last work in progress was bug fixing I think , we need to resume that . Also this was about upgrading process based on enhancements to it

## Owner resource and publication direction, 2026-12-20

The owner, in the recovery conversation, verbatim:

> 1. Yes: take the seventh targeted impact round, i increase all  limits by 4.
> 2. Yes: publish the saved repair records and S3's normal checkpoints to item/FEAT-001-S3, provided they contain no real emails, payment data, secrets or code copied from BillTap. Leave out anything that does and tell me what it was.

## Deployment fact, published 2026-12-07

AUTHORITY.md, DF-01 (2026-12-07), owner-attributed record, verbatim:

> The new emailPayments repository has not saved payment-decision records outside repository tests. This fact does not cover the earlier BillTap implementation, its users or data.

The owner's earlier clarification in this conversation, verbatim:

> 1 why are you asking me? You don’t have to designs ? Designs I think lay out good direction, gaps are filled in during development or repair design phase. 2 why are you asking me to publish ? There is no guidance on how module fix process should happen ?

## DC-6, owner authorization, 2026-12-21

The owner was asked to raise only the total design dispatch limit from 154 to 166, counting the stop assessment and keeping other limits unchanged. The owner replied verbatim:

> Yes, make sure resume checkpoint is saved to git before you resume, if already done so, go ahead

The remote item ref, Git tree and resume record at 92ced6436b5a51ab59f1a4d6e7d67292791026ea were verified against the local checkpoint before resuming. The prior stop assessment is charged as 155. Up to 11 further assignments are available. This changes no other limit, scope, gate or publication boundary. Publish this decision and verify the new checkpoint before sending the next assignment.

## DC-7, owner authorization, 2026-12-22

The owner, shown DC-7's three options, replied verbatim:

> i'm for larger extension, would you be able to resume design and dev work? which process did it follow?

Total assignments 191 counting 167, impact rounds 14. No other limit, scope, gate or publication boundary changes.

## DC-8, owner authorization, 2026-12-23

Asked "Should I go with the two steps, and raise the limits to 8 design reviews and 196 agent assignments to finish the first one?", the owner replied verbatim:

> lets go with your recommendaiton

The two steps, as shown to the owner: take the payment floor out and finish repair 4; then build the recheck (X42) as the next piece, required before release. Record: ../OWNER-2026-12-23.md.

## DC-9, owner authorization, 2026-12-23

Asked "Should I raise the limits to 12 design reviews and 208 agent assignments and carry on to the build?", the owner replied verbatim:

> Go ahead and raise it

Record: ../OWNER-2026-12-23.md.

## Active application root, 2026-12-22

- `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`, detached and clean, limited to `src/`, `context/`, `scripts/` and the build configuration. It holds the built repairs 1 to 4. `src/` and `context/` are identical at the current item-branch head. It replaces 7fede55 as the research source from round v12.
- Governing references: `/home/claude/ep-ref`, the three f91b06b copies with the hashes recorded above, and `D-014.md` from decisions/DECISIONS.md.

## Active application root, 2026-12-24

- `/home/claude/ep-cur` at `f982b89` (full id in the commit graph), detached and clean, with the same path limits. It holds repair 4 as built at 9c23c4e and 2c2174b. It replaces `/home/claude/ep-src` as the research and review root from round v14. `/home/claude/ep-src` at baa5d7c stays as the state before C10d was built.

## Owner, 2026-12-24, DC-10

> Yes

To: raise the limits to 220 assignments and 26 review rounds, and make X39 and X43 required before release. Record: ../OWNER-2026-12-24.md.
