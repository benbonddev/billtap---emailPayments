---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-26
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61), with rule 13 replaced under DC-16

Scoped re-gate 33 of 36. Only the first section of `APPROACH.md` was judged. Source: `/home/claude/ep-c12` at 9a63d7d.
Every figure below was worked by hand from a ledger, then from the rule's text. No candidate build was opened, and no built test was run.

## Proposal (verbatim summary)

A cycle's balance is worked under every reading its own statements allow. One figure is the answer; two are a question (`atLeastCents`, card `balance_check`), and the reminder stays on. Rule 13 is new: once there is a later word on another month of the bill, whatever was paid beyond this month's bill may be gone, so a payment that then comes back asks. Rule 14 keeps only what a statement of this month's own may hold, and money carried into this month. A past-due notice that nothing accounts for may already hold a later payment. The card names the later month's bill.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, a $0.00 hides an overpayment, and one return is then owed whole | verified | `src/engine/combine.ts`, step 5 of `combineFacts`: the balance plus what ended after it, less only the payments dated after it |
| 2 | X60: a second statement of what is left is read as the whole bill | verified | `combine.ts`, step 4: `expected` less every counted payment |
| 3 | No code outside `src/engine` reads `CombinedCycle` | verified | search of `src/`: `combine.ts`, `decide.ts`, `relate.ts`, `index.ts`, `types.ts`, and tests |
| 4 | `CARD_KINDS` and `CARD_ACTION_KINDS` feed the stored schemas and a compile-time match | verified | `records/records.ts:25-39,154-156`; `app/types.ts:127-129` |
| 5 | A closure by the user may have no day kept | verified | `records/records.ts:195-198`: `closedBy: 'skipped'`; `closedAsOf` is described for statements only |
| 6 | The biller's email dates its payment (rule 13: "One that the biller's own email dates after it was not") | **wrong** for a receipt that prints no payment date | 02:229: "else the email's Date header, marked as the sent date". `decide.ts:890-891` copies `claim.effectiveDate` into the attempt and drops `dateMeaning`. `PaymentAttempt` (`records.ts:113-118`) has no field for it, so the balance cannot tell the two kinds of date apart |
| 7 | The list of later words holds every word BillTap has on another month | **wrong** | Missing elements 2 and 3 |
| 8 | With one payment made since, the word's day is what matters, not the return's day | verified by ledger | A payment made between the word and the return either covers the month or leaves the later month's stated figure open. The total is right both ways |
| 9 | The greatest excess on any one word's day bounds what may be gone | verified by hand | On each day the money newly gone is at most that day's excess less what had already gone. Checked with replacements between two words |
| 10 | The five-day exception costs 72 false "paid" and saves 218 questions | arithmetic verified, runs unverified | 75 - 3; 3,242 - 3,024. The harness is withheld from this gate |

## Verdict & Reasoning

**(d) incomplete.** The form is right and should stay. Rule 13 follows the owner's decision and needs no new design. All its worked rows were checked against a ledger and hold, with one qualification: the row "by the biller's receipt: $0" holds only where the receipt prints its payment date (element 1).

Four histories still give one false figure as a fact with no limit that covers it. Three read paid with money owed. Each is answered by asking in one more place, and none needs a new mechanism. Elements 2 and 3 are the same sentence of rule 13.

**The owner's six conditions**

| # | Condition | Result |
| --- | --- | --- |
| 1 | No five-day exception | Met. Five days is now used only to widen the question |
| 2 | A payment after the return settles only where it demonstrably covers; care with late recording | **Not met** for a receipt dated only by its sending day (element 1). Met for the user's entries. An entry more than five days after the later word is a stated limit |
| 3 | Refunds (DC-15) | Met. A refund before the later word, after it, partial, told after the return, and one that is no bill money each keep the truth between the two figures |
| 4 | The question tells the months apart; the reminder stays on | Met, with note A |
| 5 | Late fees | Met. A notice with a fee and a later payment asks; the plain cases settle ($70, $75 paid: $0; $100, $105 paid: $0) |
| 6 | Validation | The comparison with and without the exception is there. The other counts are marked as taken before DC-16, so this is still owed before final approval. It does not block this gate |

## Missing Elements (verdict d only)

All four block. In each, the bill is fixed at $100.00 in BillTap, due on the 28th, unless said.

### 1. A receipt that prints no payment date counts as proof that the payment came after the later word (reads paid)

**History**

