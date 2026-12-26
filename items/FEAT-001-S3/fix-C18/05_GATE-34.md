---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-26
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61)

## Proposal (verbatim summary)

A cycle's debt is worked under every reading its own statements, $0.00s, notices, refunds and the user's answer allow. One figure is the answer. Two figures keep the bill open at the higher one and raise one question, `balance_check`, with three answers.
Since DC-16, rule 13 treats money paid beyond a month's bill as possibly gone once there is a later word on another month, whatever that month's figure is. Rule 14 lets a statement of this month's own hold money recorded on another month.
`CombinedCycle` gains one optional field, `atLeastCents`. The question names the later months so that the user does not enter them again.

## Inline Map

**Inline, unreviewed** (`map_source: inline-unreviewed`). Read: the section itself; OWNER.md; D-016 to D-018; `src/engine/combine.ts`, `src/ports/host.ts`, parts of `src/engine/{decide,state,relate,types}.ts` and `src/records/records.ts` at 9a63d7d; specs 00, 02, 03, 05 and 07 where cited. No code was run. Every figure below is worked by hand.

- One function answers "what is still owed": `combineFacts` (`combine.ts:97`). The balance arm is at :150-161, the expected arm at :164, BillTap's side at :168. The change belongs there.
- The engine's readers of it are in `decide.ts` (504, 518, 540, 1024, 1090) and `relate.ts` (75, 88, 247). They read `settled`, `remainingCents` or `countedPayments`. Keeping `remainingCents` at the higher figure errs toward "owed" in all of them.
- The combined view works one occurrence at a time. Only `cycleFacts` (`combine.ts:282` on) sees the whole engine state, so `laterWords` and `moved` have one place to be worked out.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | $0.00 kept as a balance cannot show an overpayment, so a return adds the whole payment back | verified | `combine.ts:150-161`: add-back over the balance, floored at 0, no credit kept |
| 2 | No reader outside `src/engine` depends on `CombinedCycle`'s shape | verified | search of `src`; uses are in `decide.ts`, `relate.ts`, `combine.ts`, and the export in `index.ts:22` |
| 3 | The higher figure in `remainingCents` is safe for a reader that ignores the new field | verified | `settled` needs `remainingCents === 0`; coverage (`decide.ts:518`) and closure (`decide.ts:1024`) both need 0 |
| 4 | New per-cycle fields must join `MOVED_FIELDS` or be lost | verified | `state.ts:28`, `:190`, `:196` |
| 5 | A new card kind and action touch two lists and a compile-time match | verified | `records.ts:25`, `:34`; `app/types.ts:127-129` |
| 6 | Rule 13 removes the five-day exception (DC-16, 1) | verified | rule 13, first bullet: any word, whatever the amount; alternative (k) records the refusal |
| 7 | A statement of BillTap's own amount settles that no earlier payment is in it (rule 1, first bullet) | **wrong** for a payment dated more than five days before it | Missing Element 1; the same rule's fourth bullet says the biller had posted such a payment |
| 8 | Naming the *later* months is enough to keep one debt from being entered twice | **wrong** | Missing Element 2 |
| 9 | The limit on money that paid an older month covers its whole cause | **wrong** | Missing Element 3: two conditions in its text leave out histories with the same cause |
| 10 | A later month's due date shows it was billed | verified, with a caveat | `host.ts:10`: the date is BillTap's, with a deferral applied (note 1) |
| 11 | The counts after DC-16 | unverified, not relied on | the section says they are being taken again |

## Verdict & Reasoning

**(d) incomplete.** The approach fits. It sits in the one function that owns the arithmetic, adds one optional field that errs the safe way, and rule 13 as rewritten does what D-018 asks. I tried it on:

- extras used by a lower, usual, dearer, unread or older month;
- returns before, on and after a later word, and payments made again on the fifth and sixth day;
- refunds before the word, after it and after the return;
- one, two and three payments, and a bill BillTap has too low, too high or not at all.

