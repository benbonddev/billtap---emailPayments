---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-26
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61)

`gate_round` has two values in the skill's format; this is scoped re-gate 32 of 32 for the item.

## Proposal (verbatim summary)

C12 works out what a cycle owes under every reading that the cycle's own statements allow. One figure is the answer; two figures are a `balance_check` question, with `remainingCents` the higher and `atLeastCents` the lower. New since gate 267: rule 13 (another month's bill may have used what was paid beyond this one), rule 14 (money recorded on one month may have paid another), rule 12's shared refunds and "Still paid", what a past-due notice counts, rule 10's day of the return, the check on closures, and restated limits. X61 (a link to an entry BillTap no longer lists) goes in the same function.

## Assumption Ledger

Source paths are under `/home/claude/ep-c12` at 9a63d7d. "Run" means the built `combineFacts` on a disposable copy under `/tmp`, since removed.

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, a return is added to the kept balance and an overpayment does not show in a $0.00 | verified | `src/engine/combine.ts:153-160`; run: two payments, $0.00, one returned gives the whole payment owed |
| 2 | C10b keeps a newer dated $0.00 on an earlier cycle that payments settled | verified | `src/engine/decide.ts:1092-1099` |
| 3 | X55: a cycle that a statement closed keeps the first $0.00's date; a cycle with no payment read keeps no $0.00 | verified | `decide.ts:1096-1097` (`closedBy === undefined`, `countedPayments.length > 0`) |
| 4 | X61: a link to an entry no longer listed counts on neither side | verified | `combine.ts:212-214`: the link alone marks the email payment as held |
| 5 | A statement with no date of its own opens no window | verified | `decide.ts:1036-1053` |
| 6 | A field left out of `MOVED_FIELDS` would be lost in silence | verified | `src/engine/state.ts:28-31` |
| 7 | `still_paid` and `not_yet` exist; `balance_is` and `balance_check` are new | verified | `src/records/records.ts:25-38` |
| 8 | No code outside `src/engine` reads `CombinedCycle`'s figure | verified | `remainingCents` appears outside it only in `src/ports/host.ts`, the host's own field |
| 9 | A fall in another month's figure shows only in a past-due notice or a later month's $0.00 (rule 14, "Out of this month") | **wrong** | That month's own second statement shows it too. Missing element 1 |
| 10 | Where the next bill cost more than BillTap has it at, only a $0.00 or BillTap's own amount hides it (limit "An overpayment that left without a trace") | **wrong** | A first statement above BillTap's amount hides it as well. Missing element 2 |
| 11 | A payment dated just after a notice may be in it only where the sums meet, or where it would clear the notice alone | **wrong** | A part payment marked a day or two late, and a late fee. Missing element 3 |
| 12 | The throwaway build's test and history counts | unverified | Evidence withheld. The run totals that can be added up from the text do add up. Not needed for this verdict |

## Verdict & Reasoning

**(d) incomplete.** The form is right and I propose no other. Working every reading, asking on two figures, and letting `remainingCents` carry the higher one fits the engine and errs the safe way. Most of what is new holds: see "Held".

Three histories give one false figure that no stated limit covers. Each ends in "paid" with money owed. In 1 and 2 the built code gives the true figure today, so this rule would make a right answer into a false "paid". Elements 1 and 3 pass over evidence BillTap holds, which the owner's standard says to fix or ask about. All three are gaps in one clause each.

## Missing Elements (verdict d only)

### 1. Blocks. Another month's own second statement can show that this month's money went there, and nothing reads it

Rule 14's opening lists a month's own statements among the figures that can fall. "Into this month" reads such a fall. "Out of this month" reads only "a past-due notice or a later month's $0.00". Rule 13 does read another month's own statements, but it compares them with BillTap's amount, not with what that month stated before. It also looks only at money beyond this month's bill. Between the two, the plainest evidence is lost.

**History 1a, the later month.** BillTap has the bill at $60, not marked as varying. October is due Oct 20, November Nov 20.

