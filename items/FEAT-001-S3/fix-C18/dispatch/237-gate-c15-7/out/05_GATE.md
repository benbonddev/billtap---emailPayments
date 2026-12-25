---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-25
---

# Gate Verdict: a $0.00 balance on a cycle paid beyond its amount (C12)

Scope: the section "Delta for this gate" of `in/APPROACH.md`, judged against `/home/claude/ep-c12` at 9a63d7d. This is a re-gate. The approach names earlier gates; none of their verdicts was read. The approach's own evidence files sit under `items/` and were withheld, so its figures below are either reproduced here or marked as not checked.

## Proposal (verbatim summary)

Where a cycle's balance is exactly $0.00, `combineFacts` returns the smaller of two figures: the $0.00 worked forward (07 step 5), and the larger of the cycle's known amount less its counted payments (07 step 4) and each past-due figure the biller showed, worked forward from its own date. A shown figure dated after the $0.00 replaces it. If the amount is not known, step 5 stands alone.

To feed that rule, the cycle's statement amount becomes the one given by the newest of its own statements that gives one above $0.00, with an optional date stored beside the figure. A new optional set, `shownOwed`, is written by one new change, `note_owed`. The facts and the view gain two required fields, `amountKind` and `shownOwed`. A claim that takes a paid cycle to owing always gives a card or a high-priority event.

## Inline Map

*inline, unreviewed.*

- `combineFacts` (`src/engine/combine.ts:111-219`) is the only arithmetic for what a cycle owes. The engine reaches it through `combinedOf`, and BillTap through `combineCycle` (DD-06). It sees an occurrence, not its bill.
- `cycleFacts` (`combine.ts:283-386`) maps records to facts. S6's `cycleViews` (`src/app/types.ts:189`) is declared and unbuilt.
- `statementChanges` (`decide.ts:1031-1115`) is the only producer of `apply_statement`; `applyChanges` (`state.ts:144`) is its only consumer.
- `pastDueFacts` (`decide.ts:552`) and `pastDueChanges` (`decide.ts:1117`) decide a notice. `zeroStatementChanges` tests a closure on a hypothetical state.
- `canonicalCycles` (`canonical.ts:22`) is the one canonical form of a cycle. `decide`, `replay`, `displace` and `applyChanges` all use it.
- The record codec refuses unknown fields (`records/schema.ts:129-135`). A decision's stored context keeps cycles whole (`replay.ts:71-93`).

## Assumption Ledger

Line numbers in `src/` are at 9a63d7d. "Prototype" is the rule as I built it from the approach's text alone, in a disposable copy.

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | As built, a covered return after a retained $0.00 is owed: $100 with one return, $200 with two, on a $100 bill | verified | Ran at 9a63d7d: 100 and 200. True: 0 and 100 |
| 2 | The retained $0.00 is written on payment-settled earlier cycles | verified | `decide.ts:1091-1100` |
| 3 | The cycle's amount depends today on which own statement is read first, in three ways | verified | `decide.ts:1048`, `1052-1057`, `1058`; `state.ts:144-152` |
| 4 | `combineFacts` cannot see `amount.kind`, and the host read has it | verified | `combine.ts:111`; `ports/host.ts:40` |
| 5 | `unset` is matched as fixed | verified | 03:108, 07:343, BND-21; `relate.ts` `matchAmount` |
| 6 | DD-45's settling payment is already in `billtapSide` | verified | `combine.ts:246-279` |
| 7 | `apply_statement` has one producer and one consumer | verified | Search of `src/`: `decide.ts:1039`, `state.ts:144` |
| 8 | An ignored claim may carry changes | verified | `R8.same_payment` and `R6.already_ended` already do (`decide.ts`, `buildProposal`, `case 'ignore'`) |
| 9 | 1432 built tests pass, except S-28's change list; three tests and one helper gain the two fields | verified | Prototype: 1430 pass. The two failures are S-28 and `reviewCycle10`, whose hand-built facts lack the new fields. The type check names `displace`, `reviewCycle5` and `reviewCycle10`; I had already updated `fixturesB` |
| 10 | The figure is right wherever a notice showed every charge and the cycle holds a $0.00 | verified for `fixed` and `unset` | Random and exhaustive truthful histories, below. No wrong figure |
| 11 | A bill that varies, with no amount given, errs only toward owing | verified | 8,000 truthful histories on such a bill: with a $0.00 balance and every charge shown, never too low |
| 12 | The statement amount and minimum due never depend on order | verified | 25,000 synthetic histories, up to 14 orders each: none differed |
| 13 | No new dependence on reading order but the stated X55 limit | verified on what was run | Truthful histories: none new. Synthetic histories were sampled; 16 looked new in the sample. The 12 of those with eight events or fewer were run in every order, and all 12 already differ at 9a63d7d. The other four were not run in full |
| 14 | No notice, and no $0.00 statement, takes a paid cycle to owing in silence | verified | Every step of the runs below. What stayed silent was a cycle's own statement with an amount, as the approach says |
| 15 | Replay and repeat delivery still hold | verified | Every step of the truthful runs was replayed and, returns apart, read twice: no difference |
| 16 | The X60 limit: $100, $60 paid, a $40 statement, $40 paid, $0.00, the $40 returned, reads $0 | verified, and disclosed | Prototype 0; 9a63d7d 40; f91b06b 0 or 40 by order |
| 17 | S6 will fill both fields and date the figures (B3) | unverified, not load-bearing | B3 is withheld and S6 is unbuilt. Required fields make an omission fail to compile |
| 18 | The approach's own run counts | unverified | `evidence/` is withheld. My runs agree in kind |

