---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: a $0.00 balance on a cycle paid beyond its amount (C12, "Delta for this gate")

Judged: the delta section only, against `/home/claude/ep-c12` at 9a63d7d. Everything below it was taken as cleared.

## Proposal (verbatim summary)

Where a cycle's balance is exactly $0.00 and its own amount is known, `combineFacts` returns the smaller of (a) the $0.00 worked forward by 07 step 5 and (b) the larger of the amount less the counted payments and each past-due figure the biller showed, worked forward from its own date. The cycle's statement amount becomes the one given by its newest own statement above $0.00, in any reading order. Every qualifying past-due notice writes its figure to a new set, `CycleState.shownOwed`, by a new change, `note_owed`. A paid cycle that a notice or a statement makes owe raises a card or a high alert.

## Inline Map

Inline, unreviewed. Paths are under `/home/claude/ep-c12/src` unless stated.

- **One arithmetic.** `combineFacts` (`engine/combine.ts:97`) serves the engine and S6's `combineCycle`. Its balance branch (`:150`) reads the assertion, its add-backs and later payments, and ignores the expected amount and the bill's kind.
- **Statement writes.** `statementChanges` (`engine/decide.ts:1030-1115`) is the only producer of `apply_statement`; `applyChanges` (`engine/state.ts`) is the only thing that applies it.
- **Past-due decisions.** `pastDueFacts` (`decide.ts:532-557`) sets `contradicts`. `R6.past_due.reopen` needs a closed cycle and `contradicts`; `R6.open.alert` needs an open cycle and `contradicts` (`engine/rules.ts:140`); everything else is `R6.not_contradicted`, Ignore (`rules.ts:146`).
- **Governing text.** 03:52, any of these claims on an open cycle: Alert. 03's Ignore row (03:71), a past-due statement that contradicts no payment: "No bill change". 03:161, the balance rules. 05 MN-04. D-014 and D-016.
- **Revisions.** Any `CycleState` field outside a short list raises the cycle's revision (`store/effects.ts:35-43, 124-128`). The finalizer then marks open question cards on the cycle stale and makes no replacement itself (08_HANDOFF:315-326).

How it was tested: I built the delta from its text in a disposable copy and ran it beside 9a63d7d and f91b06b. The designer's patch was not read.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, a $0.00 kept on an overpaid cycle makes one return owe the whole payment | verified | $100 bill, two $100 payments, $0.00, one returned: $100 at 9a63d7d; $0 with the delta |
| 2 | The amount depends on reading order today, by the three routes named | verified | `decide.ts:1048, 1052-1058`. Of 210 sets of statements and notices read in every order, the amount depended on order in 163 as built |
| 3 | The proposed order gives one amount and one minimum due in every order | verified | Same 210 sets, with an undated statement, ties and an own $0.00: 0 for the amount, 0 for the minimum, 0 for the set of figures |
| 4 | 1,432 tests exist; S-28 is the only expected value that changes; three tests and one helper need the new required fields | verified | 1,432 pass at 9a63d7d. With the delta, the engine and record suites fail only on S-28 and on hand-built facts; the type check names three tests, and `fixturesB.toView` is the helper |
| 5 | Replay holds with no version change | verified | 41,440 decisions replayed after a JSON round trip, with the same rule, changes and effects |
| 6 | In date order, money matches the biller's true balance wherever the charge was shown | verified | About 45,000 truthful histories in date order: no wrong figure where there was no charge or it was shown |
| 7 | The delta adds no false "paid" where the charge was shown | verified | Date and random orders: every low figure in that class is also low as built. See 9 |
| 8 | No $0.00 statement or notice takes a **paid** cycle to owing in silence | verified | 0 cases in over 150,000 runs |
| 9 | "Every figure counts, whatever its date, before or after the $0.00 balance" | **wrong** | Missing element 2: a figure newer than the $0.00 is capped by it |
| 10 | "An ignored notice writes its figure and changes nothing the user sees" | **wrong** | Missing element 1: on a cycle that already owes, it raises the amount owed |
| 11 | A figure that is too low is always "a charge no notice showed" | **wrong** | Same case as 9; the designer's sample did not contain it |
| 12 | X55 and X56 are older and harmless to this rule | unverified | The delta names them without saying what they are, and their records are withheld. Element 2 may be one of them |
| 13 | S6's `cycleViews` will fill `amountKind` and `shownOwed` from the same read | unverified, not load-bearing here | S6 is unbuilt; the required fields make an omission a compile error |

## Verdict & Reasoning

