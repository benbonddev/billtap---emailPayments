---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: C12, a $0.00 balance on a cycle paid beyond its amount

Scope: the section "Delta for this gate" of `in/APPROACH.md`, against `/home/claude/ep-c12` at 9a63d7d. Everything below that section was taken as cleared.

## Proposal (verbatim summary)

Where a cycle's balance is exactly $0.00, `combineFacts` returns the smaller of two figures: the balance with its add-backs less later payments (07 step 5), and the cycle's known amount less every counted payment (07 step 4). The known amount is a statement's or the user's, otherwise BillTap's for a bill not marked as varying. The cycle's statement amount becomes the one given by the newest own statement above $0.00, in every reading order. That needs one optional date on `expected` and `minimumDue`, and an optional `figuresAsOf` on `apply_statement`. `EmailCycleFacts` and `EmailCycleView` gain a required `amountKind`.

## Inline Map

- `combine.ts:97` `combineFacts` holds the arithmetic. Step 5 (`:151-161`) reads only the current balance, never the amount. Step 4 (`:163`) and BillTap's side (`billtapSide`, `:237`) run only without a balance.
- `decide.ts:1032` `statementChanges` writes the amount, unless the statement is older than the balance (`:1052-1053`), and drops an older own statement whole (`:1048`, `:1058`). `:1093` keeps a dated $0.00 on an earlier cycle that payments settled (C10b).
- `decide.ts:1117` `pastDueChanges` stores a past-due figure as the cycle's one balance. A later $0.00 replaces it, and nothing else on the cycle records it. One older than the balance writes nothing (`:532-550`).
- `state.ts:144`, `:186` apply `apply_statement` and the DD-09 move.
- No candidate patch was available to this gate, so I built the rule from the approach's text in `/tmp/g231/src`. Beside it are the as-built engine and f91b06b's. Figures below are from my own runs; expected values are worked by hand from 07 steps 4 and 5.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | C10b's $0.00 makes a covered return owed; the rule fixes it | verified | $100 paid twice, $0.00 past due, first returned: as built $100 in both orders; with the rule $0 in both; f91b06b $0 in both |
| 2 | A statement's or the user's amount, or BillTap's for a fixed bill, is the cycle's **whole** obligation, so amount less counted payments never understates what is owed | **wrong** | A verified past-due figure can show more is owed. This is the spec's own case: 07:383, 07:545 (exercise 20), 05 CYC-41 and SYNC-35. See finding 1 |
| 3 | MN-04 governs every case the smaller figure changes | **wrong** | MN-04 (05:441) needs another payment to *cover* the bill. In finding 1 none does, and 03:161 with 07 step 5 states the amount owed |
| 4 | "One figure per case, the true one"; statement and user amounts carry no too-low risk (the limits name only BillTap's amount) | **wrong** | Finding 1 is too low with a correct $100 own statement and with a correct BillTap amount |
| 5 | The amount depends on the statement read first today, in the ways described | verified | `decide.ts:1048`, `:1052-1053`, `:1058` |
| 6 | The order over statements gives one amount and one minimum due in every order | verified (sampled) | 1,500 random histories, 24 orders each: 0 differences in amount, minimum due, their dates or the statement date |
| 7 | Remaining money differences by order are all as built | verified (sampled) | Same runs: 212 histories with the rule, 357 as built, none only with the rule; every one contains an own $0.00 |
| 8 | The 1432 tests pass; three tests and one helper need the new field | verified | 1432 of 1432 pass on my build. `tsc` rejects exactly `displace`, `reviewCycle5` and `reviewCycle10`; `fixturesB.ts` also changed |
| 9 | `applyChanges` alone applies `apply_statement`; `statementChanges` alone proposes it | verified | `state.ts:144`, `decide.ts:1040`; no other non-test use |
| 10 | `combineFacts` cannot see the bill, so `amountKind` must be passed | verified | `combine.ts:97`, `:270`, `:392`; `HostBill.amount.kind` is on the bill (`ports/host.ts`) |
| 11 | `unset` is matched as fixed | verified | 03:108, 07:343, 05 BND-21, `relate.ts` `matchAmount` |
| 12 | S6's writer and `cycleViews` will supply the dates and `amountKind` | unverified | S6 is unbuilt; correctly stated as an obligation |

## Verdict & Reasoning

**Incomplete.** The seam, the order over statements and the smaller-of-two shape fit the architecture. On biller-consistent histories where the amount really is the whole obligation, my build was right in all 3,553 runs. But the rule has no answer for a cycle the biller has shown to owe *more* than that amount. There it turns a figure that is right today into a false "paid".

### Finding 1 (blocking): a past-due figure above the amount is forgotten once a $0.00 replaces it

Start from 07's own example. The cycle is $100, with two accepted $50 payments. A verified statement of Nov 1 shows $20 past due, so the cycle reopens for $20. Then:

1. $20 is paid on Nov 3. The cycle owes $0.
2. The next statement, Nov 5, shows $0.00 past due.
3. The $20 payment is returned on Nov 8.

$20 is owed: $0.00 as of Nov 5, plus the $20 that failed after it (03:161, 07 step 5).

| Engine | Result |
|---|---|
| Before the repair (f91b06b), date order | $20 owed, Reopen |
| As built (9a63d7d), all 12 delivery orders | $20 owed |
| With this rule, all 12 delivery orders | **$0, paid**. In date order the return is `R6.failed.correct` ("the bill stays paid"). In 3 orders the later $0.00 also closes the cycle as settled per statement |

The rule computes $100 − ($50 + $50) = $0 and takes it as the smaller. The same happens on a varying bill whose own statement gave $100: $0 in all 60 orders, against $20 in all 60 as built. So this is not the stated limit about BillTap's amount being too low. The amount is right, and the cycle still owed more than it.

A smaller form: $100 paid late, $10 past due, $10 paid, $0.00, then the $100 returned. $100 is owed; the rule gives $90.

Across random histories in which every statement agrees with the biller's true balance:

| Histories | Runs | Rule: right / too low / too high | As built: right / too low / too high |
|---|---|---|---|
| No added charge | 3,553 | 3,553 / 0 / 0 | 3,078 / 0 / 475 |
| A $10 to $35 charge after the amount was set | 1,811 | 1,525 / **286** / 0 | 1,468 / 0 / 343 |

Of the 286, 88 read $0 with money owed. As built, none is too low.

Why it blocks:
- It breaks the governing requirement R1 (no false paid) and principle 7. It is worse than both the built engine and the one before the repair on a case the spec works through.
- The approach's truth checks (gate 228's cases and `sweepo.js`), as it describes them, include no past-due figure above $0.00. Its random histories do include one, but compare orders with each other, not with the true amount. All orders agree here, on the wrong figure.
- D-016 rests on the same premise ("its own known amount"). It names no such exception, and a ruling does not outrank 03:161 and 07 step 5.

