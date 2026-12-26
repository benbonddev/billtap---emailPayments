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

What a cycle owes is worked under every reading its own statements allow. One figure is the answer; two figures are a question (`balance_check`), with the bill open at the higher one (`atLeastCents` holds the lower). Fourteen rules say which readings are real or only possible, how refunds count (12), when money paid beyond the bill may be gone once another month may have taken it (13), and when another month's fall shows that money moved (14). The user's answer is kept as the balance of its day. Limits are listed. DC-15, DC-16 and D-018 govern: "paid" only on sufficient evidence, and a bounded design.

Only the section "Delta for this gate" was read and judged.

## Inline Map

**inline, unreviewed.** Read at 9a63d7d, `/home/claude/ep-c12`:

- `src/engine/combine.ts:97-182` holds the whole arithmetic today: one balance as of a date (150-161), else an expected amount (162-165), else BillTap's side (166-170). BillTap's side is $0.00 while an entry of intent `settled` still settles (251-263).
- `src/engine/state.ts:28-31` (`MOVED_FIELDS`), 159-165 (`set_closure`: a closure may carry no date, and a skip does not need one).
- `src/records/records.ts:25-39` (card and action kinds), 195-198 (`closedBy: 'skipped'`, `closedAsOf` optional).
- `src/engine/rules.ts:71-74` (credit: Ask on a match, else Ignore, with no change to the bill).
- Specs: 03:21, 03:48, 03:68, 03:114, 03:150 (the "Skip" card), 03:161; 05:441 (MN-04), 05:450 (MN-13), 05:499 (MN-62); 07 "The combined view", steps 3 to 6.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, one balance and date decide, so an overpayment under a $0.00 is lost | verified | `src/engine/combine.ts:150-161` |
| 2 | No code outside `src/engine` reads `CombinedCycle` | verified | A search of `src` finds readers only in `decide.ts`, `relate.ts` and `combine.ts`. `ports/host.ts` has BillTap's own `remainingCents` |
| 3 | A field left out of `MOVED_FIELDS` would not move | verified | `src/engine/state.ts:28-31, 190-196` |
| 4 | A return after a statement is added back; one on or before it is in it | verified | 03:161; 05:286 (CYC-41) |
| 5 | A credit writes nothing today | verified | `src/engine/rules.ts:71-74`; 03:114 |
| 6 | BillTap's amount stands for the bill where the bill does not vary and nothing states another | verified | 07 step 4; 03:108; DC-14 |
| 7 | An older month closed by a skip is known to BillTap, and may have no day | verified | 03:150; `src/records/records.ts:195-198` |
| 8 | Rule 14's list of a month's figures holds every word BillTap has that the month was cleared | **wrong** | The list leaves out the user's answer and a skip. Rule 13's list for an older month has both ("closed or answered", "where no day is kept"). See Missing element 1 |
| 9 | The stated limits agree with the rules they stand beside | **wrong** | The DD-45 limit gives $0.00 where rule 13's first example asks. See Missing element 2 |
| 10 | Intent `settled` is a special mark | **wrong** | It is BillTap's default for a payment entered there (`08_HANDOFF.md:808`, `:518`). It keeps settling when a payment dated after it comes back (`08_HANDOFF.md:503-512`; `combine.ts:251-263`) |
| 11 | The counts under "The counts below this line" | not used | Of an earlier form, as the dispatch says |

## Verdict & Reasoning

**(d) incomplete.** The form is right and fits the code: one optional field that errs the safe way when ignored, one question, one place for the arithmetic. I found nothing to change in the direction. Rule 13 as rewritten held on the dates and months I tried, apart from the two elements below and the wording points in the notes.

Two places remain where the text gives one false figure. In both BillTap holds the evidence. In both the answer is to ask, by a phrase and not a new clause. Neither reopens a decision of the owner's.

**The owner's six conditions (DC-16)**

| # | Condition | Found |
| --- | --- | --- |
| 1 | No five-day exception | Met by rule 13. Undone in one ordinary case by the DD-45 limit (Missing element 2) |
| 2 | A replacement settles only where it demonstrably covers | Met. Checked at Nov 13 and Nov 14 against a statement of Nov 8, and where a later statement stands between. What is left is the stated limit "Which of two months owes it" |
| 3 | Known refunds count (DC-15) | Met by rule 12, and beside rule 13: a refund before the later word and one after it give the right higher figures. The same DD-45 limit undoes it as well |
| 4 | The question tells the months apart; the reminder stays | Met. Two open questions at once, an unread month, and a month closed at $0.00 all come out without counting one obligation twice |
| 5 | Late fees | Met: rule 3 (a return already in the statement) and the notices |
| 6 | Validation before final approval | The direct comparison is there. The wider counts are being taken again, and are not judged here |

