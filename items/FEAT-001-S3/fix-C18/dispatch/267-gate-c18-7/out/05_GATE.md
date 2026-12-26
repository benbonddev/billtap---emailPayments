---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-26
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61)

**The approach is NOT cleared. Verdict (d), incomplete: 4 missing elements.** The direction is right and none of the four asks for a new form. Two are in rule 13: each turns a returned payment that is owed as built into "the bill stays paid" (M1, M2). One is the sentence on what a past-due notice counts (M3). One is a limit that fails the owner's standard by its own words (M4).

## Proposal (verbatim summary)

A cycle's balance is worked under every reading its own statements allow. One figure is the answer; two figures are a question (`atLeastCents`, card `balance_check`, change `answer_balance`), with the reminder kept on at the higher figure. Rules 1 to 11 say how statements, $0.00s, BillTap's amount, the user's entries and past-due notices are read. Rules 12 and 13 are new: a refund counts where a biller's figure speaks for it, or where a payment came back and was not made good; and a later bill may have used what was paid beyond this one.

## Inline Map

*inline, unreviewed. Coverage of the area judged was sufficient, so confidence is not lowered for it.*

| What | Where (9a63d7d) |
| --- | --- |
| One computation of what a cycle owes: closed, then balance (07 step 5), then expected, then BillTap's side | `src/engine/combine.ts:97-179` |
| Facts for one cycle, worked from the whole state, so other cycles of the bill are reachable | `src/engine/combine.ts:282-386` |
| A statement's $0.00 past due walks every earlier cycle due before it. One that payments settled keeps a $0.00 balance and stays unclosed. One still open is closed `settled_per_statement` with its date | `src/engine/decide.ts:1068-1115`, `1014-1031` |
| Return: coverage is read on the state after the change; Reopen or Correct | `src/engine/decide.ts:507-532` |
| A credit has one home cycle; with several owners it is Ignore | `src/engine/owner.ts:784-821`, `src/engine/rules.ts:70-74`; NOTES E7 |
| Fields moved with a replaced occurrence | `src/engine/state.ts:28-31` |
| Card and action kinds feed the stored schema and a compile-time match | `src/records/records.ts:25-39,154-156`; `src/app/types.ts:127-129` |

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | $0.00 kept on a paid cycle cannot show an overpayment, so a return is owed as built | verified | `decide.ts:1088-1098`, `combine.ts:150-162`; run on a disposable copy |
| 2 | No code outside `src/engine` reads `CombinedCycle` | verified | search of `src`: only `engine/*` and its index |
| 3 | `cycleFacts` can work out `laterBills` from the bill's cycles | verified | it receives the whole `EngineState`, `combine.ts:282`. The same holds for earlier cycles |
| 4 | A new card kind and action fit the stored schemas | verified | `records.ts:25-39,154-156`, `app/types.ts:129` |
| 5 | A link to an entry no longer listed counts on neither side as built (X61) | verified | `combine.ts:213` (held by its link), `combine.ts:129` (so not counted; the entry has no row) |
| 6 | A field left out of `MOVED_FIELDS` is lost | verified | `state.ts:186-202` |
| 7 | A next bill lower by less than the overpayment is a new price, "since a biller uses all of a credit the bill has room for" | **wrong** | The reason proves the opposite; see M1 |
| 8 | An overpayment can only have gone to a *later* bill or a refund | **wrong** | `decide.ts:1086-1115`: one $0.00 past due settles an earlier unpaid cycle and the overpaid one together; see M2 |
| 9 | A notice "counts those payments and no others" agrees with 03:161 | **wrong as written** | Conflicts with 03:161, with rule 11 and with the section's own limit on notices; see M3 |
| 10 | A refund two bills could own may stay a limit | **wrong** against the owner's standard | The text says it is "a choice and not something BillTap can't know"; see M4 |
| 11 | The measured counts (`accounts`: none reads paid with money owed, and the rest) | unverified | Evidence withheld. The verdict does not rest on them. As described, `accounts` has two months and says nothing of an unpaid earlier month or a next bill at another price, so it would not have met M1 or M2 |

