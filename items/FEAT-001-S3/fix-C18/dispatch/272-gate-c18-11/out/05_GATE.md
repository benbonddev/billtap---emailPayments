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

What a cycle owes is worked under every reading its own statements allow. One figure is the answer; two figures are a
question (`atLeastCents`, `balance_check`), with `remainingCents` the higher and the reminder on. Fourteen rules give the
readings. Rule 13 asks when a payment of an overpaid month comes back after a later word on another month. Rule 14 lets a
statement hold money recorded on another month. The user's answer becomes the cycle's balance as of its day.

Scope judged: only the first section of `in/APPROACH.md` (lines 5 to 206). The counts under "The counts below this line"
were not used. No expected figure here comes from code. All histories were worked by hand; nothing was run.

## Inline Map

**inline, unreviewed** (`/home/claude/ep-c12` at 9a63d7d)

- One function works out what a cycle owes: `combineFacts` (`src/engine/combine.ts:97-182`). A closure gives $0
  (:141), then the balance with later returns added back (:153-160), then the expected amount, then BillTap's amount.
- Outside `src/engine` nothing reads `CombinedCycle`, `combineCycle` or `combineFacts` (search of `src`, tests excluded).
- C10b keeps a dated $0.00 on an earlier cycle that payments had settled (`src/engine/decide.ts:1098`). This is the cause
  the section names.
- `cycleFacts` (`combine.ts:282`) already works from the whole state, so a bill's other cycles are within its reach.
- None of the names this section adds (`atLeastCents`, `note_owed`, `ownStated`, `laterWords`) is in the code
  yet, as the dispatch says.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | As built, a $0.00 hides an overpayment, so a return is owed whole | verified | `decide.ts:1098`; `combine.ts:153-160` |
| 2 | No reader outside the engine has to change for an optional field | verified | search of `src` for the three names, tests excluded |
| 3 | 03:161 puts a return dated on or before a statement in that statement | verified | 03:161; 05 CYC-41 (05:286) |
| 4 | A refund alone changes nothing | verified | 03:114; MN-13 (05:450); DC-15 |
| 5 | A small receipt can settle a month as the whole bill, by the user's word | verified | 03:109; CYC-21 (05:266) |
| 6 | A return named by its confirmation number ties whatever its day | verified | `owner.ts`, `resolveCorrection`: numbers are tried before the watch period |
| 7 | What was beyond the bill *on the later word's day* is all that a later bill can have taken | **wrong** | ME-1, ME-3 |
| 8 | The card names every month the biller's page may show | **wrong** | ME-2 |
| 9 | After a refund, the next statement settles the balance | **wrong** where it repeats the last amount | ME-4 |
| 10 | The simulation figures for the present form | unverified | being taken again; not relied on, not a gap |

## Verdict & Reasoning

**(d) incomplete.** The direction is right and fits the architecture: one pure function, one optional field that errs
toward owing, one card. Rule 13 is much smaller than what it replaced, and it is what the owner chose. I found no
question on an ordinary paid bill that has no later word. The text is not complete by its own test. In three places it
gives one false figure that no limit covers, though the evidence is in hand. In a fourth, the limit is worded too
narrowly. Each has a small change, and none needs a new mechanism.

**DC-16's six conditions**

| # | Condition | Finding |
| --- | --- | --- |
| 1 | No five-day exception as a ground for "paid" | Met as asked: rule 13's five days only add questions. But an extra payment dated *more* than five days after the later word still reads as cover, by its date alone (ME-1) |
| 2 | Replacement payments | Met for a payment made after the return, including one recorded late. Not met where the "replacement" was made before the return (ME-1) |
| 3 | Refunds (DC-15) | Met after a return, in either order, for partial, repeated and shared refunds. One limit is too narrow (ME-4) |
| 4 | The question tells the months apart | **Not met** where the next month is billed, no email of it was read and it is not yet due (ME-2) |
| 5 | Late fees | Met. $100 stated, notice of $110, $100 paid the next day: $10 or $110. $110 paid: $0 |
| 6 | Validation | Open by plan: results are being taken again. The comparison with and without the exception is there |

**Histories that came out right** (ledger first, then the rules): rule 1 at five and at six days before the statement;
two payments either side of that edge; an unseen payment behind a $0.00, then a return; the $0.00 with a payment marked
three days after it; three payments with "Nothing due" between two returns; replacements before and after the fifth day;
repeated later words with a payment used by each; a notice with a fee, paid twice; BillTap's amount too high with an
overpayment; a refund before, between and after a return; a part of October's money taken by a dearer November; the
rule 14 examples; an amount entered and an older payment returned after it.

