# APPROACH: FEAT-001-S3 cycle-18 repair, re-entry amendment

verdict: pending (scoped re-gate on C12 after closing review C31; C13 cleared at gate 252; the rest at gate 194)

## Delta for this gate: a $0.00 balance on a cycle paid beyond its amount (C12)

Repository: `/home/claude/ep-c12` at 9a63d7d, which holds the whole repair as built. Everything below the next heading is the approach already cleared (gate 194 for C10a and C10d).

**Required behavior.** R9, from 05 MN-04: a late failure notice for one payment never reopens a bill that another payment covers; 03's Correct row (03:48, 03:68). R2, 03:21: arrival order never decides what happened to the money. 03:161 and 07 step 5: a payment that failed after a statement is added back to that statement's balance. 07 step 4: the expected amount, or BillTap's.

**What this delta owes, and what it does not.** On a cycle whose balance is $0.00: the right figure wherever an email showed what was owed; no reading-order difference that is not there as built, but three stated limits, all toward owing (X55's; a later statement beside an answered notice; one with a BillTap amount of $0.00); no claim that raises a paid bill to owing in silence. Two older defects had the same cause and are repaired by the same rule: X56 (a), with no $0.00 on the cycle, a past-due notice read after the payment that answers it was lost when that payment was returned, so a late charge could read paid; X60, a second statement that restates what is left read as the whole bill. A third reaches the same screens by another route and is repaired apart, in the second delta below (C13): X28, a late receipt for a returned payment confirms the scheduled retry.

**What changed since gate 237 cleared this delta.** Closing review C29: a closure stands only while no payment it reflected has ended since. Closing review C30 (High): K's own $45 after a $0.00 was forgotten once another $0.00 followed, so a returned payment read as paid. The answer replaces the clause for "a figure newer than the $0.00" with one sentence for every balance, and adds the newest later own statement to the figures shown. Gate 248: that sentence let an ignored notice take an owing bill to $0.00 (MN-01), so it now only raises. Closing review C31 (High), after gate 252 had cleared that form: a first statement that already says what is left had its earlier payment taken off twice under a $0.00; its amount is now worked from its own date ("What a statement's amount leaves"). Gate 254: the exception in that paragraph took a remainder for the whole bill; now only BillTap's own equal amount makes it. Gate 255: a later statement that crossed a payment made a paid bill owe; which payments it has taken in is now worked from the amounts. Gate 256: any set of payments, not a run in date order; the exception yields to what the statements show; an undated amount is not dropped for BillTap's. Gate 257: a payment of exactly a new charge that crossed its statement comes off it; a payment recorded up to five days after a statement may be in it. A send-dated return is decided as built. One stored set and one change kind are new.

**Problem.** C10b, which this repair added, writes a $0.00 balance on every earlier cycle that payments had settled, so that a later return is owed in every reading order. A $0.00 figure cannot show an overpayment. $100 bill, $100 paid Apr 28 and $100 paid May 6, $0.00 past due May 10, the first returned May 20: $100 owed in both orders, against a true $0. Before the repair: $0 in both. With two returns, $200 owed on a $100 bill. With the return read first, the statement opens the settled cycle with nothing shown. An independent adjudicator ruled that MN-04 governs here and that the design is wrong (`../build/C18-ADJ-5.md`, F1).

**Approach.** In the one function that works out what a cycle owes (`combineFacts`), a cycle never owes less than a figure the biller showed still leaves, and a balance of exactly $0.00 gives the smaller of two figures it can already work out: the balance with its add-backs less later payments (07 step 5), and what the cycle would owe with no balance figure (07 step 4 less the counted payments). The second is used only where the cycle's own amount is *known*, read in this order:

1. *An expected amount above $0.00 that a statement or the user gave*: a statement balance, a minimum due, the user's whole bill. The expected amount less every counted payment, but a statement's amount less only those it does not already reflect (below). An amount assumed from the usual range is an estimate, and is passed over.
2. *Otherwise, a bill not marked as varying* (`amount.kind` `fixed` or `unset`; 03:108, 07:343 and BND-21 match `unset` as fixed) *with `owedCents` above $0.00*. BillTap's side (`billtapSide`, DD-38 and DD-45, so a smaller payment the user marked as settling the bill settles it) less the counted email payments BillTap does not hold.
3. *Otherwise it is not known*: a bill that varies, or `owedCents` of $0.00. Step 5 stands alone, as built.

An expected amount of $0.00 is passed over, to 2 or 3.

*The cycle's amount* (gates 225, 226 and 228; Triage 21). As built, the amount depends on which of the cycle's own statements is read first, in three ways: one older than the balance drops its amount (`decide.ts:1052-1057`); one older than any own statement is dropped whole, although the newer may have given no amount (`decide.ts:1048, 1058`); and its own $0.00 replaces it. While a balance ignored the amount, that never reached a $0.00 cycle. This rule reads it there, so it needs one amount in every order:

> A cycle's statement amount is the one given by the newest of its own statements that gives one above $0.00.

- *One order over statements* (`givesFigure`): the later statement date, a readable date before none; then, for one date, the larger. A statement writes its amount only when it ranks above the one stored, and any amount ranks above a stored $0.00. The largest of a set does not depend on the order it is read in, so neither does the amount, for any number of statements. A statement read twice writes nothing the second time.
- *A statement "gives" an amount* on every condition of today (`sets`: qualifying, agreeing, not uncertain, a fresh stamp for a template). One that gives none writes its date and opens the window, as built, and no longer stands in the way of another's amount.
- *A $0.00 says what is still owed, not what the bill was.* The cycle's own $0.00 statement replaces no statement's amount and keeps the user's. It is written as the amount only when it is not older than the cycle's balance, as today, and only where no statement gave one.
- *The minimum due* follows the same order, on its own, with a $0.00 minimum taken as any other: there it is a real figure.
- *The user's amount* (`settledAmount`) is outside the order: it has no date, and it is read ahead of the statement's. A statement whose amount ranks above the stored one removes it, as today (03:108: a later verified statement can change it). One that does not, a repeat of a statement already read included, leaves it.
- *Nothing else of a late statement counts.* It opens no window, moves no balance or hold, and closes nothing.

*What a statement's amount leaves, under a $0.00* (closing review C31). A statement's amount can already be less a payment: $60 paid Oct 1, K's own $40 of Oct 5 the only statement BillTap read, $40 paid Oct 8, $0.00 of Nov 5, the $40 returned. As built $40, the true figure. Taking every standing payment off the $40 takes the $60 off again (05 MN-62) and reads $0. So here, and only here, the statement's amount is worked as step 5 on its own date: the amount, plus payments it reflected that failed after it, less counted payments after it. The smaller of the two figures may lower what is owed only where BillTap can tell that a payment covers it.

*The statement's own payment, made early* (gates 234 and 254). Every payment of exactly the statement's amount, dated on its date or in the five days before it, is taken as made after it, *where BillTap's amount for the bill is that amount too*: the bill is not marked as varying and `owedCents` equals it. The amount is then the whole bill, and such a payment is the payment of this statement. But not a payment that the cycle's own statements show was taken in ("What the newest own statement leaves", below): $100 stated, $50 paid, $50 stated on a bill BillTap holds at $50 is a remainder (gate 256). Without that agreement nothing tells the whole bill from a remainder: two halves, $50 paid, a statement of $50, $50 paid, read the same as a $50 bill paid twice. A reminder does not tell either, since what is left can be stated twice. So everywhere else the amount is taken to reflect what was paid by its date, as built, and errs toward owing.
- *A payment recorded a few days late* (gate 257). A payment's recorded date can be up to five days after the day it was made (03:33). $60 paid Oct 14, K's own $40 of Oct 15, the $60 marked in BillTap on Oct 16, $40 paid Oct 20, $0.00 of Nov 12, the $40 returned: $40 is owed, and taking the $60 off the $40 again reads $0. So where BillTap's amount for the bill is not the statement's too, a payment dated in the five days after the statement is taken to be in its amount already, like one dated before it. The $0.00 worked forward then stands, as built. Where BillTap has that amount too, a payment after the statement comes off it.
- *An amount with no readable date* cannot be placed among the payments. It is known only where the bill is not marked as varying and BillTap has that same amount, and then every counted payment comes off it. Otherwise the cycle's amount is not known (3), whatever BillTap's is, and step 5 stands alone, as built: an undated $130 on a bill BillTap holds at $100 shows that $100 is not the bill (gate 256). That holds beside a dated $0.00 of the cycle's own: the test reads the cycle's amount, `expected`, and not only the list of dated figures (gate 257).
- *The user's whole bill* is less every counted payment, as stated: it is the bill, not what is left.
- *Without a $0.00 on the cycle* nothing changes here: a first statement's amount is less every payment that stands, as built, or a payment made the day before its first statement would be owed.
- *The date* is in the list the arithmetic reads. `figuresShown` gives every amount and date in `ownStated` or, where that is absent, the one `expected` tells, marked `own`, by date and then amount. The cycle's amount here is the last of them, where it is above $0.00. A notice's entry has no mark. No stored shape is new.

*The date the order needs.* `CycleState.expected` and `CycleState.minimumDue` gain one optional `statementDate`: the date of the statement that gave the figure, present only when it is not the cycle's own `statementDate`; null when that statement had no readable date. A record without it reads as today: the figure is as of the cycle's statement date, or undated when the cycle has none. `apply_statement` gains an optional `figuresAsOf`, the date of a statement read late, when it carries no `statementDate`. When the cycle's statement date changes, by a statement or by a move to a replacing occurrence (DD-09), a figure that stays takes the date it had, and a moved figure with no date stays undated (`redate`, `state.ts`). S6's writer does the same (B3). No record of either kind is stored anywhere yet (DF-01).

*A figure the biller showed is not forgotten* (gate 231). The amount is not always all the cycle owes: a late charge comes after it. The spec's own example (07:383; 05 CYC-41): a $100 cycle, two $50 payments, a verified Nov 1 notice of $20 past due. $20 is paid Nov 3, the next statement shows $0.00, the $20 is returned. $20 is owed, and $100 less the two $50 payments is $0. So the smaller of the two figures is never taken below what a figure the biller showed still leaves owed:

> remaining = min( step 5 on the $0.00, max( what the amount leaves, step 5 on each past-due figure shown ) )

That is where the $0.00 is the newest figure. One sentence holds for every cycle, whatever balance it keeps (closing review C30, research v20, gate 248; it takes in X60 and the part of X56 (a) that ended too low):

> **A cycle never owes less than a figure the biller showed still leaves owed**, for each figure not older than the balance the cycle keeps, or for each one where it keeps none.

"Still leaves" is step 5 on a past-due figure, and for the cycle's own statements what the newest one leaves (below). The rule only raises. A figure is worked this way when nothing else would keep it: later payments had answered the notice when it was read, or a later statement of the cycle's own said what was left. A cycle that was shown no figure owes as today.

*Why it only raises* (gate 248). An earlier form made the newest figure the balance, up or down. A notice that later payments had answered then took a bill that still owed to $0.00: $100, $60 paid Oct 24, a notice of Oct 22 with $50 past due, $40 owed as built and $0 with that form, in silence. 05 MN-01: a past-due email never closes a bill. Read before the payment, the same notice sets a $50 balance and the payment settles it, as built, so the two orders differ: $0 and $40. 03:21 and 03:161 would have them agree. MN-01 governs here: it is a must-not case, and the difference errs toward owing. So 03's Ignore row holds as written: an ignored notice lowers nothing and raises nothing.

*Which notice moves the balance.* As today it is one not older than what the balance rests on and above the payments after it, and now also one that no past-due figure shown ranks above, by later date, then by larger amount on one date (`belowShown`; the cycle's own statements are in what the balance rests on, as today; in `pastDueFacts` and in `pastDueChanges` alike). A notice ranked below is only noted, and `contradicts` rests on whether its figure raises what is owed (closing review C27).

- *Step 5 on a figure shown* is the same arithmetic on that figure and its date: the figure, plus payments it reflected that failed after it, less counted payments after it. Nothing new is worked out.
- *The figures shown* (`figuresShown` on `EmailCycleFacts` and `EmailCycleView`, required; one function of that name works the list out from the cycle's record): every past-due amount above $0.00 on a dated notice that one of the three rules for it decided for this one cycle (reopened, alerted, not contradicted: verified, off probation, in the inbox or spam, as those rules require today). And what the cycle's own dated statements gave (`own`), all of them, a first $0.00 included. A notice older than the newest of them after the first is left out: that statement is the newer word on what is left (03:161).
- *What the newest own statement leaves* (gates 234 and 255; closing review C30). It is the figure the own statements give the floor. The first statement says what the bill is, and a payment made about its date may not be in it, so every payment that stands comes off it: $100 of Sep 28, paid Sep 27, is paid. That is step 4, as built, so a cycle with one own statement gets no floor from it. A later statement has taken in the payments the biller had posted by then and no others: a payment takes days to post. Which ones, its own amount tells. *It has taken in the set of payments that brings the amount before it nearest to its own.* The biller may post them out of order, so any set counts, none included (gate 256).
  - *The payments to choose from:* those dated on or before the statement that no earlier statement had taken in and that had not ended by its date.
  - *The amount before it:* what the statement before gave, plus each payment taken in by then that ended after that statement's date and on or before this one's.
  - *Nearest:* the amount before less the set's sum, never below $0.00, against the statement's own amount. Of two sums as near, the larger, which leaves more owed. One exception, where that sum pays more than the amount before: payments that come to exactly the statement's amount are left out if the rest still cover the amount before. They are this statement's own payment, which crossed it (gate 257). Of sets with one sum, the one found first with the payments in order of date, then amount, then end date: the figure does not depend on reading order or on record IDs.
  - What the newest statement or one before it has taken in no longer comes off its amount (05 MN-62), and is added back if it fails after its date. The rest still comes off.
  - $100, $60 paid Oct 1, $40 stated Oct 5: $100 less $60 is $40. Taken in; $40 owed. As built $0 (X60).
  - $100, $40 paid Oct 3, $60 paid Oct 8, $60 stated Oct 9: the $40 is in it and the $60 is not; $0 owed. A reminder is the same: $60 stated Oct 10, paid Oct 13, stated again Oct 15.
  - $100, paid Oct 4, $110 stated Oct 5 with a $10 late fee: the payment crossed it; $10 owed.
  - $100, $60 mailed Oct 2, $40 by card Oct 4, $60 stated Oct 5: the $40 is in it; $0 owed.
  - $100 stated and paid, a new $30 charge paid the day before a statement of $30 shows it: the $100 is in it and the $30 crossed it; $0 owed. $100 paid twice, then $30 stated: both are in it; $30 owed.
  - Two halves: $50 paid, $50 stated, $50 owed. Both halves paid and $50 stated: one is in it, $0 owed.
- *What it is worth.* No text says what a second amount means (research v20, M16), and the email does not say which payments it counts (M13). The amounts do, unless a new charge happens to be near a payment's size. Then the statement can read as crossed and owe too little: $100, $20 paid, a $15 fee, $95 stated: $75 against a true $95, as built. The floor only raises, so the floor never reads less than as built. The whole rule can, under a $0.00, in the stated limits.
- *The first* is the earliest dated of the cycle's own statements that gave an amount, a $0.00 included: after a $0.00, what is stated is what is left or was added.
- *The user's word* that a payment was the whole bill answers the statements read before it: while that amount stands (`settledAmount`, basis `user`), the cycle's own statements are left out of the list. A newer amount read later takes it away, as today (03:108), and they count again. Notices are not touched by it: 07 step 5 puts a past-due balance before any expected amount.
- *Kept on the cycle.* A newer balance replaces a past-due one, and a notice read late moves nothing, so today the figure is lost in every order. `CycleState` gains an optional `shownOwed`, a set of (amount, date), written by one new change, `note_owed`. It is written for every such notice, whatever becomes of it: reopened, alerted or not contradicted. A set has no reading order, and the one canonical form of the state sorts it and drops repeats (`canonicalCycles`), so the record and replay have none either. Two notices of one date and amount are one entry. A move to a replacing occurrence joins the two sets (DD-09), and a cycle that holds only this set moves like any other. A figure stays when a newer $0.00 or a new sender comes, like the balance itself. Nothing in the engine withdraws a figure today, this one included.
- *An older figure bounds a $0.00 from below; one not older bounds any balance* (above). Both hold beside an amount the user gave: a late charge can follow that too.
- *No other reader changes* (gate 255). A send-dated return is tested against the date of the balance the cycle keeps, as today, and decided where it keeps none. `matchAmount` and `variableSettlement` ask only whether the cycle keeps a balance, as today.
- *It moves no balance.* Its readers are the balance arm and the test above. A card or alert comes only when it makes a paid cycle owe (below). A dated closure made before the notice was read becomes its $0.00 balance when the figure leaves the cycle owing, as below.
- *The statements' amounts are kept the same way.* `CycleState` gains an optional `ownStated`, the set of (amount, date) the cycle's own dated statements gave. It is absent while `expected` alone tells it, which is so for a cycle with one such statement. `apply_statement` keeps it when it replaces an amount. An own statement whose amount is not taken as the cycle's, one read late, adds itself by a second new change, `note_stated`. A $0.00 stays in the set only as the first. A move joins the two cycles' sets, as for `shownOwed`. `figuresShown` works the figures out from the two sets when read, since a statement read later can turn out to be the first, or to lie between two others.
- *Not kept:* a notice with no readable date, which cannot be placed among the payments (03:160; BillTap asks); an unverified one or one from a sender on probation, which changes nothing by 03's Review row.

*What a claim changes, the user is told* (gates 234 and 235). Today a $0.00 statement read after a return can reopen a paid bill with no card and no alert, and a late figure could under this rule. The user may have been told minutes before that the bill stays paid.
- *A past-due notice* that makes a cycle read as paid owe has the Reopen outcome, reason `past_due_after_payments`, with its card and `payment_reopened`, high, as any such notice (03:67). On a cycle that already owes, a notice that raises what it owes is an Alert (`R6.open.alert`, `payment_failed`, high), as 03:52 has it. The notice's fact `contradicts` is true whenever its figure raises what the cycle owes. When the balance is newer, or later payments cover the notice's own amount, it moves no balance: its figure alone raises what is owed, worked from its own date.
- *A statement* keeps its outcome and adds one effect, `payment_reopened`, high, for each cycle of the bill it takes from paid to owing: by a $0.00 kept on it, or by an amount read late. The first amount on the statement's own cycle is that cycle's ordinary opening and adds none; a later one that takes a paid cycle to owing adds it. 03:250 names the event for the Reopen outcome only; D-016 rules this use.
- *An ignored notice* writes its figure and changes what is owed neither way when it is read. Its figure can only keep a later failure from being hidden.
- *A $0.00 statement on a cycle that already owes* can raise what it owes, as any newer balance can, with no event: a statement never alerts on an open bill, today or here.

*A closure stands only while no payment it reflected has ended since* (closing review C29; research v19). A closed cycle owes nothing whatever its payments do (`combineFacts`, step 3). Under this rule a cycle can owe nothing only because another payment covers a returned one. Closed, it would go on reading paid after that other payment is undone, removed, or deleted in BillTap, and those run no decision. So once a payment that took effect on or before a dated statement closure's date has ended after that date, the cycle rests on the $0.00 balance of that date, settled or not. Two places keep that:
- *Correct.* When a return, failure or cancellation leaves the cycle covered and its payment is one the closure reflected, the decision adds the change Reopen already makes (`statementClosureAsBalance`).
- *A $0.00 statement* (`zeroStatementChanges`), own or a later one's past due, on a cycle where such a payment has ended after its date and nothing is owed: it keeps the $0.00 balance and ends any hold, lifting an older closure as today, and does not close.

"Reflected" and "ended after" are 07 step 5's own test, the add-back's, read by one function. The cycle reads paid as before while the covering payment stands; the outcome, card and effects do not change. A closure with no such payment stays as today, also when the user undoes its only payment (B2). It also makes the two stored forms of one $0.00 agree in every order the rows run.

*A closure that rested on a lower amount.* A dated closure a statement made was tested on what was then known. *Late* means older than the cycle's balance, which its own newer statement, a $0.00 kept on it or a dated closure can set. When a late statement's amount, or a late notice's figure, leaves the cycle owing, the closure becomes the $0.00 balance of its date, by the change a return makes (`statementClosureAsBalance`, `unclose`). Otherwise it stays. It is tested when that amount is read; a payment that fails later is the correction's own test, as today. The alert is as above.

Its other readers (`owedCents`, `matchAmount`, `variableSettlement`, the minimum on a partial payment's card, `holdsEmailState`) read what they read when that statement comes first. On a cycle with no balance, where the amount alone decides, the same orders now agree too.

*The closure test.* The own $0.00 statement's closure is tested on the state that statement leaves (gate 225).

*The seam.* `combineFacts` sees an occurrence, not its bill. `EmailCycleFacts` and `EmailCycleView` gain one **required** field, `amountKind`, the host bill's `amount.kind`. The engine's `cycleFacts` fills it from the host read; S6's `cycleViews` fills it for BillTap's reader (`combineCycle`, DD-06) from the same host read as the occurrence, an obligation recorded in B3. Required, so that a view built without it does not compile. `figuresShown` is required on both for the same reason, and `cycleViews` fills it with the function `cycleFacts` uses, never from the stored set `shownOwed`, which holds the notices alone: a view filled from that would read paid where the engine says a later statement's amount is owed (gate 251; DD-06, one computation).

Nothing else changes: no version and no rule. One card and one event that exist today come in more cases. The two optional dates and the two sets, of figures shown and of the own statements' amounts, are the only stored change; `note_owed` and `note_stated` are the only new change kinds.

**Alternatives.** (a) Decide at the statement whether to keep the $0.00: depends on reading order, and cannot see a payment recorded later. (b) Take C10b out: gives back a false "paid" when a single payment is returned. (c) Store the overpayment with the balance: a new stored field, and wrong when a payment is recorded later. For the amount: (d) no stored date, filling only an empty amount: three own statements still end by order (gate 228). (e) A newer statement with no amount clears the older one's: one order, but a reminder in another layout wipes a known amount. (f) State it as a limit: a false "paid" by reading order. For a late charge: (g) State it as a limit: a new false "paid" on 07's own example. (h) Turn the rule off once a past-due notice is seen: a bill paid late, the common case, would again owe a payment another one covers. (i) Store the total worked out when the notice is read: wrong when a payment is recorded or fails later.

**Limits, stated.**
- A notice that later payments answered lowers nothing (MN-01): $100, $60 paid Oct 24, a notice of Oct 22 with $50 past due: $0 when the notice is read first and $40 when it is read last, each as built. An older notice read after a newer answered one is only noted, so with two notices more orders keep the higher of the two figures than as built. A BillTap amount of $150, a notice of Nov 3 with $20 past due, $60 paid Nov 8 and returned Nov 9: $20 or, where the payment and the notice are read before the return, $150, as built. A later own statement's figure stands beside a newer notice that payments answered (gate 251): $100 stated Apr 25, $40 paid May 1, K's own $60 of May 12, $20 taken off by a payment or credit BillTap never saw, a notice of May 17 with $40 past due, $40 paid May 21: $0 where the notice is read before that payment, $20 where it is read after; as built $0 in both. Such a bill can go from paid to owing, with its alert, when that statement is read last. This order difference is new; leaving the statement out would let a notice lower what is owed, which MN-01 forbids. A later $0.00 clears it. In 60,000 runs with one payment or credit unseen, 23 of each 30,000 with a late charge were newly too high and none newly too low (gate 251). Too much, never too little.
- A later statement much lower than the bill, when a payment that covered the bill crossed it: $100, $100 paid Oct 4, a statement of that date that shows $40: $40 owed against $0 if that $40 was before the payment, with a high alert (as built, $0). The next bill does the same when it is dated on or before this cycle's due date, since it then goes to this cycle (`owner.ts:253`, as built): $100 paid, a bill of $40 dated on the due date: $40 owed here and not on the next cycle. A charge near a payment's size, as above. A charge shown only by an own statement with no readable date, beside a dated one: the dated one gives the amount, and the charge counts as one no email showed. Where the only own statement BillTap reads already restates what is left, it is the first and is taken for the bill: $60 paid, a statement of $40: $0, as built. That holds while no $0.00 is on the cycle; under one, the returned payment is owed, as built (closing review C31). *A payment made on or shortly before its own statement's date, and the bill paid twice.* One statement of $100 of Sep 28, $100 paid on or in the days before that date and $100 again on Oct 6, then $0.00 and one of them returned: $0 where BillTap has the bill at $100. On a bill that varies, or where BillTap's amount is another or $0.00: $100 owed against a true $0, and $200 after both returns against $100, each as built. The same for a payment in the five days after the statement (gate 257). The same where a reminder crossed the first payment: $100, paid Oct 1, $100 stated again Oct 3, paid again Oct 6, one returned; and for a remainder stated twice on any bill. *BillTap's amount equal to the statement's and both wrong.* BillTap at $50 for a $100 bill, $50 paid Oct 1, a statement of $50 of Oct 3, $50 paid Oct 8, $0.00, that payment returned: $0 against a true $50 (as built $50). The rule trusts BillTap's amount for a bill not marked as varying. The same with both right, where a payment for an earlier cycle was recorded on this one (gate 255): BillTap and the statement at $50, last month's $50 received Oct 1 and recorded here, $50 paid Oct 8, $0.00, that payment returned: $0 against a true $50 (as built $50), and the same with no own statement. On the records it is a bill paid twice (05 MN-04). *A statement that crossed a payment, `owedCents` $0.00.* $100 of Oct 1, $100 paid Oct 4, a statement of that date that still shows $40, $0.00 of Nov 5: $0, but $40 where the $0.00 is read first, since the cycle then reads settled with no payment and keeps no $0.00; as built $0 (gate 254). Too much, never too little. A notice that crossed a payment in the mail counts that payment as already in its balance (03:161): $100 paid May 8, $100 past due of May 10, $100 paid again May 12, $0.00 of May 21, the first returned May 23: $100 owed against a true $0. So does one whose figure includes an older unpaid cycle, or one dated on the day of a payment. As built: too much, never too little.
- A charge the biller never showed as past due: $100 and a $10 late fee, paid $100 twice, one returned: $0 against a true $10; or a $30 fee paid promptly, $0.00, the $30 returned: $0 against a true $30 ($30 as built, $0 before the repair). A cycle a statement closed keeps the first $0.00's date when a later $0.00 is read (X55, older). A past-due notice dated between the two then reads as the newer, and can owe a charge already paid: too much, and in some reading orders only. One history in 6,106 drawn; as built, those orders agreed. X55 has a second form, without a notice: an own $0.00 that closes a cycle paid twice, both payments returned, one of the returns read after a later $0.00: $100 or $0 by order; as built, $200 or $0. A figure later waived still counts: too much, never too little. A payment recorded in the days after a notice that already counts it comes off the notice's figure again, as built, so a charge only that notice showed can be lost once a $0.00 follows: by the charge at most.
- For a bill not marked as varying, with no expected amount above $0.00, it trusts BillTap's amount. Where that is too low, a returned payment is owed only up to it ($100 paid on a bill BillTap has at $80, returned: $80), and where the cycle was paid twice the return can read paid with part still owed. As before the repair where the statement is read first; with the return read first, the engine before the repair closed the $80 case at $0. Where it is too high, the cycle owes the difference.
- A payment marked in BillTap as settling the bill does settle it (DD-45): $60 so marked, then a $40 email payment, $0.00, the $40 returned: $0, as before the repair; as built, $40.
- A return whose email shows only the day it was sent is asked about when it was sent after the date of the balance the cycle keeps (03:161), the $0.00's also where a newer figure bounds it, so in some orders BillTap asks which payment failed and in others the return is decided. As built.
- Two own statements of one date with different amounts: the larger stands. Today the last read does.
- A late own statement replaces an amount the user gave earlier, as any own statement does today, whatever its date.
- A bill that varies, or one whose `owedCents` is $0.00, with no amount from a statement or the user, still owes a returned payment another one covers. As built it does so in most reading orders, and here in a few more. Too much, never too little.
- An earlier cycle whose `owedCents` is $0.00, with no expected amount, reads settled as soon as its payment fails, so when the return is read before the statement no balance is kept and it owes $0; statement first, it owes the return. As built, and not changed here.

**Impact round c13** (`research/IMPACT-c13.md`). Its table of host amounts showed the first form of this rule reading $0 for an `owedCents` of 0. No reader of the figures sits outside `src/engine`; no figure is stored; a cycle settled under a retained balance is read as any settled one. The order differences it lists are older. X40: a payment kept only as evidence never adds back to a dated balance. X42: the ordinary watch end follows other payments (next piece of work). X55: a cycle a statement closed keeps its first closing date. X56: with no $0.00 on the cycle, a past-due notice, or a newer own amount, leaves a balance in one reading order only. The rule's earlier forms added their own, all from the cycle's own statements (gates 226 and 228; the stop assessment, Triage 21). The order over statements replaces those case-by-case clauses.

**Impact round c14** (`research/IMPACT-c14.md`), on the amount's order. `applyChanges` is the only thing that applies `apply_statement`, and `statementChanges` the only thing that proposes it. The record codec refuses a field it does not know, so the schema names each. Moves copy the figures whole. Replay keeps whole cycles. No reader compares a figure's date with the cycle's, and none shows it. A statement read twice removed an amount the user gave in between; it no longer does. **Impact round c15** (`research/IMPACT-c15.md`), on the figures shown. Nothing else on the cycle keeps a replaced or ignored figure. `applyChanges` is the only thing that applies a change, and has no list of kinds to extend. No code or test assumes that an ignored claim changes nothing, but S-28's one expectation. The view cannot leave the list out, because it is required. The round added three things: the sets join on a move, a cycle holding only the set moves, and an ignored notice raises the cycle's revision once.

**Impact round c16** (`research/IMPACT-c16.md`), on the closure rule and the newest figure. The balance is read in three places outside the arithmetic; none of them changes (above). `applyChanges` ignores a change kind it does not know, and the compiler does not say so, so B3 names both kinds. A field that is not in `MOVED_FIELDS` is lost on a move; `ownStated` is in it, and in `holdsEmailState`. Replay compares outcome, rule and facts, not change lists. A next statement's $0.00 and a notice of one date ended $0 or $30 by reading order; the larger now stands in both. The round leaves three things as they are, each as built: a payment split over two cycles comes back on one of them (X33); a cycle whose details were removed stays closed whatever a notice says; a closure is not tested again when the user undoes a payment made after its date.

**Checks so far**, on a throwaway build of the rule as stated above (`evidence/v12/candidate-c12.patch`):
- 1432 built tests pass. One expected value changes, S-28's list of changes, which gains the one `note_owed`; its bill stays paid with no card or effect. Three tests and one helper that build the facts by hand gain the two required fields.
- **Against the true amount** (gate 231's own test, `evidence/v12/c12/truth-231.test.ts.txt`): random histories in which every notice and statement agrees with the biller's true balance, in date order and random orders. No added charge: 9,484 runs, all right (as built, 1,250 too high). A charge of $10 to $35 after the amount was set: 4,738 runs, 4,719 right and 19 too low, each a charge no notice showed (as built, 957 too high).
- The cases of gates 225 to 235, each in every order: one figure per case, the true one or a stated limit. Gate 235's newer notice: $30 in all 60 orders. Gate 234's payment a day before, on and a day after its statement's date: $0 in all 60 orders each.
- **Reading order** (`histories.test.ts.txt`): 8,190 histories, 389,158 runs, with up to three own statements above $0.00, one with no amount, one generic, one undated, an own $0.00, a next $0.00, a past-due notice, returns, an amount the user gave or assumed, minimum-due targets. The amount and the minimum due never depend on order. The money does in about one history in ten (576 of the 6,106 drawn on this form; as built, 847): X55 and X56. One of them is not so as built, the X55 limit above.
- **On the form above, after closing review C30** (`rows-35`, `ledger-histories` and `rows-36-38` in `evidence/v12/c12/`): 1432 built tests pass but for two lists of changes, S-28's and S-75 G's, each with its one new note. The finding, $45 in all 10,080 orders with the next statement's $0.00 and with K's own. Histories true to a biller's ledger, with one to three own statements, notices, returns and any last figure: no charge, 26,218 runs, all right (as built 24,279); a charge some email showed, 19,595 runs, 57 too low, each a statement that repeats the first amount by coincidence (as built 18,528 right). With a last $0.00: 9,905 runs, all right (as built 7,094). In these, where BillTap has read every payment, no result depends on order and none is wrong where the built engine is right. With a payment or credit it never saw, the limit of gate 251 below. In 47,813 reading steps no paid cycle comes to owe without a card or a high alert. The rows of gates 225 to 237 give what they gave, but for two notices with a positive balance between them, now right in all 360 orders (26 were low). No notice that is ignored changes what is owed, in 47,813 steps (gate 248). Histories drawn to break it (`ledger-adversarial`): equal payment amounts, halves, reminders one to four days later, own statements that show a payment one to three days late, the first statement often never read, BillTap's amount right, $0.00, too high or the bill varying: the biller posting each payment none to four days late: 130,130 runs, none newly too low, three newly too high (X55's second form). With BillTap's amount at half the bill, 32,054 more: 44 newly too low, each owing up to BillTap's amount, the stated limit. The same with an undated first statement (`UND=1`): newly too low only while the question about a return waits for its answer, or where an undated statement alone showed a charge beside a dated one, the stated limit. Gate 256's nine rows give the true figure in every order (`rows-44`). The two checks marked X56 below were run on the form before.
- **The checker's histories** (gate 235's own generator, `evidence/v12/c12/fuzz-235.js`): 200,000 truthful histories, in date order and shuffled, `fixed` and `varies`. No charge: all right. A charge a notice showed: none lower than as built, 15 right that were low; what is still low has no $0.00 balance (X56). A charge no notice showed: the stated limit. No notice raises what is owed without an alert or a card.
- **Silence**, in the order runs: no $0.00 statement and no notice takes a paid cycle to owing without a card or a high alert. As built, over 32,000 steps do in 353,940 runs. What is left is a cycle's own new amount, its ordinary opening.
- Payment histories with 1 or 2 returns and an own statement (`sweepo.js`, 131,556 runs): 0 order-dependent. `fixed` or `unset` with BillTap's amount right: 0 wrong. A bill that varies: none too low. `fixed` or `unset` with BillTap's amount wrong, 22,180 runs each: 4 read paid with something owed and 436 too low, the stated limit.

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
