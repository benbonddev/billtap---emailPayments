# APPROACH: FEAT-001-S3 cycle-18 repair, re-entry amendment

verdict: pending (C12 goes to the final review without a cleared scoped re-gate, by the owner's waiver DC-17; C13 cleared at gate 252; the rest at gate 194)

## Delta for this gate: what a cycle owes when its statements can be read two ways (C12, X61)

Repository: `/home/claude/ep-c12` at 9a63d7d, which holds the whole repair as built. Everything below the next heading is the approach already cleared (gate 194 for C10a and C10d; C13 at gate 252). This delta replaces the form of gates 252 to 257 (Triage 23; DC-14). Gates 261 to 273 and closing review C32 read its earlier versions; this is the text with every gap they found answered. *Since gate 268* rule 13 is the owner's decision DC-16 (`OWNER.md`), and rule 14 keeps only what a statement of this month's own may hold. *Since gate 270* a word on another month is anything read or said about it; a receipt's date is allowed the same five days as the user's entry; a payment made more than five days before a first statement of BillTap's own amount may be in it or not (rule 1); the card names every other month that owes and asks of every amount whether it includes them ("The question"). *New since gate 272:* rule 13 says from when a later month may have taken the extra, and that its bill stays out: a payment made after the next bill counts too, and one for the next month shows that its bill was out before; an older month counts only where its own payments do not explain it; the card names the next month once this one is due, read or not; two limits are stated in full, a refund with the same amount again and which of two months owes. *New since gate 273:* the user's answer and a skip are among a month's figures (rule 14), and the mark "paid" in BillTap settles what the bill was and no more (DD-45, in the limits); an older month's bill was out all along (rule 13). *New since check 36:* a payment that a dated statement leaves out may be in it or not, and only a repeat with no statement date is a reminder (rule 2); a balance from before a newer statement says nothing beside it (rule 9); the read reaches the bill's oldest open or skipped month (B3); a payment after a past-due notice comes off it, unless something was owed before it and it explains the notice or is more than it (step 5, below). *What governs it* is DC-15 with its standard, that no evidence BillTap holds may be passed over, and DC-16 with its principle: BillTap may establish that a bill is covered from sufficient evidence, and never only because nothing says otherwise (D-018).

**What this delta owes, and what it does not.** On a cycle whose balance is $0.00, or whose own statements restate it: the true figure wherever the emails settle it to the cent; a question, with the truth between its two figures, where they do not; never "paid" on a guess outside the stated limits; no claim that takes a bill another payment covers to owing as a fact (MN-04), and none that does so in silence; no question on an ordinary paid bill. *After DC-16:* once there is a later word on another month, a question about a bill that turns out to be covered is right, and not a gap; "paid" stated because nothing speaks against it is one. The owner asks that the design stay bounded: where a history shows one more place the extra money went that rule 13 does not ask about, the answer is to ask there too, not one more clause. One exception to MN-04 is stated among the limits: a past-due notice that a payment crossed, read by its date as 03:161 says. A history belongs to this gate where the rule states one figure that is false and no limit covers it, where it asks although the emails settle the balance and there is no later word (rule 13), or where the two figures leave the truth out. The rule works one cycle at a time, and so does this test, with one addition: a cycle's figure that is right only because another cycle's is wrong is a gap too, unless a limit names it. *What may be a limit* (the owner, 2026-12-25): what BillTap cannot know, and the consequences of an amount the user set wrong. Evidence in hand that is passed over, or that fits two and is read as paid, is a gap; so is a new question on an ordinary paid bill. That two bills with the same emails get the same question is a pass, not a gap.

**Required behavior.** R9, from 05 MN-04: a late failure notice for one payment never reopens a bill that another payment covers; 03's Correct row (03:48, 03:68). R2, 03:21: arrival order never decides what happened to the money. 03:161 and 07 step 5: a payment that failed after a statement is added back to that statement's balance. 05 MN-62: a payment a statement already counts never comes off it again. 05 MN-01: a past-due email never closes a bill. 00 principle 5: when rules cannot decide, BillTap asks a one-tap question; it never guesses. Principle 7: a false "paid" is the worse mistake. DC-14 (the owner, 2026-12-25): ask what the biller shows where the emails cannot settle the balance. DC-15 (the owner, 2026-12-25; `OWNER.md`): where a known refund makes it uncertain that a bill is still covered after a return, ask, and keep the reminder on; a refund alone changes no balance (05 MN-13); no new question for ordinary payments that a refund cannot affect. DC-16 (the owner, 2026-12-26; `OWNER.md`): once a later bill is in, a payment of an overpaid month that comes back asks; neither the day of a payment nor a next bill of the usual amount shows that the month is still paid; a payment made after the return settles it only where it demonstrably covers what is owed; the question tells the two months apart.

**Cause.** C10b writes a $0.00 balance on every earlier cycle that payments had settled, so that a later return is owed in every reading order. $0.00 cannot show an overpayment. $100 bill, $100 paid Apr 28 and May 6, $0.00 past due May 10, the first returned May 20: $100 owed as built, against a true $0 (`../build/C18-ADJ-5.md`, F1). Two older defects have the same root, that BillTap does not ask what a figure already counts: X60, where a second statement of what is left is read as the whole bill, and X56 (a), where a past-due notice read after the payment that answered it is lost when that payment is returned.

**What went wrong with the first answer.** Up to gate 257 this rule worked out which payments a statement already counted: the set whose sum came nearest, with exceptions for a payment five days either side and for one of exactly the statement's amount. Four checks in a row found a history where a clue pointed the wrong way, and Triage 23 and an outside review each found one more. The emails do not always hold the answer. So the rule now keeps to what they settle to the cent, and asks otherwise.

**What went wrong with the second.** From gate 265 to gate 268 most gaps were one question in a new place: October was paid twice, one payment comes back, and the extra had gone where the rule did not look: a lower next bill, a refund beside it, a dearer bill, an older month, another month's own second statement, a next bill above the usual amount. The rule then said "still paid" unless it found where the money went. Triage 24 turned it round, and the owner took it without its one exception (DC-16).

**The rule.** *What a cycle owes is worked under every reading its own statements allow. One figure is the answer. Two figures are a question.*

A *reading* is an amount as of a date and the payments it already counts. It leaves owed: the amount, plus the payments in it that ended after its date, less the payments not in it that stand; never below $0.00 (07 step 5). A reading is *real*, or only *possible*: nothing speaks against it and nothing for it. The cycle's own statements, with the $0.00 it keeps in its place among them, are read in date order, each against the readings before it (`src/engine/balance.ts`, new): of one date the larger amount alone, after a $0.00 of that date. A statement that prints no statement date is placed by the day its email was sent (rule 9). *Near* a figure means dated within five days of it either way, the fifth counted: a biller posts late and a user records late (03:33). A figure counts only payments that stood on its date. *A payment that follows a return is not in an older figure:* one dated on or after the day another came back makes up for that one, so no figure from before that return counts it (exceptions in rules 4 and 13).

1. *Where it starts.* The user's answer, where there is one (below). Else the first statement:
   - It says what the bill is, and counts no payment (07 step 4). Where it is BillTap's own amount, no payment near it is in it.
   - Where BillTap's amount, less payments, is its amount to the cent, it says what is left and counts those payments. They are chosen as in rule 2: every payment dated more than five days before it, and some choice of those near it; one that this leaves out may be in it or not, as there. BillTap at $100, $60 paid Oct 1, $40 stated Oct 5: $40 owed. Where more than one choice fits, the one with the earlier payments counts, and what is left is the same: $40 paid Oct 3 and Oct 6, $60 stated Oct 5: $20. If the choice that counts holds a payment dated after the statement, both meanings are real: BillTap at $100, $50 paid Oct 2 and marked Oct 4, $50 stated Oct 3: $0 or $50. The same where only a payment recorded more than five days after it completes the sum (rule 3): BillTap at $100, $40 stated Oct 5, $60 entered with a date of Oct 12: $0 or $40. Where it says what the bill is, the next bullet holds beside it: BillTap at $100, $100 paid Oct 30, $70 stated Nov 4, $30 paid Nov 13: $0 or $40.
   - Otherwise a payment dated before it may be in it or not, and both are real. A bill that varies, $60 paid Oct 1, $40 stated Oct 5: $0 or $40. $100 paid Oct 4, the first statement read for a new $30 charge, Oct 9: $0 or $30. BillTap at $100, $100 paid Oct 1, $100 stated Oct 10: $0 or $100, since a biller that had that payment would hardly ask for the whole bill. One such payment is taken for the payment of it, and that it is in it is only possible: the only one of the cycle by then, within five days before it, and exactly its amount, as when autopay runs just before the statement comes. The same for any payment of its own day or after it.
   - Once the cycle rests on a later $0.00, a payment dated more than five days before the first statement is in it: the biller had posted it. Where that statement is BillTap's own amount, that it is the bill and counts none is real beside it: BillTap at $100, $100 paid Oct 1, $100 stated Oct 10, $100 paid Oct 12, $0.00 of Nov 1, the last returned: $0 or $100.
   - A first statement of $0.00 is read against the amount known for the bill (rule 6 or 8) or, where none is, by rule 7. Where none is and a statement above $0.00 follows it, it counts what was dated by it.
2. *A later statement that payments account for to the cent tells nothing new.* What a reading leaves owed then, payments in it that came back by then added, less the payments dated more than five days before the statement, less some choice of those near it, is its amount. It counts those. **One real reading that accounts for it is enough: the others fall away.**
   - $100, $60 paid Oct 1, $40 stated Oct 5: the $60 is in it. $40 owed; as built $0 (X60).
   - $100 stated and paid Oct 4, $110 stated Oct 5 ($10 or $110), $50 paid Oct 8, $60 stated Oct 12: $110 less $50. $60 owed.
   - *A payment that it leaves out.* A statement that prints a date of its own is the biller's word of that day, and BillTap holds it (DC-15). So is an email that prints no such date but gives an amount not shown for the bill before, for a reminder only repeats one. A payment dated before it that what accounts for it leaves out may not have reached the biller, or it paid an older month, or as much was charged again. So it may be in it or not, and both are real. That it was made only a day or two before is no ground for "paid" (DC-16). $100, $40 paid Oct 1, $60 paid Oct 8, $60 stated Oct 9: $0 or $60. $100 stated Oct 1, paid Oct 2, $100 stated Oct 8: $0 or $100. $100, $40 paid Oct 2, $30 paid Oct 9, $100 stated Oct 10: $30 or $100. $100 stated and paid Oct 4, $110 stated Oct 5 and again Oct 12: $10 or $110. If that payment then comes back, both stay: $100 or $200 in the second. One dated on its day or after it is not in it: $100 stated Oct 1 and again Oct 3, paid Oct 5: $0. (One of its very day may be, where money may have left this month for another by then: rule 14.) An email that prints the date of the statement before is that statement, read again (03:161).
   - *An email that prints no statement date and gives an amount shown for the bill before may be a mere reminder:* the amount of the statement before, or of an earlier one of the cycle, or the user's answer, or BillTap's own on a bill not marked as varying (rule 9). Billers send them without regard to payments ("if you have paid, disregard this"), with the amount and the due date. *It settles nothing.* Every real reading stays as it was, whether or not it fits, and the day of the email is no newer figure of the biller's (rule 12) and shows no fall (rule 14), on this month or another. (That the month's bill is out it does say: rule 13.) $100 stated Oct 1, paid Oct 2, "$100.00 due Oct 15" sent Oct 8: $0. *But BillTap may have been told what accounts for it:* a refund (below), or money that may have left this month for another by then (rule 14). Where that makes the amount to the cent, together with the payments, it is real beside the others. The same history with $100 refunded by an email of Oct 5: $0 or $100; with $40 refunded: $0. The same history where the user skipped September and BillTap has no payment for it: $0 or $100. $100 stated Oct 1, paid Oct 2, $10 stated Oct 7, the $100 returned Oct 11, "$10.00 due Oct 15" sent Oct 12: $10 or $110, as before it; $10 paid Oct 13: $0 or $100. $100 stated Oct 1, $60 paid Oct 4, $100 stated Oct 5, the user answers $40 on Oct 6 and pays it Oct 8, the $60 returned Oct 9, "$40.00 due Oct 15" sent Oct 10: $0 or $60. That a payment made since is in it, and as much was charged again, is only possible.
   - *Where no real reading leaves that amount or accounts for it,* it may as well be a new charge: the statement by itself is real beside them (rule 3). $100 stated Oct 1, $60 paid Oct 2, $40 stated Oct 5 and paid Oct 6, "$100.00 due Oct 15" sent Oct 12: $0 or $100. $100 stated Oct 1, paid Oct 2, $100 stated Oct 8, "Nothing due" on Oct 9, "$100.00 due Oct 15" sent Oct 14: $0 or $100. $100 stated Oct 1, $60 paid Oct 2, $40 stated Oct 5, the $60 returned Oct 8, "$40.00 due Oct 15" sent Oct 10: $40 or $100. A statement that prints a date after the answer's day is the biller's newer word: $100.
   - *A payment made before the statement before may as well be in both,* in a reminder too, and that is real: a biller that has it and says twice that money is due should be asked about. A bill that varies, $50 paid Oct 1, $50 stated Oct 3: $0; stated again Oct 5: $0 or $50.
   - *And where a payment in a reading that was only possible has come back,* and the payments since bring that reading to the amount again, it is real beside the reminder. A bill that varies, $50 paid Oct 2, $50 stated Oct 3, that payment returned Oct 8 and $50 paid again the same day, $50 stated Oct 14: $0 or $50.
   - *A refund an email told of may be in a statement too* (rule 12): the other way round, and never surely. So the same is tried with the refunds dated by the statement or up to five days after it, as many of them as fit. (A refund told after the statement goes only with payments dated by it; one dated by it goes with a payment marked just after it only where those dated by it do not do.) Where that accounts for the statement and payments alone do not, it settles it: $100 stated Oct 1, $60 and $40 paid Oct 2, $100 refunded Oct 5, $100 stated Oct 8: $100, since the refund accounts for it. (In an email that prints no statement date $0 stays beside it: above.) $100 paid and $40 refunded, $40 stated: $40. Where payments alone account for it as well, both are real: $100 stated Oct 1, $30 paid Oct 2, $70 paid Oct 4 and refunded Oct 5, $70 stated Oct 8: $0 or $70. The same holds for a first statement read against BillTap's amount (rule 1); and where that statement is BillTap's own amount, or BillTap has none, payments and refunds before it that come to nothing may all be in it.