## Verdict & Reasoning

**Incomplete.** The form is the smallest that does the job: one optional field that errs the safe way when ignored, one card, one answer kept on the cycle, and stored lists that are sets. It fits the types, replay, the change kinds and the move of a replaced occurrence. Rules 1 to 11, the second way a refund counts (rule 12), the user's answer and the closure sentence gave the true figure, a question holding the truth, or a stated limit in the histories I worked by hand, apart from what is below.

Rule 13 is the right idea stopped short on both sides. It exists because an overpayment may be gone when a payment comes back. It looks for the money only in a later bill, and only when that bill fell by the whole of it. In M1 and M2 the emails BillTap has read show where the rest may have gone, and the rule tells the user as a fact that the bill stays paid.

*What I ran.* A disposable copy of the application root under `/tmp/gate267`. It confirms the state the emails leave **as built** for M1 to M3, and as-built figures only. True figures below are from ledgers I worked by hand; the rule's figures are read from its text. I wrote no model of the rule.

## Missing Elements

### M1. A next bill that took the credit but came to more than BillTap has for it (rule 13, and the limit "A next bill on a fixed amount")

**History.** Fixed bill, BillTap at $100. October: $100 paid Oct 5 and again Oct 12. November's charge is $110 (a price rise, a late fee, a tax). The biller takes off October's extra $100: November's own statement of Nov 8 says **$10.00**, $0.00 past due. The Oct 12 payment comes back Nov 12.

| | Charged | Paid and standing | Owed |
| --- | ---: | ---: | ---: |
| Biller | $210 | $100 | **$110** |
| BillTap by the rule | | | November $10, October $0: **$10** |

- **True figure for October:** $100, with November at its stated $10.
- **What the text gives:** $0, "the bill stays paid". Rule 13: the later bill took all there was "where it is lower by as much or more". $10 is lower than $100 by $90, and the overpayment is $100. The limit then reads $10 as "a new price".
- **As built:** $100, Reopen. So this is newly paid with money owed.
- **Smaller form:** October paid with $130, November's charge $115, its statement $85, the $130 returned: October $100 as a fact, true $130.
- **Why no limit covers it.** The limit is there, but its reason does not hold. If a biller uses all of a credit the bill has room for, then with $100 of credit on Nov 8 a statement of $10 cannot be a $10 price: it is what is left of $110. The evidence is in hand (a statement well under the known amount, straight after an overpayment) and at best fits two, which the owner's table answers with "Ask". It is not the limit on an overpayment that left without a trace either: there November's statement equals BillTap's amount, here it does not. Nor is it an amount the user set wrong: November's own statement shows it.
- **How ordinary:** as ordinary as rule 13's own headline example, plus a next bill that is not the same to the cent. **Direction:** paid with money owed, the worst.
- **Smallest change.** In rule 13: "It *may have* taken all there was beyond this bill wherever it is lower at all; a $0.00 took no more than what BillTap has that bill at." Delete the limit. The lower figure stays real, so a true new price asks $0 or $100. Nothing is asked while the payments stand, so no ordinary paid bill gains a question.

### M2. An *earlier* unpaid bill that the same $0.00 settled (rule 13 looks only forward)

**History.** Fixed bill, $100 a month. September goes unpaid and stays open. In October the user catches up: $100 on Oct 5 and $100 on Oct 12, both recorded for October (with two open cycles BillTap asks which month, CYC-05). November's statement of Nov 8: $100, **$0.00 past due**. The Oct 12 payment comes back Nov 12.

| | Charged | Paid and standing | Owed |
| --- | ---: | ---: | ---: |
| Biller | $300 | $100 | **$200** |
| BillTap by the rule | | | November $100, October $0, September $0: **$100** |

