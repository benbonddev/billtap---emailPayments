# BillTap — Email Payment Detection: Experience

Nov 26, 2026 · @Ben

Users teach BillTap each bill once, then bills close themselves; BillTap comes back only to ask, to show a receipt, or to reopen a bill the biller disputes. This doc owns every flow and every word the user sees. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Flows

There are two loops back to the user: re-ask, when the usual email stops arriving, and reopen, when the biller contradicts a paid mark. A healthy binding stays on autopilot indefinitely. Exact wording for every card and notice is in the Wording section below.

**A. Connect Gmail (once)**

1. Entry points: onboarding right after the first bill, named for it ("Let BillTap confirm Xfinity payments from your email", with "Not now"); a bill-sheet banner ("Let BillTap confirm payments from your email"); Settings; and, while no inbox is connected, a one-line prompt right after the user marks a directory bill paid by hand. That prompt shows at most once per cycle of that bill and stops for the bill after two dismissals.
2. The pre-consent screen explains what BillTap reads, the signing-key lookups, what it never does, and which box Google shows next.
3. Google sign-in and consent. On Android, the user picks one of the Google accounts already on the phone; on iOS, the system browser sheet offers accounts already signed in to Google.
4. **Email access left unticked.** Google's consent screen lets the user leave email access unticked. If Google returns without it, BillTap stores no account and says so on the connect screen, with "Grant email access", which asks Google again for the same account, and "Cancel".
5. Success: "Gmail connected. BillTap will watch for payment emails from your billers." If the user has other devices, BillTap offers to make this phone the primary reminder device. If another device already checks email, BillTap first asks to move email checking here.
6. With one bill, that bill binds inline (flow B). With two or more bills, or past cycles still open, one setup sheet follows (flow G), never a sheet per bill.

**B. Bind a bill (once per bill)**

1. When a bill is saved and an inbox is connected, BillTap searches the last 90 days for the bill's name, its directory aliases and its directory sender domains. It reads only the sender, subject and date of what it finds, and opens a body only from senders the directory lists for this biller, to see which account suffixes appear.
2. **Automatic association.** If every match comes from one sender listed for this biller in the signed directory, and those emails show at most one account suffix, BillTap binds without asking: "BillTap will watch for Xfinity emails. Change".
3. **Otherwise a sheet.** "Which sender emails you about your Comcast bill?" Up to 3 senders. Each row shows the sender's address domain with its registrable part in bold, the date first seen, the number of emails in 90 days and the latest subject; never a display name alone, and no body preview. A listed sender whose emails show two account suffixes gets one row per account ("Account ••••4821"), and so does any sender whose subjects show the account or a processor's payee name. For a directory biller, its listed senders come first, tagged "Known Xfinity address", and others sit under "Other senders", tagged "Not a known Xfinity address".
4. Choices: tap a row, "None of these," or "Don't check email for this bill." Picking a domain that contains a directory name or alias, but isn't listed for that biller, needs a second confirm.
5. **Which account.** When the user picks a sender whose row wasn't split by account, BillTap reads that sender's emails. If they show two biller-account suffixes, or a processor's emails name two payees, it asks once: "Which account is your Comcast bill?", one row per account or payee.
6. "None of these" keeps the bill manual. BillTap re-offers at most once per cycle, when new mail arrives from a matching directory sender.
7. No candidates found → no sheet; re-offer later the same way.
8. **Amount kind, never a separate question.** When the bill's amount kind was never set, the binding banner or sheet offers "Same each time" and "It changes", and nothing waits on the answer. Until it is set, the bill is matched as a fixed amount, so a payment that differs asks. The first time the user records a payment that differs from the bill's amount, BillTap asks once whether the amount changes from month to month. The answer is saved on the bill, where the user can change it.

**C. First payment (once per binding)**