3. *A later statement that no real reading accounts for shows a charge or credit no email named.* These are then real, side by side:
   - *The statement by itself.* A payment dated more than five days before it, or that every reading before it counted, is in it, and so is every refund dated by it. Any other near it may or may not be. One is certain: a payment of its own date or after it, and exactly its amount, pays it; that it is in it is only possible. (One of its very date may be in it here too: rule 14.)
   - *The statement by itself, with a return already in it.* A payment it surely counts that came back in the five days after it may have come back before the biller stated it, and the email said so later. Then the return adds nothing to it. $100 stated Oct 1 and paid Oct 5, returned Oct 10 with a $25 fee, $125 stated Oct 12, the return's email of Oct 13: $125 or $225. The same if $125 is stated again before that email comes. *That is said of this figure alone.* A later one that nothing accounts for counts the payment where it stood on that day: $100 stated Oct 1, paid Oct 2, $10 stated Oct 9, the bill's own $0.00 of Oct 11, the $100 returned Oct 13: $100. With $30 stated Oct 11 in place of the $0.00: $30 or $130.
   - *A reading that was only possible,* where payments account for the statement from it by rule 2. It is real from then on. Beside it, the only reading of the statement by itself that is real is the one in which no payment near it is in it.
   - *A payment the biller had not posted yet.* Take what a real reading leaves owed then, and take off it only some of the payments dated more than five days before the statement, or none of them, and some choice of those near it. Where that is its amount to the cent, it is a reading too: $100 stated Oct 1, $40 paid Oct 2 and $30 Oct 3, $70 stated Oct 10: $30 or $70. It is not used where a possible reading already accounts for the statement by rule 2, and the payments it had put in the statement before were all dated by that one: then nothing needs to be unposted.
   - *A payment the user recorded late.* The other way round: take off what rule 2 takes off, and one or more payments dated more than five days after the statement. Where that is its amount to the cent, it is a reading too. $100 stated Oct 1, $60 paid Oct 3, $40 stated Oct 5, the $60 entered with a date of Oct 12: $0 or $40.
   - $100 stated and paid Oct 4, $110 stated Oct 5: $10 or $110. $100 stated and paid, a new $30 charge paid Oct 8, $30 stated Oct 9: $0 or $30. $100 stated Oct 1, $30 paid Oct 9 and marked Oct 11, a $35 charge, $105 stated Oct 10: $75 or $105.
4. *A $0.00 counts what was dated by it, and may stand for a credit.* A payment dated up to five days after it is in it where the reading needs it to reach $0.00: $100 paid Oct 31 and marked Nov 2, $0.00 of Nov 1, returned: $100 owed. A reading that still leaves something owed on that date is dropped when another does not. What was paid beyond the bill stays with the reading as a credit. So $100 paid twice, $0.00, one returned leaves $0, and both returned leave $100; where a later month's bill gave that $0.00, rule 13 adds what may be gone. Where refunds are dated by the $0.00 there are two readings: without them, and with as much of them as the payments still cover, which leaves less credit. If every reading leaves something owed, a payment or credit BillTap never saw closed the gap: the $0.00 stands by itself, and that it counts a payment dated just after it, one that follows a return included, is only possible.
5. *What is only possible counts under a $0.00.* While the cycle rests on a $0.00, every reading counts, for leaving one out would let BillTap say "still paid" on a guess. They all give $0 until a payment comes back. Elsewhere only real readings count: a payment made two days after a statement asks nothing.
6. *BillTap's amount* (`owedCents`, for a bill not marked as varying: 07 step 4; 03:108) stands for the bill where no statement above $0.00 gives one. It is trusted as the owner chose (DC-14); see the limits. One payment larger than it says that it may be out of date. So where nothing else says what the bill was (an own statement above $0.00, the user's word, or a past-due notice of exactly BillTap's amount), and on BillTap's amount it would read paid, the bill may have been that payment's amount too. BillTap at $50, $100 and $50 paid, the $100 returned: $0 or $50. While the payments stand this changes nothing.
7. *Nothing says what the bill was* (it varies, `owedCents` is $0.00, or the amount was assumed from the usual range): under a $0.00 the bill was at least the largest payment dated by it or near it that stood then (the largest of all, where none did), and at most the sum of those of them that had not come back by that $0.00. Each is read through that $0.00 by rule 4. One payment returned is owed whole, also one marked the day after the $0.00. With two of $100, one returned: $0 or $100. $80 paid, $0.00 of Nov 1, returned Nov 2, $80 paid again Nov 7: $0, since the second follows the return; dated Nov 3: $0 or $80 (rule 13).
8. *The user's whole bill* is less every payment that stands, as stated. It answers the statements read before it, as built.
9. *A statement that prints no statement date,* only a due date, gives its figures as of the day its email was sent. Every email has that day (03:21), and it is the date a claim gets today where none is printed (02:229; NOTES A20). It places the figures among the others, and a $0.00 of the cycle's own closes it as of that day, so a payment that comes back later is owed (03:161), where as built its date was unknown and the return went to Reconcile. Such a statement still opens no window, writes no balance above $0.00 and settles no earlier cycle. A balance the cycle keeps from before it, a $0.00 or an older statement's amount, says nothing beside it: it is one of the figures read. So the figures are those of the same statement with that day printed on it, but for rule 2's repeated amount: $100 and $50 paid Sep 30 on a $100 bill, $0.00 of Oct 1, the $100 returned Oct 7: $50, and still $50 after "$50.00 due Oct 15" sent Oct 13. $100 stated Oct 8 and paid Oct 10, then "$30.00 due Oct 28" sent Oct 16 for a new charge: $30. What is kept says that the day is the email's (`sent`), for an amount stated again reads otherwise without a date of its own (rule 2).
10. *An entry of the user's just like the payment that came back* (its amount, dated within five days of it and before its return, not marked as another payment) may be that payment entered again. BillTap holds both facts and they fit two figures, so the higher one leaves the entry out, whether or not a statement of the cycle has been read: a receipt of Oct 10 for $100 returned Oct 14, then an entry of $100 dated Oct 12: $0 or $100.
11. *A past-due notice older than the $0.00* is a reading of its own: its amount, which counts what was dated by it. It is read through that $0.00 by rule 4 alone, never beside the statements' readings. Where the payments after it do not bring it to $0.00, the $0.00 stands by itself for it, and counts what was dated by the $0.00. Neither figure is below what it leaves: a late charge comes after the bill (07:383; 05 CYC-41).
   - $100 stated Oct 1 and paid Oct 20, a notice of Oct 21 for $110, $10 paid Oct 24, $0.00 of Nov 1: $0. The $10 returned: $10. The $100 returned instead: $100. One payment of $110 on Oct 20 in place of both, returned: $110.
   - $100 paid Oct 16, a notice of Oct 18 for $100, $0.00 of Nov 1: $0, and $100 if the payment comes back.
12. *A refund is money that went back, on its own day* (DC-15). Each verified refund or credit read for the bill is kept (`note_credit`). By itself it changes nothing: no balance, no payment, and no question but its own (03:114; MN-13). It counts in two ways, and no other.
   - *A figure of the biller's speaks for it:* rules 2 to 4. The user's answer holds the refunds dated before it too, and one of its own day or up to five days after may be in it or not. A figure that holds a refund is not raised by it again.
   - *A payment came back and was not made good.* That is: it came back after the date of the newest figure given for the cycle, by its own statements, its $0.00, a past-due notice or the user's answer, and less is paid now than was at some time since (a payment marked on the day it came back, or later, had been paid all the same). Then a refund that no figure holds adds its amount to the higher figure, whether it is dated before the return or after it, and whichever email is read last. (A reading that counts payments but not a refund dated by its figure takes that refund for none of this bill's money, and adds nothing.)
     - $100 paid twice, $100 refunded, one returned: $0 or $100; $40 refunded: $0 or $40. $130 paid once, $30 refunded, returned: $100 or $130.
     - Money the bill needed counts the same: $100 paid Oct 5, $40 refunded Oct 8, $40 paid Oct 15 and returned Oct 20: $0 or $40. $60 and $40 paid, the $60 refunded, the $40 returned: $40 or $100.
     - The refund told after the return: $100 paid Oct 4 and Oct 6, the first returned Oct 10, $40 refunded by an email of Oct 12: $0 or $40.
     - Returned and paid again: nothing is asked, whatever was refunded. $100 paid Oct 5 and Oct 6, the first returned Oct 8, $100 paid Oct 9, $100 refunded Oct 12: $0. The payment of Oct 6 returned as well: $0 or $100.
     - No refund and no later word on another month (rule 13): $0, and nothing is asked (MN-04).
   - *How much.* Its amount, and no more than was paid by its day: a payment of the next five days counted, and one that came back in the five days before; all refunds together, no more than was ever paid by then. Where the email gives no amount ("Your payment was refunded.", 02:216): the payment it names, else the largest one paid by then. One number is one refund, however many emails tell of it; without a number each email counts, since they may be two: $40 told on two days: $0 to $80. One that names another cycle's payment by its number counts there alone; every cycle of the bill reads the others.
   - *The refund's own question answered* ("Is October still paid?"). "Not paid": the payment's end says it, as of the refund's day, and the refund no longer counts beside it. "Still paid": the refund stays noted, and since the user may know that it was none of this bill's money, everything is read with it and without it: $100 stated Oct 1 and paid Oct 2, $100 refunded Oct 5, "Still paid", $100 stated Oct 8: $0 or $100.
   - *One that two bills could own* has no owner: its outcome is Ignore, as built, and it moves nothing (MN-50). But BillTap knows that money went back on one of them. So it is noted on each (`shared`) and read with it and without it, as above. A bill asks only where its own payment came back and was not made good, or its own statement fits the refund. $100 paid Oct 4 and Oct 6 on bill A, $100 refunded Oct 10 with nothing to say on which of two bills, A's first payment returned Oct 14: $0 or $100 on A, and nothing on B.
   - *One of exactly the amount of a payment that came back in the five days before it* is that return told again: $100 paid Oct 4, returned Oct 8, a credit of $100 on Oct 9: $100. It counts only as far as other payments stood then, or more had been paid than the bill: $60 and $40 paid, the $60 returned, a credit of $60 the next day: $60 or $100.
13. *What was paid beyond this month's bill may be gone once another month may have taken it* (the owner, DC-16; D-018). The biller keeps one account. It sets such money against the next bill, or an older one, and prints only what is left. So from then on BillTap can't show that it is still this month's, and it does not try to work out where it went.
   - *A later word* says that another month may have taken it. *A later month* may from the first day BillTap knows its bill to be out: the day of a statement or a past-due notice of it, whatever the amount, or with none; of the $0.00 or the user's word that closed it; of the user's answer to its question; its due date. A payment recorded for it, or a notice that scheduled one, answers a bill that was out before it. Where no statement, notice or due date of it is dated by the day of such a payment, or no day is kept (a skip, here or in BillTap; a due date the user moved; details the user removed), the bill may have been out once this month's own due date had passed (from the first, where the user moved that date). The $0.00 a later month's statement gave this one is that statement's day.
   - *An older month's* bill was out all along. So it may have taken a payment of this month on that payment's own day, up to the day it was closed or answered, or its figure fell, by more than its own payments explain (rule 14); where no day is kept, any payment of this month, until a month after that one is shown clear (rule 14). Where BillTap doesn't know what its bill was, its payments explain nothing, unless the user said that one was the whole of it.
   - *What there was beyond the bill on that day* is what was paid on this month by then and stood, less the refunds dated by then, less the bill. A payment that came back by then is not in it (03:161). One dated up to five days after a statement, a notice, an answer, a close or a payment may have been made by it, also where it is dated after another came back: a user records late, and a receipt that prints no payment date bears the day it was sent (02:229). A due date allows no such days. A payment the user undid or took out counts on no day.
   - *A later month's bill stays out.* So each payment of this month made since, that stands, may have gone there as well: the day of each is looked at too. On the day of one made after another came back only what stood then counts, so it still makes up for the one that came back.
   - *The higher figure* is what a reading leaves with all of that gone, on the day there was most of it. The lower is what it leaves with none of it gone. What the other month's figure is makes no difference. By the figure a reading rests on, no more had gone than the credit it leaves with what it may have missed: October paid three times, November's $0.00 of Nov 8, one returned Nov 12, "Nothing due" on Nov 13 (a credit of $100), a second returned Nov 20: $0 or $100, not $200.

   While every payment stands nothing is asked. Nor is it where the payment came back by the day of the first later word, or where what was paid since it came back covers the bill and can't have been there before.
   - $100 a month, October due Oct 28 and paid Oct 5 and Oct 12, any November statement of Nov 8, of $0.00, $10, $80, $100 or $120. One payment returned Nov 12: October $0 or $100. Both returned: $100 or $200. One returned Oct 16 or Nov 5 instead: $0. No email about November at all, due Nov 28: returned Nov 12, $0; returned Dec 2, $0 or $100. $130 paid once on Oct 12 and returned Nov 12: $100 or $130.
   - *Paid again.* The same, one returned Nov 12, and another $100 dated Nov 13, five days after the statement: $0 or $100, since it may have been made before the return. Dated Nov 14: $0.
   - $100 paid Oct 28, November's usual $100 of Nov 1, $100 more dated Nov 3, the first returned Nov 5: October $0 or $100.
   - *Paid beyond the bill after the next one was out.* $100 paid Oct 5, November's $100 of Nov 8, $100 more recorded for October on Nov 14, the first returned Nov 20: October $0 or $100, since the biller may have put the second on November. The second returned instead: $0.
   - *A bill nobody read.* $100 and $80 paid for October by Oct 12, no November statement read, the $80 returned Nov 10, a receipt of $20 for November on Nov 12: October $0 or $80. Returned Oct 20, before October was due: $0.
   - September not paid, October paid twice to catch up, November's $100 with $0.00 past due, one returned: October $0 or $100. One payment of $200 for both months, returned: $100 or $200 on the month that holds it, and $0 on the other. The same where September's own second statement says $0.00, or the user skips it or answers "Nothing due" after the second payment, with no word on November at all, also where that $0.00 comes two days after the return. September paid by its own $100: its $0.00 says nothing of October.
   - October's $100 paid twice, no November statement read, a receipt of $20 or $30 for November, one of October's returned after October's due date: October $0 or $100, and November owes the rest of its bill, or nothing where the user said that this was the whole of it.
