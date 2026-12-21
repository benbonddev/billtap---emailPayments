# C18 repair 4 adjudication 1

**Verdict: the design is wrong.**

The handoff requires an August write and also preserves an exact August no-change assertion. The developer's finding identifies that unresolved preservation conflict. The defect is in the design's obligations; C10b already determines the execution path.

## Exact preservation promise

`08_HANDOFF.md:109–110` requires the existing suite to remain green unless the owning slice names a test it changes and why. `08_HANDOFF.md:268` says the amendment preserves every previously specified assertion except the explicitly replaced no-meaning fallback expectations. Slice 4's Preserve section names S-14 (`08_HANDOFF.md:1074–1078`) without naming an exception to its August assertion.

S-14 specifies more than September's resulting closure or unchanged totals. Its expected proposal contains three changes, and it explicitly asserts “no change to `bill-A@2026-08-07`” (`scenarios/S-14.md:9–12`; repeated as “August untouched” at line 20). The pinned engine test enforces exactly the three change kinds (`src/engine/__tests__/decideStatements.test.ts:85–100`); `expectChangeKinds` compares the complete multiset, not a subset (`src/engine/__tests__/fixturesA.ts:378–384`). Adding a fourth change violates this preserved assertion even if the visible amounts remain equal.

## C10b already admits August

The synthetic inputs put August's counted 10000 payment on August 5, its due date on August 7, and the qualifying dated-zero statement on October 1. August has no CycleState; only September and October do (`scenarios/S-14.inputs.md:11–24`). The named statement qualification and owner are also explicitly worked in `scenarios/S-14.md:4–7`.

C10b's new evidence-only path requires an earlier payment-settled occurrence with a counted payment, no canceled/closed/redacted state, and newer dated evidence where a balance basis exists. It explicitly emits only `set_balance_assertion(0,date)` and intentionally changes the recorded balance basis (`08_HANDOFF.md:754–788`). August satisfies those conditions. No existing-CycleState requirement or maximum age for its counted payment appears in this contract. C10a's 35-day correction endpoint is a separate, correction-only matching contract (`08_HANDOFF.md:717–748`); it supplies no retention cutoff here.

At `2c14f48eaf09eae9b39b6f4dfc52393a62337a0d`, `statementChanges` implements that admission directly, including optional CycleState exclusions and the counted-payment test (`src/engine/decide.ts:1041–1063`). An absent CycleState does not prevent applying the assertion: `cycleStateOrNew` creates state from a known host occurrence, and `set_balance_assertion` stores its amount and date (`src/engine/state.ts:33–46,74–81,154–157`). Thus C10b already decides the added August assertion; omitting it through an invented state or age gate would change the design.

## Amounts and state are different observations

With no return, the retained zero still yields August remaining 0, counted spending 10000, and settled true. The combined arithmetic retains counted payments in totals and reads the assertion as the balance basis (`src/engine/combine.ts:132–179`). September's closure and October's expected 10000 remain the specified outcomes. These numerical results do not establish August being untouched: applying the added change creates its CycleState and records a 0 balance as of October 1, changing its basis to `balance`. C10b expressly intends that state change so later corrections can consume the retained evidence.

I verified the engine paths against the pinned commit and ran the unchanged synthetic S-14 test:

`node_modules/.bin/jest src/engine/__tests__/decideStatements.test.ts --runInBand --no-cache -t S-14`

It fails at `decideStatements.test.ts:92` with the extra `set_balance_assertion`; 1 test failed and 11 were skipped. This confirms the exact preservation failure. It does not demonstrate an incorrect remaining amount, spending total, closure, or new payment.

The execution contract is explicit, but the handoff supplies no exception reconciling that required state write with the preserved S-14 no-change assertion. Resolving that contradiction belongs in the design. This adjudication selects no new retention limit, eligibility gate, scenario revision, or implementation rule.
