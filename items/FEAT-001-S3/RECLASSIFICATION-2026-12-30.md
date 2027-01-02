# The 18 release blockers, sorted by impact: a proposal

For the owner, 2026-12-30, as he asked with DC-22 (point 3). **Nothing has changed on `context/release-blockers.json`.** Nothing leaves it before he approves.

**In short.** Keep 13 as blockers. Two more, the release gate's own, close with the code review of this build. Move three to later tickets: X65, X76 and X77. And repair the 13 as four small pieces, not thirteen. One of the four is a single fallback that covers five of them.

"Core" means common or basic: a bill, a payment, a bounce, a past-due notice. "Evidence" means that BillTap holds it today. "Safe" means that the bill does not read paid, or that the user is told.

| | What the customer sees | Core | Evidence held | What happens today | Safe | Proposal |
| --- | --- | --- | --- | --- | --- | --- |
| **X66** | New bill, already a month behind. You pay $100, the biller uses it for the older month, and October reads paid | Yes: every new customer who is behind | Yes, the bill's past-due amount | Dropped in silence | No | **Keep** |
| **X67** | "Your account is past due", with no amount. The bill stays paid | Yes | Yes | Dropped in silence | No | **Keep** |
| **X69** | A bounce of a payment that BillTap never saw is forgotten. After your next payment the bill reads paid | Yes | Yes | One warning, then nothing. A cancellation gets no warning | No | **Keep.** A bounce from a sender the user has replaced can come later |
| **X70** | "Remaining balance: $40" on a receipt. The bill reads paid | Yes: receipts often print it | Yes, it is read and stored | Ignored in silence | No | **Keep** |
| **X71** | BillTap asks which payment failed, and says paid meanwhile, with no reminder | Yes | Yes | It asks, but the reminder is off | No: against "preserve reminders whenever uncertainty remains" | **Keep** |
| **X72** | A new bill says $100, in a layout that BillTap doesn't know. The bill stays paid | Yes: every biller with no known layout | In part: BillTap isn't sure that it read the amount right | Dropped in silence | No | **Keep** for the general reading and the card's minimum. The rarer forms can come later |
| **X64** | One month behind reads $300, and $200 is owed. It grows each month | Yes: one month behind is common | Yes | Says too much, as a fact. Every reminder is on | Not wholly: you can pay a month twice | **Keep** |
| **X75** | A past-due notice for October lowers November. After both are paid, $60 is owed | Partly: a notice just after the next due date | Yes | Changes the wrong month in silence | No | **Keep,** with X64 |
| **X42** | A bounce read before another payment is missed, and the bill reads paid | Yes: emails come out of order | Yes | Depends on the reading order | No | **Keep** |
| **X39** | You pick the month for a receipt whose payment had bounced. It is recorded as paid | Partly | Yes | The question doesn't mention the bounce | No | **Keep,** with X42 |
| **X43** | One email holds a payment and its bounce. The bounce is silenced | Partly: rare in one email | Yes | Silent in some forms | No | **Keep** the silent forms, with X42. The forms that say too much can come later |
| **X55** | Two $0.00 bills, with a bounce between them. The first date is kept | Yes | Yes | Wrong in some reading orders | No | **Keep.** Due before S3 closes |
| **X68** | You pay a month ahead, the biller uses it for a late month, it bounces, and the late month reads paid | Partly: six uncommon forms | Yes | It mostly asks; in six forms it doesn't | No | **Keep.** Due before S3 closes, with X55 |
| **X73, X74** | Nothing: they are in the release gate's own program | No | – | Corrected on Dec 29 and 30 | – | **Keep until the independent code review** in this build, then close |
| **X65** | "A $29 fee has been charged" in a bounce email. BillTap shows the bounced $100, not the fee. Pay $100, and $29 is left | Partly | No: BillTap reads the email, but has no field for a fee | The bounce is told, and the reminder is on until you pay. The next bill shows the fee | Nearly, on one condition | **Future feature,** if the bounce message says "Your biller may have added a fee. Check before you pay." That sentence goes to the app's cards (S6) |
| **X76** | An old bill of another amount comes again with no date, before the next bill is out. The next month shows $50 in place of $100 | No: it needs an undated repeat, two amounts, and a payment ahead | In part: that it may be the old bill | Nothing is owed yet. The real bill puts it right | Yes, once the real bill is read | **Future feature,** with FEAT-003 (telling repeats apart) |
| **X77** | The same kind of old bill over a month's own $0.00. BillTap says $100 is owed, and nothing is | No: an overpaid month and an undated repeat | Yes, the dated $0.00 | Says too much. It never says paid | Mostly: you could pay $100 that you don't owe, and it stands as credit | **Future feature,** with X76. The strict reading of your rule would keep it, since it is a wrong amount |

## How to repair the 13 without 13 designs

| Piece | Covers | The simple rule |
| --- | --- | --- |
| **1. Don't say "paid" against a verified email** | X67, X69, X70, X71, X72 | When a verified email says that money is owed or came back, and BillTap can't use it to set an amount, the bill doesn't read paid. BillTap keeps the reminder on and asks. No new sums |
| **2. More than one month open** | X64, X66, X75 | The bill's past-due amount is all that is owed from before, for all older months together. What has no month in BillTap is shown as "earlier balance" |
| **3. Bounces in any order** | X42, X39, X43 | A bounce is looked at again when a payment is recorded. A payment that an email says bounced is never recorded without a question |
| **4. The closing date of a month** | X55, X68 | Already required before S3 closes. Its plan comes separately |

Piece 1 is the 80/20 step: one fallback in place of five repairs. It asks more often than a full repair would. Better answers can come later as features.

## Added since: X78

Found by the check of the expected results, and run on today's code. A card owes $1,000. An email says that a $25 minimum is past due. BillTap takes the $25 for all that is owed. You pay it, and the card reads paid with $975 owed. Core, the evidence is there, silent: **a blocker.** It makes 19 on the list, and 14 to keep. It belongs with piece 2: a past-due amount is not always all that is left.

## Since the build (2026-12-31)

- **X73 and X74 are closed.** The independent code review cleared the release gate. They stay on the list, marked as resolved.
- **So 17 are open:** 14 to keep, and 3 to move (X65, X76, X77).
- **X75 has a second form,** the bill itself sent again after its due date. It fits piece 2.
- **X68 has two more forms** (g and h). They fit piece 4.
- **X55 and X68 are repaired and cleared** (2027-01-01), by the owner's yes of Dec 31 (DC-23). Piece 4 is done. **So 15 are open:** 12 to keep, as pieces 1 to 3, and 3 to move.
- **X71 has four more forms** (h2, k, l and m in `BUG-005`), and X42 one more (`fix-C18/CHIPS.md`, 2027-01-02). They fit pieces 1 and 3.
- **The short version for the decision:** `OWNER-PAGE-2027-01-03.md`.

**What this asks of the owner:** a yes to moving X65 (with its condition), X76 and X77 to later tickets, and to treating the rest as these four pieces.