**(d) incomplete.** The direction is right, and it is the smallest one that fits. The arithmetic stays in the one function that owns it, the amount becomes a true maximum over a set, and MN-04 holds. Alternatives (a) to (i) are fairly rejected. I found no new false "paid" where the biller had shown the charge.

Two sentences of the rule are untrue in the engine it describes. Both concern the new stored figures, and both are narrow to close.

## Missing Elements

### 1. The outcome of a notice that raises what an already-owing cycle owes

The delta gives a notice an outcome only when the cycle reads as **paid**. On a cycle that already owes, an older notice stays Ignore, yet its figure now changes the money.

The delta's own 07:383 example, with one more return (cycle due Apr 28):

| Read | Event | Owed, 9a63d7d | Owed, delta |
| --- | --- | --- | --- |
| 1 | Own statement $100; $50 paid Apr 13, $50 paid Apr 20, $20 paid May 3 | $0 | $0 |
| 2 | $0.00 past due, May 11 | $0 | $0 |
| 3 | The $20 returned May 15 | $20 | $0, "stays paid" |
| 4 | One $50 returned May 16 | $70 | $50, Reopen |
| 5 | The May 1 notice of $20 past due, read last | $70 | **$70: Ignore, `R6.not_contradicted`, no card, no effect** |

- $70 is the right figure. The outcome is wrong. The user was told $50, and the record says the email that made it $70 changed nothing.
- This breaks 03's Ignore row ("No bill change"), 03:52 (Alert on an open cycle) and principle 3 (each change names its evidence).
- **The delta introduces it.** It happens in 1,920 of the 10,080 valid reading orders of these emails, against 0 at 9a63d7d and 0 at f91b06b. At f91b06b the same last step was `R6.open.alert`.
- The write also raises the cycle's revision, so an open question on that cycle goes stale. The delta mentions the revision but not that effect.

**What the design must say:** which outcome such a notice has. 03:52 already points to Alert, so the smallest answer is that `contradicts` is also true when the figure raises what an owing cycle owes. It must also correct the "changes nothing the user sees" line, and state the card effect for notices that remain Ignore.

### 2. A figure newer than the $0.00 balance

The outer `min` lets an older $0.00 cap a newer figure. When a payment covering the notice is read before the notice, the notice moves no balance, and the later return is lost.

$100 paid Apr 20; $0.00 on May 2; notice of $30 past due on May 8; $30 paid May 10; the $30 returned May 14. True amount owed: $30.

| Reading order | Owed with the delta | What the user is told |
| --- | --- | --- |
| By date | $30 | Reopened |
| The May 10 receipt before the May 8 notice, then the return | **$0** | `payment_corrected`: the bill stays paid |

- $0 in 120 of 360 valid orders, and $30 in the other 240. This is a false "paid" by reading order (03:21, principle 7).
- **The delta does not introduce it.** 9a63d7d and f91b06b give the same 120 orders. It still belongs here: the delta stores this very figure, says it counts "before or after the $0.00 balance", and then discards it. 03:161 has the newer statement replace the older one, not the reverse.
- The limits do not list it, and the truth check reports that every low figure is a charge no notice showed.

**What the design must say:** how a figure dated after the $0.00 is read. A trial that let the newest later figure stand as the balance gave $30 in all 360 orders and left every other sampled result right. If the case is instead left to an existing ticket, the design must say so, state it as a limit, and correct the "before or after" sentence. D-016's one-line formula has the same cap and must match.

The wider form, with no $0.00 balance at all, is outside this delta: the same reading order also loses the return there, before and after it.

### Notes, not blocking

- **A limit is worded too narrowly.** It says a hidden charge was hidden by an extra payment. A fee paid promptly and never shown does the same: $100 paid, a $30 fee paid, $0.00, the $30 returned gives $0, against $30 as built and $0 before the repair.
- **A settling mark is a limit too.** With no statement amount, $60 marked in BillTap with its default "settled" intent, then a $40 email payment, $0.00, and the $40 returned gives $0, against $40 as built and $0 before the repair. DD-45's table supports it and the rule mentions it in passing. DD-38 and D-016's wording ("amount less the payments that stand") read the other way, so the limits should state it.
- **Data controls.** `shownOwed` holds email amounts and dates. 04's table keeps statement balances through Disconnect and removes them on Delete email data. The obligations given to S6 and FEAT-002 should name the new set.
- **X55 and X56** should be described in a line each, so a reader can tell what remains.

## Confidence

High on both elements: each reproduces from the inputs above, at three revisions, and follows from the delta's formula and the rule table. The figures come from my own build of the text, so small implementation choices may differ from the designer's. Neither element depends on one: the first follows from giving `contradicts` a new meaning for paid cycles only, the second from the outer `min`.

## Resolution Record
