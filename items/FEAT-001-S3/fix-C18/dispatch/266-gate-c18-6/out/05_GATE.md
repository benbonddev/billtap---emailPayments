---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-25
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61)

## Proposal (verbatim summary)

What a cycle owes is worked under every reading its own statements allow; one figure is the answer, two figures are a question (`balance_check`). `CombinedCycle` gains the optional `atLeastCents`; `remainingCents` stays the higher figure, so the reminder stays on. New in this version is rule 12 (DC-15): what was paid beyond the bill may have been refunded or used by a later bill, so a payment that then comes back has a higher figure beside its own. With it come rule 1's third bullet, rule 2's reminders, rule 6 on a larger payment, the $0.00 of rule 9, rule 10 with a statement, and what a past-due notice counts. X61: a link to an entry BillTap no longer lists is over.

## Inline Map

Inline, unreviewed. Read at `/home/claude/ep-c12`, 9a63d7d. The delta is not in this code.

- One function works out what a cycle owes: `combineFacts` (`src/engine/combine.ts`). Closed: $0.00. With a balance: the amount, plus payments that ended after its date, less payments after it (`:153-160`). With an expected amount: less every counted payment (`:164`). Otherwise BillTap's side (`:166` on).
- It works on one cycle's facts. Rule 12 is the first input that comes from another cycle; the proposal carries it in as `creditUses`, so the function stays pure and per cycle.
- `CombinedCycle` (`src/engine/types.ts:308`) is read only inside `src/engine`. Cycle fields that move with a replaced occurrence are in one list (`src/engine/state.ts:28`).
- A credit is tied to an accepted payment by number, or by equal amount within the watch period (`src/engine/owner.ts:783`). A match asks `refund_matches`; every other credit is ignored in silence (`src/engine/rules.ts:71-74`; `src/engine/decide.ts:303`). A credit may have no amount (`owner.ts:785`; 02:216, "Your payment was refunded.").
- Governing text: 03:21, 03:114, 03:161; 05 MN-01, MN-04, MN-13, MN-62; 00 principles 5 and 7; DC-14, DC-15.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | No reader outside the engine sees `CombinedCycle`, so an optional field errs the safe way | verified | `src/engine/types.ts:308`; the other uses are the engine's index and test fixtures |
| 2 | The higher figure as `remainingCents` keeps the cycle unsettled and its reminder on | verified | `settled` is `remainingCents === 0` with no flagged payment, `combine.ts` |
| 3 | A refund today leaves no trace on the cycle unless it equals or names a payment | verified | `rules.ts:71-74` |
| 4 | An undated $0.00 closes the cycle with no date today, so a later return can't be placed | verified | `decide.ts:1020`; 03:161 |
| 5 | A field left out of `MOVED_FIELDS` is lost on a move | verified | `state.ts:28-31` |
| 6 | New card kinds and actions pass through the stored schemas and one compile-time match | verified | `src/records/records.ts:25-39`, `:154-156`; `src/app/types.ts:129` |
| 7 | A refund can matter only as far as the bill was overpaid by the refund's day, or within five days after | **wrong** | Missing elements 2, 3 and 4 |
| 8 | A refund matters only when a payment comes back | **wrong** | Missing element 1 |
| 9 | Every refund email gives an amount | **wrong** | 02:216; ROLE-12; `owner.ts:785`. Missing element 5 |
| 10 | A later bill shows that it used a credit on its *first* statement | **wrong** | Missing element 6 |
| 11 | The measured counts (318,243 runs and the rest) | unverified | The evidence is withheld from this gate. The verdict does not rest on them |

## Verdict & Reasoning

**Incomplete.** The approach is right and fits. One pure function, readings in date order, the higher figure as the working figure, one optional field and one card is the smallest change that keeps MN-04 and still asks. Reusing Reopen is sound. Keeping the refund on the cycle, and not taking it from the evidence store that Disconnect erases, is sound. The rule's own examples in rule 12 come out right when worked from the ledger.