1. **Auto when nothing is left to learn.** A directory biller whose template matched exactly, on a verified signature, with the amount equal to the expected amount, closes on the first payment (flow D).
2. **Otherwise Ask, from wherever the user is.** An actionable notification with Record and Not this buttons that work without opening BillTap. The action requires device unlock; what the lock screen shows follows the platform rules in Data, privacy and compliance.
3. The same question appears inline on the bill screen, with "View email" when the email is verified.
4. "Record" marks the bill paid, captures the subject pattern and amount label, and turns on Auto for this binding. When the payment was an autopay, BillTap then offers once to assume future autopay works unless the biller says otherwise; it stays off unless the user turns it on, and the bill keeps the switch. After a variable bill's payment in the usual range, BillTap offers the same way to treat such payments as the whole bill. Record can be undone the same way as an Auto payment (flow D).
5. "Not this" records the evidence as rejected; the reminder continues.
6. When several Ask cards are waiting, BillTap offers "3 payments found: Record all," each row visible and individually removable.
7. A card or button that is out of date, because the user or a newer email already settled it, changes nothing and opens the bill as it is now. If the bill has moved to a new sender since, it says so and asks the user to review the payment again.
8. When an email could belong to two bills, the Ask shows its amount, date, sender and any account suffix, lists the candidate bills by due date with none preselected, and offers "Neither". A scheduled notice that could be for either bill only shows on both bill sheets, and both reminders stay.

**D. Autopilot (every cycle)**

1. The bill closes, and its reminder becomes the receipt: one notification per cycle, updated in place.
2. When the reminder would have fired, a passive notification shows the receipt, with Undo. Users can switch these off.
3. The bill sheet shows the receipt line; for a verified email, a tap opens it in Gmail.
4. Undo is available for 7 days from when the payment is first shown: the passive receipt's scheduled time, or the first time the bill list or bill sheet shows it, whichever is earlier. After that, the user can remove it from payment history.
5. Every reminder for a bound bill carries "Already paid? Check email". It runs one check and, on a qualifying receipt, rewrites the reminder as the receipt.

**E. Correct or reopen (only when the biller disagrees)**

1. A verified failed or returned payment marks that payment failed. The bill reopens and its reminder returns only if no other payment covers it. A newer statement showing a past-due amount never marks a payment failed: it reopens the bill for that amount, keeps the payments, and asks whether one didn't go through.
2. When it's unclear which payment failed, BillTap asks which one.
3. An unverified notice changes nothing on its own: the bill shows "Check this payment" until the user answers, and no button opens the email.
4. "It didn't go through" reopens the bill. "I did pay" resolves that notice only and is recorded with it.
5. A verified refund that matches a payment still in its watch period asks whether the bill is still paid.
6. Until a user-captured sender's first payment has passed its watch period, its failure notices only flag the bill for review, worded by its domain.

**F. Re-ask (only when it breaks)**

1. At D+5 with no evidence, BillTap asks whether the user paid. When no check could cover the sender through D+5, the question says so instead of "we didn't see".
2. Choices: "Yes, paid" (a manual mark, which teaches BillTap nothing), "Not yet" (bill stays due), "Show emails" (candidate list).
3. Picking a new email moves the bill to that sender: the bill and its history stay, the new sender earns its own trust, and picking records no payment.
4. Two consecutive misses mark the binding broken and lead with "Show emails" next time. A miss counts only when BillTap checked the sender's mail for that cycle and found nothing, including when the user marked the bill paid by hand. After two, BillTap asks once to find the new sender, with "Stop checking email for this bill" as an option.
5. When a new cycle opens while an earlier one is still open past D+5, one card asks about the earlier one: "I paid it", "Not yet" or "Skip September".
6. Three open past cycles on one binding prompt "Stop checking email for this bill?"

**G. Set up from your inbox (first connect or new phone)**

1. When Gmail is connected with two or more bills, or past cycles still open, BillTap searches 90 days back for every unbound bill and open cycle in one pass and shows one sheet, "Set up from your inbox" ("Catch up from your inbox" when every bill is already bound).
2. **Matched automatically.** Bills that meet automatic association bind right away and show as one line, "6 bills matched automatically: Xfinity, Geico and 4 more", with "Review" to change or stop checking any of them.
3. **Needs your pick.** Each bill with more than one candidate shows its sender rows inline, as in flow B, with "Skip for now". Picking a sender binds that bill at once, asking which account when flow B would. Bills with no matching email in 90 days aren't listed.
4. **Open past bills.** Every past cycle still open is listed, and each row with a found receipt is pre-ticked. Picking a sender in step 3 adds that bill's past receipts in place, because only then may BillTap read them. Receipts under 45 days old verify normally; older ones fail the age rule and are marked unverified.
5. **One confirm.** "Confirm" ("Record all" when only catch-up remains) records the ticked rows as payments recorded by the user. They stay on the phone like any email payment. For rows with no receipt, one button marks all cycles due more than 90 days ago as paid. That is a manual mark and syncs like one.
6. Until the sheet is confirmed or dismissed, past cycles read "Not checked on this phone yet" and raise no overdue reminders, for at most 3 days; then they return to normal. Dismissing keeps the bills already bound, leaves skipped bills to be offered again at most once per cycle, and ends that pause at once. Upcoming cycles behave normally.

