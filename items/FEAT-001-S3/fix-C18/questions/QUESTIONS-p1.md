# QUESTIONS: FEAT-001-S3 code-review cycle 18 (for the designer)

Preset: problem, round 1. Source: `in/SOURCE.md` (cycle 18 blind review of `f91b06b`, six findings F1–F6). The
researchers receive `MISSIONS.md` and the repository only.

## 1. The source, sorted

### Observed (review testimony; every item is built-only, the reviewer did not read specs)

| Id | Observed, under which conditions |
|---|---|
| F1 | $100 receipt Oct 26 (`R9.auto`), $0.00 statement Oct 28 (`R7.statement`), return Nov 2 (`R6.failed.reopen`). Before `displace`: remaining 10000, basis balance. After `displace` + its moves: successor reads `settled: true, remaining: 0`, `emailPayments` empty. |
| F2 | $100 receipt Nov 10; two unattached reported failures (failure Nov 12, return Nov 8). Order [Nov 12, Nov 8] → `R9.kept_as_evidence`; order [Nov 8, Nov 12] → `R9.ask` with `receipt_after_return`. |
| F3 | Undone $100 attempt Nov 1 (no confirmation number), live $100 attempt Nov 4 (C123), verified receipt naming C123 → `R9.ask`, `another_payment_email`, card attempts `[att-w]`. |
| F4 | Failure fitting an email payment on Oct and user entry `p-1` on Nov → `R6.several`, `which_payment_failed` card with `occurrences: [Oct]`, no `options`; proposal `candidates: []`, `owner` lists both cycles. |
| F5 | One interpretation with two `received` claims ($100, $40) → two proposals keyed `0:received`; recorded `R9.auto`, `R9.ask`; second replays as `R9.same_payment`. |
| F6 | Ended attempt, two reversed allocations (Oct reversed first, Nov later): swapping array order changes the recorded `occurrence` Nov → Oct; outcome stays `R6.already_ended`; combined view keeps the row on Nov in both orders. |

Baseline (testimony): clean worktree, typecheck passes, 26 engine suites / 417 tests pass. Nothing outside
`src/engine` imports the engine (nothing is available).

### Requirements and their authority (authoritative)

| Id | Requirement | Authority |
|---|---|---|
| R-P3 | Same email, rules and stored verdict always give the same result; every claim reproducible from inputs; replay uses the stored verdict. | `00-Overview.md` design principle 3 (verbatim in CLAUDE.md) |
| R-P4 | Evidence that changes a payment must carry a verified signature; weaker evidence never changes the bill alone. | principle 4 |
| R-P5 | When rules cannot decide, ask a one-tap question; never guess. | principle 5 |
| R-P7 | Asking beats being wrong; a false "paid" can cost a late fee. | principle 7 |
| R-FOLD | Fold each finding at its root with a regression test asserting the spec's requirement; re-ground a recurring defect class rather than re-patch; when a fold extends a rule to another path, carry over every condition the original path holds and test the extension's negative cases. | owner, 2026-12-06 |
| R-GATE | Gate passes when a cycle finds nothing above P3; that cycle's P3s become residuals with obligations in `context/CONTRACTS.md`; recurring class re-grounded. | D-008 (with D-004) |
| R-SCOPE | BillTap is read-only; host changes deferred as future obligations; independent implementation, prior BillTap code not inspected. | AUTHORITY.md mandate; D-003 |
| R-SPEC | Specific behavior requirements (DD-09, S-64, C6, card staleness, matching precedence) | not quoted in the source; sought by M05, M12, M14, M18, M21 |

### Suspected explanations (claims under test; see section 2)

### Proposed remedies (claims; see section 2)

### Must stay true

- Every existing engine test and the typecheck keep passing (baseline testimony).
- S-64 case e: a cycle with only a reversed allocation is not displaced (reviewer: matches the stated scenario) → M05.
- Cycle-9 rule: an identifier naming a live and an ended payment names the live one (testimony) → M12.
- Cycle 16/17 (A30, A31) rule: several possible payments ask rather than pick by order (testimony) → M12.
- Dismissed items, as claims to hold: `billAttempts` sorts by date then id and first match at `owner.ts:459-462` is
  deterministic (→ M20); cycle-17 cancellation date check (`rules.ts:101-103`) and entry ended check
  (`decide.ts:437-438`) (no mission: reviewer-confirmed consistent and test-covered; a fold touching them is caught by
  the existing `reviewCycle17` tests); `checkFacts` / `decodeDecisionInputs` key counts match the 13 context fields
  (→ M21); `records.ts` additions optional, `clear_closure`/`set_closure` delete `closedAsOf`, `MOVED_FIELDS` carries it
  (→ M02, M03).