What is not complete is how far rule 12 reaches. It gives a refund one effect only: on a payment that comes back, and no further than the bill was overpaid about the day of the refund. Five histories fall outside that and are told as "paid", or too low, with the refund email in BillTap's hands. A sixth is the same failure with a later bill in place of the refund. That is the class DC-15 closed: evidence in hand, passed over. None is in the limits. The seventh element is the opposite error, a question on a bill that is paid.

I worked each history by hand from charges, payments, returns and refunds. I also wrote a small model of rule 12's text alone and checked the histories of elements 2, 3 and 4 against it. In all of them the bill is $100, and BillTap has it at $100 as a fixed bill, unless said.

## Missing Elements (verdict d only)

### 1. A statement after a refund is read as if the refund had not been told

Rule 2 calls a repeated amount a reminder, and lets a payment near the statement be one that "crossed" it. Neither looks at a refund. Rule 12 does not apply, since no payment came back.

- **History A.** $100 stated Oct 1. $60 and $40 paid Oct 2. $100 refunded Oct 5. $100 stated Oct 8.
  - *True:* 100 − 100 + 100 = **$100** owed.
  - *The rule:* the second $100 is a reminder and "tells nothing new". **$0, stated as fact.** The refund equals no single payment, so no card is raised at all.
- **History B.** $100 stated Oct 1. $30 paid Oct 2, $70 paid Oct 4. $70 refunded Oct 5. $70 stated Oct 8.
  - *True:* **$70** owed.
  - *The rule:* $100 less the $30 is $70, so the $70 payment "crossed" the statement. **$0, stated as fact.** Only the refund's own card is open, and the reminder is off.
- *Why no limit covers it.* The limit on repeated amounts names a payment that failed when "no email said so", or an equal new charge. Here an email said it. Its reason, that asking would reach every paid bill whose biller sends reminders, does not hold: this asks only where a refund was read before the statement.
- *How ordinary, which way.* A biller that refunds a payment and bills again is the usual course of a refund. Too low, and reads paid. No return is needed. MN-13 is not in the way: the statement moves the balance, not the refund.

### 2. A refund of money the bill needed counts for nothing

Rule 12 lets no more be gone "than was paid beyond the bill by that day (or within five days after)". When a payment on an exactly paid bill is refunded and the user pays again later, that amount is $0.

- **History A.** $100 paid Oct 5. $40 refunded Oct 8. $40 paid Oct 15. The $40 payment returned Oct 20.
  - *True:* 100 − 140 + 40 + 40 = **$40** owed.
  - *The rule:* by Oct 13 nothing was paid beyond the bill, so nothing is gone. The $100 stands. **$0, told as "stays paid".** The $40 matched no payment on Oct 8, so no card was raised.
- **History B.** The same with $100 refunded Oct 8, $100 paid again Oct 15 and returned Oct 20: true **$100**, the rule **$0**. A $0.00 of Nov 1 before the return changes nothing.
- **History C, the other direction of the same cap.** $60 paid Oct 5, $40 paid Oct 6, $60 refunded Oct 8, the $40 returned Oct 12: true **$100**, the rule **$40** as fact.
- *Why no limit covers it.* "An overpayment that left without a trace" is about refunds no email told of. This one was read and kept.
- *How ordinary, which way.* Histories A and B are DC-15's own case, a known refund and then a bounce, with a week between refund and new payment. Too low; A and B read paid. In both, the bill reads overpaid just before the return, so asking there puts no question on a payment that came back and was made again. History C needs a rule or a stated limit with its reason.

### 3. A refund dated after the return counts for nothing

A figure "counts only payments that stood on its date". So once the return is dated before the refund, nothing was paid beyond the bill by the refund's day. Yet a refund email that prints no payment date is dated by the day it was sent (02:229), so it is often dated days after the money left.

- **History A.** $100 paid Oct 4 and Oct 6. The biller refunds $40 on Oct 9. The first payment is returned Oct 10. The refund's email is sent Oct 12.
  - *True:* 100 − 200 + 40 + 100 = **$40** owed.
  - *The rule:* on Oct 12 only $100 stood, so nothing was beyond the bill. **$0, stated as fact**, and no card.
