---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: a $0.00 balance on a cycle paid beyond its amount (C12), scoped re-gate

`gate_round: 2` is the skill's value for a re-gate; the caller counts this one as 13 of 16. Only "Delta for this gate" is judged.

## Proposal (verbatim summary)

Where a cycle's balance is exactly $0.00, `combineFacts` gives the smaller of 07 step 5 and the cycle's known amount less the counted payments. The known amount is an expected amount above $0.00 from a statement or the user, else BillTap's amount on a bill not marked as varying, else none. A cycle's own statement, read after a newer balance, now also writes its expected amount and minimum due. A closure that rested on a lower amount becomes its $0.00 balance. `EmailCycleFacts` and `EmailCycleView` gain a required `amountKind`.

## Inline Map

Application root `/home/claude/ep-c12` at 9a63d7d. Self-grounded; the designer's evidence folder is withheld and was not opened.

- `combine.ts:151` works out step 5. Every reader of what a cycle owes goes through `combineFacts`; BillTap's reader enters by `combineCycle` (`combine.ts:269`).
- `decide.ts:1048` marks an own statement older than the cycle's stored own statement date. `decide.ts:1058` then writes nothing from it.
- `decide.ts:1052-1057` drops the amount of an own statement older than the cycle's balance. This is the line the delta changes.
- `state.ts:144-149`: `apply_statement` always writes the date, writes the amount only if it was given, and deletes the user's settled amount when it does.
- `records.ts`, `CycleState`: `expected` has no date of its own. The only own-statement date is `statementDate`.

**How it was run.** I built the delta from its text in a disposable copy (`/tmp/g228`), beside the source as built. Every order of each set of emails was decided by both. Payments were seeded as stored, so receipt placement adds no noise. The 1,105 engine tests pass on my build. This is my build of the text, not the designer's `candidate-c12.patch`.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | C10b's $0.00 on a payment-settled cycle makes a covered return owed | verified | `decide.ts:1093`; $100 bill, two $100 payments, one returned: 10000 in both orders as built |
| 2 | The minimum rule repairs that for `fixed` and `unset` | verified | Same history: 0 in both orders; both returned: 10000 in all 6 |
| 3 | A varying bill with no known amount still owes the return, as built | verified | 10000 in both orders, before and after |
| 4 | An own statement older than the balance loses its amount today | verified | `decide.ts:1052-1057` |
| 5 | The closure test runs before the statement's own write | verified | `decide.ts:1016-1023`, `:1058` |
| 6 | A closure can become its balance by an existing change | verified | `decide.ts:486`, `:761` |
| 7 | **"The cycle's amount is what its newest own statement says, whenever that statement is read"; "the amount is the same in every order"** | **wrong** | A newer own statement that gives no usable amount still writes its date, and that date bars the older statement's amount: `decide.ts:1048`, `:1058`; `state.ts:144-149`. Case A below |
| 8 | **The order differences the rule's earlier forms added are all closed** | **wrong** | Case A: one figure in all 24 orders as built, two under the delta |
| 9 | The trust in a low BillTap amount applies only "with no expected amount above $0.00" | **wrong in one order** | Case A: a statement gave $100, and the cycle still falls to BillTap's $80 |
| 10 | The other readers of the amount read what they read when the statement comes first | **wrong** in the same case | `owedCents` is 10000 or 8000 by order. Older than the delta for this reader |
| 11 | A required field stops a view being built without it | verified | `tsc` fails on every hand-built view: three tests and the `toView` helper in `fixturesB.ts:136` |
| 12 | `amountKind` comes "from the same host read as the occurrence" | unverified | `cycleViews(keys)` takes keys only, and 07 has BillTap's reader supply the occurrence. See Notes |
| 13 | The designer's sweep counts | unverified | Evidence withheld. My sweep agrees where every own statement gives an amount: no new order difference |

## Verdict & Reasoning

**(d) incomplete.** The direction fits. The rule sits in the one function that works out what a cycle owes, needs no new record, and repairs the MN-04 defect for `fixed` and `unset` bills. What is missing is the case where the newest own statement gives a date and no usable amount. The delta rests its order guarantee on the stored amount, and in that case the stored amount depends on reading order.