## Missing Elements

### ME-1. Extra money paid after a later bill, but before the return, is still taken as this month's (rule 13)

**History.** $100 a month; BillTap has it right. November is due Nov 28.

| Day | Event | Account owes | Where the biller puts it |
| --- | --- | ---: | --- |
| Oct 5 | $100 paid for October | $0 | October |
| Nov 8 | November's statement: $100, $0.00 past due | $100 | November billed |
| Nov 14 | $100 more, recorded on October | $0 | November, the only bill open |
| Nov 20 | the Oct 5 payment is returned, named by its number | $100 | October open again |

**Ledger:** October owes $100, November $0.

**The text.** Rule 4: the $0.00 of Nov 8 counts the Oct 5 payment. After the return the payment of Nov 14 covers it: $0
with nothing gone. Rule 13: the later words are Nov 8 and the due date, Nov 28. On Nov 8 what was paid is $100, since
Nov 14 is six days later: nothing beyond the bill. Nov 28 is after the return, and by then the payment of Oct 5 is not
counted: nothing beyond. "What was paid since covers the bill and can't have been there on that day", so nothing is asked.
**October: $0, one figure.** The outcome is Correct, "the bill stays paid". November reads $100.

The same with the second payment dated Nov 13 asks, $0 or $100. One day decides, and the biller did the same thing.
A more usual form: October's only payment bounces Nov 12, the user pays on Nov 14, the biller's retry goes through on
Nov 15, and the Nov 14 payment bounces on Nov 20. The text again says October $0; the Nov 15 money had gone to November.

**Why no limit covers it.** The account's total is right only because November's figure is wrong the other way, which the
section's second paragraph counts as a gap. "An overpayment that left without a trace" needs that no email of the next
bill was read; it was. "Money recorded on this month" is about an *older* unpaid month. D-018 says that once there is a
later word, a payment that comes back asks. Condition 2 lets only a payment made *after* the return settle it.

**Smallest change.** In "What there was beyond the bill on that day", for a word on a **later** month: *that day, or any
day after it until the payment came back.* A later month stays billed. A payment made on or after the return still makes
up for it, so "Dated Nov 14: $0" (returned Nov 12) stands. Not needed for a word on an older month, where it would make
almost every return on a bill paid twice ask.

### ME-2. The card does not name a next month that is billed but unread, so its bill is entered twice ("The question"; condition 4)

**History.** $100 a month; this biller's statements are not read. November is due Nov 28.

| Day | Event | Account owes |
| --- | --- | ---: |
| Oct 1 | October billed | $100 |
| Oct 5, Oct 12 | $100 paid twice | -$100 |
| Oct 20 | $100 refunded, by email | $0 |
| Nov 1 | November billed, no email read | $100 |
| Nov 10 | the Oct 5 payment is returned | $200 |
| Nov 11 | the user opens the card; the biller's page shows $200 | $200 |

**Ledger:** October owes $100, November $100.

**The text.** Rule 12: the return was not made good and no figure holds the refund, so October is $0 or $100. BillTap
rightly asks. The card names each other month that BillTap "has read or been told something of, or that has come due".
November is neither on Nov 11, so it is not named. The line "Does $200.00 include November's bill?" is about the months
named, so it is not asked. The user enters $200.00. **October: $200, one figure.** November then adds its own $100:
$300 against a true $200.

It is not special to refunds. $100 stated and paid Oct 4, $110 stated Oct 5 asks from Oct 5 ($10 or $110). Answered on
Nov 3 with the $110 the page then shows, October owes $110 against a true $10.

**Why no limit covers it.** "The answer is the user's word" rests on the card having named November and the user having
said no. Here nobody asked. Condition 4 asks for just this: that the user does not "enter the same obligation twice".

**Smallest change.** In `otherMonthsOwe`: *and, once this month's due date has passed, the next month, whether or not
BillTap has read anything of it,* with BillTap's amount where it has one. The existing line and the existing Yes and No
do the rest: $200.00, Yes, leaves October $100.00.

### ME-3. A later month's payment shows the bill was out before it, but counts only from its own day (rule 13)

**History.** $100 a month, right in BillTap. November is due Nov 28; its statement was not read.

| Day | Event | Account owes |
| --- | --- | ---: |
| Oct 5 | $100 paid for October | $0 |
| Oct 12 | $80 more for October | -$80 |
| Nov 1 | November billed: $100 less $80, so the bill says $20 | $20 |
| Nov 10 | the $80 is returned | $100 |
| Nov 12 | $20 paid by autopay; its receipt is read for November; the user taps "That was the whole bill", as the bill said | $80 |