In each of these the text gives the hand figure, asks with the truth in range, or falls under a stated limit. I would not add to rule 13.

Three things are missing, all outside rule 13:

1. A place where BillTap states "paid" against a statement it holds.
2. A card that lets one debt be entered twice, against the owner's condition 4.
3. A limit narrower than its cause.

None needs a new clause in the rules. The first removes an exception, the second widens one line on the card, and the third is wording.

**The owner's six conditions of DC-16**

| # | Condition | Finding |
| --- | --- | --- |
| 1 | No five-day exception | Met. Any word asks, whatever the next bill's amount or the payment's day. |
| 2 | A payment after the return settles only where it demonstrably covers; beware late recording | Met. Dated by the fifth day after the word it asks, from the sixth it settles. Recorded more than five days late is a stated limit. |
| 3 | Refunds as in DC-15 | Met. Rules 12 and 13 add up without losing either: $100 twice, $40 refunded, a later word, one returned gives $0 or $100. |
| 4 | The question tells the two months apart, so nothing is entered twice | **Not met** in two cases: Missing Element 2. The reminder does stay on. |
| 5 | Late fees: ask where the evidence is ambiguous | Met for notices (`What stays`, second bullet). See note 3 on a fee named in the return's own email. |
| 6 | Simulation results, causes of what is left, with and without the exception | The comparison is given. The other counts are being retaken. This is owed before final approval and is not a gap here. |

## Missing Elements (verdict d only)

### 1. A full bill stated more than five days after the payment is read as paid, as a fact

**History.** Fixed bill, BillTap has it right at $100. The user enters $100 for October, dated Oct 1. The biller never gets it, and no email says so. October's own first statement, dated Oct 10, says $100.00 due Oct 28. Nothing else is read.

**Hand ledger**

| Day | Billed | Received by the biller | October owes |
| --- | ---: | ---: | ---: |
| Oct 1 | | $0 | $0 |
| Oct 10 | $100 | $0 | **$100** |

**The text's steps**
- Rule 1, first bullet: the statement "says what the bill is, and counts no payment". It is BillTap's own amount, so "that settles the bill". There is one reading: $100, counting nothing.
- The $100 of Oct 1 is not in it and stands, so it comes off: **$0, paid, nothing asked.**
- The third bullet ("a payment dated before it may be in it or not, and both are real") is not reached. It begins "Otherwise".

**The text against itself**
- On a bill that varies, the same emails give $0 or $100. The payment is nine days before, so the "only possible" exemption (within five days) does not apply.
- Rule 1's fourth bullet reads the same $100 paid Oct 1 and $100 stated Oct 10 both ways, because "the biller had posted it", but only once a later $0.00 is in.
- If the $100 is stated again on Oct 16, rule 2 asks, since a payment made before the first of the two "may as well be in both".
- So BillTap treats the evidence as ambiguous in three places, and as proof of payment in this one.

**A second history with the same step.** September ($100) is not paid. $100 of Sep 20 is recorded for October. October's statement of Oct 1 says $100 and prints no past-due line. The user skips September on Oct 3.
- Ledger: $200 billed, $100 paid. The biller put it on September, so October owes $100.
- Text: rule 1 gives $0. Rule 14 needs a fall in a figure of September's, and a skip is not one of the figures it lists. October reads paid.

**Why no limit covers it**
- *BillTap's amount alone* is about the amount being wrong. Here it is right.
- *The payment of the first statement* covers only a payment "within five days before".
- *The same amount stated again* needs an earlier statement.
- *Money recorded on this month that paid an older one* says October reads paid "until a statement of this month's own shows it (rule 14)". In the second history one does show it, and rule 14 does not act.
- It is evidence in hand that fits two figures and is read as paid, which the section calls a gap (also D-018).

**Smallest change.** Ask there. In rule 1's first bullet, let BillTap's own amount settle only that no payment *near* the statement is in it, as the bullet's last words already say. A payment dated more than five days before then falls under the existing third bullet: in it or not, both real ($0 or $100). This removes an exception and adds no clause. Rule 1's fourth bullet then needs its second sentence only for the $0.00 case.