- Oct 28: $100 paid (A), by receipt.
- Nov 7: the user pays $100 again (C).
- Nov 8: November's own statement: $0.00. It prints no past-due line.
- Nov 9: A is returned.
- Nov 10: the receipt for C arrives: "Thank you for your payment of $100.00." It prints no date.

**Ledger**

| Day | Entry | Account owes |
| --- | --- | ---: |
| | October's bill | $100 |
| Oct 28 | A | $0 |
| Nov 7 | C | -$100 |
| Nov 8 | November's bill, $100; the statement shows $0.00 | $0 |
| Nov 9 | A returned | **$100** |

**The rule's text**

1. C's date is Nov 10, the day the email was sent (02:229).
2. The later word is Nov 8. Paid by then and standing: A, $100. Beyond the bill: $0.
3. C is dated after Nov 8 by "the biller's own email", so "it was not" there on that day.
4. A came back on Nov 9 and C follows it: $100 + $0 - $100 = **October $0, as a fact**. November's own $0.00 leaves November $0.
5. BillTap says nothing is due. The biller shows $100. C equals what October owes, so it can even close October by Auto.

The same payment entered by the user with a date of Nov 10 gives $0 or $100, which is right.

**No limit covers it.** The late-posting limit is for more than five days; this is three. The limit on a payment "made before a return but marked after it" says that where there is a later word "it asks (rule 13)", which is not so for a receipt. This is the case the owner's second condition names, and a receipt with no printed date is an ordinary one (02's own examples).

**Smallest change.** Drop the difference between the user's entry and the biller's receipt: any payment dated up to five days after the word's day may have been made by it. That removes a clause, needs no new field, and costs a question on some receipts that do print their date. If those are to settle at once, the exemption must be for a printed payment date only, and the attempt must then keep whether its date was printed or is the sending day (ledger 6). The row for a receipt of Nov 13 and the one for a receipt of Nov 3 change, or say "with its payment date printed", to match.

### 2. An older month closed by the user is not a word (reads paid)

Rule 13 takes "the user's word that closed it" and "the user's answer to its question" for a *later* month. For an *older* month it takes only a figure that fell. Rule 14's list of a month's figures holds BillTap's amount, statements, notices and a later month's $0.00, and neither the user's answer nor a Skip.

**History (Skip)**

- September: $100, nothing paid.
- Oct 5 and Oct 6: $100 each, both entered on October, to catch up.
- Oct 7: the card about September (03, "Otherwise, one question"): the user taps Skip.
- Oct 20: the payment of Oct 5 is returned. No email about November.

**Ledger.** Bills $200, paid $200 by Oct 6: $0. Returned Oct 20: **$100 owed**. The biller takes the oldest first, so it is October's.

**The rule's text**

1. November has no figure, closure, answer or payment. Its due date, Nov 28, is after the return.
2. September's only figure is BillTap's $100, so nothing fell. There is no older word.
3. "Nor is it [asked] where the payment came back before any later word": **October $0, as a fact**. September is closed at $0.

**The same with an answer.** September stated at $100 and paid Sep 4, then $110 stated Sep 5: $10 or $110, left open. $100 on Oct 5 and $10 on Oct 6 are entered on October. On Oct 7 the user answers September: "Nothing due". The $10 comes back on Oct 20. Ledger: $210 billed, $200 standing: $10 owed. The rule: October $0, September $0.

**No limit covers it.** "An overpayment that left without a trace" is about a refund no email told of, or a next bill never seen. Here BillTap holds the trace: a month it had as owing was closed with no payment to explain it, and the next month holds just that much too much. The approach's own row "September not paid, October paid twice to catch up" asks only because a later statement said $0.00.

**Smallest change.** For an older month, the day it was closed or answered while BillTap still had it owing is a word too. Where no day is kept, use the sentence already there for a later month. This also reaches an older month of no known amount that a $0.00 closed after a part payment, which rule 14 now leaves out ("only if the month has no payment by then").

### 3. A payment for the later month is not a word unless BillTap took it for the whole (reads paid)

**History**

- Oct 5 and Oct 12: $100 each for October, by receipt.
- Nov 8: November costs $120. The biller uses the extra and bills $20 on paper; no statement email.
- Nov 10: a receipt for $20 on November. BillTap has November at $100, so it asks, and the user records it without "That was the whole bill". November reads $80.
- Nov 12: the payment of Oct 5 is returned.