| Date | Event | Biller's ledger |
| --- | --- | ---: |
| Oct 1 | October's bill, $60 | $60 |
| Oct 10 | $60 paid, recorded on October | $0 |
| Nov 1 | November's bill, $150. Statement: $150, and $0.00 past due | $150 |
| Nov 2 | $60 paid again, recorded on October | $90 |
| Nov 8 | November's second statement: $90, and $0.00 past due | $90 |
| Nov 12 | The Nov 2 payment is returned | $150 |

True: $150 is owed. November's newest statement stands at $90, so October owes $60.

The rule, for October:
- Rules 4 to 6: the bill is $60. The $0.00 of Nov 8 counts both payments and leaves a credit of $60. One is returned: $0.
- Rule 12: no refund.
- Rule 13: November's statements are $150 and $90. Neither is lower than the $60 BillTap has for that bill, so nothing was used.
- Rule 14, out: no past-due notice and no later month's $0.00 shows a fall for November. Its own statements do, $150 to $90 with no November payment, but they are not on the list.
- Result: **$0, as a fact.** The outcome is Correct, "the bill stays paid", with no reminder. As built: $60 (run).

For November the same text reads the same $60 fall as money carried in from October. So it accepts the evidence on one month and ignores it on the other.

No limit covers it. "An overpayment that left without a trace" is for a dearer bill "so that no email gives the real price". Here the email of Nov 1 gives it. A $0.00 on Nov 8 has the same flaw: rule 13 caps what was used at BillTap's $60, though the month had stated $150.

**History 1b, the earlier month.** BillTap has the bill at $100. September is due Sep 28, October Oct 28.

| Date | Event | Biller's ledger |
| --- | --- | ---: |
| Sep 4 | September's statement: $100 | $100 |
| Sep 20 | $100 paid, recorded on October | $0 |
| Sep 24 | September's second statement: $0.00 | $0 |
| Oct 1 | October's bill, $100 | $100 |
| Oct 10 | $100 paid, recorded on October | $0 |
| Nov 1 | November's statement: $100, and $0.00 past due | $100 |
| Nov 5 | The Oct 10 payment is returned | $200 |

True: November $100, October $100.

The rule, for October:
- Rule 4: the $0.00 of Nov 1 counts both payments, credit $100. One is returned: $0.
- Rule 13: on Sep 24, October had $100 paid less its $100 bill, so nothing beyond it. None was used.
- Rule 14, out: September's figure already stood at $0.00 when November's statement repeated it, so that shows no fall. The fall is in September's own statement of Sep 24, which is not on the list.
- Result: **$0, as a fact.** As built: $100 (run).

Leave out the email of Sep 24 and this is the text's own example ("September not paid, October paid twice"), which asks $0 or $100. Reading one more true email turns the question into "paid".

**What it owes.** Let another month's own statements show a fall out of this month, measured from that month's figure before. Use the same figure, where the month has stated one, for rule 13's comparison and for its cap on a $0.00. The definition of a fall in rule 14 already says how.

### 2. Blocks until it is asked about or stated. The next bill's first statement is above BillTap's amount

BillTap has the bill at $100. October is paid twice, Oct 5 and Oct 6. November cost $220. Its only statement, of Nov 4, says $120, and $0.00 past due. The second October payment is returned Nov 9.

- Ledger: 100 − 100 − 100 + 220 = $120 on Nov 4; $220 after the return. November stands at $120, so October owes $100.
- The rule: the $0.00 leaves a credit of $100, and the return leaves $0. Rule 13: $120 is not lower than $100, so nothing was used. Rule 14: November's figure rose, so there is no fall. **October $0, as a fact.** As built: $100 (run).
- The limit names a dearer next bill only "where its statement shows $0.00 or just BillTap's amount". This one shows neither.

The emails here do not settle it: $120 may simply be the new price. But rule 13 gives its own reason for asking on any lower statement, that the next bill "may have cost more than BillTap has it at". That reason holds as well when the statement is higher, and the statement itself shows that BillTap's amount is out of date. The question would come only where October was paid beyond its bill and a payment came back, never on an ordinary bill.

**What it owes.** Either ask, by reading any first statement that differs from BillTap's amount as rule 13 reads a lower one, which I recommend. Or widen the limit to name this case, with "can read paid", so that the owner accepts it knowingly.