- **History B.** $130 paid once on Oct 4, returned Oct 10, the $30 refund of Oct 9 told Oct 12: true **$130**, the rule **$100** as fact.
- *Why no limit covers it.* Rule 12 says "whichever of the emails is read last", which is about reading order, not about dates. The five days either way that every other rule allows for late posting run in one direction only here. The limit on a return dated on or before a statement is about statements.
- *A second reading.* If "was paid by that day" is meant to include a payment that has since come back, both histories ask, correctly. The text must then say so.
- *How ordinary, which way.* Common where the bill was paid twice: the refund and the bounce fall in the same days. Too low, A reads paid. Asking here needs an overpayment before the return, so an ordinary retry is not touched.

### 4. "A payment made because another came back is no overpayment" is too wide

A payment dated on or after a return "makes up for that one", with no limit on how much and no check that anything was owed.

- **History.** $100 paid Oct 5 and Oct 6. The first returned Oct 8. The user, told of the failure, pays $100 again on Oct 9. The biller refunds the extra $100 on Oct 12. The payment of Oct 6 is returned Oct 14.
  - *True:* 100 − 300 + 100 + 100 + 100 = **$100** owed.
  - *The rule:* the payment of Oct 9 follows a return, so it is no overpayment, and nothing was beyond the bill. It stands. **$0, stated as fact.**
- *The same by amount.* $100 paid Oct 5 and returned Oct 8, $150 paid Oct 9, $50 refunded Oct 12, the $150 returned Oct 14: true **$150**, the rule **$100**.
- *Why no limit covers it.* The limit on a payment "marked after another came back" is about a wrong date and an unknown bill. Here every date is right and the bill is known.
- *How ordinary, which way.* Less common than 1 to 3. One account with no money returns both payments. Too low, and can read paid.

### 5. A refund whose email gives no amount

Rule 12 counts a refund "for its amount". The kept record holds an amount only "where the email gives them". Nothing says what a refund without one does. "Your payment was refunded." is the spec's own example of a credit (02:216, ROLE-12).

- **History.** $100 paid Oct 4 and Oct 6. A verified "Your payment was refunded." of Oct 8, no amount and no number. The first payment returned Oct 12.
  - *True:* **$100** owed.
  - *The rule:* a builder who follows "for its amount" takes nothing off: **$0, stated as fact.** Another takes the whole overpayment: $0 or $100, which is right.
- *Why no limit covers it.* The limits name a refund with no email, one whose signature fails, and one two bills could own. This is a verified refund of one bill.
- *How ordinary, which way.* Emails that name no amount are ordinary enough for the spec to list one. Too low, and reads paid.

### 6. A later bill that shows the credit on its second statement

Rule 12 looks only at a later cycle's "own first statement".

- **History.** October, $100, is paid Oct 26 and again Nov 2. November's statement of Nov 1 gives $100. The second payment posts, and a statement of Nov 10 gives $0.00 for November, which has no payment of its own. The payment of Oct 26 is returned Nov 12.
  - *True:* charges 200, payments 200, return 100: **$100** owed.
  - *The rule:* October **$0**, told as "stays paid". November $0.00, which stands by itself under rule 4. Nothing is asked on either bill.
- *It gets worse with more evidence.* If the statement of Nov 1 was never read, the $0.00 is November's first statement, and October asks $0 or $100. Reading one more email loses the question.
- *Why no limit covers it.* The limit names a next bill that varies and came out above $0.00, or whose price changed. This one is fixed, unchanged, and $0.00. The same holds for $100 and then $70, after an October paid with $130.
- *How ordinary, which way.* It needs a duplicate payment that posts after the next statement was made, and a corrected statement. Less common than 1 to 3. Too low, and reads paid on both cycles.

### 7. A past-due notice paid with a little more puts a question on a paid bill

"Where a payment dated in the five days after it would clear it and is not exactly its amount, that payment may be in it already."

- **History.** No own statement read. A notice of Oct 22 for $100 past due. $105 paid Oct 23.
  - *True:* **$0**. The notice shows the whole bill, so it counts no payment. The $105 cannot be in it unless there was a charge of $105 no one saw.
  - *The rule:* **$0 or $100**, a card, and the reminder on. As built $0.