**Ledger.** Billed $220, paid $220, returned $100: **$100 owed**. The biller put $100 of October's money and the $20 on November, so November is paid and October owes $100.

**The rule's text**

1. November has no figure, closure or answer. BillTap did not take its payment for the whole.
2. So it "has none of these", and the later word is the due date, Nov 28.
3. The return of Nov 12 comes before it: **October $0, as a fact**. On Nov 28 or later the same return asks.

**No limit covers it.** The nearest needs "no email of it was read" and says that "BillTap can't know either". A verified receipt for November was read. The rule takes the due date "since the biller has billed it by then", and a payment for November says at least as much. The approach's own row with $30 for November asks only because the user tapped "That was the whole bill". That tap says nothing of October.

**Smallest change.** Delete the condition: the day of any payment recorded for a later month is a word, whatever its amount. This takes a clause out.

*Elements 2 and 3 in one sentence:* a word on another month is the day of anything BillTap read, or the user said, that shows it billed, paid or closed; for an older month, only where its own payments do not explain it.

### 4. Money carried into this month is missed when it was recorded a day or two late (a covered bill stated as owed)

**History**

- Oct 28: $100 for October, by receipt.
- Oct 31: the user pays October again, and enters it on October with a date of Nov 2.
- Nov 1: November's own statement: $0.00.
- Nov 5: autopay pays $100 for November all the same. Nov 8: that payment is returned.

**Ledger.** Billed $200. Paid $200 by Oct 31: $0 on Nov 1, as stated. Nov 5: -$100. Nov 8: **$0 owed**. October's extra covers November.

**The rule's text**

1. Rule 14, *Into this month*, wants more paid on October than its bill "by that day", Nov 1. By its dates October had $100 by Nov 1, exactly its bill. Nothing is read as carried in.
2. Rule 4: BillTap's $100 needs the payment of Nov 5, within five days, to reach $0.00, so that payment is in it.
3. Returned: **November $100, as a fact**, with Reopen's high alert. As built it is $0.

Dated Oct 31, the entry gives $0 or $100, as the approach's own example says.

**No limit covers it.** The limit on money paid beyond another month applies "where no figure of this month shows it". November's $0.00 shows it. Taking a bill another payment covers to owing as a fact is what the section says it never does (MN-04). *Out of this month* already counts "a payment dated up to five days after it among them (recorded late)"; *Into this month* does not.

**Smallest change.** Give *Into this month* the same words. It then asks: $0 or $100.

## Non-blocking notes

- **A. The card, where BillTap does not know what the later month owes.** After a later month's due date with no email of it, on a bill that varies, `laterMonthsOwe` has no figure. The line "Does $200.00 include November's ...?" then has no amount to name or take off, and the user may enter both months on October. That errs too high, with the reminder on. B3 should say what the card asks then, for the owner's fourth condition.
- **B. A notice after a return.** The third point says to take payments off "the statement before it", and does not say to add back one that came back between the two. $0.00 of Oct 20, a payment returned Oct 25, a notice of Oct 28 for $100, $60 paid Oct 30: the $0.00 plus the return accounts for the notice, so $40. Read to the letter nothing accounts for it, and it asks $40 or $100. One clause makes it plain.
- **C. The return dated just before the later word.** October paid twice, one returned Nov 7, November's $0.00 of Nov 8 having used the extra: October $0 against $100. I take this as covered by the limit on a return dated on or before a statement (03:161). That limit's example shows only a cycle's own $0.00, so a line for the later month's statement would help the owner's breakdown.
- **D. Counts.** The tables under "The counts below this line" are of the earlier form. They cannot support approval until taken again (condition 6). None was used here. The histories above suggest drawing receipts dated by their sending day, a skipped or answered older month, and part payments on the later month.

## What was checked and holds

- October paid twice with any November figure; both payments returned; one returned before the word; no November email, before and after its due date.
- One payment of $130 or of $200, returned; three payments with two words and a replacement between them.
- Paid again after the return by the user's entry inside and outside the five days, and by a receipt that prints its date; paid again in part.
- Refunds of $40 and $100 before and after the word, with the extra used and not used.
- BillTap's amount too high and too low, against the limits; a bill with no known amount.
- "Nothing due", and an amount entered, followed by another return and another later word.
- No question found on an ordinary paid bill, or on an overpaid one whose payment came back before any later word.

## Resolution Record

[EMPTY until the core records its routing under its declared verdict routing.]