**Histories tried that held**, ledger first (a $100 bill in October unless said):

- Two or three payments, any of them returned, before, on and after the first later word.
- The replacement dated five and six days after that word, and a replacement that is itself returned later.
- Extra paid after the next bill was out, then either payment returned.
- A refund before and after the day the extra may have gone, with a return.
- A late fee noticed and paid twice.
- A next bill of $0.00, less than usual, as usual, dearer, and unread.
- October's extra on November's own $0.00, with November paid all the same and returned.
- First statements that show the whole bill, what is left, or a new charge, with payments five and six days before.
- "Nothing due" and an entered balance, each followed by a return, a payment and a statement.

Each gave the true figure, a question with the truth in it, or a stated limit.

## Missing Elements (verdict d only)

### 1. Rule 14 does not count the user's answer, or a skip, as a word that an older month was cleared

Rule 14 finds money that left this month by a fall in another month's figures. It lists those figures: BillTap's amount, the month's own statements, past-due notices, and the $0.00 a later month's statement gave it. The user's answer and a skip are not in the list. Rule 13 counts both, but looks only at money paid beyond the bill. So where a single payment went to the older month, and this month's own statement then asks for the whole bill again, the text says "paid".

**History A (a skip).** $100 a month, not varying, BillTap has it right.

| Day | What happens | The account owes |
| --- | --- | ---: |
| Sep 28 | September due, $100. Never paid; BillTap has no payment for it | $100 |
| Sep 30 | $100 paid, recorded for October. The biller puts it on September | $0 |
| Oct 1 | October's first statement: $100. No past-due line that BillTap can read | $100 |
| Oct 4 | BillTap's card "September still shows unpaid" (03:150). The user taps "Skip September" | $100 |

*Hand ledger:* billed $200, paid $100. The account owes $100, and it is October's.

*The text:*
- Rule 1: the first statement is BillTap's own amount. It "counts no payment", and "no payment near it is in it". Sep 30 is one day before, so it comes off: **$0**.
- Rule 13: nothing was paid beyond October's bill, so nothing is asked.
- Rule 14: September's only figure is BillTap's $100. The skip is not a figure, so there is no fall.
- Answer: October **$0, paid**, and September is closed as skipped. BillTap says $0 in all, against $100.

With "$0.00 past due" on that same statement, rule 14's own example asks: $0 or $100.