### Acceptance cases

The source lists none beyond each finding's probe, plus the reviewer's test gaps:

| Case | Missions |
|---|---|
| F1 probe; test gap "displace with a successor where the cycle holds a reversed allocation of an ended payment plus a balance assertion; combined view after the move" | M01, M02, M03, M04, M05, M06 |
| F2 probe; test gap "reportedFailures with more than one fitting entry" | M10(b), M11, M12, M20, M21 |
| F3 probe; test gap "receipt with confirmation number of a live attempt while an undone attempt of equal amount is within 5 days" | M10(a), M12 |
| F4 probe; test gap "link-several correction spanning two cycles: card occurrences, options, proposal candidates" | M13, M14, M15 |
| F5 probe; test gap "event with two claims of one kind, if C6 allows it" | M16, M17, M18, M19 |
| F6 probe (both array orders; suspended-only live attempt) | M07, M08, M09, M04 |
| R-P3 determinism across the engine (recurring class) | M20, M21, M19, M07, M10 |
| R-FOLD "assert the spec's requirement" | M05, M12, M14, M18, M21, M09 |
| R-GATE (next cycle finds nothing above P3) | all; no separate mission |

### Outcomes and identities (step 2)

| Finding | What a final consumer observes | Identity |
|---|---|---|
| F1 | successor occurrence's settled / remaining → reminder suppression | the occurrence and its successor; the payment attempt |
| F2 | rule and card for a receipt (ignored vs asked) | the receipt's claim; the payment intent it is about |
| F3 | which attempt the card asks about vs attaches to | the payment attempt |
| F4 | which occurrences the card names, offers and acts on; staleness | the card instance; each occurrence it touches |
| F5 | recorded vs replayed rule; stored decision | each claim's decision |
| F6 | the decision's recorded occurrence; `correctionFacts`, `unclose` | the payment attempt → occurrence |

## 2. Claims under test

| Finding | Claim (explanation) | Missions |
|---|---|---|
| F1 | `displace.ts:60-61` collects only live allocations; move at `:63-69` reallocates those and moves fields via `move_cycle_state`, including `balanceAssertion` (`state.ts:27-30, 184-198`). | M01, M03 |
| F1 | An ended payment's row sits on the cycle of the allocation that last held it, a reversed allocation (`combine.ts:288-298, 321-325`); that row is never moved. | M01, M04, M07 |
| F1 | Balance arithmetic adds an ended payment back only from those rows (`combine.ts:151-156`). | M02 |
| F1 | Remedy: move every allocation placing a row on the cycle under the "last held" rule; or make row placement follow `replaces`. | not given to researchers; M03 documents `replaces` readers neutrally |
| F2 | `owner.ts:468-477` takes `.find()` over `reportedFailuresOf` (`:307-313`) with no sort and no several-match case; the chosen failure's date drives the relation. | M10, M11, M20 |
| F2 | `EngineState.reportedFailures` order is unspecified (`types.ts:61-67`). | M11, M21 |
| F2 | This is a missed member of the class A30/A31 settled. | M12, M20 |
| F2 | Remedy: several fitting → ask; or a fixed sort before matching. | not given |
| F3 | Step 0 (`owner.ts:423-433`) matches the undone payment on amount within 5 days when it has no conflicting number, and runs before the confirmation-number step (`:434-443`). | M10, M12 |
| F3 | Breaks the cycle-9 rule (`owner.ts:436`). | M12 |
| F3 | Remedy: skip step-0 amount match when the number names a live attempt; or run the number step first. | not given |
| F4 | Link-several result (`owner.ts:679-687`) feeds the reconcile card with `occurrences: [occ ?? res.occurrence]` (`decide.ts:607-613`); `decide.ts:524` gives `[]` for a single owner without `cycles`; several-bills path (`:672-690`) differs; review cards (`:616-621`) share the shape. | M13 |
| F4 | Card stamps revisions of each named cycle (`records.ts:154-155`), so a change to an unnamed cycle may not make the card stale; the answer acts on an unnamed cycle. | M14, M15 |
| F4 | Remedy: fill `occurrences`, `options`, `candidates` from `res.owner.options`. | not given |
| F5 | Key from event index and kind only (`decide.ts:79-83`); both units decided (`:118-123`); replay picks the first unit of that kind (`replay.ts:43`); the store may overwrite. | M16, M17, M19 |
| F5 | Remedy: per-claim key recorded for replay; or reject at the seam if C6 forbids. | not given; M18 asks what C6 allows |
| F6 | `relate.ts:94-98` uses the array's last element when nothing is live; `combine.ts:293-298` ranks by `reversedAt`/`mergedAt`, then id; ranking uses device-clock `reversedAt` (`decide.ts:325, 841`). | M07, M09 |
| F6 | On a live attempt whose only allocation is suspended, the wrong cycle would feed `correctionFacts` and `unclose`. | M07, M08 |
| F6 | Remedy: one shared rule, preferably clock-independent. | not given |
| Residual | Order and ID scheme S6 uses; whether C6 allows same-kind claims; how S6/S7 decide staleness. | M21, M18, M14 |