**Ledger:** $80 is owed, from October's returned money.

**The text.** The later words are Nov 12 (a payment recorded for November) and Nov 28. By Nov 12 the $80 had come back, so
it "is not in it": nothing beyond the bill on either day. **October: $0, one figure. November: $0** by the user's whole
bill (rule 8). BillTap shows nothing owed anywhere, against a true $80. With the receipt dated Nov 8 and all else the
same, the text asks: $0 or $80.

**Why no limit covers it.** The limit on a return dated on or before a statement rests on 03:161: a statement gives a
balance as of its day. A payment gives none; it answers a bill sent earlier. The limit "left without a trace" comes
closest, since no email of the *bill* was read. But its ground is that "BillTap can't know", and here BillTap holds a
$20 payment that the user called the whole of a $100 month. Rule 13 itself treats such a receipt as a later word, and its
own example (a receipt of $20 or $30 for November, "one of October's returned: October $0 or $100") gives no order.

**Smallest change.** Rule 13 already has the right wording for a word whose day is not known. Add to its list ("Where no
day is kept"): *a payment recorded for a later month, or the notice that scheduled one: the bill it answers was out
before it.* It "may have been the day of any payment of this month". Cost: an overpaid October with a payment returned
before November was billed asks once November is paid. That question has a later word, so it is a cost. If it is thought
too many, keep it to a payment below that month's amount.

### ME-4. A part refund and then the same amount again reads paid, and the limit stops short of it (rule 2; "A refund alone")

**History.** $100 stated Oct 1, $100 paid Oct 2, $40 refunded Oct 5, $100 stated again Oct 8 (a reminder sent without
regard to payments, as rule 2 describes).

**Ledger:** 100 - 100 + 40 = **$40 owed.**

**The text.** Rule 2, the reminder: the reading that leaves $0 stays as it was. Rule 2, the refund: the payment is six days
old, so it is taken off; with the refund that leaves $40, not $100, so nothing fits. **$0, one figure.**

**Why no limit covers it.** "A refund alone" is limited to "nothing after it" and says that the next statement settles
it. Here the next statement came and settled nothing. "The same amount stated again" names two other causes. Rule 2 also
says that "after a refund the same amount is no mere reminder", and then takes it for one.

**Smallest change.** Here I would widen the limit, not ask: *"and nothing after it, or only the same amount again"*. A
reminder adds nothing to a refund alone, which DC-15 and MN-13 leave as it is. Asking would also put a question on a paid
bill after any small promotional credit and a reminder, which DC-15 rules out. In rule 2, limit the sentence on "no mere
reminder" to a refund that accounts for the amount.

## Non-blocking notes

1. **MN-04's plain case can ask.** October's own statement of Oct 1 with $0.00 past due is a word on September. With $100
   paid Oct 3 and Oct 5 and one returned Oct 10, rule 13 gives $0 or $100, though September is closed and no later month
   is billed. It is a cost by the test. The limit "A bill that is covered can be asked about" should give this example,
   since many billers print that line every month.
2. **What counts as a later word.** The opening says "anything BillTap read"; the list says "a payment *recorded* for it".
   A November receipt whose card is unanswered, or a failure notice for a November payment BillTap never saw, fits the
   first and not the second. I read the opening as the rule. `laterWords` needs a source for both, since `cycleFacts`
   sees only stored records.
3. **The due date itself.** Rule 13 leaves out a payment that came back *on* the word's day. The limit speaks of a return
   *before* the due date. Say "on or before".
4. **"What was paid since"** (rule 13) does not say since what. Say "since it came back"; ME-1 turns on it.
5. **Rule 7's bounds can cross.** A bill that varies, $100 paid and returned, then $60 paid, then $0.00: at least $100 and at
   most $60. Rule 4 still gives the right $60 if that is returned, but the largest payment should be of those that stood.
6. **Two open questions at once.** The card should say that the other month's figure is not confirmed when it is the
   higher of two, and be worked out again after the first answer.
7. **"Not paid" on a refund's card.** The text does not say on which day the payment ends. If it is the day of the answer,
   a statement that already held the refund can have the amount added again. The refund's day avoids it.
8. **Rule 14, first statement.** Its example (paid Nov 5 after the statement of Nov 1, returned: $100) needs that only
   payments *before* the first statement go with moved money. Rule 1's words say so; rule 14's "up to five days after it"
   reads the other way. One cross-reference would settle it.

## Resolution Record