### Finding 2 (not blocking alone; same premise): an own statement that restates what is left

Own statement $100; $60 paid; a newer own statement says $40; $40 paid; $0.00 past due; the $40 returned. If the $40 was the remainder, $40 is owed. The rule gives $0 (newest amount $40, less $60). As built gives $40; f91b06b gives $0. The engine already misreads this cycle as paid when the $40 statement arrives, so the root is older, but the rule removes the one step that recovers it. The limits do not mention it.

### What holds

The order over statements, the optional dates, the late closure's change to a balance, the required field and the choice of `combineFacts` are sound. I found no boundary crossing. Alternatives (a), (b), (d), (e) and (f) lose for the reasons given.

## Missing Elements (verdict d only)

1. **What a $0.00 balance owes when a verified past-due figure showed the cycle owing more than its amount less the payments that stood.** The rule must say when the known amount stops being the whole obligation.
   - The evidence is not available where the rule reads: the $0.00 replaces the past-due figure, and one read after the $0.00 writes nothing. `combineFacts` therefore cannot tell this cycle from a truly overpaid one.
   - So the approach must reopen its claim that the two dates are the only stored change, and its rejection of alternative (c), or show another source for the fact in every reading order.
   - If it is to be accepted as a limit instead, that is a decision to accept a new false "paid". It must be stated as such and put to whoever owns D-016.
2. **Proof against the true amount with past-due figures above $0.00.** At least: the 07 example above, on a fixed bill and on a varying bill with its own statement, in every delivery order ($20 owed); the late-charge form ($100 owed); and the overpaid case still at $0.
3. **Finding 2 stated**, as a limit or as covered by the answer to 1.

## Resolution Record

(empty)

## Notes on this gate

- `gate_round: 2` is the skill's highest value; the dispatch counts this as re-gate 14 of 16.
- Not checked: the DD-09 move of a dated figure by a run (read only), replay of stored decisions under the rule, and the approach's own sweep files, which are withheld.
- Reproduction: `/tmp/g231`, `npx jest src/a.test.ts src/b.test.ts src/c.test.ts`. The truth sweep in `c.test.ts` is now marked `skip`; remove that to rerun it. My build may differ from the designer's in detail, but finding 1 follows from the stated formula alone.