### 3. Blocks. A part payment marked a day late, and a past-due notice with a late fee that already counts it

BillTap and the statement of Oct 1 both say $100.

| Date | Event | Biller's ledger |
| --- | --- | ---: |
| Oct 1 | Statement: $100 | $100 |
| Oct 21 | $50 paid; the user marks it Oct 23 | $50 |
| Oct 22 | $10 late fee. Notice: $60 past due | $60 |
| Oct 26 | $10 paid | $50 |

The rule ("What stays", what a notice counts):
- The $50 is dated in the five days after the notice. From $100, the choices give $100 or $50. Neither is $60, so nothing accounts for the notice.
- Then only "a later one that would clear it" may be in it already. $50 does not clear $60. So it is taken as not in it.
- After the notice: **$10, as a fact, against a true $60.**
- After Oct 26: no choice of $50 and $10 leaves $60, and neither clears it alone. **$0, as a fact, against a true $50.** It reads paid with $50 owed. As built the same, $10 and $0 (run).

The user pays the $10 because BillTap says $10 is left. The emails fit both readings, and the late mark is one the rule allows for everywhere else ("a user records late", 03:33). An own statement of $60 on the same day would ask, $10 or $60, by rule 3. A $65 payment in place of the $50 would ask too, $0 or $60.

No limit covers it:
- "A payment recorded after a statement that already counts it" is for exactly that statement's amount.
- "A notice with a fee in it, paid with a little more" asks.
- "A notice counts every payment dated by it" is about payments dated before it, and errs too high.
- "A charge no email showed" is too low by the charge. This is too low by the payment.

**What it owes.** Where nothing accounts for the notice, any payment dated in the five days after it that is not exactly its amount may be in it already, not only one that clears it. On the history above that asks $10 or $60, and after Oct 26 $0 or $60, with the true figure inside both times. The bill is past due in every such case, so no ordinary paid bill is asked about. If payments that together make exactly the notice's amount are to stay quiet, as one such payment does, that is a "can read paid" case and needs its own limit.

## Non-blocking notes

1. **Reading order (X55).** The limit is stated and true to the source (`decide.ts:1092-1099`), and it is as built. But its example reads paid with money owed from evidence BillTap holds, and the owner's table puts "Incorrect payment or statement ordering" under "Fix", not "Consider accepting". Show it to the owner as a repair put off to the next one of this slice, not as an accepted limitation. The same bullet's "None of the false 'paid' that are left depends on the order" is true only of the 999 drawn histories; the paragraph "Everything together" counts two that do.
2. **Rule 13 can ask where the next month's figure never moved.** BillTap at $100. November's statement of Nov 1 is $80, a real price cut. October's second payment is of Nov 10, November says $80 again on Nov 12, and that payment is returned. It asks $0 or $100 on October, though November said $80 before the extra money existed. The truth is one of the two, and the repeat may be a blind reminder, so this passes. Measuring from the month's own earlier figure, as element 1 needs, would let it be weighed.
3. **"Put back" compares the statements' amounts and does not say what a payment between them does.** November $10, $10 paid, then $100 again: the credit is back in full, but the amounts differ by $90. As written it asks, with the truth inside. One clause would make it exact.

## Held

Worked by hand from a ledger, with the text giving the true figure or a question that holds it:
- October paid twice, or three times, with November's $0.00 or $10; one or two payments returned; November restated in full after the return; the refund of the extra read before November's restatement.
- September or October unpaid, the money recorded on the next month: whole, in part ($60 of $100), as one payment of $200, and paid again afterwards; the earlier month's own payment recorded within five days after the $0.00.
- November paid by October's extra and paid again, on a fixed bill and on one that varies.
- A refund before and after the return; a payment made good in full; the refund's question answered "Still paid" and then a statement; a refund that two bills could own.
- Notices with the payment before, after or marked just after them, where no fee is in them.
- A closure whose refund, or next bill, is read after the return: the check on closures brings the question.
- Rule 10's day of the return: a payment dated that day makes up for the one that came back, which agrees with the stated limit on a payment marked after a return.

The clauses on X61, the two-figure field, the events and the stored sets agree with the source and with 03, 05 and 07 where I checked them.

## Resolution Record