**Cost.** Someone who pays more than five days before the statement, to a biller that still prints the full amount, gets one question. A biller that had posted the payment would normally print $0.00 or a lower amount, so this is not the ordinary paid month. If the retaken counts show otherwise, the alternative is a stated limit, put to the owner as one that can read paid.

### 2. The card does not keep the user from entering another month's debt when that month is older, or when the amount is smaller than the later month's

The card names "each *later* month", and checks the amount only where it is "at least what the later months owe". Two cases pass through.

**2a. The other month is the older one.** Fixed $100, October not paid. All amounts below are from emails BillTap reads, except the payment, which the user recorded for November.

| Day | Event | Biller: October | Biller: November |
| --- | --- | ---: | ---: |
| Nov 4 | November's statement: $100, and $100 past due for October | $100 | $100 |
| Nov 9 | $60 paid, recorded for November | $40 | $100 |
| Nov 10 | Statement: $100, and $40 past due | $40 | $100 |

The biller's page shows **$140** due in all.

**The text's steps**
- October: the notice of Nov 10 is its balance, **$40**.
- November, rule 2: $100 again is a reminder, so $100 less $60 = $40.
- Rule 14: October fell by $60, which no payment of its own explains. With it, $100 - $60 + $60 = $100, which accounts for the statement as well. November is **$40 or $100**, and BillTap asks. This is right so far.
- The card: November has no later month that was read, told of or has come due. So it names no month and no line checks the amount.
- The user reads $140.00 on the page, taps "Enter balance" and enters it. The answer becomes November's balance: $140. October keeps its $40. BillTap shows **$180 against a true $140**.

**2b. The amount is smaller than the later month's bill.** Fixed $100.

| Day | Event | Stands at the biller | Billed so far |
| --- | --- | ---: | ---: |
| Oct 12 | $100 paid for October | $100 | $100 |
| Nov 1 | November's statement: $100, and $0.00 past due | $100 | $200 |
| Nov 3 | $130 paid, recorded for October | $230 | $200 |
| Nov 12 | The $100 of Oct 12 is returned | $130 | $200 |

The biller's page shows **$70** due, all of it November's. October owes $0.

**The text's steps**
- Rule 13: the word is Nov 1, and the $130 is within five days of it. $230 - $100 = $130 may be gone. October is $100 - $130 + $130 = $100 at most, or $0. It asks, rightly.
- The card: "Besides November's $100.00 bill, does your biller show anything due?" The user sees $70.00 and enters it.
- $70 is less than $100, so the "does it include" line is not shown. October is set to $70 beside November's $100: **$170 against a true $70**.

**Why no limit covers it**
- *The answer is the user's word* covers a user who was asked whether the amount includes the later month and said no. Here nobody was asked.
- The owner's condition 4 is that the question tells the previous month's balance from the current month's bill, so that the same obligation is not entered twice.

**Smallest change.** One rule for the card, in place of two conditions on it:
- It names **every other month of the bill that BillTap has as owing, older or later**.
- It asks of **any** amount entered above $0.00 whether that includes them.
- On Yes, what they owe comes off, never below $0.00. In 2a that gives $100 for November. In 2b it gives $0 for October.

`laterMonthsOwe` becomes the other months' figure. No reading, rule or stored field changes. Where two months of one bill are in question at once, the same line also keeps one debt from being entered on both cards.

### 3. The limit on money that paid an older month is narrower than its cause

The limit reads: "where nothing was paid beyond this month's bill *and every payment stands*". The same cause gives a false figure when either condition is not met, and no other limit names it.

All three take a fixed $100 bill with September ($100) not paid and money recorded for October. In the first two the user skips September. The biller takes the oldest month first.