**H. Other devices (once BillTap syncs bills)**

1. One device per account checks email. On every other device, a cycle due after email checking started and unpaid in synced data reads "Not marked paid here · your iPhone may have confirmed it by email", with no overdue styling or alert.
2. Paycheck and forecast figures there carry "May not include bills confirmed on your iPhone".
3. Marking a bill paid there still works. On the iPhone the mark attaches to the email payment that already closed the cycle, and a different amount asks.
4. Connecting Gmail on a second device asks "Move email checking to this iPad?" It moves by transfer (1c) or starts fresh, and the first device disconnects at its next sync.
5. Due-date reminders and overdue display on other devices follow the reminder table in Data, privacy and compliance.
6. Until BillTap syncs bills between devices, each device keeps its own bills and none of these steps apply.

## Wording

"Confirmed by Xfinity email" appears only for verified emails on directory bindings; a user-captured binding names the sender's domain instead. An unverified email never gets a link, and its wording never says the biller sent it. Every card, notice and receipt line takes its wording through one rule that applies this, so no wording can name the biller for unverified mail.

| Situation | Where | Wording | Link to the email |
| --- | --- | --- | --- |
| Automatic association | Bill sheet | "BillTap will watch for Xfinity emails. Change" | — |
| Ask, verified email | Notification and bill screen | "Payment found for Xfinity, $89.99 on Oct 3. Record?" | On the bill screen |
| Ask, unverified email | Notification and bill screen | Same, plus "We couldn't verify this email." | No |
| Several Asks waiting | Bill list | "3 payments found: Record all" | No |
| Two open cycles | Ask | "Is this $89.99 payment for September or October?" | No |
| Two bills on one sender, no suffix | Ask | "Apply $150.00 to Unit A or Unit B?" Buttons: "Unit A", "Unit B" and "Neither". | No |
| Partial payment | Ask | "Paid $50 of $89.99?" Buttons: "Partial, $39.99 still due" and "That was the whole bill." | No |
| Card payment below the balance | Ask | Adds the option "Paid minimum" | No |
| Passive receipt after Auto | Notification at the reminder's time | "Xfinity: already paid Oct 3, confirmed by email" with Undo | — |
| Paid by Auto, or recorded from a verified email | Bill sheet receipt line | "Paid · confirmed by Xfinity email, Oct 3 · $89.99" | Yes |
| Receipt for a payment you marked | Bill sheet receipt line | "Paid · recorded by you, confirmed by Xfinity email, Oct 3 · $89.99" | Yes |
| Recorded from an unverified email | Bill sheet receipt line | "Paid · recorded by you, Oct 3 · $89.99" | No |
| Assumed paid by autopay | Bill sheet receipt line | "Assumed paid by autopay, Oct 5 · no failure notice from Xfinity" | Yes, to the scheduled notice |
| Assume-autopay offer | After recording an autopay cycle | "Assume Xfinity autopay works from now on, unless Xfinity says otherwise? You can change this on the bill." Off unless turned on. | — |
| Pending autopay, verified notice | Bill sheet | "Autopay scheduled for Oct 5." | No |
| Scheduled payment below the amount due | Bill sheet | "$100.00 owed · $10.00 scheduled for Oct 5 · $90.00 not yet scheduled." The reminder says "Xfinity: $90.00 not yet scheduled, due Oct 7." | No |
| Notice, unverified autopay email | Bill sheet | "An email that looks like it's from Xfinity says autopay is scheduled for Oct 5." The reminder still fires. | No |
| Autopay not yet confirmed | Ask | "Did your Oct 5 autopay clear?" | No |
| Scheduled payment cancelled, verified | Notification | "Xfinity cancelled your Oct 5 scheduled payment. Your reminder is back." | Yes |
| Alert or Reopen, verified | Notification | "Xfinity says your Oct 3 payment didn't go through. We reopened the bill." | Yes |
| Returned payment, bill still covered | Notification | "Xfinity says your Oct 1 payment didn't go through. Your Oct 3 payment still covers October." | Yes |
| Which payment failed | Ask | "Xfinity says a $89.99 payment didn't go through. Which one?" with the candidate payments | No |
| Possible failed payment, unverified | Notification and bill sheet | "An email that looks like it's from Xfinity says a payment didn't go through. Check your Xfinity account directly, not through links in the email." Buttons: "It didn't go through" and "I did pay." Until answered, the bill shows "Check this payment." | No |
| Re-ask at D+5 | Notification and bill sheet | "We didn't see Xfinity's usual confirmation. Did you pay?" | No |
| Sign-in expired | Banner | "Gmail needs you to sign in again. Until then, BillTap sends normal reminders." | — |
| Disconnect | Settings | "Disconnect Gmail. BillTap stops reading your email. Payments it already recorded stay in your history." | — |
| Delete email data | Settings | "Also removes payments that came from your email. Paid bills stay marked paid; unpaid bills keep their reminders." | — |
| After Disconnect | Bill sheet receipt line | "Paid · confirmed by email, Oct 3 · $89.99" | No |
| After Delete email data, paid bill | Bill sheet receipt line | "Paid", with no amount or date; left out of spending totals | No |
| Reminders on another device | Bill list on a tablet | "Reminders come from your iPhone, your primary reminder device." | — |
| Sign-in blocked by an organization | Connect screen | "Your organization doesn't allow BillTap to read this Gmail account. Your bills stay on normal reminders. You can connect a personal account instead." | — |
| Nothing due on the statement | Bill sheet | "Nothing due this cycle · Xfinity statement, Oct 1" | Yes |
| Primary reminder device offer | After connecting Gmail, with other devices on the account | "Send bill reminders only to this iPhone? Other devices can't see email confirmations and may remind you about bills you've paid." | — |
| Receipt differs from a payment you marked | Ask | "Xfinity says $90.00 on Oct 3. Update your $100.00 entry?" Buttons: "Update," "It's a separate payment" and "Not this." | No |
| Another payment email on a cycle with a payment | Ask | "Xfinity sent another $50.00 payment email. Same payment, or a second one?" | No |
| Past-due statement after payments | Notification and bill sheet | "Xfinity's Nov 1 statement shows $20.00 past due for October. Your payments stay recorded. Did one not go through?" Buttons: "One didn't go through" and "I'll pay it." | Yes |
| Payment emails stopped matching | Notification and bill sheet | "Xfinity's payment emails have stopped matching. Find the new sender?" Buttons: "Show emails" and "Stop checking email for this bill." | No |
| Card or button out of date | Bill sheet | Opens the bill as it is now, with "Already updated." | — |
| After Delete email data, unpaid bill | Bill sheet | "Email payments removed · $100.00 due Oct 7" | No |
| Sender sheet, directory biller | Binding sheet | Listed senders first, tagged "Known Xfinity address"; others under "Other senders", tagged "Not a known Xfinity address" | — |
| Look-alike sender | Binding sheet | "xfinity-billing.com isn't an address BillTap knows for Xfinity. Use it anyway?" | — |
| Paid, user-captured binding | Bill sheet receipt line | "Paid · confirmed by email from billing.example.com, Oct 3 · $89.99" | Yes |
| Failure, user-captured binding | Notification | "billing.example.com says your Oct 3 payment didn't go through." During probation it is a Review, with no link. | Yes, after probation |
| Re-ask without a completed check | Notification and bill sheet | "BillTap couldn't check your email for Xfinity since Oct 28. Did you pay?" Adds "Sign in to Gmail" when the account needs sign-in. | No |
| Earlier cycle still open | Card | "September still shows unpaid." Buttons: "I paid it", "Not yet" and "Skip September". | No |
| Settled per statement | Bill sheet | "No past-due balance on Xfinity's Nov 1 statement" | Yes |
| Refund matching a payment | Ask | "Xfinity refunded $89.99 on Oct 6. Is October still paid?" Buttons: "Still paid" and "Not paid". | On the bill screen |
| Catch-up | Sheet after connecting | "Set up from your inbox" with "6 bills matched automatically", "Needs your pick", "Open past bills" and "Confirm"; "Catch up from your inbox", with found receipts pre-ticked and "Record all", when every bill is already bound | — |
| Past cycle before catch-up | Bill sheet | "Not checked on this phone yet" | — |
| Neutral state on another device | Bill list and bill sheet | "Not marked paid here · your iPhone may have confirmed it by email" | — |
| Totals on another device | Paycheck and forecast | "May not include bills confirmed on your iPhone" | — |
| Move email checking | Connect screen on a second device | "Move email checking to this iPad?" | — |
| Last check | Bill sheet and Settings | "Last checked your email: today, 3:02 am" | — |
| Auto paused, stale rules | Bill sheet and read log | "Auto paused: BillTap couldn't refresh its rules since Nov 12." | — |
| Emails not verifying | Bill sheet | "Xfinity's emails aren't verifying on this phone, so BillTap asks each time." | — |
| Key lookup blocked | Notice, once | "This network blocks the lookup BillTap uses to verify emails. BillTap will ask you to confirm payments until it can check." | — |
| Unsupported language | Bill sheet, once | "Xfinity's emails aren't in a language BillTap reads yet. You'll get normal reminders." | — |
| Phone clock wrong | Bill sheet | "Your phone's clock looks wrong; reminders may fire at odd times." | — |
| Reopened after Delete email data | Bill sheet | "Reopened · details removed · $50.00 due"; each payment to check is flagged "Check this payment". Buttons: "I did pay" and "It didn't go through." | — |
| Reminder action | Every reminder for a bound bill | "Already paid? Check email" | — |
| Amounts hidden | Notification, when previews always show | No amount; one "Review" action | — |
| Receipts over the iOS budget | Notification, once a day | "3 bills already paid" | — |
| Card from before a sender change | Card or notification action | "The sender for this bill changed. Review this payment again." Nothing is recorded. | — |
| Scheduled notice that could be for either of two bills | Bill sheet of each bill | "Xfinity's email mentions $75.00 scheduled for Oct 5 but doesn't say which bill. Your reminder stays on." Unverified, it begins "An email that looks like it's from Xfinity". | No |
| Variable bill, payment in the usual range | Ask | "Xfinity: $70.00 paid Oct 3. Was that the whole bill?" Buttons: "Whole bill", pre-filled, and "More is due". | On the bill screen |
| Usual-range offer | After the user confirms a usual-range payment | "Treat Xfinity payments in the usual range as the whole bill? You can change this on the bill." Off unless turned on. | — |
| Closed as assumed from the usual range | Bill sheet receipt line | "Paid · confirmed by Xfinity email, Oct 3 · $70.00, counted as the whole bill" | Yes |
| Finishing a disconnect | Connect screen | "BillTap is finishing disconnecting Gmail. You can connect again once you're online." | — |
| "Yes, I paid" being saved | Card | "Saving your payment…" The card can't be tapped again until BillTap confirms it. | — |
| BillTap refused a "Yes, I paid" | Card | "Couldn't save this payment", with BillTap's reason and "Try again". | — |
| Amount kind never set | Binding banner or sheet, optional; or once, after the user records a payment that differs from the bill's amount | "Does this bill's amount change from month to month?" Buttons: "Same each time" and "It changes", then an optional usual range. | — |
| Early payment | Ask | "Payment found for Xfinity, $89.99 on Sep 6. Record it for October?" | On the bill screen |
| Receipt after a returned payment | Ask | "Xfinity says a $89.99 payment went through on Oct 12, after your Oct 1 payment was returned. Record it as a new payment?" | On the bill screen |
| Prompt after a manual mark | Bill sheet, after the user marks a directory bill paid while no inbox is connected | "Next time, BillTap can confirm Xfinity from your email." Buttons: "Connect Gmail" and "Not now." | — |
| Email access left unticked | Connect screen | "BillTap still needs to read your email to check receipts. On Google's screen, tick "View your email messages and settings"." Buttons: "Grant email access" and "Cancel." | — |
| Which account | Binding sheet, after the user picks a sender | "Which account is your Comcast bill?" One row per account ("Account ••••4821") or processor payee. | No |

What notifications show on a locked phone is a security control, set per platform in the Data, privacy and compliance doc.

## Pre-consent screen

Google's consent screen will say BillTap can read the user's email. A BillTap screen shown first sets honest expectations:

- **What we do:** when you add a bill, BillTap searches your inbox for that biller's name and shows you the senders it finds, by sender, subject and date. It opens a biller's own emails, from addresses BillTap knows for that biller, to match your account, and any other sender's emails only after you pick it. From then on it reads only emails from senders you approved, on this phone, checks each one's signature, and saves the amount and date.
- **How we check:** to confirm an email really came from your biller, BillTap looks up the biller's public signing key through Google's DNS service.
- **What we never do:** send your email anywhere, use AI on it, open any other email, or keep the email itself.
- **What Google asks next:** Google shows read access as "View your email messages and settings", with a checkbox. Leave it ticked: it is how BillTap reads receipts, and it is read-only.
- A link to the "What BillTap read" log.

The Google wording quoted here is checked against Google's live consent screen before each release.