## 3. Strengths of guarantee the source leaves open

- **F1.** (a) The successor's combined view equals the predecessor's view just before the move, for every history; or
  (b) only that a succession never turns an owed occurrence into settled (no false "paid"); or (c) the predecessor's
  records stay where they are and every reader follows succession. (a) is the strongest and is what a regression test
  on the probe naturally asserts.
- **F2 / the recurring class.** (a) Every engine output is invariant under permutation of every supplied collection;
  or (b) only reported failures are; or (c) several fitting reported failures lead to an ask (R-P5/R-P7), with
  order-invariance as a consequence. The owner's "re-ground a recurring class" points at (a) for the whole engine; M20
  gives its population.
- **F3.** (a) A confirmation number naming a live attempt always outranks an amount/date match against an undone
  attempt; or (b) any conflict between the two asks, naming both; or (c) undone attempts never compete with a number
  match. Which one the cycle-9 rule already states is M12.
- **F4.** (a) A card names every occurrence any of its options can act on, and its staleness covers all of them; or
  (b) only that the answer can never act on an occurrence the card does not name. Staleness is S6/S7 territory and is
  unbuilt (testimony): built vs specified split in M14.
- **F5.** (a) Decision keys are unique per claim and replay rebuilds exactly the recorded unit; or (b) events with two
  claims of one kind are refused at the seam (only if C6 forbids them, M18); or (c) both.
- **F6.** (a) One rule decides an attempt's occurrence everywhere; (b) that rule is independent of array order; (c) it
  is independent of the device clock. These are separable; the review asks for (a), prefers (c).

## 4. Product questions for the human

None identified as needing the owner at this stage. Under the mandate, ordinary design gaps are resolved and recorded
by the designer. These become owner questions only if research shows the specs leave them open and the principles do
not settle them:

1. If several reported failures fit a receipt and the specs are silent: ask, or decide by a fixed rule? (Principles 5
   and 7 favor asking; recommend asking.)
2. If C6 permits two claims of one kind per interpretation, or is silent: must the engine accept such events, or may
   the module's seam refuse them? (Refusing an email the parser produced costs a detection; recommend accepting with
   per-claim identity unless C6 forbids.)
3. If the specs do not say what a succession carries for payments ended after a statement: is an occurrence's owed
   amount required to be preserved across a schedule change? (Principle 7 and the "false paid" cost favor preserving;
   recommend preserving.)

## 5. Mission types not used, and why

- **E · resource holders**: no finding involves a shared runtime resource, lock or connection; the engine is pure
  (testimony), and holders of stores are S6/S7, which are unbuilt.
- **F · container lifecycle** is used once (M06) for the succeeded occurrence; no finding acts on a whole store.
- **G · already-issued state** is folded into M16 for decision keys. `AUTHORITY.md` records no deployment and no
  existing users or data; nothing outside `src/engine` imports the engine, so issued state outside the repository is
  not shown to exist (reachable is not real).