**This input is ordinary.** 02:107 says a captured binding's "statements only open windows" until its label is confirmed. 03:75 says the same of a statement read under an old stamp. S3 notes, "Expected amount", say it of any amount that is generic, disagrees with the plain text, or sits on an uncertain cycle. A bill email followed by a reminder in another layout is enough.

**Case A, a false "paid" in one order.** `fixed` or `unset` bill, BillTap has $80. Payments of $100 (Apr 28) and $80 (May 6) are stored. Own statement S1, Apr 20, $100. Own statement S2, Apr 25, no usable amount. Next statement, May 20, $0.00 past due. The $100 is returned May 22. S1 states the amount, so $20 is owed.

| Order | As built | Under the delta |
|---|---|---|
| S1, S2, next, return | 10000 | 2000, open |
| S2, S1, next, return | 10000 | **0, settled** |
| All 24 orders | 10000 in 24 | 2000 in 12, 0 in 12 |

The delta replaces one figure that is too high with two figures, one of them a false "paid". Principle 7 ranks that as the worse error.

**Case B, MN-04 by reading order.** A bill that varies, two $100 payments, the same S1, S2 and next statement, one $100 returned. As built: 10000 in 24 orders. Under the delta: 0 in 12, 10000 in 12. The bill reopens for a covered payment only when S2 is read first.

**It is the only new source my sweep found.** Three seeds of 6,000 to 8,000 random draws were run: 1 to 3 payments, 1 or 2 returns, up to two own statements on different dates, an own $0.00, a next $0.00 and minimum-due targets. By seed, 40, 48 and 49 histories had one figure as built and more than one under the delta. Every one of the 137 held an own statement with no usable amount. None did where every own statement gave one.

**Why it blocks.** The Required behavior names 03:21. The stored amount's dependence on order is older than this delta: with no $0.00 balance, one $50 payment on Case B's bill already leaves 5000 or 3000. But as built, a $0.00 balance did not read that amount, and the delta makes it do so. It also states the opposite as a guarantee, so neither the limits nor the proof covers it.

## Missing Elements (verdict d only)

1. **What a cycle's amount is when a newer own statement gives a date and no usable amount.** The delta must state one rule that gives the same amount in every order, or state the limit.
   - It must hold for three own statements too. Filling the amount only when none is stored is not enough: with statements of $90, $100 and none, dated in that order, the older two still depend on which is read first.
   - The stored cycle has no date for its amount. A full rule therefore needs either that date, which reopens "no stored shape", or a different meaning for a newer statement with no amount.
   - If it is accepted as a limit, three statements must be corrected: "the amount is the same in every order", "closed above", and the first limit's "with no expected amount above $0.00". The limit must name the false "paid" of Case A. D-016 says the same thing as assumption 7 and would need the same correction.
   - `minimumDue` is written by the same change under the same bar, so the rule must cover it.
2. **Proof for it.** Own statements with no amount, a generic amount and a stale stamp, in every order, on `fixed`, `unset` and `varies`, with BillTap's amount right and wrong. Cases A and B are the smallest.

## Notes, not blocking

- **Two own statements of one date with different amounts.** The last one read wins (`decide.ts:1048` uses `<`). On a varying bill with S1 at $100 and $120, both Apr 20: 10000 in 24 orders as built; 2000 in 12 and 0 in 12 under the delta. The rule in element 1 should say which wins, or list it.
- **The user's whole-bill amount.** The late write deletes it (`state.ts:149`), even when the statement predates the user's answer. User's amount $80, two $80 payments, one returned, own $100 statement read at any point: 2000 owed. 03:108 lets "a later verified statement" replace it, and today's code does so where there is no balance. It errs toward owing. The delta should say it is intended.
- **The seam.** The occurrence and the view can come from two reads: BillTap's reader supplies the first, `cycleViews` the second. If the user edits the amount kind between them, the kind and `owedCents` can disagree until the next read. The B3 obligation should name who guarantees one read.
- **Test count.** Three tests and one shared helper need the field, not three tests.

## Resolution Record

EMPTY
