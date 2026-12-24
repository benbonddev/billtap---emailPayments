---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: a $0.00 balance on a cycle paid beyond its amount (C12 delta)

## Proposal (verbatim summary)

In `combineFacts`, a balance of exactly $0.00 gives the smaller of two figures: the balance with its add-backs less later payments, and what the cycle would owe with no balance figure. The second is used only where the cycle's amount is known: an expected amount above $0.00, else BillTap's amount on a bill not marked as varying. The own cycle's $0.00 closure test runs on a state that already holds that statement's `apply_statement`. `EmailCycleFacts` and `EmailCycleView` gain a required `amountKind`.

Only the section "Delta for this gate" is judged. The rest was read as context.

## Inline Map

Inline, unreviewed. Source: `/home/claude/ep-c12` at 9a63d7d. Paths are under `src/engine/` unless given in full.

- `combineFacts` (`combine.ts:97-182`) is the one place that works out what a cycle owes. A balance (`:150-161`) takes precedence over an expected amount (`:162-165`), and that over BillTap's side (`:166-170`).
- Coverage of a correction (`decide.ts:517-518`), closed or open (`:501-505`), the statement closure test (`:1016-1031`) and receipt matching (`relate.ts:239-251`) all read it. A change there reaches all of them.
- A cycle's expected amount comes from its own statement (`decide.ts:1053-1057`, `state.ts:144-153`). It is written only when that statement is **not older than any balance the cycle already rests on** (`staleBalance`, `decide.ts:1052`; `balanceRestsOn`, `:468-484`).
- C10b writes a dated zero on an earlier, payment-settled cycle (`decide.ts:1092-1100`).
- `amount.kind` belongs to the bill, not the occurrence (`src/ports/host.ts:34-40`).

## How it was tested

Four disposable copies under `/tmp`: the source as built; the delta's rule applied to it; that rule with one more condition (see Missing Elements, 1); and `src/` at f91b06b, before the repair. Probes use a $100 cycle due Oct 15 and a verified November statement dated Oct 20 showing $0.00 past due. Payments were seeded as recorded, and all reading orders of the emails were run. Expected figures are worked from 07 steps 4 and 5, not from the code.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | C10b's zero hides an overpayment, and one return then owes $100 on a bill another payment covers | verified | As built: 10000 owed in both orders. At f91b06b: 0 in both |
| 2 | MN-04 and 03's Correct row govern this case | verified | 05:441; 03:48; 03:68; D-016 |
| 3 | The rule fixes the example, and two returns owe $100, not $200 | verified | Rule applied: 0 in both orders for one return, 10000 in all 6 orders for two |
| 4 | The own cycle's closure test must see the statement's own write | verified | `decide.ts:1076` passes the state from before `apply_statement`. With the delta's change, 240 own-cycle cases (half with an earlier own statement) gave one figure per case in every order |
| 5 | An earlier cycle's closure test needs nothing | verified | The later statement writes no expected amount there (`decide.ts:1086-1115`) |
| 6 | Every built test passes unchanged | verified | Rule applied: 35 suites, 1,432 tests pass |
| 7 | A required `amountKind` stops a view built without it from compiling | verified | `npm run typecheck` fails at `combineCycle`'s call until `EmailCycleView` has the field |
| 8 | `unset` is matched as fixed | verified | 03:108; 07:343; `relate.ts:243` |
| 9 | "The order differences it lists are older" | **wrong** as a statement about this change | The rule adds a new one: Missing Elements, 1 |
| 10 | The cycle's own statement amount is available to the rule whenever that statement has been read | **wrong** | `decide.ts:1052-1057` drops it when the later zero was read first |
| 11 | Every expected amount above $0.00 is a *known* amount | **wrong** for `assumed_from_range` under D-016's wording | Missing Elements, 2 |
| 12 | The "Limits, stated" list is complete | **wrong** | Missing Elements, 2, and Note 1 |
| 13 | The 19,192-run and 38,464-run histories | unverified | Not rerun. The delta does not say that the cycle's own statement was among the emails reordered |

## Verdict & Reasoning

