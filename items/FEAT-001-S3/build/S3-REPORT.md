# S3 work report: engine I, ownership, outcomes and money

Builds `items/FEAT-001/design/08_HANDOFF.md` slice S3 (DESIGN.md revision 17), authorized under the standing
mandate (`authorized_by: AUTHORITY.md` on FEAT-001's design gate; not the owner's review of the design). Implementer:
the build session (implement-slices-fable as the main agent, on Opus, the `developer` model; judge independence of its
Opus reviewers: same-model). Three build sessions: the first built the slice and folded review cycles 1 to 5; after a
planned handoff mid-slice, a successor session folded cycles 6 to 12 and handed off again, mid-slice; a second
successor ran cycle 13 onward.

## Changed or created

- `src/engine/types.ts` — C4's engine types: `DecideInput`, `EngineState` (with the optional `reportedFailures`),
  `ClaimView`, `Change`, `CardSpec`, `Effect`, `DecisionProposal`, `DecisionInputs` and `DecisionContext`.
- `src/engine/facts.ts` — the role-typed `OutcomeFacts` and every dimension's domain; `checkFacts`.
- `src/engine/rules.ts` — `OUTCOME_RULES`: 03's outcome table as 43 ordered rules, first match decides.
- `src/engine/owner.ts` — owner resolution and the relation rules: which bill, cycle or known payment each claim is
  about (re-grounded as one set of known payments, A21).
- `src/engine/relate.ts` — signer acceptance, the suffix rule, windows, watch periods, a statement's date, the
  same-payment tests and amount matching.
- `src/engine/decide.ts` — `decide`: facts, the rule, and each proposal's changes, cards and effects.
- `src/engine/combine.ts` — 07's combined view (`combineCycle`, `combineFacts`, `cycleFacts`, `emailHeldByBilltap`).
- `src/engine/state.ts` — `applyChanges` and provisional IDs.
- `src/engine/displace.ts` — DD-09 displacement proposals and cycle moves.
- `src/engine/replay.ts` — `replay` and `decodeDecisionInputs`.
- `src/engine/index.ts` — the engine's public exports.
- `src/records/records.ts` — `CycleState.statementDate` and `CycleState.closedAsOf` (optional; additions to C2).
- Tests under `src/engine/__tests__/`: the outcome-table enumerator and its independent 03 oracle
  (`outcomeTable.test.ts`, `oracle.ts`), the scenario tests (`decide*.test.ts`, `combined.test.ts`,
  `matching.test.ts`, `displace.test.ts`, fixtures `fixturesA.ts`, `fixturesB.ts`), and one regression file per review
  cycle (`reviewCycle1.test.ts` to `reviewCycle13.test.ts` and on).

## Ship criterion

`npm test -- src/engine && npm run typecheck && npm run check` exits 0, including the outcome-table enumerator with
zero combinations whose first-match outcome violates the 03 oracle without a recorded decision, and the replay test:
met (707 tests in the repository pass at the cycle 12 fold; the replay check runs after every engine test).

## Design choices

Settled before the scenarios gate in `build/S3-DESIGN-NOTES.md` (sections 0 to 10) and amended while building and
reviewing (A1 to A28); ruling D-009 records them. The amendments from review re-grounded one recurring defect class,
how claims relate to known payments and dates, four times rather than patching it: the cycle a receipt belongs to
(A16), one rule for "a claim is about a payment already known" (A18), one rule for a statement's date (A20 (1)), a
full pass over the relation rules giving every test one set of known payments (A21), completed in A22, and the record
model under it, one transfer as one attempt whose state follows its latest claim (A23). A second class, statement evidence read out of date order (A24 to A26), was
re-grounded as one rule for what a cycle's balance rests on (A27, A28), and a third, a receipt path
missing a new receipt's checks, as one test for every receipt counted on a cycle (A28).

## Deviations

- **Test authoring was delegated.** The scenario tests and the independent outcome oracle were written by fresh Opus
  workers from the settled scenarios and 03's text (figures from the settled scenarios only; they could not change
  implementation code). implement-slices-fable says the main agent writes every test; the implementation and every
  review-cycle regression test are the build sessions' own. Recorded under "Not performed" and in ruling D-009.
- **A planned handoff mid-slice.** The first build session's context grew long before the review loop converged; it
  committed every step and handed off with cycle 6 saved unfolded. The successor checked each cycle 6 finding against
  the earlier dispositions before folding it.
- **Additions to C4 the handoff does not name:** `EngineState.reportedFailures` (A21), `DecideInput.observation.sentAt`
  and `PaymentAttempt.noticeSentAt` (A22), and the `reschedule_attempt` change (A23), each so that arrival order never
  decides what happened to the money and one transfer stays one attempt (03); S6 supplies and maps them.

## Not performed

- The implement skill's "main agent writes every test itself": the scenario tests and the oracle were written by
  delegated workers, as above.
- The skill's two-cycle review limit for a keystone slice: D-004 raised it by eight and D-008 by seventeen more for S3; the review ran the cycles
  recorded in `build/S3-REVIEW.md`.
