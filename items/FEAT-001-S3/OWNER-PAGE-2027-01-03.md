# The decision engine is built and reviewed: what was found, what is left, and one decision

For the owner, 2027-01-03.

**In short.** The slice you approved on Dec 30 and the repair you approved on Dec 31 are built. A reviewer who had no part in the work now finds nothing serious in them. That is not yet a release: 15 known defects still block it, each with an item or a record of its own. I propose to move three of them to later and to repair the other 12 as three small pieces.

## What was done since your last answer

**1. The repair you approved (X55 and X68) is done.** $100 paid a month ahead, used by the biller for a late month, then returned: BillTap no longer says "paid" on the late month.

**2. The closing review went six rounds,** and every serious or medium finding was repaired, with two exceptions. One waits for X71, a blocker below. Of the other, a rare part is left (X79, below):

| Round | Serious | Medium | An example |
| --- | ---: | ---: | --- |
| 19 | 3 | 3 | You mark your autopay as paid; it then fails. October read paid |
| 20 | 0 | 4 | A card with a $40 minimum, paid. A reminder prints the $1,000 balance, and the card reopened |
| 21 | 0 | 2 | You pay twice, and both payments bounce. The second bounce was ignored |
| 22 | 1 | 0 | The biller writes "received" on Monday and "posted" on Thursday with a new number. BillTap took the second email for next week's payment |
| 23 | 0 | 0 | Clear. A last long search of 60,000 made-up accounts then found one more small defect, and I had it repaired |
| 24 | 0 | 0 | **Clear** |

They were all about *which payment or month an email means*. The rules you approved for what is owed held in every round.

**3. The measurements were run again.** Nothing got worse. Of 318,243 hard cases, 38 still read paid with money owed. Your approved design had 32; they all come from limits you approved. Of 40,000 ordinary months, none read too low.

## What BillTap now asks more often

Where it can't tell, it asks, and the reminder stays on. The new question is "Is this the same payment, or a second one?" People who pay monthly and on time never see it. On a **weekly** bill paid on irregular days, about one receipt in eight brings it.

An older question, "which month is this for?", is more common than anyone had counted. Someone who pays 11 to 25 days late gets it for about seven receipts in ten. Your specs ask for it, and it is safe, but it may annoy. It is recorded as `FEAT-006`, to look at before the release.

## What still blocks the release

The list you asked me to keep had 18 defects, and one was found since, so 19. Four are closed: two in the release check's own program (X73, X74), and the two you just had repaired (X55, X68). **15 are open.**

**Keep 12, and repair them as three pieces**

| Piece | Defects | The simple rule |
| --- | --- | --- |
| 1. Don't say "paid" against a verified email | X67, X69, X70, X71, X72 | An email says money is owed or came back, and BillTap can't work out the amount: it keeps the reminder on and asks |
| 2. More than one month open | X64, X66, X75, X78 | The bill's past-due amount is all that is owed from before. BillTap doesn't put it on the wrong month, or take a card's minimum for the whole balance |
| 3. Bounces in any order | X39, X42, X43 | A payment that an email says bounced is never recorded as paid without a question |

**Two rare leftovers that are not on the list.** I name them because each can read "paid" wrongly.

- **X79.** You make two equal payments within five days and mark only one of them. BillTap takes the other one's receipt for the one you marked. If that one bounces, the bounce can go unnoticed. Seen in about 1 of 1,000 made-up accounts that bounce often (67 of 60,000). Piece 1 has to cover it, since the bounce names a payment that BillTap has no record of.
- **X81.** A biller sends two emails with two numbers for one payment, BillTap reads them in the wrong order, and you mark the payment in between. The next month then reads paid. Seen in 1 of 709 accounts at such a biller. I would leave it as a ticket.

**Move 3 to later**

| | Example | Why it can wait |
| --- | --- | --- |
| X65 | A bounce email says "a $29 fee has been charged". BillTap shows the $100 that bounced, not the fee | The bounce is told, and the next bill shows the fee. **On one condition:** the bounce message says "Your biller may have added a fee. Check before you pay." |
| X76 | An old $50 bill is sent again with no date. Next month shows $50 in place of $100 until its real bill comes | Nothing is owed yet, and the real bill puts it right |
| X77 | The same kind of old bill, on a month that is already paid. BillTap says $100 is owed | It says too much, never "paid". By your strictest rule it would stay, since it is a wrong amount |

The long version, defect by defect, is `RECLASSIFICATION-2026-12-30.md`.

## What this page doesn't ask

Nothing leaves the list until you say so. Merging this work, the release, and connecting it to BillTap stay separate decisions. The budget for the three pieces comes as its own plan.

## The one decision

May I move X65 (with its warning sentence), X76 and X77 to later, and keep the other 12 as release blockers, repaired in the three pieces above?