**History B (the user's answer).** The same bill.

| Day | What happens | The account owes |
| --- | --- | ---: |
| Oct 1 | $100 recorded for October. It never reached the biller | $0 |
| Oct 10 | October's statement: $100. Rule 1 asks, $0 or $100; the user taps "Check later" | $100 |
| Nov 4 | November's statement: $100, no past-due line that BillTap can read | $200 |
| Nov 9 | $100 paid, recorded for November. The biller puts it on October | $100 |
| Nov 10 | The user answers October's question from the biller's page: "Nothing due" | $100 |
| Nov 12 | November's second statement: $100 | $100 |

*Hand ledger:* billed $200, received $100. November owes $100.

*The text:* by rule 2 the statement of Nov 12 repeats the amount, so it is a reminder and November stays at **$0**. Rule 14 sees no fall in October, since the answer is not in its list. Both months read paid, against $100. Had a statement given October's $0.00, rule 14's first example asks $0 or $100.

**Why no limit covers it.**
- "Money recorded on this month is taken for this month's bill first" names the skip, but only "outside a statement of this month's own that shows its amount". It says it lasts "until a statement of October's own gives its amount". In A that statement has come, and the text still says $0. The limit promises what rule 14 does not deliver.
- Its last sentence, on an answer that counts a payment recorded on another month, says "until the next statement". In B the next statement has come.
- "The payment of the first statement" is about a statement that gave what was left, or an older month "whose price BillTap never knew". Here the statement gave the whole bill, and the price is known.
- "The same amount stated again" covers neither: A has one statement, and the causes that limit names (a failed payment, a new charge of the same size) are not B's.
- BillTap can know this. It has a month with a known price, no payment and a word that it is closed, and it has the biller asking for the whole of the next one after the payment.

**Smallest change.** In rule 14's list of a month's figures, add: "the user's answer about it, and a skip as $0.00 (where no day is kept, on any day)". Then A and B ask $0 or $100, as the examples beside them do. An ordinary bill gains no question: it still takes an unexplained fall in another month, and an own statement of this month after a payment. So the reason given in that limit, that it "would ask about the next month at every skip", does not apply here. A paid bill whose neighbour was skipped may now be asked about when its statement comes. That is the cost DC-16 accepts.

### 2. The DD-45 limit takes back rule 13 (and 10 and 12) for a payment entered in BillTap

The limit says: "*A payment marked in BillTap as settling the bill does settle it* (DD-45), where BillTap's amount stands for the bill." BillTap's default intent is `settled` (`08_HANDOFF.md:808`), so this is the ordinary "mark as paid" and not a special case. Under DD-45 such an entry goes on settling when a payment dated after it comes back (`08_HANDOFF.md:503-512`; `src/engine/combine.ts:251-263`).

**History.** $100 a month, not varying, BillTap has it right. No own statement of October's was read.

| Day | What happens | The account owes |
| --- | --- | ---: |
| Oct 5 | $100 paid and marked as paid in BillTap, with the default intent | $0 |
| Oct 12 | Autopay pays $100 as well; its receipt is recorded as a second payment | $100 credit |
| Nov 8 | November's $100 bill takes the credit. Its statement says $0.00 | $0 |
| Nov 12 | The autopay payment is returned | $100 |

*Hand ledger:* billed $200, paid $200, returned $100. The account owes $100.

*The text:*
- Rule 13: the later word is of Nov 8, and there was $100 beyond the bill on that day. October is **$0 or $100**. This is its first example, "One payment returned Nov 12".
- The limit: the entry of Oct 5 was marked as settling the bill, and BillTap's amount stands for the bill. Nothing dated on or before it has changed, so it "does settle it": **$0**. November is closed at $0.00. BillTap says $0 in all, against $100.

The same clash, in the same words:
- *Rule 12.* The entry of Oct 5, a second $100 on Oct 6, $100 refunded, the second payment returned: $0 or $100 by the rule, $0 by the limit.
- *Rule 10.* A receipt of Oct 10 returned Oct 14, and an entry of the same amount dated Oct 9: $0 or $100 by the rule, $0 by the limit.

**Why no limit covers it.** The only limit that speaks to it is this one, and it contradicts the rule's own example. It cannot stand as a limit either. The owner's conditions 1 and 3 decide these histories the other way, and BillTap holds the evidence. Nothing in the section says which of the two wins. A builder who keeps `billtapSide` as it stands and reads the limit as written builds a false "paid" for the plainest double payment.

**Smallest change.** End the limit's sentence: "it says what the bill was, no more: rules 10, 12 and 13 still say what may be gone." DD-45 keeps its purpose, that a bill paid short and marked as settled is not owed the difference. No other rule moves.

## Non-blocking notes

1. **Rule 13, "Where only such a payment is known".** Read to the letter, the fallback to this month's due date ends as soon as any other word of the later month is known, even one dated after the payment. October paid $100 and $80, the $80 returned Nov 10, a $20 receipt for November of Nov 12: $0 or $80. The user then says on Nov 13 that the $20 was the whole bill, and the first known day becomes Nov 13, so $0. The rule's last example ("or nothing where the user said that this was the whole of it") shows that asking is meant, so I do not count it as a gap. Say instead: "Where such a payment comes before every one of these days".
2. **Rule 13, an older month's day is the last day it can be, not the first.** September not paid, October paid Oct 5 and Oct 12, one returned Oct 20, September's own $0.00 of Oct 22: October $0, against $100. With a skip in place of that $0.00 the rule asks, because no day is kept, so the biller's own word gives less than the user's skip. The limit "Money recorded on this month is taken for this month's bill first" covers it by its words ("this month is too low by what that month took. It can read paid"). To ask instead takes one phrase: "on any day of a payment of this month up to the day it was closed or answered, or its figure fell".
3. **"Which of two months owes it"** speaks only of the next bill. The same holds for an older month that still shows as owing: September's payment returned, October paid twice, then one of October's returned. BillTap has September at $100 and October at $0, and the biller has them the other way round. The sum is right and a reminder is on. Say "another month's bill" for "the next bill".
4. **"The same amount stated again"** lists two causes. If Missing element 1 is taken, money that went to an older month which nothing shows cleared is a third, and belongs in the list.
5. **The first statement and a near payment of exactly its amount** (rule 1) still rests on nearness and amount. It is a stated limit about this month's own bill, not the exception DC-16 removed. Name it as such when the false "paid" cases are put to the owner by cause.

## Resolution Record