- **True figure:** $100 owed on September and October together, beside November's $100.
- **What the text gives:** October $0 as a fact. Rule 4: the $0.00 keeps the extra $100 as October's credit. Rule 13 names only "a later bill". September stays closed: by rule 4 "a payment or credit BillTap never saw closed the gap", so nothing comes back on it.
- **As built** (run): September `settled_per_statement` Nov 8 with no payment; October a $0.00 balance of Nov 8 with $200 counted; after the return October owes $100, Reopen. So this too is newly paid with money owed.
- **One payment for both months.** $200 on Oct 12, returned Nov 12. By the rule the cycle that holds it owes $100 and the other $0, against a true $200. As built $200. Held by September, the other cycle is a *later* one whose kept $0.00 came from November's statement. The text does not say whether that $0.00 is one of "a later cycle's own statements" in rule 13. One builder asks $100 or $200, another states $100.
- **Why no limit covers it.** "An overpayment that left without a trace" does not: BillTap holds that September was $100 short, that October held $100 too much, and that one statement settled both. X33 (payments split over two cycles) concerns a payment recorded on two cycles; here each payment is recorded on one. And under "What this delta owes", October's figure can be called right only by calling September's wrong, which is a gap unless a limit names it.
- **How ordinary:** someone who missed a month, caught up, and then had a payment bounce. Quite ordinary among accounts with returns. **Direction:** paid with money owed.
- **Smallest change.** Add to rule 13: "An earlier cycle may have used it as well: one that a $0.00 settled while what was paid on it fell short. It may have taken as much as it was short on that day. For this rule the $0.00 a cycle keeps from another month's statement counts as one of its own." `laterBills` then lists the bill's other cycles. CYC-29 alone (September paid by bank bill pay, October paid once) has nothing beyond the bill, so it asks nothing.

### M3. What a past-due notice counts ("A cycle never owes less than a figure the biller showed still leaves")

The new sentence says: where the statement before it "less payments near it or less none" is the notice's amount to the cent, "it counts those payments and no others". Three parts of it build differently, with different money.

1. **"No others" drops the older payments.** $100 stated Oct 1, $100 paid Oct 10, which came back with no email. A notice of Oct 22 says $100 is past due.
   - *True, and by 03:161:* $100. Earlier payments "are already in the balance and are never subtracted again" (also MN-62).
   - *The text:* $100 less none is $100, so the notice counts no payment "and no others". The Oct 10 payment then comes off it: **$0, still paid, with a past-due notice in hand.**
   - *As built* (run): Reopen, $100. Rule 11 ("counts what was dated by it") and the limit on notices ("counts every payment dated by it (03:161)") say the opposite of this sentence, so two careful builders differ.
   - *How ordinary:* very. It is the main case past-due notices exist for. *Direction:* paid with money owed.
2. **Older part payments are missing from the sum.** $100 stated Oct 1, $30 paid Oct 10, a notice of Oct 22 for $70, $75 paid Oct 23.
   - *True:* $0 ($100 less $30 is the notice, and $75 answers it).
   - *The text:* $30 is not "near" (12 days). $100 less $75 is $25 and $100 less none is $100, so nothing accounts for $70. The fallback then asks, **$0 or $70**, though the emails settle it. Rules 1 and 2 name the older payments; this sentence does not.
   - *How ordinary:* a part payment, a notice for the rest, a rounded-up answer: plausible. *Direction:* a needless question.
3. **Refunds and notices.** Fixed $100, paid Oct 5 and Oct 6, $40 refunded Oct 10, the Oct 6 payment returned Oct 14: $0 or $40, as DC-15 wants. The question is not answered, and November's statement of Nov 5 says $40 past due.
   - *True:* $40, and the emails now settle it.
   - *The text:* one builder reads that the notice raises both figures to $40, so $40. Another reads rule 12, whose "newest figure" lists the cycle's own statements, its $0.00 and the user's answer but not a notice. The return is then still after the newest figure and no figure is said to hold the refund, so $40 is added: **$40 or $80.** With the return on Nov 8 instead (one payment of $100, $40 refunded, the notice of $40): $140 against $140 or $180.
   - *How ordinary:* it is the usual next email after a DC-15 question. *Direction:* a needless question, too high.

**Smallest change:**