14. *Money recorded on one month may have paid another.* A biller takes the oldest month first and carries over what is left. So where what it showed for a month fell by more than that month's own payments explain, the rest was a payment BillTap does not know, or money recorded on another month.
   - *A month's figures,* in date order: BillTap's amount for the bill, where it has one, then its own statements, the past-due notices about it, the $0.00 a later month's statement gave it, the user's answer about it, and, for an older month, a skip, as $0.00. A skip keeps no day: it may be of the day of any payment of this month, until a month after the skipped one is shown clear by a $0.00 of the biller's or the user's answer, for the oldest is paid first. Where the month had two figures when it was skipped, the higher was still owed.
   - *A fall* is the figure before, less the month's payments since, plus what came back since (a later month's payment among it, where it may have paid this one; and what another month had left over for this one, on the day that ended: the last bullet), less the new figure. *A figure of the biller's shows at least as large a fall as the month had open:* what its own figures, payments, returns and refunds left owing just before that day (rules 1 to 13), the higher where they left two. For a question that a later bill settles may have been settled by this month's money. Where nothing says the month's amount, neither holds: a $0.00 is then such a fall, of any amount, only if the month has no payment by then.
   - *Which payments explain it.* A payment that the figure before takes as made for it is one since: of a statement's own day, or taken so of a first statement by rule 1. But money paid on the month by the day an older one's figure fell so may have gone there: up to that fall, the earliest first, it explains nothing here, for money can't clear two months. A payment that came back counts in full all the same: the month it had paid owes it again, whichever that was.
   - *One recorded late.* For a fall that asks whether money left *this* month, the other month's own payment recorded in the five days after its figure explains it first, also where it has come back since, all of a $0.00 or a part that fits a higher figure; one of exactly that figure pays it, and explains nothing.
   - *Out of this month, in its own statement.* Such a fall of another month may be in a statement of this month's own above $0.00. That of an older month may be under this month's $0.00 as well, as far as this month's payments cover it (rule 4). As much as was paid on this one by the day of the fall may have gone there, a payment dated up to five days after it among them (recorded late). It is read like a refund of that day (rule 12), with it and without it; a reading that holds it holds payments of as much, for it was paid on this month first. This month's first statement holds it only together with the payments dated by it, its own day included, and then all of them, whatever the two amounts are, since a charge on the other month hides a part of its fall. The reading stays when a $0.00 follows (rule 5).
     - October not paid. November's statement of Nov 4: $100, and $100 past due for October. $100 paid on Nov 9 and recorded for November. A second statement of Nov 10: $100, and $0.00 past due. The payment went to October: November $0 or $100. As built $0.
     - October's $100 not paid, and a $10 late fee added to it. $100 paid Nov 3 and recorded for November. November's statement of Nov 4: $100, and $10 past due. October $10; November $0 or $100. The same with a notice of $110 for October first, and once October's $10 is paid.
     - October not paid. $100 paid Nov 3 and recorded for November, November's statement of Nov 4: $100, and $0.00 past due. $100 paid again for November Nov 10, its own $0.00 of Nov 12, the second payment returned Nov 18: November $0 or $100.
     - $100 a month, each paid two days before its statement, or on its day, and each statement with $0.00 past due: $0 for every month, and nothing is asked. September not paid, the rest the same, October's of Sep 28 and November's of Oct 29: once October's statement of Oct 1 is read, October $0 or $100; once November's of Nov 1 is, October $0 and November $0 or $100. "Nothing due" for October on Oct 3: November $0. The user skips October on Oct 3 instead: November $0 or $100.
     - October not paid. $100 paid Nov 1 and recorded for November, November's statement of that same day: $100, and $0.00 past due. November $0 or $100. With October paid as well: $0. Dated Nov 2, the payment is taken as made for November (limits).
     - October's $100 of Oct 1, and nothing recorded for October. $100 paid Oct 4 and recorded for November, October's own $0.00 of Oct 5. $100 paid for November on Nov 1, its own $0.00 of Nov 9: $0. The second payment returned Nov 21: November $0 or $100, since October may have taken the first.
     - September not paid, $100 paid Sep 20 and recorded for October, October's statement of Oct 1: $100, and $0.00 past due. October $0 or $100. The same with $100 of Sep 30 and no past-due line that BillTap can read, once the user skips September.
     - October's $100 paid Oct 4 and again Oct 8, an email of Oct 12 that $100 was refunded, the second payment returned Oct 15: October $0 or $100. $100 paid Oct 29 and recorded for November, November's statement of Nov 1: $100, and $0.00 past due. October $0, November $0 or $100. The same where the return is the older of the two emails, and where October was paid once, the $100 refunded, and an email of Oct 13 asked for $100 again with only its due date. With the refund alone: November $0, for a refund by itself changes nothing (rule 12).
     - October's $100 of Oct 1 never reached the biller. $100 stated for November on Nov 4, $100 paid Nov 9 and recorded for November, October's question answered "Nothing due" on Nov 10, $100 stated for November again on Nov 12: November $0 or $100, since that answer says that the payment may have been October's.
     - October paid where BillTap can't see it, or recorded on Nov 2. November's statement of Nov 1: $100, and $0.00 past due. $100 paid on Nov 5 and returned on Nov 9: $100. Paid on Oct 31, before that statement, which still says $100: $100 or $200, since that payment may be what October's $0.00 shows.
   - *Out of this month, by an older month's own figure.* A past-due notice about an older month, or that month's own statement, dated after its due date (this month's bill may be out by then), may show such a fall after the newest figure of this month's. The biller pays the oldest first. So as much as fell may have left this month, out of what was paid on it by then and stands, whether or not its last statement counted it. Both are real. A $0.00 past due on a later bill does not count here, for it speaks for this month as well. *The user's own word on an older month counts here in two cases.* An answer below the least that BillTap had that month owing: some other money had paid the rest. And a skip of a month that the biller had said was past due, by a notice or on a later bill that prints its date: as much as that month still owed may have gone there out of what was paid on this one, until a month after the skipped one is shown clear.
     - October not paid, $10 added. November's statement of Nov 4: $100, and $110 past due. $100 paid Nov 5 and recorded for November. A notice of Nov 9 for October: $10. October $10, November $0 or $100. October's $10 paid Nov 12: November still $0 or $100.
     - October's $100 not paid, November's statement of Nov 1: $100, and $100 past due. $60 paid Nov 5 and recorded for November, a notice of Nov 9 for October: $40. November $40 or $100.
     - October's $100 of Oct 1, $100 paid Oct 4 and $40 Oct 19. November's $60 of Nov 1, which had used the $40. The $100 returned Nov 6: October $60 or $100. $100 paid for November on Nov 19. "Nothing due" for October on Nov 20: at least $60 was owed, and BillTap has no payment for it. October $0, November $0 or $60.
     - September's $100 not paid. October's statement of Oct 1: $100, and $100 past due. The user skips September, and $100 is paid for October on Oct 5: October $0 or $100. November's $0.00 past due ends it, or "Nothing due" for October.
     - *If such a payment then comes back,* the older month may owe again what it brought: in the second history here, the $60 returned Nov 12, October $40 or $100, and November $100. Where the later month's own statement, with its date printed, was read since the fall, its readings say so already.
   - *Into this month.* This month's own figure shows such a fall, and by that day more had been paid on another month than its bill (or anything after a $0.00 that is its own last word), a payment dated up to five days after it among them. As much as both allow may have been carried here. It is read as a payment of that day, with it and without it. October paid twice, November's own $0.00 of Nov 1, $100 paid all the same on Nov 5 and returned Nov 8: November $0 or $100, also where October's second payment is dated Nov 2. As built $0. Without October's extra: $100 (rule 4). It ends on the day the biller shows an older month owing again, by a notice or that month's own statement: nothing can have been left over by then. BillTap at $100, $100 paid Oct 20 and $60 Oct 26 for October, November's $40 of Nov 1, the $100 returned Nov 3, a notice of Nov 6 for October: $40. October $40, November $40 or $100.
     - *What was left over came back,* and the user has said since what the month it was recorded on owes, or has skipped that month (a skip keeps no day, so it may come before the return). The rest of it was this month's: as far as nothing else was left over, it ends on the day it came back. (The card asks for everything the biller shows, but the user may have answered for that month alone.) October paid twice, November's own $0.00 of Nov 1, one payment returned Nov 10: October $0 or $100. "Nothing due" for October on Nov 14: October $0, November $0 or $100. $40 entered instead: October $40, November $0 or $60. With $100 paid for November on Nov 8 as well, "Nothing due" leaves both at $0; that payment returned Nov 17: November $0 or $100. The user skips October instead of answering, on any day: the same as "Nothing due". *And the month after it:* once November asks so, $100 paid Nov 28 and recorded for December, December's statement of Dec 1: $100, and $0.00 past due. That clears November, and BillTap has no payment for it but this one: December $0 or $100.

The two figures are the lowest and the highest that the readings which count leave.

**Two figures.** `CombinedCycle` gains one optional field, `atLeastCents`, there only when the two differ. `remainingCents` is the higher. So every reader built or planned works without knowing of the field, and errs the safe way: the cycle is not settled, its reminder stays on, and nothing closes it. A reader that shows money says it is not confirmed (B3). The field is worked out when read. Nothing is stored for it.

**The question** (`balance_check`, a new card kind; `balanceQuestion`). A proposal that leaves a cycle with two figures it did not have before adds one card: the cycle, the two figures, the payment that came back if one did, and three answers.

| Answer | Action | What it writes |
| --- | --- | --- |
| Nothing due | `still_paid` | The user's answer: $0.00, on that day |
| Enter balance | `balance_is` with an amount (new) | The user's answer: that amount, on that day |
| Check later | `not_yet` | Nothing. The card and the reminder stay |

- *What an answer is.* The user has just looked at the biller, so it is the newest word on that day. `balanceAnswer` gives one change, `answer_balance`: it lifts a closure, sets the balance the cycle keeps, and keeps the answer itself in one optional field, `CycleState.answered`: the amount, the day, the payments BillTap counted then, by every name each goes by (an entry's own, and the email payments held as it), the amounts dated that day that it had read, and, where the answer is below it, the least that BillTap had the cycle owing (`least`: rule 14). Without that field the answer would be one more statement among those that raised the question. The field moves with a replaced occurrence, as the kept figures and credits do (`MOVED_FIELDS`), and all four are cleared with the cycle's email details (05 MN-70).
  - *Nothing due* is a $0.00 of that day. It is read by rule 4 after everything that came before it, so a credit it hides is kept: $100 stated and paid Oct 4, $110 stated Oct 5 ($10 or $110), $100 paid again Oct 6, nothing due on Oct 10, the second payment returned Oct 14: $10, not $100 (MN-04). Entering $0.00 is the same answer.
  - *An amount above $0.00* can hide no credit. It answers every figure dated by that day, and everything after is read against it alone. It counts the payments dated before that day, and those of the day that BillTap counted when the user answered. One of these that comes back in the five days after may have been back already, as in rule 3: both.
  - *A payment of that day that BillTap is told of afterwards, or any dated in the five days after it,* may be in an amount already: the user pays, looks, and the receipt bears the posting date. Exactly the amount, it pays it: $100 entered, $100 paid that day or the next: $0. Any other, smaller or larger, is read both ways: $100 entered, $40 dated the next day: $60 or $100; $20 entered, $80 dated the next day: $0 or $20. One dated later still may be in it only where it completes the sum from what the statements before the answer left: $100 and then $40 stated, $40 entered, $60 recorded eight days later: $0 or $40. After "Nothing due" rule 4 says all this already, and it matters only if the payment comes back.
  - *What BillTap learns afterwards of the answer's own day may have come after the look,* and is read both ways, as before it and as after it. A payment BillTap still counted when the user answered, that came back that day: nothing due in the morning, the only cover returned in the afternoon: $0 or $100. A statement or notice of that day that BillTap had not read, and that gives another amount: nothing due, then $30 stated that day for a new charge: $0 or $30. What it had read by then is answered. One dated before that day, whenever it is read, is answered too (03:161).
  - *It asks for everything the biller shows but the months it names* (DC-16). Most of these questions come after the next bill, so the biller's page shows both months together. The card names every other month of the bill, older or later, that BillTap has as owing: each it has read or been told something of, or that has come due, and the next month once this one's due date has passed, read or not, with what it owes. `otherMonthsOwe` works that out when the card is shown, and again after an answer to another month's question; where the other month has two figures, the card says that its amount is not confirmed, and on Yes only the lower of them comes off (`atLeastCents`), so that the two months together are never too low: "Besides November's $100.00 bill, does your biller show anything due?", with "Nothing besides November", "Enter what is left from October" and "Check later". It always adds: "Count anything else it shows, for any month." For the month that owes may be one that BillTap has as paid: October paid twice, November's $0.00, one payment returned, and the page shows $100.00, for November. Entered, October shows it, and the sum is right. So no debt is entered twice, and none is left out. Of any amount entered above $0.00 one line asks whether it includes them: "Does $200.00 include November's bill?" Yes takes what they owe off, never below $0.00: $200.00 leaves October at $100.00, and $70.00 leaves it at $0.00. No leaves it as entered. The same for a question about November while October owes $40.00: $140.00 entered, less October's, is $100.00. A month whose bill BillTap has not read may not be on the page yet, so the card never says that it is (`unread`): "If your biller already shows a bill for November, leave it out", and the line asks "Does $200.00 include a bill for November?" On Nov 11, with November's bill out, Yes takes its $100.00 off and leaves October at $100.00; on Oct 30, before it, the user says No. Where nothing says what the other month's bill was, the card names it without an amount, and on Yes the user enters this month's part alone. Nothing is written until that is answered, and the reminder stays on (S6; B3).
  - It is the newest word until something newer arrives. A notice dated after it becomes the balance as built, lower or higher: $120 entered Oct 7, a notice of Nov 5 with $80 past due: $80.
  - A payment dated later comes off it, a later return adds back, and a later statement or $0.00 is read against it like any other (rules 2 to 4): $25 entered Oct 7, $20 paid Oct 8, $5 stated Oct 12: $5.
  - It is no receipt, no whole-bill amount, and does not undo the return. The user's word on the whole bill moves it no more than it moves any balance, as built.
- The question follows from the state before and the state after (`balanceQuestion` reads only those), so it is asked whenever a change leaves two figures that were not there before it, however they arose, and a repeated email asks nothing. It is worked out for every month of the bill that BillTap's read lists, so an email about one month can ask about another, and one decision can carry a card for each (impact round c19). The same pair is asked again if an answer settled it and something new brings it back. When a figure changes, the new card replaces the old one; when the two become one, the open card is withdrawn, since it asks nothing any more (S6; B3). A change that arrives without an email, a payment entered or undone in BillTap or an answer about another month, asks through the same function when S6 decides the cycle again (B3).
- *The return itself is never in doubt.* The payment is marked failed and its allocation reversed exactly as today, whatever the balance is. The outcome stays Reopen (`R6.failed.reopen`): the reminder comes back. When the lower figure is $0.00 the effect is `payment_failed`, high, which is true, and not `payment_reopened`, which would say the bill is owed. Any other claim that leaves two figures with $0.00 the lower, a statement, a notice or a receipt, raises `payment_needs_review`, medium, in place of `payment_reopened` where that was due. Where the lower figure is above $0.00 the bill is owed in every reading, so the events are the ones the higher figure raises today. A change made in BillTap raises no event: the card is enough. When something new settles a question at its higher figure, the card goes and no event is raised: the cycle already counted as owing that. A refund that raises the question has this card in place of its own ("Is October still paid?"), whose answers it holds; a refund's card still open is withdrawn when the question comes later (S6, B3). A refund that is Ignore, because it fits no payment or because two bills could own it, keeps that outcome and its rule (`R4.credit.ignore`): the card and the `note_credit` come beside it, and no bill changes. A second reason, `balance_unconfirmed`, records the two figures.
- Correct ("the bill stays paid") needs every reading to be covered.
- *While it is open* (impact round c18). Every built reader of what a cycle owes takes the higher figure: which cycle is open, matching, the partial payment's card, coverage, a $0.00's closure. A receipt read on it is decided as today on a cycle that owes the higher figure. A scheduled payment moves the reminder to its backup time only when it covers the higher figure; the cycle is then covered in every reading once it is paid. The question stays open through both.

**What stays from the earlier form**, each cleared at gate 252 and unchanged unless said:

- *One order over the cycle's own statements.* The cycle's amount is the one given by the newest of its own statements that gives one above $0.00; of one date, the larger (`givesFigure`). The minimum due follows the same order on its own. A $0.00 replaces no statement's amount and keeps the user's. A late statement opens no window, moves no balance or hold, and closes nothing. `CycleState.expected` and `minimumDue` keep an optional date of their own, and `apply_statement` an optional `figuresAsOf`, with `figuresSent` where that date is the email's.
- *A cycle never owes less than a figure the biller showed still leaves*, for each figure not older than the balance the cycle keeps. For a past-due notice, step 5 on its amount and date. *Changed,* for payments dated in the five days after it, some of which may be in it already:
  - It counts every payment and every refund dated by it (03:161), as built. $100 stated Oct 1, $100 paid Oct 10, a notice of Oct 22 for $100: $100.
  - Which of the later ones are in it is worked from the statement before it (or the user's answer, where that is newer), or BillTap's amount where there is neither, with what came back between the two added: take off every payment dated more than five days before the notice and some choice of those near it, or take off nothing at all. Where that is the notice's amount to the cent, the later ones in that choice are in it, and no other later one. $100 stated, a notice of Oct 22 for $40, $60 with a date of Oct 23: $40, where as built $0. $100 stated, $30 paid Oct 10, a notice of Oct 22 for $70, $75 paid Oct 23: $0. $100 stated, a notice of Oct 22 for $100, $105 paid Oct 23: $0. An own $0.00 of Oct 20, a payment of $100 returned Oct 25, a notice of Oct 28 for $100, $60 paid Oct 30: $40.
  - Where nothing accounts for it, a later one answers the notice and comes off it, as the spec has it. Two $50 payments on $100, a statement of Nov 1 with $20 past due, $10 paid Nov 3: $10 (07:383; 05 CYC-41). With one $50 returned Oct 28 the same; returned Nov 4 instead: $60.
  - *But one that is not exactly its amount may be in it already,* alone or with others, where something was still owed before the notice (by the same figure, or BillTap's estimate where there is none, with what came back between added and what was paid by its day taken off), and either no more than the notice shows would be left with it in, or it comes to more than the notice asks for. Then both are real. $100 stated, a notice of Oct 22 for $5, $100 with a date of Oct 23: $0 or $5. $100 stated, a notice of Oct 22 for $60 with a $10 late fee in it, $50 with a date of Oct 23: $10 or $60; $10 more paid Oct 26: $0 or $60. $100 stated, a notice of Oct 22 for $20, and paid Oct 23: $30, $0 or $20; $10, $10. The user answered "Nothing due" on Oct 12, then the same notice: $30, $0; $10, $10.

  For the cycle's own statements, their readings. It raises both figures, and only raises (gate 248): an ignored notice closes nothing (MN-01) and settles no question. A cycle whose balance is its newest statement's own figure is read as that statement is.
- *The figures are kept.* `shownOwed`: each dated past-due amount above $0.00 a verified notice showed (`note_owed`). `ownStated`: what each of the cycle's own statements gave (`note_stated`). *Changed:* it now keeps every $0.00, which closes N5 and N6 of Triage 23, and the amount of a statement that prints no date, with the day its email was sent, marked `sent` (rule 9). The same amount printed with that day's date takes its place. Both are sets, so reading order leaves no trace; both move and join with a replaced occurrence (DD-09). *New:* `credits`, each verified refund or credit read for the bill, with its day and, where the email gives them, its amount (else that of the one payment it names) and number, `shared` where two bills could own it, and `answered`, the user's answer to its own question (rule 12). `figuresShown` works the list out from the two; a notice older than the newest of two or more own amounts above $0.00 is left out.
- *Which notice moves the balance* (`belowShown`), and that a notice's fact `contradicts` is true when its figure raises what is owed.
- *A closure stands only while no payment it reflected has ended since* (closing review C29): the cycle then rests on the $0.00 of that date. *Changed:* a payment dated up to five days after that date is one it may have reflected (rule 4). A closure that rested on a lower amount becomes its $0.00 balance when a late figure leaves the cycle owing. *New:* and it stands only while its $0.00, read as the balance of its day, leaves nothing owed. A refund, a later bill or a payment read after the return can end that, so the check runs after every decision, over the bill's cycles (`closuresThatFall`).
- *Never in silence.* A past-due notice that makes a paid cycle owe has Reopen's card and alert. A statement that does raises `payment_reopened`, high, or asks, as above. A first statement on its own cycle is that cycle's ordinary opening.
- *The seam.* `EmailCycleFacts` and `EmailCycleView` carry the required `amountKind` and `figuresShown`. *Changed:* a figure's date is optional there, and `sent` marks one that the statement did not print. *New:* the optional `refunds` (rule 12, with the money of rule 14 beside them: `moved`, in or out; `older` where the other month is the older one, so that it counts under this month's $0.00 too; `shown` where an older month's own figure shows it, so that it counts outside this month's statements as well; `endedOn` where it went back) and `laterWords` (rule 13: days, and nothing else), which `cycleFacts` works out from the months of the bill that BillTap's read lists. A month left out of the read takes its question with it (B3).

**X61, in the same function.** A link to an entry BillTap no longer lists is over, and the email payment counts again (DD-30 (4); `cycleFacts`, `linkOf`). An accepted one counts as paid, where as built neither side did. $100 held by both sides, $0.00, returned ($100 owed), then the user deletes the entry: $100, where as built $0, in silence. S6 owes the same (B3, HANDOFF); the engine no longer rests on it.

**Bounds.** A choice is looked for among at most six payments (64 choices). Beyond that only "all" and "none" are read. No search runs over a cycle's whole history.

**Limits, stated.**

- *A month the user skipped* owes nothing, whatever comes after (07 step 3), as built: a payment on it that comes back is told of, and the month stays at $0.
- *BillTap's amount alone.* On a bill not marked as varying, with no statement that shows another amount, or with one that shows the same, BillTap's amount is taken for the bill. Where it is too low, a returned payment is owed only up to it, and a bill paid in two parts can read paid: BillTap at $50 for a $100 bill, $50 and $50 paid, $0.00, one returned: $0 against a true $50 (as built $50). Where it is too high by exactly a payment near the first statement, that statement reads as what is left: BillTap at $120 for a $100 bill, $20 paid and $100 stated: $100 against a true $80. Where it is too high and no statement shows it, a returned payment is owed up to it: BillTap at $120 for a $100 bill, $100 paid twice, $0.00, one returned: $20 against $0. The owner accepted the first (DC-14).
- *A bill with no known amount that was overpaid.* Its largest payment is taken for the bill, too high: $100 paid on a $60 bill, $0.00, returned: $100 against $60, as built.
- *A payment just before the first statement read.* The only payment by then, made within five days before it and exactly its amount, is taken for the payment of it; and on a bill that BillTap has at that very amount, every payment of those five days is taken to come off it (rule 1). Where the statement had counted it, or it never came, that **can read paid with money owed**, as built. The statement gave what was left: a bill that varies, $50 of $100 paid Oct 1, $50 stated Oct 3: $0 against $50. The payment never reached the biller, on any kind of bill: $100 paid Oct 5, $100 stated Oct 10: $0 against $100; with BillTap at $100 also $60 paid Oct 6 and $40 Oct 8. Or it had gone to an older month whose price BillTap never knew. It lasts until a second statement with a date of its own, a past-due notice, or the next month's statement. To ask at once would ask every month of everyone whose autopay runs just before the statement comes.
- *A payment recorded after a statement or a notice that already counts it, and exactly its amount*, reads as the payment of it, too low, **and can read paid**: $100 stated Oct 1, $60 paid Oct 4 and marked Oct 6, a $20 charge, $60 stated Oct 5: $0 against $60, as built. To ask here would ask of everyone who pays a changed statement in full. The same after an answer. On the first statement read the same holds for a payment of any amount recorded on its day or later: a $105 bill that varies, $20 paid Oct 3 and $40 Oct 8, the first statement read gives $45 on Oct 8: $0 or $5 against $45, as built $0. To ask there would ask of everyone who rounds a payment up. (A payment of the statement's very day asks where the statement shows an older month clear that BillTap has no payment for: rule 14. One dated later does not, there as well.) On a notice it holds for a payment of any amount where nothing was owed before the notice, or where the payment is smaller than the notice and does not explain it: the spec takes a payment dated after it off it (07:383). $100 stated and paid, a $45 charge, $25 paid Oct 21 and marked Oct 23, a notice of Oct 22 for $20: $0 against $20.
- *An overpayment that left without a trace.* A refund no email told of, or only an email whose signature fails, where there is no later word on another month: the bill reads paid, **too low**. The same where the next bill came and used the extra, no email of it was read, or only one that two bills could own, and the payment comes back on or before that bill's due date, with no payment for that bill known; or where a bill known only by its payment came out before this month's was due. BillTap can't know either. The message of the return says what to check (B3).
- *A refund alone* (the owner, DC-15; MN-13). $100 paid, $40 refunded, and nothing after it, or only the same amount again in an email with no statement date, which reads as a reminder: $0 against $40, **and can read paid**. Where it is a payment's amount its own card asks, and the next statement that gives another amount settles it (rule 2). To ask at the repeated amount would ask of a paid bill after any small credit and a reminder. The same where the payment that came back was made good, or came back before the biller's newest figure.
- *A refund told as a return is.* One of exactly the returned payment's amount, within five days after the return, adds nothing on a bill that was not paid beyond its amount: $100 paid and returned, and $100 refunded as well: $100 against $200. The bill is owed either way. S-71 pins it.
- *A refund with no amount in its email* is taken for one payment, the largest. One email for two of them gives a higher figure that is too low.
- *A payment the user takes out of BillTap because it was refunded,* and not by the refund's own question, leaves the refund counting beside it. If the other payment then comes back, BillTap asks, and the higher figure is too high by the refund. The lower one is right.
- *Money paid beyond another month is not set against this one where no figure of this month shows it.* $100 paid for September, October paid twice, September's payment returned: September owes $100, though the biller may take October's extra for it. Too high, with the reminder on, as built. To ask here would put a question on every returned payment of a bill that BillTap has too low, or that was once paid twice, where today it says plainly that the bill is owed. The next statement settles it.
- *A refund told on the older month* does not count when BillTap works out whether that month's figure fell (rule 14). So money that moved there beside a refund can be missed: the later month too low, and still owed.
- *A credit that lowered the bill* (a courtesy credit) is not taken off, since no credit proves a payment (03:114): too high by it, as built, until the next statement. After a return it is read as a refund, so BillTap asks, and both figures are too high by it or more; the answer settles it.
- *The same amount again in an email with no statement date is taken for a reminder.* Where it was not one the figure is too low, and **can read paid**, as built: the payment failed and no email said so ($100 stated Oct 1, paid Oct 2, "$100.00 due Oct 15" sent Oct 8: $0 against $100), or the payment had gone to an older month that nothing shows as cleared, or exactly as much was charged again ($100 stated, $40 paid, $60 stated, $40 paid, "$60.00 due Oct 15": $20 against $60; as built $0). To ask here would ask on every paid bill whose biller sends reminders without looking: 5,602 of 15,000 drawn months where 40 in 100 have such a reminder, against 1,410 of 60,000.
- *The answer is the user's word.* $60 and $40 paid for October, which varies, $0.00 past due on November's bill of $100, the $40 returned: $0 or $40 for October, and the biller shows $140. The card names November's $100 and asks whether the $140 includes it (B3). A user who says that it does not makes October owe it beside November's: too high, until the next statement. One who answers for October alone, where the card asks for everything, can leave out what another month owes: too low, and it **can read paid**. Where an extra payment on October came back, BillTap asks about the month that had used it next (rule 14). It does not where a later month's payment, made by the day of the answer, may be what paid October.
- *A payment made before a return but marked after it* is taken to make up for the one that came back, so a refund told after both is a refund alone. *One made before a $0.00 but marked after another came back* is taken so too where there is no later word on another month: on a bill with no known amount too low, and can read paid, as built. Where there is one, and the payment is dated up to five days after it, it asks (rule 13).
- *A charge no email showed,* or only the return's own email ("a $29 fee has been charged", 02:215), which no field carries (X65). $100 and a $10 fee, $100 paid once, $0.00, returned: $100 against $110: too low, by the charge. Paid twice, with its own $0.00 and no later word, one returned: $0 against $10, and can read paid. The next notice shows it.
- *An account to the cent can be a coincidence*, too high: $100 stated, a $50 credit no email named, $50 stated, $50 paid the next day: $50 against a true $0 (as built $0). The same where a payment that the biller posts late makes the sums meet. Where the sums leave a payment out, BillTap asks: $100 stated, $40 and $20 paid on one day, a $20 fee, $60 stated: $40 or $60 (rule 2; as built $0).
- *A payment the biller posts, or the user records, more than five days late* asks where the sums meet, or leaves a reminder. Otherwise it is taken by its date. Posted late, too high. Recorded late, too low, and it **can read paid**, as built: $100 stated Oct 1 and paid Oct 6 but entered with a date of Oct 17, a $5 fee stated Oct 7: $0 against $5; $100 paid Oct 30 and marked Nov 8, $0.00 of Nov 1, returned Nov 10: $0 against $100.
- *A credit no email showed,* with no $0.00 yet, leaves the bill owing by that much, too high, as built: $100 stated, $20 credited, $80 paid: $20 against $0.
- *A notice counts every payment dated by it* (03:161). So a payment that crossed a notice in the mail is taken to be in it, too high: $100 paid Oct 20, a notice of Oct 22 for $100, $100 paid again Oct 24, $0.00, the first returned: $100 against $0; and so is one made on the notice's own day in answer to it. Each as built when the emails are read in date order; a notice read late now gives the same figure, where as built it was lost. One read when later payments had answered it lowers nothing, so two orders can differ: MN-01 governs.
- *A return dated on or before a statement* is in it (03:161), as built. Where the biller had not posted it yet that is too low, and can read paid: $100 paid Oct 5, returned Oct 11, a $0.00 dated Oct 12: $0 against $100. The same where the statement is the next month's: October paid twice, one returned Nov 7, November's $0.00 of Nov 8, which had used the extra: October $0 against $100. The spec settles it so ("one dated on or before it is already in the balance"), and six built tests pin it. One dated more than five days after a statement that had it already is added once more: too high. For a past-due notice that holds for any later day, since a return is not read both ways there: $100 stated Oct 1 and paid Oct 10, taken back by the biller on Oct 17, a notice of Oct 18 for $100, the return's email of Oct 19: $200 against $100, as built.
- *A notice with a fee in it, paid with a little more,* asks: $100 stated, a notice of Oct 22 for $110, $115 paid Oct 23: $0 or $110. The $10 is a charge no statement showed, so the payment may be in the notice already. It goes with the next statement.
- *A notice and then an own statement of the same amount* asks, though the notice explains the amount, since a notice never sits beside the statements' readings (rule 11): $100 stated Oct 1, a notice of Oct 8 for $110, $110 paid Oct 10, $110 stated Oct 13: $0 or $110.
- *Reading order.* The figures depend on it only where they do as built (X55: a cycle a statement closed keeps the first $0.00's date, so a later $0.00 does not settle what came back between the two, and a fall of rule 14 is dated by the $0.00 that was read first; an `owedCents` of $0.00 with no payment read yet, which keeps no $0.00), and in some such histories BillTap asks in one order about a month that it leaves alone in another: $100 paid twice for October, November's own $10 of Nov 4 (it cost $110), the second payment returned Nov 5, $100 paid for November on Nov 9, $10 stated again on Nov 10: November $0 or $10 in every order, and October $0, or $0 or $100 where the first of those statements was read before October's payments and the return after both. In the same way an order could hide something that is owed, as built. X55 is the next repair of FEAT-001-S3. In 999 drawn histories 37 differ by order, 139 as built. Two differ that did not: X55's. None of the false "paid" that are left depends on the order. BillTap keeps one $0.00 from later bills for a month, the first, until a notice takes its place. That can also hide money that came and went between two of them, in date order, and it **can read paid**: October's $140 paid by Oct 10 and its own $0.00 of Oct 12, $100 more Oct 13, November's own $0.00 of Nov 1, that payment returned Nov 2, $100 paid for November Nov 7, its $0.00 of Nov 12, that returned Nov 15: both months $0 against $60.
- *An answer given before a payment shows at the biller* counts it as shown there, too high: $100 stated, $40 paid Oct 12, $120 stated Oct 13, the user enters the $120 still shown that day: $120 against a true $80, until the next statement or notice. The card says that a payment of the last few days may not show yet, and offers Check later (B3).
- *Money recorded on this month is taken for this month's bill first.* Outside this month's own statements and its $0.00, and what is said of an older month (rule 14), only what was paid beyond the bill is taken to have gone to another month (rule 13), whether or not a payment came back. So where the biller set this month's money against an older month that was not paid, this month is too low by what that month took. It **can read paid**, and where BillTap asks, the truth can be above the higher figure. September not paid, and the user skips it before the biller has said that it is past due: October's $100 paid once: $0 against $100, or $130: $0 against $70; $100 and $40 paid, the $40 returned: $0 or $40 against $100. The same where October's own statement gives September's $0.00 past due and no amount that BillTap can read. It lasts until a statement of October's own, dated after the payment, gives its amount, or a reminder does so to the cent (rule 2), or the next statement shows it past due. BillTap has a payment of the whole bill for October. For September it has the bill at most, no word that it is past due, and the user's that it is to be left. To ask there would ask about the next month at every skip. (Where the biller had said that September was past due, or October's own statement asks for the whole bill after the payment, a skip of September does count: rule 14.) An answer is read with the payments that BillTap knows then: one that the page already counts and that BillTap is told of afterwards, on another month, makes it too low by that, until the next statement.
- *A payment on record that never reached the biller,* with no email that says so and no later figure of the biller's, covers the bill: **it reads paid**. BillTap can't know.
- *What went into a later month and out again,* on a bill whose price BillTap does not know: that month's own statement was lowered by money that has gone back since, and nothing says so. Too low by that until its next statement; after an answer for October alone it can read paid.
- *Which of two months owes it.* Where nothing BillTap holds shows another month's bill lowered or paid by this month's money, it leaves the money on the month it was recorded for, by the date it has. The biller may have put it on the next bill, or on an older one that BillTap still shows as owing. Then this month reads paid and the other one owes as much: the two together are right until the next statement, and the other one's reminder is on. $100 paid Oct 5, November's $100 of Nov 8, that payment returned Nov 16, $100 made Nov 15 and recorded for October with a date of Nov 17: October $0 and November $100, where the biller has October at $100 and November paid. To ask would ask of everyone whose payment bounces after the next bill and who pays again.
- *A user who is one month behind is told a month too much,* and a month more with each statement, as built. A later bill's past-due amount is all that is owed from before. BillTap puts it on the month before that bill, and lowers no older one. September's $100 never paid, October's $100 paid Oct 5, November's statement of Nov 4 with $100 and $100 past due: $100 for each of the three, $300 against a true $200. November's $100 paid Nov 6 and the same again on December's statement: $400 against $200. BillTap holds the email that says so. It never reads paid, and every reminder is on; the risk is that the user pays a month twice. It ends with a statement that shows $0.00 past due. A ticket of its own (X64, P1).
- *A bill that is covered can be asked about* (the owner accepted it, DC-16). October paid twice, November's usual $100, one returned: $0 or $100, though the other payment may cover it. So can a bill paid again within five days of the later word, also by the biller's receipt; one whose extra payment came back after its due date, once the next bill is paid that BillTap never read; one paid by the day of its first statement, where that statement settles a question that had been open about an older month (rule 14); once the user has skipped a month, a later one whose own statement comes after its payment, until one of them is shown clear; and one paid twice where BillTap has no payment for the month before, or never knew its amount: September open in BillTap, October's own statement of Oct 1 with $0.00 past due, $100 paid Oct 3 and Oct 5, one returned Oct 10; one paid by the day of its first statement, where that statement shows such a month clear, and then each month paid so after it, until the user answers once or a second statement comes; and one paid just before its first statement, after a late fee on the month before was waived. So can one whose biller states what is owed soon after a payment that it had not posted yet, and one whose biller prints a new statement date on its reminders; and a reminder that prints none, once more, after the user has answered, or of an amount before the last, or where the bill was paid before its statement (rule 2). After an answer a statement with a later date of its own is not asked about: its amount stands, too high where it was a reminder. On a bill with no statement read before it, a reminder more than five days after the payment asks as well (rule 1). And after an answer about one month, the month that its extra had gone to. The question goes with the answer or the next statement that shows October's past due. With three payments and one returned the higher figure can be more than the biller will ever ask.
- *A part payment soon after a changed statement or an answer asks*, also where nothing is wrong: $100 stated, $110 stated Oct 5, $50 paid Oct 6: $60 or $110; $100 paid Oct 6 and $10 Oct 7: $0 or $110. Paid in one sum, exactly, that day or after, it does not ask; a larger sum does ($120: $0 or $110). The true figure is one of the two, and the question goes when a later statement settles it.
- *A return whose email shows only the day it was sent* goes to Reconcile when that day is after the balance's date (03:161), as built, and now also when it is more than five days after one of the cycle's own statements that may count the payment and that nothing accounts for: there the day decides what is owed. Read before that statement, it is taken as dated: too high, the order dependence S-76 pins for a balance.
- *A payment marked in BillTap as settling the bill does settle it* (DD-45), where BillTap's amount stands for the bill: a bill paid a little short is not owed the difference. It says what the bill was, and no more: rules 10, 12 and 13 still say what may be gone. $100 marked as paid on Oct 5, $100 by autopay on Oct 12, November's $0.00 of Nov 8, the second returned Nov 12: October $0 or $100.
- *Payments split over two cycles* come back on one of them (X33): too low on the other. A figure later waived still counts: too high.

**Alternatives.** (a) The nearest set, with exceptions (the form of gates 255 to 257): answers more cases without asking, and four checks in a row found a false answer. (b) Triage 23's smaller rule, which errs toward owing wherever it cannot tell: right on every case the checks raised, but it tells a paid bill it is owed, with a high alert, and may prompt another payment. The owner chose to ask (DC-14). (c) The outside review's rule, under which BillTap's amount never settles a return: safest, but the plain case, a fixed $100 bill paid twice with no own statement, would ask although 07 step 4 names BillTap's amount as the bill and the first $100 already closed the cycle on it. (d) A balance type with a "resolved" and an "unresolved" arm in place of a number: every reader must handle it, and no reader exists yet to need it. The optional field errs the safe way when ignored; an arm that is not handled does not compile, which is its merit, so B3 names the readers. (e) A new outcome beside Reopen: Reopen's effects are exactly what is wanted, the reminder returned and the payment marked failed; only its card and its event differ. (f) Take C10b out: gives back a false "paid" when a single payment is returned. (g) For a refund: let S6 supply the refunds it has read, as it supplies `reportedFailures`. No built test would change. But those come from the evidence store, which Disconnect erases (04), and an open question would then turn into "paid" without a word. (h) For a refund: a cap at what was paid beyond the bill by its day (the form of gate 266). It misses a refund of money the bill needed, one told after the return, and one a statement already shows. (i) Ask after every return of a bill paid twice: also where no later bill has come, so that nothing can have used the extra (MN-04). (j) Trace where the extra went, by the amounts of the other months' statements (rules 13 and 14 up to gate 268): fewer questions, and four checks in a row found one more place. (k) The same rule with a five-day exception: a payment made within five days of a usual next bill keeps the bill paid (Triage 24). It asks less often, and reads paid where the next bill rose by just the extra. The owner declined it (DC-16): the day of a payment says what may have happened, not where the biller put the money.

**Impact round c18** (`research/IMPACT-c18.md`). No code outside `src/engine` reads `CombinedCycle`, and nothing in the application layer that would is built. The two readers that work on a state after the change, coverage and a $0.00's closure, take the higher figure, which is what each needs. `CARD_KINDS` and `CARD_ACTION_KINDS` feed the stored schemas and a compile-time match with `CardAction`; a new kind breaks no test. The stored `Card` keeps `wording.params`, so the two figures survive; the payment it names is already one of S6's obligations. No code or test relies on a decision having one reason. A link to an entry listed nowhere counts nothing as built, against HANDOFF 489 and DD-30 (4); no test pins it. A field left out of `MOVED_FIELDS` would be lost in silence: both sets are in it. Three things stay as built: a past-due notice smaller than what is owed becomes the balance (03:161); a move copies the source's other fields over the target's (X62); an own statement with a positive amount does not lift a closure by the next cycle's $0.00, which it can never postdate (a statement belongs to a cycle due on or after its date).

**Impact round c19** (`research/IMPACT-c19.md`). The parts that came after c18: the statement's sent day, the kept refunds and answers, other months' days, a closure that falls, and what a month with two figures does to everything that reads it. Nothing built stands in the way. Reminders, the store's writer, card storage, the answers and the host read are not built, so what they must do is B3. Two things came of it: a bill's read must reach its oldest open month, or DC-16's question is lost (`reach-of-the-read`; since closing review C34 every month BillTap knows anything about: B3, `read-six-months`); and the question is worked out for every month in the read.

**Checks so far**, on a throwaway build (`evidence/v12/candidate-c12.patch`; none is a gate):

- 1432 built tests. All pass but the expected values that change on purpose, through supplements reviewed before the build:
  - *47 that pin a refund's or credit's list of changes as empty* (S-39 with MN-13's rows, S-69, S-74, S-78, S-78-T). Each gains the one `note_credit` and nothing else: with the note left out, all 47 pass as they are. No outcome, card, balance or payment of theirs moves.
  - *S-28 and S-75 G:* a list of changes gains a `note_owed` and a `note_stated`.
  - *S-76 P-after* pins $0 for a $100 payment marked Oct 21 against a $0.00 of Oct 20 and returned Oct 25, on a bill BillTap has at $150: by rule 4 that $0.00 may count it, so it asks, $0 or $100. *S-76, strict earlier due,* two rows: a statement of $80 after $100 paid, on a bill BillTap has at $150. As built paid; by rule 1 it asks, $0 or $80.
  - *S-78-T K-missing*, two rows: an email payment whose linked entry BillTap no longer lists comes back, and another entry of the same day and amount is there. As built that entry covers the bill; by rule 10 it asks, $0 or $100. The returned payment's own changes are as pinned.
  - *S-81 (C18-10z3 (7))*, two rows, and *S-82 (C18-10z4 (16))*, one: October paid beyond its $100, November's statement at $80, a payment returned. By rule 13 October asks beside what those rows check; the receipts, the ends of payments and the outcomes they pin stand.
  - Typecheck and `check` pass.
- *The expected lists* (row C18-12), worked by hand from what was paid, the bill, and what there was beyond it on a later word's day, then checked in every reading order, all as listed: the first 26 rows and those beside them again after DC-16 (`rows-first`: 58 histories, 3,442 orders), `rows-expected` (45; 16,918 orders on fixed, varying and unset bills), `rows-57-59` with (67) (77; 7,862), `rows-266` and `two-bills` (98; 8,917), and (62) to (66) (`rows-later-word`: 57; 4,487; `gate-273`: 18). *A statement with its date printed or not* (`date-or-due-date`): 40,000 drawn histories, one statement of each read both ways: the same figures in all, where no amount is repeated (rule 9). What changed in the lists with DC-16: a payment of an overpaid month that comes back after a later word asks, where these rows had $0 or the rest of the bill as a fact.
- *With and without the five-day exception,* as the owner asked (`paid-twice`): 20,000 histories of a $100 bill and a payment that comes back; one to three payments, half of them recorded by the user and a third of those up to five days late, some made again after the return; November at $80 to $200; one or two November statements. Reads paid with money owed: 411 as built, 67 with the exception, **2 without it**. Asks: 0, 3,378 and 3,665. So the exception saves 287 questions, 202 of them about a covered October, and costs 65 false "paid". In both that are left a payment is on record for the day of a statement that already counts it, or after it: a limit above.
- *Which month owes* (`month-by-month`): three months of one account, kept the way a biller keeps it: a payment goes to the oldest open bill, what is left waits for the next, a return opens again what it had paid. September and October stated or not, November's bill read or never read, part payments, a skip or an answer about September, dates up to five days late. 19,099 accounts with November read: October reads paid where this account has it open in 4, each time with a statement read since the return that shows nothing past due for it. 14,781 with November never read: 60, by two limits (*left without a trace*, *which of two months owes it*); in 6 more September had taken October's money (*this month's bill first*).
- *A payment the biller never got* (`lost-payments`), recorded in BillTap, with no email that says it failed: 4,329 accounts with a statement after it. 0 of 11,400 runs read paid with money owed: a statement that asks for the whole bill again, with a date of its own, makes BillTap ask. Where only a reminder with no statement date follows, it still reads paid (limit).
- *Ordinary months* (`ordinary-months`): 60,000 for each of four settings, on a fixed bill, one that varies and one with no amount. One payment, two parts, paid twice, or one returned and paid again; posted up to three days late, one in seven marked a day or two late; 8 in 100 with a second statement of another amount. Every statement dated, only the second, or none (the email's day alone): 1,246 months ask, 2 in 100, each of them one with a second statement. **No month with one statement asks,** in any setting. As built 1,187 of these 60,000 months end by reading too little owed; this rule 0. With one payment in eight recorded six to eleven days late: 1,337 ask, again only with a second statement; 47 read too little, 1,238 as built.
- *With reminders* that repeat the last amount in 40 of 100 months, sent without looking at payments (`ordinary-months`, `REM`): 1,410 of 60,000 ask where they print the amount and the due date alone; 8,865 where half of them print a new statement date as well (rule 2). To ask at every repeat asks in 5,602 of 15,000.
- *With a refund or credit email in every fifth month,* of any size and day (`credit-months`): of the 10,658 such months with one statement and no return, none asks. Of the 415 where a payment came back, 145 ask while it is not made good: the bill is owed in both figures, and the credit may be a refund that adds to it. Made again, **none still asks.** Of the 22 where the bill was paid twice and one payment came back, 8 ask.
- *Two months of one account* (`accounts`): one to three payments, returns, up to two refunds of any amount up to what was paid, one to four own statements over both months, each net of what the account holds; refund emails up to three days late, told twice, or with no amount; on a fixed bill and one that varies, in date order and three others. 14,956 accounts, 46,754 runs: 41,953 right, 4,776 ask with the truth between the two figures, 16 too low, 0 too high, 9 with the truth outside. **None reads paid with money owed.** The 16 too low are the credit of exactly a returned payment's amount just after its return, on a bill owed either way; the ones outside are that, or a refund whose email gives no amount, or X55's order. Apart from these: 2,645 accounts end on a refund with nothing after it. BillTap keeps the bill as it was there, as the owner asked (MN-13), so 6,941 of 10,169 such runs are too low until the next statement.
- *Three months of one account* (`three-months`): September paid, short or not paid at all, October paid up to three times, November at one of five prices, returns before and after its statement, refunds. 8,946 accounts, 27,052 runs: 20,309 right, 6,161 ask with the truth between the figures, 0 too low. **None reads paid with money owed.** 518 are too high and 52 ask with the truth outside where September's own payment comes back while October had been paid too much (limit); 12 more are too high by X55's order.
- *Everything together* (`everything`): two months; payments on both, which the biller puts on the oldest first; a past-due notice; refunds told late; two November statements; returns at any time; in half of them payments posted up to three days late and marked up to four. 19,955 accounts, 50,300 runs: 46,724 right, 3,262 ask, 295 too high (money paid beyond November that the biller put on October: limit), 18 with the truth outside. 1 too low, and still owed, where a statement was read before an older one (X55). **None reads paid with money owed.** With one payment in four made where BillTap can't see it, 3,638 more accounts, 9,569 runs: 0 too low; 1,017 read or ask too high, since the money BillTap never saw covers what it says is owed; 485 ask with the truth between.
- *The histories of gates 261 to 265* (`rows-261` to `rows-265`), each on a fixed bill and one that varies: each gives the true figure, asks with the truth one of the two or between them, or is a limit above.
- *The biller's last word* (`last-word`): 48,000 months, one to three payments of which one in four never arrives, returns, a charge no email names, two or three dated statements, and in half of them a reminder with no statement date. In the 40,465 whose last dated statement asks for money, none reads paid unless what was paid since covers it. In the 22,748 with a reminder of an amount shown before, none makes a paid bill owe as a fact.
- *Where nothing is hidden* (`accounts-in-full`): two months of one account, October's first bill read; one to four payments, some for the other month, some on a statement's own day; returns, refunds, a late fee, notices, reminders, statements with and without a printed date, each told by an email of its day; the user's answers read off the biller's page, less what the card names. 50,000 accounts, 10,000 of them each read in a random order; the user answers in 10,989, and 656 have a refund. In the 33,440 where November's bill was read, and any fee billed by then, 12 read paid with money owed: in nine a payment has the very day of November's first statement, which already counts it, and in three a fee was on no email (limits). In 51 the figures are too low and still owed, by the limits. In the other 16,560, 177 read paid: a bill or a fee nobody told of, or a payment for October recorded on November.
- *Six months at a time* (`accounts-of-six-months`): 8,000 accounts of statements, payments, returns and skips, in which nearly one month in five is not paid. The sum over the months against the biller's. Five read paid with money owed, each by a payment on the very day of a first statement (limit), and four more where the user had skipped a month. 5,462 say too much is owed: these draws miss far more payments than people do, and in a further 677 of that kind 663 have the one cause, older months that a later bill's past-due amount never lowers (limit; X64).
- *When the user answers, skips, or does nothing* (`answers-by-month`): four months, 5,000 accounts for each of six settings. *Nobody answers,* with refunds: 5,000 accounts, none reads paid. *The user answers what the card asks,* everything the page shows: none reads paid, nor with refunds and more answers; with prices that change 2, each by a payment just before the first bill, of exactly what that bill says (limit 2). *The user answers for that one month alone:* 3, two by the limit on the user's word and one by a payment just before the first bill, and 28 are too low. *With skips:* 5: in three the user skipped a month that was paid, and the payment came back (a skipped month owes nothing, 07 step 3); in two the skipped month was owed, with no word that it was past due (limit 3).
- *Read back* (`read-six-months`): 5,000 accounts, 25,000 months, each worked out from the months that B3 has S6 list. None differs from working with all of them. By the list as C34 read it 150 do, and 75 of those read paid.
- *Ordinary payers* (`ordinary-accounts`): five months of one bill, each paid in full, on the bill's day, after it, or up to five days before it. 4,800 accounts: none asks, and none is told that it owes. On the form C34 read, each of those that pay just before the bill asked every month where the biller prints $0.00 past due. Two groups still ask each month: who pays more than five days before a bill that states the whole all the same (rule 1), and who pays just before it and then gets a reminder (rule 2). Where the first month has no payment on record, those who pay on the bill's day or just before it are asked until they answer once.
- *The text and the spec against the trial* (`rows-from-the-text`, `spec-scenarios`, `after-a-notice`, `rows-of-C33`, `rows-of-C34`, `rows-of-C35`, `a-question-settled-later`; closing review C32's own rows, `rows-of-C32`): the clauses of C18-12 that no earlier list held, written out from their words, 138 checks, with 448 of C32's, and 18 of the spec's scenarios about money (05; 07:378-383). The examples with a figure in the rules, the answers, the notices and the limits above, 206 checks (`every-example-in-the-text`). After C34 65 more (`rows-of-C34`), after C35 33 (`rows-of-C35`), and 62 on an open question that a later bill or a skip settles (`a-question-settled-later`). All as worked. Three of the scenarios differ from the spec's figure on a bill that varies and has no statement: a payment that came back leaves BillTap's estimate owed, as built.
- *Histories drawn to break it* (`ledger-adversarial`): the biller's ledger gives the truth; equal amounts, halves, reminders, a late charge, returns, first statements never read; payments posted zero to four days late, recorded zero to two days late, a payment of exactly the new charge, a first statement that prints no date. Five kinds of BillTap amount: right, varying, $0.00, too high, half the bill.

| 318,243 runs | As built | At gate 265 | This rule |
| --- | ---: | ---: | ---: |
| Right | 295,319 | 307,669 | 297,250 |
| Too low | 17,144 | 1,547 | 92 |
| Reads paid with money owed (among the too low) | 8,524 | 499 | 36 |
| Too high, stated as a fact | 5,780 | 220 | 88 |
| Asks, the truth between the two figures | 0 | 8,803 | 20,794 |
| Asks, the truth outside them | 0 | 4 | 19 |
| Right as built, and now asks | | 3,804 | 8,894 |

- *Every one of the 36, by cause* (`FALSE-PAID-2026-12-26.md`; each history run again with one thing put right). 23: BillTap's own amount for the bill is wrong, and right it would read right or ask. 6: a charge no email named, of exactly the size of a payment, so the sums meet without it. 7: a payment on record under a later day than it was made. None by reading order, none by arithmetic. In 26 nothing BillTap read speaks against it. In 6 it holds a reminder that prints no statement date, and in 4 a second dated statement of the very day for which a payment was entered late. All are in the limits above.
- *The 499 of gate 265:* 375 had a payment made before the first statement read, or a payment larger than BillTap's amount, and passed over what it says; 62 depended on the order; 26 passed over a past-due notice or the day of a $0.00. All of those now read right or ask but 3, which read too high on a bill BillTap has wrong. 36 were of the three causes above, and still read paid.
- *Newly too low where as built was not:* 48 runs; *newly too high:* 26. BillTap's amount too low or too high, or a coincidence.
- *It asks more than the version before.* These histories return half the payments and restate half the bills. The question needs a changed statement, a payment made before the first statement read, or a return.
- *Wider histories* (the same harness, `SAME`, `REPAY`, `NLAG`): payments on a statement's own day, a payment made again after a return, notices sent before a payment posted; 121,290 runs. Newly too low (6) only where BillTap's amount is wrong. Newly too high (27) where BillTap's amount is right or unknown only by the limit on notices, read late. 24 ask with the truth outside, as the limits say of a payment dated on the first statement's own day.
- *After an answer* (`answer-histories`): 40,000 histories drawn for each of the five kinds of bill, answered with what the biller shows only while the question is open, then continued. With the biller up to date, 17,604: 14,920 right, 2,678 ask again with the truth one of the two or between them, 5 too low (a payment of the answer's own day and exactly its amount), 1 too high (the sums meet by chance: limit). With payments posted up to three days late and recorded up to two days late, 16,856: 13,845 right, 2,491 ask, 425 too high, 13 too low and 82 with the truth outside the two, in the limits stated.
- *On the day of the answer* (`answer-day`): the same with a time of day, so that payments, returns, statements and charges fall before and after the look. 22,759: 15,474 right, 7,060 ask, 171 too high, 29 too low, 25 outside. With payments marked up to two days late, 22,353: 15,310 right, 6,841 ask, 101 too high, 73 too low, 28 outside. The errors read are payments, returns and notices of one date, which 03:161 settles by the date.
- *Random histories* (`histories`): 999, 49,108 orders, 233,480 replays, none differing.

## Second delta for this gate: a receipt that fits a failed payment does not confirm a scheduled one by its amount alone (C13)

X28, widened to P1 by adjudication 5 (`../build/C18-ADJ-5.md`, F2). Same at f91b06b.

**Cause.** $100 is paid May 2 and returned May 3; the biller schedules a retry of $100 for May 4. A receipt for the first payment, read late and with no number, fits the scheduled retry by amount and date (T2). A live tie is read before a failed one (T3) and before a reported failure (T3b), so the receipt confirms the retry: `R9.same_payment`, $0 owed, nothing shown. The true figure is $100. The premise behind that order, that such a receipt records no payment, holds for an accepted live payment, which counts already. A scheduled one does not count until a receipt makes it a paid one. The same happens where the number the receipt and the return share is known only from a reported return: the amount tie is read first.

**Rule.**
1. *It asks.* Where the receipt's amount alone (T2) ties it to one live payment, and that payment is scheduled or assumed, and a failed payment fits it too, by the test that already ties a receipt to one, BillTap asks. The failed payment is a stored failed or cancelled attempt (T3), a reported failure (T3b), or an entry of the user's own that failed (T4). 03:29 and 03 "Possible match": a claim that could belong to more than one payment asks.
2. *A number comes first.* A receipt whose number a reported failure carries, and no stored attempt does, is about that failed payment. It is read before every amount tie, by the whole of C5's stage 3, so a failed attempt that fits by amount still counts beside the report (S-73 F3/F4): kept as evidence when dated on or before the failure, asked about when dated after. 03 "Payment attempt": claims that share an identifier describe one transfer.

*The question* is the one a receipt after a return already asks: relation `failed_after`, `R9.ask`, card `receipt_after_return` with Record and Reject. It says a payment came back, which is what the user must weigh. The card names the scheduled payment first and then every failed attempt that fits; failed entries are in `paymentIds`. Its cycle is the scheduled payment's. It asks whatever the receipt's date and standing, as a receipt after a return does today: one whose signature is not confirmed asks too, where it was ignored as weak evidence for the scheduled payment. No rule, relation, card kind or stored shape is new. "Record" on a card that names a scheduled payment confirms that payment and records no second one (S6; B3). Under rule 2 the receipt is about the failed payment, so its card is today's: it names no payment where the failure is only reported, and a scheduled payment beside it is left as it is, for its own receipt.

*What stays.* A number that names the scheduled payment confirms it (T1). A failed payment whose number differs from the receipt's does not fit, so a retry's receipt with its own number confirms the retry. A live payment already accepted keeps its receipt as more evidence, whatever failed beside it: no money moves. A receipt more than five days from the failed payment does not fit it. Several live ties ask as today, with the card for another payment. A number ties a receipt to a reported failure whatever the amounts and dates, as today. The other order, the receipt before the return, is as built: the return ties to the payment the receipt confirmed, or asks which payment failed.

*Its cost.* The retry's own receipt, within five days of the first payment, now asks where it has no number, or where BillTap never read the first payment's number; so does a receipt after the user cancelled one autopay and scheduled another. One tap, against a returned payment that reads as paid (principle 7).

*Rejected.* Keeping the receipt as evidence without a word when it is dated on or before the failure: hides a genuine receipt where the scheduled payment is not a retry. Asking only when the receipt's date is not after the failure: the spec's own test takes a receipt within five days to be about the same payment, so a later date does not tell the two apart.

**Checks so far.** On a throwaway build, 1432 built tests give what they gave before it. Adjudication 5's table, each row: asks for Oct 2 to 7, confirms from Oct 8; the user's failed entry and a return known only as a report ask too. The six orders of return, notice and receipt: never $0 once the return is read, with or without a shared number, but where the receipt was read before the return, as built.

**Impact round c17** (`research/IMPACT-c17.md`), on this and on the floor. Seven sites relate a receipt, a failure and a scheduled payment; only `resolveReceived` confirms one. A `failed_*` relation reaches only asks and ignores, so a card that names a live and a failed attempt meets no reader that takes the first name for a payment to act on. The anchor is the first member with a cycle, here the scheduled one. In the round's twelve orders with a schedule notice, a return and a receipt, the three that ended at $0 with the return already read (return known only as a report, before or after the notice; and a stored payment returned before the notice) now ask or keep the receipt. No reader branches on the view's `basis`, so a floor that sets it to `balance` on a cycle with no stored balance changes no path. A move that overwrites newer figures is older (X62).

## Earlier delta, cleared at gate 194: C12-1, re-entry 3

Repository: `/home/claude/ep-src` at baa5d7c9a2d40520cb320217923307745d285579 holds the built repairs, including C10a.
The rest of this document is the approach already cleared; its source references are to 7fede55 and earlier.

**Required behavior.** R2, from 03:21: arrival order never decides what happened to the money. 03:155: a payment is
watched until the later of the next cycle's window opening and 14 days after its paid mark, never more than 35 days.
03:133: an earlier sender corrects only its own payments. NOTES A23 (3): a failure and a receipt tie by the rule a
stored payment gets, whichever is read first. D-014: a payment returned after a $0.00 statement is owed whichever is read
first; its named case is paid Oct 10, statement Oct 20, returned Oct 25.

**Problem 1 (C12-1).** C10a, which this repair added, lets a payment-dated failure or return from the current sender
reach a payment until a *correction end*. Its last step raises that end to the day after the cycle's latest counted
payment (`relate.ts:140-143`): the payment floor. Another payment can have ended, can be read later, or can be kept as
evidence and never recorded, and a correction is decided once (DD-26). So the same emails leave different money. October
owes $200, $100 paid Oct 10 and $50 paid Nov 1, returned Nov 2 and Nov 3, November's statement dated Oct 20 stored: $200
owed in 2 delivery orders and $100 in 22. Before C10a: $100 in all 24.

**Problem 2 (X35).** C10a gave that end to a stored payment only. One $100 receipt and its return leave $100 owed when
the receipt is read first, and $0 when the return is read first or shares the email. Before C10a all three agreed.

**Owner's decision (DC-8, 2026-12-23).** Drop the payment floor. Repair late returns next, by deciding a return again
when another payment is recorded (X42), and do not release before that is done. The owner was shown the example above
with $100 owed in every order, and that a bill can read $0 owed when $100 is.

**Approach.**
- C10a loses its payment floor, in `src/engine/relate.ts`. The correction end is the later of the ordinary end and an end
  worked from the payment's date and the next due date. What it keeps is the statement side: a statement read first never
  pulls the end below the due-derived one, which D-014 needs.
- C10d, in `src/engine/owner.ts`. One function chooses a correction's end: the correction end for a payment-dated failure
  or return from the current sender, otherwise the ordinary end. The three readers that tie a failure to a payment by
  amount use it: `resolveCorrection` for a stored payment, and `watchedAt` for a receipt in the same email and for a
  receipt read after the failure.
- In one email, a claim explains another only on the word of a claim the engine would act on, and an alert is given up only
  when it would act on both. The stored reader has the correction's own decision
  behind it: its sender, signature, folder and probation are judged before anything is written. The same-email reader has
  none of that, because `emailClaims` drops where a claim came from, and an email whose return and receipt explain each
  other tells the user nothing. The two sides carry different risks:
  - *A receipt explains a correction* (`namesReceived`, link `same_email`, which drops the alert) up to the correction end
    only when **both** claims are *acted on*.
  - *A correction explains a receipt* (the reported-failure branch of `resolveReceived`, which keeps the receipt as
    evidence and leaves the correction's own decision alone) up to the correction end when **the correction** is acted on,
    whatever the receipt's own standing. A failure read earlier does the same.

  Otherwise the ordinary end applies, as today. *Acted on* means, for the claim's event read alone:
  - `resolveEvent` gives one owner, and it is this bill's current sender;
  - the email is in the inbox and its signature is accepted for that sender. This holds for the receipt as well as the
    correction: one bill can have two bindings, and an unverified receipt must not silence a verified return;
  - a correction's sender is not on probation;
  - the claim is about no payment on record: a correction that ties to nothing, a receipt that would be recorded or asked
    about. A receipt asked about because its cycle holds a different payment passes. The test is the route the receipt was matched
    by, not its relation, and each claim is read with its siblings set aside (closing review C13). One that belongs to a recorded payment says nothing about another. Otherwise a return that ended an older
    payment could also stop a new receipt, and a late copy of an old receipt could end the alert of a return.
  `Candidate.acted` holds the claims that pass. `decide` and `replay` supply the verdict and folder through
  `OwnerInput.acts`.
- Replay repeats that test from stored facts. Whether an event has one owner depends on all its readings, those of other
  bills included, and on the account numbers in them. The stored decision kept only the focal bills' readings of the
  email's other events. It will keep a related event whole (`contextOf`), and still leave out events with no reading of a
  focal bill. The state it stores already holds every binding and bill. Shape, version 2 and decoder do not change. No
  decision is stored anywhere yet (DF-01).
- `reportedFailures` keeps its shape, and S6 is obliged to supply exactly this set, all of it and nothing else:
  > Every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose
  > own decision had one owner, that bill's current sender, who is still its current sender when the failure is supplied; a
  > signature accepted for that sender; a sender not on probation; and no payment on record that it tied to. It counts whether it was found in the inbox or in spam, and also
  > when it was decided `R6.same_email`. Trash, copies and set-aside mail are excluded.

  It is not the same-email rule: a verified return found in spam counts (03:42), and one that shared an email with a
  receipt still answers a later copy of that receipt. The comment at `types.ts:61-67` is reworded to it, and the one at `types.ts:269` to related events kept whole. Two rows go with
  the obligation: a return in spam and its receipt in the inbox; an email with a receipt and its return, and a copy of the
  receipt in a second email. Each leaves $100 owed in both orders, for a return of Oct 20 and of Oct 25
  (`../evidence/v12/known-failures.cjs`).
  The set has two readers: a receipt's relation, and a scheduled notice's "still current" (`decide.ts:348-350`). One list
  serves both. A cancellation outside the set (from a sender on probation, or in an event naming two bills) no longer makes
  a later notice "not current"; the notice then gets the result it gets when it is read first.
- Such a failure ties a receipt read after it up to the correction end whatever the receipt's own signature, as inside the
  ordinary end today: keeping the receipt silences nothing, and the failure's own decision stands. If an unsigned receipt asked instead, $100 or $0 would be owed by reading order once the user answers.

**Guarantee.** Take payment-dated failures and returns, and receipts, that the engine acts on.
- For a payment with a given mark on a given cycle, where the next cycle has a stored statement date, the end depends on
  the mark, the cadence, the next due date and that date only. The three readers use the same end, and no other payment
  moves it.
- Where it has none, the correction end equals the ordinary end, because `windowOpens` starts from the same due-derived
  opening and only raises it. Every such result is the one from before this repair, with X42's order differences.
- It is a guarantee about the date, not about every figure a stored receipt and one kept as evidence leave (X38 to X41).

**Limits, stated.**
- A return later than the end does not tie and alerts, as before this repair: the example leaves $100 owed, not $200.
- On a cycle that a later payment settled, that late return ties if November's statement is not yet stored and not
  otherwise. The built floor closed that one difference; it returns to what it was before this repair.
- A statement dated after the due-derived opening lengthens the ordinary end, so reading it before or after a correction
  can differ. Older than this repair.
- A receipt not yet recorded is placed on the cycle its date is assigned to, which depends on which cycles are open. So
  another payment can change its cycle, and with it the end. October owes $100 and November $80: a $100 receipt of Oct
  10, an $80 receipt of Oct 21 and the $80 return of Nov 10 leave November owing $80 in five orders and $0 in one. The
  same before this repair, at baa5d7c and after.
- D-014's named case, with the receipt itself not yet read: the receipt of Oct 10, a $0.00 past-due statement of Oct 20 and
  the return of Oct 25 leave $100 owed when the receipt is read first and $0 in the other four orders. Before this repair,
  $0 in all six.
All five are X42: a P1, the next piece of work, and a condition of release. Deciding a return again when a payment is
recorded is not enough for all of them: the first also needs a window that reads the other payments, and the fifth an
add-back for a payment kept only as evidence (X40). X42 is accepted on these results, not on the recheck. X42 is not claimed as an accepted exception
to 03:21.

**Why this rule.** Gate 185 showed an earlier sender's return silencing a current receipt. Impact
round c12 showed the same from a paused sender and one with another account number, and the designer's runs from a sender
on probation, an unsigned email, a spam folder, an unaccepted signer and an event naming two bills; and the other way
round, a receipt that is never recorded ending the alert of a real return (`R6.same_email`). Each separate-email reading
gets these right. A list of exclusions would be the kind of imitation gates 182 and 183 sent back, so the rule is the one
the separate readings already follow. Over 20 sender combinations, the one-email reading now leaves the same money as both
separate readings for a return dated between the two ends, and all 360 decisions replay (`../evidence/v12/earlier-sender.cjs`).
In 100,000 random emails under random senders, accounts, folders and signatures, with every receipt question answered
"Record", wherever this change moves the money of one email it lands on that of a separate reading, every decision replays,
and supply order changes nothing (`one-email-sweep.cjs`). The same test finds gate 190's replay defect when `contextOf` is
left as built, and gate 193's case when the receipt must be acted on too. Its cycles owe one payment's amount. On a cycle
that owes less, a stored older payment can still differ: October owes $50, $100 of Oct 8 is stored, and one email holds a
$100 receipt of Oct 21 and a $100 return of Oct 25. The return ends the stored payment and also keeps the new receipt as
evidence, inside its ordinary end: $50 owed, against $0 when the receipt is read first. C10a, as built, exposed it. It errs
toward owing, never toward paid. It is X43's. Inside the ordinary end
the older silences remain, before this repair as well: X43, ticketed, designed with X42 and before release.

**In one email the later end is for a lone pair** (code review 2 of Slice 4, closing review C15, REPORT-v14). Between the two
ends, one return could keep two payments' receipts as evidence and lose its own alert, and a second receipt or correction
could leave the returned payment recorded after the alert was given up. So the correction end applies in one email only when it
gives the bill exactly one receipt and one correction, whatever their amounts. Every other email is decided by the ordinary
end, as before. A failure read in an earlier email has had its alert, so it always uses the correction end. Both
sides of a pair are judged against the state they are decided in, never against one kept from before the email's statement. This completes the rule gate 194 cleared: it narrows where the later end applies and adds no new tie. Over 180,000
random mixed emails, each alert the repair ends has its receipt kept, no other email changes, and every decision replays
(`lone-pair-sweep.cjs`). C10e adds one condition to the rule that keeps a receipt: a failed signature asks (MN-45).

**Declared exceptions.** S-71 pins which readings of other events a stored decision keeps (`reviewCycle18.test.ts:1217`,
five modes; `S-71.inputs.md:26-28`). Related events are now whole, so that one expectation changes. It follows from the
replay promise (04:204-208) for the new test. Four rows of the accepted scenario S-77 change. `floor-open`, `floor-settled` and `floor-pair`
(`reviewCycle18.test.ts:2444`) state the floor that comes out. The row at `:2530`, mode `same-email`, and the exclusion at
`S-77.md:107` keep a same-email receipt from the later end; NOTES A23 (3) and 03:21 govern, for payment-dated failures and
returns only. One new scenario supplement covers all five, derived and reviewed independently before any of these tests changes. Every
other S-71 and S-77 row stands.

**Blast summary.** Moved: `correctionWatchEnd`; the end `watchedAt` compares with, for the claims above; `Candidate` and
`OwnerInput`, each with one more in-memory field, and the three `resolveEvent` calls that pass it; the content of a stored
decision's `otherEvents`. The public `resolveOwner` without the field keeps the ordinary end. Unmoved: `emailClaims`, `windowOpens`, `watchEnds`, `watchEndsFor`, money, coverage, closure
and add-back, identifiers, pairing, receipt placement, credits, displacement, cards, record shapes, the context's shape,
version and decoder. Replay code moves only by passing the field. Newly refused: a tie that existed only because of a later payment on the cycle. Newly possible: a receipt between
the two ends relates to a known failure instead of being recorded as paid. IMPACT-c11 and IMPACT-c12 hold the evidence.

**Alternatives rejected.**
- Keep the floor, reading ended payments as paid (C10c): still $200 in 10 orders and $100 in 14, because a payment not
  recorded cannot be read. The owner chose against it.
- The floor only when the cycle is settled: with a statement stored it brings the order dependence back.
- Decide the correction again inside this repair: it changes DD-26 and the architecture. The owner chose it as the next
  piece, not this one.
- Drop C10a whole: loses D-014's named case, which the owner's scope requires (X27).
- A flat 35 days contradicts 03:155. A stored deadline adds a durable field and keeps what was known when written.
- Leave the sender to S6: S6 is unbuilt, and the engine holds the fact at the line where it drops it.
- A flag for earlier revisions only, as gate 185 named it: built and withdrawn. It let the other cases above widen.
- Counting an event's readings instead of resolving it: built and withdrawn. It rejects an event whose second reading leads
  nowhere, and takes no account of what the event is about.
- A test from the readings a decision already stores: an event naming two bills would look like one, and a receipt that only
  asks "which bill" could end a real return's alert.
- Storing the answer of the test beside each event: a new field, a new version, and a stored conclusion where C11 stores
  what the conclusion was read from.
- A lone pair by amount and number (C17): a receipt with no paid amount, or one that lends its number to a payment, still
  left a question beside a dropped alert.
- Conditions on which receipts the correction fits (one payment; none left asking), the first form of the lone-pair rule:
  built and withdrawn. C15 found three more cases it missed, and the sweep hundreds.
- Mark a receipt matched only by a known failure as acted on (code review 2, F6): it would end an alert on the word of a
  receipt that was never placed.
- Test every cycle a receipt could belong to (F1): it changes which cycle a receipt takes. X39, X42.
- Leave one email on the ordinary end: one receipt and its return would leave $0 owed in one email and $100 apart (X35).

**Premises.** P34 to P36 served C10c and are now X42's. P37 stands. Open: none.

**Proof.** C18-10u to C18-10aa in DESIGN.md, with 10u2 and 10z3 new. Expected results are worked from the rules: both
orders of two returns, all 24 delivery orders of two receipts and two returns, the other payment recorded after the
correction and read only as evidence (separate emails and one), three payments, the dates each side of the end, the three
readings of one receipt and its return with and without another payment, each sender combination in one email with every decision replayed from
its stored form in both focal directions, generated orders, and
the unchanged ordinary end pinned under X42. The designer's sweeps on throwaway builds are observations, not proof.

## Source and authority

Active source is `/workspace/scratch/628c0886f810/emailpayments-resume-src` at
7fede5571de0c24d696acc5c96f7fd839d2dc526. It contains built fix Slices 1 and 2;
Slice 2's approval is superseded by the adjudicated C7 findings. Earlier research at
f91b06b remains history. The owner mandates deep repair, root-cause folds and meaningful
regressions, permits ordinary gap resolution under the supplied design, and on
2026-12-20 increased every applicable resource/review cap by four without resetting
consumption. BillTap is read-only reference; its old email-payment implementation/tests
are forbidden, and host implementation is later Phase 2.

Required behavior remains R1 no false paid and correct dated balance/add-back; R2
supply-order determinism and the specified statement/correction arrival-order result;
R3 Ask for several possible payments and prefer a named live payment over an unrelated
withdrawn one; R4 card stamps cover every cycle an answer can affect; R5 unique unit
identity and replay of recorded decisions; R6 one last-held allocation rule; R7 newer
statement figures under D-012/D-013; R8 D-014's dated zero and subsequent return in
both orders. Specs govern behavior. No empty-population fact excuses a supported
producer defect.

DF-01 (2026-12-07) answers the one external-retention fact: this new repository has
saved no payment-decision records outside repository tests. It covers neither earlier
BillTap nor its users/data. The generic store accepts Decision JSON; application
proposal persistence and replay UI are unbuilt. New producer correctness, historical
migration, and future S6 compatibility are separate obligations.

## Established causes and direction

The historical F1–F6 explanations and their accepted corrections remain in DESIGN.md
and DIAGNOSIS. Current-source research and premises establish these additional causes:

- Financial and display fallbacks shared one selection rule; deterministic sorting
  makes the wrong meaning repeatable. Nested input lists also survived in recorded
  contexts and parent ties (e1 A/B/C, V4/V5 P24–P26).
- Receipt/credit membership and placement are conflated. First matching unplaceable
  members can conceal later anchors, while several failure dates/identities are
  reduced too early (recovery-r1 G3 M07/M08, V5 P06–P08).
- A statement can change the next window and hence a payment's correction matching
  endpoint. Independently, earlier-cycle statement handling skips payment-settled
  cycles and loses their dated zero evidence (G1 M02/M03, G2 M05/M06). Fixing matching
  alone leaves the retained balance wrong in the unequal-host/payment control.
- Main-loop event selection is cached, but context records only the later evaluation
  state. G4 M11 derives a valid generic-statement/receipt history with cached
  statementSeen=false and recorded state true, changing replay from Auto to Ask.
  Coarse binding/revision and a first-kind fallback cannot reproduce all cached inputs.

### C1–C3: allocation and input boundaries

C1/C2 stay built: carry all allocation marks under lineage and use one allocation-state/
last-holder rule. C3 completes normalization at deciding entry points, direct ownership
and both sides of applyChanges. Normalize child membership before containing ties,
retain evidence sequence and change order. A total order does not mean unique IDs or
semantic precedence. Move only the unchanged rank constant to a leaf if needed.

Financial amount rules use each kind's required meaning, with explicit paid/scheduled/
sole-USD correction choice; only receipt display may use another usable amount. Preserve
independent identifier routes and source provenance. Keep duplicate same-meaning input
policy in T-X7 and the qualified extractor fallback at FEAT-002/S6.

### C4–C7: complete group, then anchor, then consumer projection

Collect every member of a matching tier before choosing its first placeable anchor.
Receipt live exact-number group comes first; ended+withdrawn exact group follows, with
any withdrawn member producing group Ask. Keep every original amount/date/conflict
condition. C5 considers all failure dates, including unplaceable members, and missing
endedOn cannot establish all-on-or-before. Reports have dates, not payment identities.
Credit picks exact-number group before amount group and retains all group IDs with a
usable allocation anchor. With no credit anchor, keep the existing host/home terminal
fallback without opening a different email amount tier. All-unplaceable receipt group
returns terminal null. Retained absent-host allocation keys are still anchors.

C7/C7a/C7b uses the evaluation state's complete payment occurrence union for non-picker
questions. Retain the unit key, C2 last-held key per named attempt and all named
host-entry keys. Include each distinct key of the named attempt's allocations with
no reversedAt, including suspended and merged records. Keep last-held coverage
independent of that filter and do not require host presence. Use actual named
attempt identities at this point in the prefix. A choice among payments remains a
question. Actual cycle pickers still list only the keys they offer. Keep the anchor,
option/candidate lists, amounts and actions independent. Using just the last holder
misses other allocations reversed by a correction. Using only live rows misses
suspended/merged ones. Using all history adds keys a reversal has already removed.
The pure projection has no new writer or permission. No new host/email identity merge, card transport or application action is built.
Triage 10 assigns these group/placement refinements fix-now. Their current evidence
is retained; no unavailable historical verdict is being invented.

### C8: existing input refusal and version boundary

Keep the built duplicate-kind-within-interpretation and duplicate-event-index guards,
with their distinct diagnostics. Same kind across events/interpretations remains valid.
Triage 10 excludes historical external-record remediation on DF-01 (2026-12-07),
without excluding this guard or valid current-producer replay. S6's diagnostic response
and prospective format/rules/calendar version routing remain unbuilt and owed.

### C9/C10: dates, matching and retained evidence

C9 retains newer assertion replacement, own statement metadata and the same-figure rule
under D-012/D-013. C10's original hypothetical-zero test reads remaining, not settled,
before a dated zero closure; an after-cutoff return therefore remains owed.

C10 adds a **correction-specific** endpoint. Ordinary W is unchanged. On the immediate
next supplied occurrence use due minus 21 monthly/rounded 70% otherwise. It reads no payment (the delta above). The provisional end
is min(mark+35,max(mark+14,that opening)); correction end=max(W,provisional end), with
ordinary missing-context fallback. Only current-binding failed/returned explicitly
dated payment, in the existing went-out/host amount routes, use it. One pool combines
ordinary/extra matches; identifiers, pairs, rivals, trust, probation and finality remain.
Cancellation, older binding revision and other meanings keep the ordinary end. C10d gives a receipt the same end for the same claims.

Separately retain qualified dated zero for earlier payment-settled cycles without
expanding old-open closure permission. The new path requires counted payment(s), no
closure/redaction/cancellation, eligible zero-past-due provenance and freshness, a dated
non-statement_balance target, and evidence newer than retained balance evidence. Equal
zero is no-op; equal conflicts remain outside. Emit only zero assertion: no closure,
hold end, card, payment or monitoring effect. All original open-path guards remain.
The synthetic discriminator is host owed 15000, settled-intent payment 10000 Oct10, later statement
Oct20 with zero past due and own 8000 due, return Oct25: either order owes 10000 on
zero@Oct20. An Oct23 control separates retention from watch expansion.

The algorithm is a proposed technical completion under the owner's mandate, not an
owner-selected D-016. Alternatives: changing every ordinary window alters unrelated
receipt/schedule/credit behavior; storing a deadline adds a new durable/host contract;
merely widening matching leaves the zero-evidence loss; unconditional earlier closure
expands settlement authority. The scoped gate must judge this direction after impact.

### C11: retain original selection inputs, then use ordinary evaluation

At actual first main resolution cache units and selectionState. Normal and leftover
units capture it alongside current pre-unit state. Keep the complete typed EngineState
already supplied at each point, including cross-bill competitors for global keys.
Store no additional event interpretations beyond the focal event and the related
interpretations selected via the union of focal bills and their bindings across both
states. Do not spread the entire request or fetch a broader ledger. Canonicalize both
states and store null selectionState exactly when their serialized values agree.
Version 2 replaces unitOwner with exact eventKey and
required nullable selectionState. Rebuild units from selectionState??state, require one
exact key/nullable-kind match, and refine/evaluate against pre-unit state. Preserve cached
view/primary/candidate values; no placeholder or stored-facts-selected answer.

Keep public replay's outcome/rule/facts triple. An internal replayProposal permits
identity-sensitive regression assertions without changing the barrel API. Decode v2's
exact envelope/required containers and current facts domains; unsupported version fails
before use, and v1 decoder returns null. Generic Decision JSON remains unchanged. This
format/refusal component is fix-now under Triage 10; producer and reader switch together. Alternatives: returning stored facts
is not reconstruction; storing a chosen owner still loses cached view/primary resolution;
changing forward evaluation to reselect every unit changes forward behavior outside the
replay repair. Full selection inputs reuse the existing resolver and state boundary.

## Gate delta and proof

The scoped question is how a non-picker question covers the complete payment
target set independently of placement. Gate 3 returned incomplete on C7a. It
identified a host entry outside every allocation and required an explicit pairing
rule and discriminating proof. C7b below adds this target to C7a. Triage 12 keeps this in
F4/R4. The C9-1 exception for synthetic S-14 changes one preservation assertion
because C10b retains dated evidence even without a closure. That mechanism stands.
Prior gate 2 considered C3 semantic entry completion, group-before-placement,
the correction-only endpoint/evidence-retention split and replay selection context.
That review predates C7a. Triage 10 and V6 P29/P30 are folded in
DIAGNOSIS §31. Its NQ1 is already answered against current equivalence by G4 M11
and the architect's direct check; new replay correctness remains a proposed guarantee.
Both c7 and the c8 capture amendment are folded (§§33–35). P01–P28 remain mapped in §29.

Proof follows the existing four repair slices. Slice 2 owns C3/C8/C11; Slice 3 C4–C7;
Slice 4 C9/C10. Retain every original acceptance, adding the explicit re-entry cases in
DESIGN.md. Compare raw contexts/codec bytes as well as public replay values and actual
selected identities. Test both statement/return orders with discriminating amounts,
boundary dates, ambiguous pools and every extended-path negative condition. The new coverage proof has not run. A failed discriminating pilot returns to design.

Current state: NOT READY. Triage 11 keeps C11 in scope. The four c8 reports
cover both loops and actual/simulated writers, serialization and event membership,
exact unit identity and all current transport readers. They support preserving
the complete per-invocation state. The engine checkpoint 2c14f48 has a known S-14 preservation conflict and predates C7a.

## Impact after c7, c8 and c9

Surfaces moved: deciding-entry and nested canonicalization, purpose-specific amount
selection, complete receipt/credit groups and card coverage, correction-specific
watch endpoint, qualified zero-evidence retention, and v2 replay capture/reconstruction.
Generic record schemas, store transactions and combined arithmetic are unchanged.

| Outcome / operations | Consumers and disposition | Owning proof |
|---|---|---|
| Canonical input and ordered state changes: normalize, resolveOwner, decide, applyChanges, displace | Changed C3 entry paths; lower-level raw-state readers retain their contracts. Ordered evidence/Change/proposal sequences are preserved, not permuted. Store codecs remain observers with their existing byte/revision semantics (c7 A M01–03). | Slice 2 3a–3t, including parent ties, direct overlay positional read, pure inputs and noncommuting ordered operations. |
| Per-claim money and provenance: select, match, allocate, reschedule, hold, display | Changed financial/display readers C3; existing identifiers/statement priority preserved (c7 B M04–06). Real extractor, digest and ID mapping excluded from built claims, owed at FEAT-002/S6. | Slice 2 3b–3e/3l/3n–3q, semantic assertions independently of permutation equality. |
| Receipt/credit group, anchor and card identity: lifecycle/number/allocation/host changes | Changed C4–C7; all member IDs/dates retained before representative choice. Higher binding cardinality, old cross-tier/pairing policy, no-write Ask and global trust guards preserved (c7 C/D). | Slice 3 4a–4g/5a–5g/6a–6i/7a–7l; cross-binding credit Ignore control and every anchor/no-anchor route. |
| Per-cycle balance/settlement and correction pool: statements, zero assertions, returns, payments, overlays, lineage | Changed C9/C10 evidence and endpoint; ordinary watch users fenced from new helper, existing arithmetic and authority conditions preserved (c7 E/F). Positive covered-balance and earlier-revision past_due admission are T-X29/T-X30. | Slice 4 9a–9h/10a–10g/10o–10s; both orders, unequal money, host/email/paired forms, exact endpoints and negative eligibility. |
| Recorded event selection/evaluation and replay | Changed C11 normal/tail producer, v2 decoder and exact replay; code-produced counterexamples show cached identity, primary and placeholder differences (c7 G/c7f G). Generic JSON unchanged; historical migration excluded only under DF-01/SCOPE10. | Slice 2 11a–11i, public triple plus actual owner/occurrence/refs, raw/codec values, global-key competitors, capture cost and all 47 typed arrays. |
| Current allocation-state/lineage and malformed-evidence guards | Carried C1/C2/C8, current-source implemented; later slices preserve marks, last holder, ended rows and distinct diagnostics. | Closed Slice 1 1a–1e/2a–2e plus Slice 2 8a–8c; no reset or redundant new mechanism. |
| Persistence, retry identity, UI/actions, effects and deployed holders | No engine commit or async publication; generic store supplied-digest comparisons exist, actual proposal mapping does not (c7f A). S6 must supply transaction, ID/version dispatch, card recovery/stamps and effect delivery. These are excluded from current built guarantees and retained as prospective obligations. | S6 implementation/verification still owed; pure engine tests cannot clear it. |

Competing pairs are fully stated in DESIGN Contracts and derive from the independent
c7 inventories: dated statement/return and retry (equal required final balance),
statement/past_due (date precedence with ticketed admission/equal-date limits),
lineage/return (last-held marks travel), receipt/withdrawal/failure and credit/new payment
(distinct as-of group, future stale-answer guard), initial event resolution/later normal
or tail unit (saved original selection), and the intentionally noncommuting Change
pairs (attach/attach, create/attach, closure/clear, settled amount/statement, move/write,
overlay status/correction and optional omissions). Every row states both directions.
A pure call has no durable interruption point. External crash after commit, during
publication or before acknowledgement remains S6's unbuilt guarded-commit/recovery
protocol; no hypothetical atomicity is cited as existing protection.

### P31 and premise status

P01–P30 retain the decision comparisons in DIAGNOSIS §§29–31; proposed C3/C10/C11
behavior is not passed off as an existing premise. V7 establishes the finite global-
key reader map and related-otherEvents closure. It does **not** establish that dropping
foreign-bill records preserves every record lookup: host occurrence/payment identities,
allocation/attempt associations and provisional IDs would need stronger contracts than
the public arrays currently enforce. Same-bill duplicates are retained; source-derived
foreign-bill interference is not evidence of deployed malformed data.

P31 remains partial on external producer guarantees. The new proposal removes
this dependency. Global joins on attempt, allocation, occurrence and payment keys
can cross bill boundaries. Storing only the winning identity loses other readers'
inputs. Computing a smaller dependency closure would require a new argument across
every global join, including simulated changes. The complete per-invocation state
retains the original population without an identity validator. The price is larger
contexts for some inputs, with up to two state snapshots per unit. Slice 2 measures
size and work on synthetic multi-bill, multi-unit inputs and checks that event
filtering and equal-state elision still operate. No extra acquisition or storage
outside the existing decision context is authorized. See V7 and Triage 11.

### C7a proof and limits

P32 and c9 M01–M05 trace the pre-unit state, attemptId joins, optional marks,
actual correction changes and generic store revision effects at 7fede55. The direct
engine contract permits supplied splits. No deployed split population is assumed.
Compare Review, Reconcile, matching receipt/refund questions, actual single-payment
correction, and controls for picker and row. Vary supply order, ID rankings, duplicate
and missing-host keys, secondary-only reversal, merged and suspended marks, ended
fallback, in-call references and codec replay. Additional keys can increase question
width and the number of later stamps. Do not change action authority, options or
financial allocation. S6 must map IDs, keep the complete target set, stamp every
listed cycle and available host fingerprint and prove stale-answer behavior. Neither
the pure proposals nor a generic record commit establish that unbuilt application
path.

### C7b and the third gate's missing elements

Use the same evaluation snapshot and actual named attempt identities as C7a.
Collect the unit, C2 last-held, unreversed allocation and explicitly named
user-payment keys as above. Also collect the following host keys, even when
the question has no payments field and no allocation shares those keys.

1. Start a separate set of host payment IDs with the question's explicit user
   payment IDs. For each actual named attempt ID, use the same first attempt
   lookup and explicit-link precedence as correction's pairOf at 7fede55
   (decide.ts:365–372). If linkedPaymentId is defined, add that ID without any
   placement or eligibility test, even if a host row is absent. Do not fall back
   to implicit matching for this attempt when the explicit ID finds no row.
2. Otherwise take the union of pairOf's defined results for that attempt over
   applicable occurrence keys. Precisely, consider each distinct supplied host
   key with an allocation for this attempt. This reaches every possible implicit
   partner because cycleFacts emits an email row only from an allocation on
   that key (combine.ts:297–333). Use the same findOccurrence lookup and the
   complete emailHeldByBilltap map for the key, including competitors, existing
   links, effective overlays and manual exclusions. Use the returned ID, never
   every plausible equal-amount entry. A missing row or pair adds nothing.
   A per-question map per distinct relevant key suffices. Do not change pairing
   order or reuse a map from another evaluation prefix.
3. Include every supplied host occurrence whose payments contain any collected
   host payment ID. Match paymentId as the overlay reader does, across the
   supplied host array, without an extra bill filter. Repeated rows on one key
   contribute that key once. An ID repeated on different keys contributes all
   their keys. Do not infer an attempt from a payment ID or vice versa by string
   equality. No new key from an unresolved link. Keep keys from all independent
   contributions. Sort and deduplicate the final key union.

This is a coverage calculation for a non-picker question. It neither follows
arbitrary associations transitively nor writes a pair. It cannot change the
correction's own choice of one placement or partner. Do not put these derived
IDs in payments, attempts, bill lists, candidates, options, actions or effects.
No change to money, ownership, reconciliation or authorization. Actual pickers
and payment rows keep their earlier rules. Future S6 must preserve the target
set and guard secondary keys, including those reached solely by a link.

P33 and c10 distinguish the explicit stored field, per-key held map, question
membership and payment-ID-only overlay projection. No guarantee of host ID
uniqueness across supplied rows is required. The cost is up to one extra pairing
calculation per distinct relevant key and a scan of supplied host payments per
question. The resulting key set may be wider. No durable shape change.

For C18-7k, S-78. An accepted attempt allocated only to Nov 15, explicitly linked to a user payment on Oct 15. An unsigned, numbered return names only the attempt. Compare the same claim under an accepted verified verdict. Review covers both keys once with Nov placement and no new payment choice or write. Verified correction fails the linked payment by overlay and reverses the attempt allocation. In the 10000-cent fully covered October control this makes October remaining 10000 instead of zero. Repeat the question after a JSON and Decision codec reconstruction, observing its full key list. Vary just the link, including an absent linked row and a competing eligible entry. Never fall back when a stored link is defined.

For C18-7l, S-78. No stored link. Give a split attempt an eligible partner on a secondary allocation, with that host ID also listed off the allocations. Vary host order, permutations, competing attempts and entries, existing overlay and DD-34 exclusions, missing keys, ended allocations, repeated IDs on the same and different bills, and an unrelated host ID spelled like the attempt. Compare a question explicitly naming the user payment and a same-call prefix that changes pairing. Add exactly keys from the defined contributions. A secondary implicit partner can contribute an additional key. Do not add an unselected competitor, excluded pair, mere text match or invented key. Duplicate rows never duplicate keys. Assert the exact ordered union, anchor, named identities, options, choices, changes, amounts and replay. Keep 7e, 7f and payment rows as controls. S6 separately owes secondary-only stamp and action tests as in 7j.