- *Why no limit covers it.* The limit that accepts such a question names a *changed* statement and an answer. This notice changes nothing. The first half of the same sentence would settle it, but it needs "a statement before it", and it does not say that it goes first. With a $100 statement of Oct 1, two builders would differ (wording point 3).
- *How ordinary, which way.* A late payer who rounds up or adds the late fee the next day. The error is a question, not a wrong figure, so this is the least serious of the seven. Either the case where the notice equals the bill is taken out, or it is a stated limit with a count. The ordinary-month check has no notices in it.

## Limits I disagree with

These are stated, so they are not counted above. Under `OWNER.md` neither should stand with the reason given.

- **Rule 10 with no statement read ("the user's word stands, and the bill can read paid").** A receipt of Oct 10 for $100, returned Oct 14, then an entry of $100 dated Oct 12. If that entry is the same payment, $100 is owed and the bill reads paid. BillTap holds both facts, they fit two figures, and it states "paid". The reason given is that a test pins it. That is not one of the owner's two reasons, and asking would touch only a returned payment, never an ordinary paid bill. With a statement the same evidence asks. Ask here too, or put this one to the owner by name.
- **A verified refund "that two bills could own", listed as something BillTap "can't know".** BillTap does know that a refund was made; it does not know on which bill. The sound reason is the ownership rule: a credit acts only with one owner (03 rule 4; `rules.ts:72`), and MN-50. The text should give that reason, and the owner should see it as a choice and not as missing information.

I agree with the other limits that can read paid. For the payment of the first statement, the payment recorded late at exactly the statement's amount, and the plain reminder, the text shows the question would land on ordinary paid bills. A return dated on or before a statement is settled by 03:161. BillTap's own amount was accepted in DC-14. The charge no email showed is not in BillTap's hands.

## Wording points

These do not block.

1. **When a refund acts, against later figures.** Rule 12 does not say that a refund acts on its own day and that later figures are read after it. Three cases need it:
   - $100 paid twice, $100 refunded Oct 10, one returned Oct 12, $0.00 of Nov 1: must be $0, but "with that much of the overpayment gone" can be built as $0 or $100.
   - Refund Oct 8, "Nothing due" answered Oct 10, one returned Oct 14: must be $0 or $100. A builder who takes the refund as answered gives $0.
   - A statement or an answer above $0.00 dated after the refund already holds it. It must not be added again.
2. **A limit that contradicts rule 12.** "November's $40 in place of its usual $140" is lower by exactly the $100 overpayment. If BillTap has November at $140, rule 12 asks, and the limit says $0. State what BillTap has the bill at.
3. **What a notice counts.** Say whether the first clause (a statement less payments is the notice's amount) stops the second (a payment in the five days after may be in it). Say whether "less payments" includes none.
4. **Rule 1, first bullet against the fifth.** "Counts no payment" and "no payment near it is in it" leave open a payment made more than five days before. BillTap at $100, $100 paid Oct 1, $100 stated Oct 10, $100 paid Oct 12, $0.00 of Nov 1, the last returned: $0 by the first bullet, $100 by "once the cycle rests on a later $0.00". Say whether the fifth bullet belongs to the third only.
5. **One refund told twice.** "Where day, amount and number agree" does not say whether two missing numbers agree. The same number on two days is one refund; counted twice, the range is wider than it need be. Two real refunds of $40 on one day with no number count once, and leave a true $80 outside $0 or $40.
6. **"No payment of its own" (rule 12, a bill with no known amount).** Say "by then", as for the other case. Say that a bill marked as varying counts as having no amount.
7. **"What was left of the overpayment".** Say how refunds and uses add up in date order, and what happens when two earlier overpaid cycles feed one statement: $110 paid for each of two $100 bills, then $80 stated, fits neither cycle's $10 alone.
8. **Which cycle holds a refund.** "Read for the bill" and a field on one cycle differ. A duplicate for October refunded in November has November as its home cycle. Say that every cycle of the bill reads it. Say also whether a refund that names November's payment by number can still raise a question on October.
9. **Rule 6, "nothing else says what the bill was".** Say whether a past-due notice or the user's whole-bill amount counts as saying it.

## Resolution Record