**(d) incomplete.** The direction is right, and the rule is in the right place. It is the smallest change that meets MN-04: one function, two figures it already computes, no stored field. The rejected alternatives lose for sound reasons.

It cannot be cleared because it makes the balance branch depend on a second input, the expected amount, without checking when that input is recorded. While a balance ignored the expected amount, dropping a late statement's amount was harmless. Under the new rule the same emails leave different money by reading order. That breaks R2 (03:21), which the delta lists as required behavior.

## Missing Elements (verdict d only)

### 1. The cycle's own statement, read after the later $0.00 (blocking)

October's statement says $100 and is dated Sep 25. Two $100 payments are recorded, Oct 5 and Oct 12. November's statement of Oct 20 shows $0.00 past due. The first payment is returned Oct 25.

| Bill | As built, 6 orders | Rule applied, October's statement read before the zero (3 orders) | Rule applied, read after it (3 orders) | True |
|---|---|---|---|---|
| varies, any estimate | 10000 | 0 | **10000** | 0 |
| fixed, BillTap 12000 | 10000 | 0 | **2000** | 0 |
| fixed, BillTap 10000 | 10000 | 0 | 0 | 0 |

The difference can also hide money owed. BillTap has 8000, October's statement says $150, payments of $100 and $50 are recorded, and the $100 is returned. The cycle owes 10000 when October's statement is read before the zero and **3000** when it is read after. As built it owes 10000 in all six orders.

A small sweep covered 120 earlier-cycle cases with an own statement of $100: three amount kinds, four BillTap amounts, ten payment and return patterns. The rule leaves 58 cases order-dependent, against 3 as built. The 3 are all `owedCents` 0.

*Cause.* `staleBalance` refuses the older statement's expected amount because the cycle already rests on the Oct 20 zero. That is right for the balance, but it also discards the cycle's amount, which this rule now needs.

*What the approach must add.* State what happens to the cycle's own statement amount when the statement is older than the cycle's balance but no newer statement of its own has been read. The aligned answer is to keep the amount as the cycle's amount and leave the balance, any closure and any hold alone.

I tried this as one extra condition where `change.expected` is set: a dated, positive amount that is not older than the cycle's own stored statement. All 120 cases then give the true figure in every order, and the engine tests still pass. That is an observation that the gap can be closed inside this approach, not a proof. The approach should also:
- check who else reads the expected amount on such a cycle, including `owedCents` in the combined view and the displacement test at `displace.ts:47`;
- add the own statement to the emails its random histories reorder;
- correct the sentence that says the order differences are older.

### 2. `assumed_from_range` is treated as a known amount (must be settled in the text)

The delta's item 1 counts "the usual range set as the whole bill" as known. D-016 names a statement's amount, the user's, and BillTap's for a bill not marked as varying, and says that where the amount "is only an estimate" the balance stands. The stored basis is `assumed_from_range`, separate from `user` (`src/records/records.ts:192-194`).

It changes money. On a varying bill whose settled amount of 8000 was assumed from the first payment, the user also records 2000, and the zero follows. The 2000 is then returned. The rule reads **settled, $0 owed**, in both orders; as built it owes 2000. If the 8000 is returned instead, the rule owes 6000 and the engine as built 8000.

The stated limit for varying bills, "Too much, never too little", covers only bills with no expected amount, so this false "paid" is not disclosed. Either choice can be defended: 07 step 4 and 03:18 accept the assumed amount as the cycle's obligation, while D-016's wording and principle 7 point to the balance. The approach must pick one, make the rule and D-016 agree, and state the limit if the assumed amount stays.

## Notes, not blocking

1. The limit on a low BillTap amount mentions only cycles paid twice. One payment is affected too: $100 paid on a bill BillTap has at $80, then returned, owes 8000 under the rule and 10000 as built.
2. `amountKind` puts a BillTap fact into the view of what email adds. Required is the right choice. The S6 obligation should say that it comes from the same host read as the occurrence passed to `combineCycle`, and the list of `EmailCycleView` additions (`08_HANDOFF.md:765`) needs the field.

## Resolution Record