| History | Hand ledger, October | The text | Why the limit misses it |
| --- | --- | --- | --- |
| a. $130 paid Oct 5 | $100 to September, $30 to October: owes **$70** | Every payment stands, nothing is asked (rule 13): **$0, reads paid** | $30 was paid beyond the bill |
| b. $100 paid Oct 5, $40 paid Oct 12, the $40 returned Oct 20 | $100 to September: owes **$100** | Rule 13: the skip may be of any day, the most beyond the bill was $40. $100 - $100 + $40: **$0 or $40**, the truth outside | Paid beyond the bill, and one came back |
| c. $100 paid Oct 5 and Oct 12, the first returned Oct 16. October's statement of Oct 18 shows $0.00 past due for September and no amount BillTap can read | The second pays September: owes **$100** | Rule 13: on Oct 18 one payment stands, nothing beyond the bill. Rule 14 needs a statement above $0.00. **$0, reads paid** | A payment came back |

A smaller form of the same: $60 and $40 paid, September skipped, the $40 returned. The text says $40 as a fact. The biller has $100 on October.

**Why this is the smallest thing to change.** Each has the cause the limit already accepts: BillTap takes money recorded on a month as that month's, and only what is beyond the bill as movable. The rule should not trace the rest (DC-16, bounded). But the limit is what the owner is asked to accept, and as written it says these histories do not happen.

**Smallest change.** Wording only:
- Drop the two conditions. For example: "outside a statement of this month's own that shows an amount, money recorded on this month is taken for this month's bill first, whatever was paid and whether or not a payment came back."
- Say that it **can read paid**, and that where BillTap asks, the truth can be above the higher figure by what the older month took.
- If the owner would rather not accept (c) as a limit, ask there: BillTap holds September's $0.00 with no payment of September's own.

## Non-blocking notes

1. **A deferred later month.** Rule 13 counts a later month's due date as a word, but `HostOccurrence.dueDate` has BillTap's deferral applied (`host.ts:10`). October paid twice, November due Nov 28 and deferred to Dec 15, one returned Dec 2: $0 is stated, though the biller billed November. Say that a deferral is itself a word with no day kept, or use the date before the deferral.
2. **A later month's statement that two bills could own** is Ignore. Rule 13 says "anything BillTap read", and rule 12 notes such a refund on each bill. Say whether the statement's day is noted on each as well.
3. **A fee named in the return's own email** ("was returned, and a $29 fee has been charged", 02:215) is not carried by any field. October paid twice, one returned that way before any later word: $0 is stated, and $29 is owed. The limit "A charge no email showed" should say that this includes a fee only the return's email names, since an email did show it. Reading the fee is outside this delta.
4. **The payment of the first statement, on a bill that varies.** The limit names only a statement that "gave what was left". It can also read paid where that payment went to an older month whose price BillTap never knew: September cost $200 and $100 was paid; $100 more on Sep 28 is recorded for October; October states $100 with $0.00 past due. Add the half sentence.
5. **"Explains it first" (rule 14) after that payment came back.** October not paid; $100 of Nov 9 recorded for November; the statement of Nov 10 shows $100 and $0.00 past due; $100 recorded for October on Nov 13 and returned Nov 16. October asks ($0 or $100), but November states $0, and the biller may have it there. The total is in range and the reminder is on. Say whether a returned payment still explains the fall.
6. **Payments the user removed.** Rule 13 counts what "was paid by then and stood". Say that a payment the user undid or removed counts on no day, so that clearing up a duplicate does not raise a question.
7. **"By the figure a reading rests on, no more had gone than the credit it leaves with what it may have missed"** (rule 13, second bullet) is hard to build from. An example with three payments and an answer in between would fix its meaning.
8. **Known costs, not gaps.** A payment returned and made again within five days of the later word asks although it was simply repaid. An older month's late payment is a word too. Both follow DC-16, and the section states them.
9. **Counts.** None below the line in "Checks so far" was used. Condition 6 of DC-16 is still owed to the owner before final approval.

## Resolution Record