**What was run on the prototype**

| Run | Size | Result |
|---|---|---|
| Truthful histories, no added charge, `fixed` | 9,000 histories, 5 orders each | All right |
| Truthful histories with an added charge, `fixed` | 9,000 histories, 5 orders each | With a $0.00 balance and every charge shown: all right. Cases still low have no $0.00 balance (X56) or a charge never shown |
| Truthful histories, **every** legal order | 800 histories of 4 to 6 events, `fixed` and `unset` | Every charge shown: 478 of 478 right in every order. No history newly order-dependent |
| Synthetic histories with up to three own statements, undated and generic ones, minimums and two $0.00s | 25,000 histories, up to 14 orders each | Rows 12 to 14 |

## Verdict & Reasoning

**(a) fits-as-is.** The delta conforms to the engine's patterns and needs no architectural change beyond what it declares.

- **The change sits where the pattern puts it.** One function already answers what a cycle owes, and the rule stays inside it. Both figures it compares are 07's own arithmetic. Every reader, BillTap's included, gets the same answer.
- **It follows the governing rules.** MN-04 and the Correct row (03:48, 03:68) require a covered return to leave the bill paid. 07's worked example (07:383, CYC-41) requires a shown late charge to stay owed. A rule with only the amount fails the second; the shown figures are what make both hold.
- **It removes order dependence without special cases.** The largest of a set under one total order does not depend on reading order, and neither does a set of figures.
- **The seams are exact.** The stored fields are optional, so existing records still decode. The view fields are required, so S6 cannot omit them silently. The new change kind goes through the one place that applies changes.
- **The semantic distinctions survive.** A balance above $0.00 is read as before. An estimate never counts as a known amount. A notice still never marks a payment failed.
- **The costs are disclosed.** Two limits can read too low where 9a63d7d does not: a statement that restates what is left (X60), and a charge the biller never showed. Both read the same way at f91b06b when read by date.

D-016 is a coordinator's proposed rule, still to be listed for the owner at S3's close. It carries the use of `payment_reopened` outside the Reopen outcome, which 03:250 does not name. This verdict does not stand in for that listing.

### Notes for the design (none blocks)

1. **"Late" needs one meaning.** `figuresAsOf` is for a statement older than the cycle's own statement date. The closure test and the event must also cover a statement that is newer than that date but older than the balance. My first build used the narrow meaning and read $0 against a true $50: own $40 (Apr 25), own $100 (Apr 28), $50 paid May 6, $80 paid May 9, $0.00 May 23, the $80 returned May 30, with the $100 statement read last. With the wide meaning it is $50 in every order. The text supports the wide reading; add this case to the proof.
2. **A moved figure with no date.** `redate` is stated for a figure that stays. A figure moved from a cycle with no statement date onto one that has a date then reads as of that date. It should keep null. This affects only which later statement ranks above it.
3. **A limit to state.** A notice that crosses a payment in the mail counts that payment as already in its balance (03:161). $100 paid May 8, $100 past due May 10, $100 paid again May 12, $0.00 May 21, the first returned May 23: $100 owed against a true $0. A notice whose figure includes an older unpaid cycle does the same. Both are the same at 9a63d7d, and err toward owing. The approach states only the same-day case.
4. **X55 has a second form.** Two payments, an own $0.00 that closes the cycle, both returned, then a later $0.00, with one return read after it: $100 in some orders and $0 in others. The same root gives $200 or $0 at 9a63d7d. The approach describes only the past-due form.
5. **Delete email data.** 04 keeps no email amount or date on a cycle after it. `shownOwed` holds both, so name it in the obligation that clears the cycle's email fields.
6. **Evidence behind a shown figure.** 04 keeps the decision that read a balance beside it; `shownOwed` keeps only an amount and a date. The decision that wrote it still answers principle 3. S6 should know which decision to link when a shown figure is what is owed.

## Resolution Record

[EMPTY: the mounting core records its routing here.]