- "A notice counts every payment and every refund dated by it (03:161)."
- "Which payments dated in the five days *after* it are in it too is worked from the statement before it, or BillTap's amount where there is none. Take off the payments dated more than five days before the notice and some choice of those near it, or take off none at all. Where that is the notice's amount to the cent, it counts the later ones in that choice and no other later ones."
- In rule 12, add "a past-due notice" to the list of newest figures.

### M4. The limit "A refund that two bills could own"

**History.** Two $100 bills at one sender, no suffix that tells them apart. Bill A, October: $100 paid Oct 4 and Oct 6, both with numbers. $100 refunded Oct 10, by a verified email with no number and no suffix. The Oct 4 payment comes back Oct 14, by its number.

- **True figure for A:** $100 (paid $200, refunded $100, returned $100).
- **What the text gives:** the refund "counts on neither", so A is $0 and "the bill stays paid". The limit itself says it can read paid.
- **Why the limit fails.** The owner's standard keeps as limits only what BillTap cannot know and the consequences of an amount the user set wrong. This text says it is neither: "This one is a choice and not something BillTap can't know". In the owner's table it is "Ambiguous evidence resulting in confident Paid: Ask". DC-15's reason is the same: BillTap already holds the refund when the other payment bounces.
- **Whether MN-50 forces it.** It says a claim never has more than one owner, and that a bill its suffix rules out takes nothing from it. Raising a question on a bill that could own the refund gives it no owner and moves no money. 03 already does this for a receipt several bills could own (it asks).
- **How ordinary:** uncommon. It needs twin bills, an overpayment, an unnamed refund and a bounce. **Direction:** paid with money owed.
- **Smallest change.** Keep such a refund as a possible one on each bill that could own it, and let it count only in rule 12's second way, where a payment came back and was not made good. Each bill then asks only if its own payment came back. **Or** the owner accepts this limit by name before the freeze. Telling the owner of it is not that acceptance, so this one element may close by a decision instead of a text change.

## Points that do not block

1. **"Still paid" is never used.** Rule 12 says what "Not paid" does to a refund and nothing of the other answer. $100 stated Oct 1, $100 paid Oct 2, $100 refunded Oct 5 (a duplicate paid at the bank, which BillTap never saw), the user answers "Still paid", and the biller's automatic reminder of Oct 8 repeats $100. Rule 2 states $100 as a fact, with a high alert, against a true $0. The limit on coincidences loosely covers it, but the user's word is in hand. Suggested: after "Still paid", a refund that alone makes a later statement add up is read both ways.
2. **A next bill put back.** October paid twice, November's $0.00 of Nov 8, one payment returned Nov 12, November restated at $100 on Nov 14. The credit is back in November, but rule 13 still asks $0 or $100 for October. A $0.00 past due on that email settles it; without one the question stays. Suggested: a statement of the later bill, dated after the return and back at its amount, undoes what the earlier one said.
3. **Rule 13 and refunds.** Say that what there was "beyond this bill" is less the refunds dated by then. October paid twice, $80 refunded by email, November's $80, one payment returned: true $100. The figure is $0 or $100 if so, and $0 or $80 if not. The text implies the first.
4. **Rule 10 on the day of the return.** The preamble says a payment dated on the day another came back makes up for that one. Rule 10 takes an entry of that same day as perhaps the old payment again ("not after its return"). A user who pays again on the day of the bounce and marks it is asked $0 or $100. Rule 10 is explicit, so it is buildable; say that it wins, or use "before its return".
5. **The limit on a return dated on or before a statement** can read paid from evidence in hand: $100 paid Oct 5, returned Oct 11, $0.00 of Oct 12. I do not count it, since 03:161 settles it in words and the specs outrank a ruling. Show it to the owner by name, as M4's limit is.
6. **A credit whose outcome is Ignore** can now carry a change and a card. Say that the outcome and rule stay `R4.credit.ignore`, since the outcome table and its oracle read Ignore as "no bill change".
7. **The other limits that can read paid** (BillTap's amount alone; the payment of the first statement; the same amount stated again; an exact payment recorded late; a refund alone) rest on what BillTap cannot know, on the owner's own decision, or on not asking on ordinary paid bills. They meet the standard.

## Resolution Record

