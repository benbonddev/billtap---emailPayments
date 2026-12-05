# BillTap — Email Payment Detection: Decisions and scheduling

Nov 26, 2026 · @Ben

Every claim an email makes is tied to a payment and lands in exactly one outcome, and only verified evidence can change a payment or hold a reminder. This doc owns payments and claims, the outcomes, matching, billing cycles, autopay, the watch period, scheduling, and how outcomes reach the rest of BillTap. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Payments, claims and allocations

An email is not a payment. BillTap keeps these records apart, so a late failure notice corrects the right payment and two emails about one payment never count twice.

| Record | What it is |
| --- | --- |
| Observation | One fetched email: its identity, verdict, where it was found, which binding's search found it, and when |
| Claim | One thing the email asserts: a payment scheduled, received, failed, returned or cancelled; a credit; or a statement balance. One email can carry several claims, such as a bundle covering two bills. |
| Payment attempt | One transfer, which several claims can describe: scheduled, then received, then perhaps returned. A payment the user marks by hand is an attempt too. Failed and cancelled are final, and keep the date they took effect. |
| Allocation | How much of an accepted payment satisfies which cycle. A payment's live allocations never exceed its amount. When the payment fails or is cancelled, its allocations are reversed, not deleted: it stays in that cycle's history and counts for nothing. |
| Decision | One ruling on a claim, with its owner, outcome, inputs, ID and revision. A claim has at most one current actionable decision; a newer one supersedes it. |
| Settled amount | The amount accepted as a cycle's whole obligation, with its basis (the user said so, or assumed from the usual range with the user's setting on), the decision that set it and the amount it replaced |
| Balance assertion | A statement's past-due amount, read as the remaining balance on the statement date, with the decision that read it |

Each claim keeps three times: when the payment or statement took effect, when the email was sent, and when BillTap observed it. Arrival order never decides what happened to the money.

**How emails relate**

| Relationship | Test | Behavior |
| --- | --- | --- |
| Copy of one email | Same body hash, plus the same Message-ID or the same verified signature | Reuses the earlier result; its effects never apply twice |
| Same payment | Same confirmation number; a receipt or "posted" email and an accepted receipt for the same cycle and amount, with effective dates within 5 days; or a receipt and a scheduled or assumed payment for the same cycle and amount, dated from 2 days before the scheduled date through 5 US banking days after it, so settlement over a holiday still matches. Either way, no conflicting confirmation number. A scheduled notice's schedule ID never conflicts with a receipt's transaction ID. | Claims attach to one payment attempt, whose status follows its latest effective claim until it fails or is cancelled; closing the cycle ends any hold on it |
| Possible match | Similar amount or date, nothing decisive | Evaluated on its own; Ask when it could belong to more than one payment |

- A failed, returned, past-due or cancellation claim is always evaluated on its own, even when it names a payment already recorded.
- A weaker link, such as a Message-ID alone or an unverified signature value, can only make a receipt more cautious: it inherits a rejection or blocks Auto. It never suppresses a failed, returned, past-due or cancellation claim.
- A verified receipt for the same cycle and amount as a payment the user marked by hand, with an effective date within 5 days of the mark, attaches to that payment as evidence instead of creating a second one. A receipt that differs in amount or date goes to Ask, and updating the entry changes that payment rather than adding one. An unverified receipt is kept as evidence and changes nothing.
- A receipt for a cycle that already has an accepted payment, and doesn't attach to it by the same-payment test, always goes to Ask: same payment, or a second one? A new confirmation number alone doesn't prove a new transfer, because some billers issue a new reference when a payment posts.
- A receipt dated before the oldest open cycle's window opened never pays an open cycle by Auto. It attaches to an earlier cycle's payment by the same-payment test, or goes to Ask as an early payment (see Check windows); it is never left without an owner.

## Outcomes

Every claim lands in exactly one outcome, decided by fixed rules rather than a score. Exact wording for each outcome is in the Experience doc. Each claim's owner is resolved first (see Who owns a claim); then rules are tried in this order, and the first that matches decides. The order is written once as data; the engine's tests and the table below are generated from it, so they can't drift (see Testing and scenarios). When one email carries several claims, they are decided in this order, each against the state the earlier ones leave: statement, past-due, failed or returned, cancellation, received, scheduled, credit. A correction lands before a new payment, and a statement opens its window and sets the expected amount before its scheduled claim is read. All of them commit together with the email's processed mark.

1. The message is in trash, is a copy of a processed email, or was set aside (over budget, too large, gone, unsupported language): Ignore, with its reason.
2. It came from spam: continue only for a verified failed, returned, past-due or cancellation claim; otherwise Ignore.
3. Its verdict is failed for a duplicated header: Ignore, whatever its claim, so it never reaches Review.
4. Its role is other: Ignore. Its role is credit: Ask if it is verified and its amount equals an accepted payment still in its watch period, or it names that payment's confirmation number; otherwise Ignore, shown on the bill.
5. A failed, returned, past-due or cancellation claim that isn't verified, or that comes from a binding on probation: Review.
6. The same kind of claim, verified:
   - a failed or returned claim tied to exactly one accepted payment, with the cycle no longer covered: Reopen;
   - a failed or returned claim tied to exactly one accepted payment, with other payments still covering the cycle: Correct;
   - a failed or returned claim that could belong to more than one payment, or to none on a closed cycle: Reconcile;
   - a past-due amount for a closed cycle, on a statement dated after its payments took effect: Reopen for that amount;
   - a cancellation of a scheduled or assumed payment on a closed cycle: Reopen;
   - any of these on an open cycle: Alert;
   - otherwise, such as a past-due statement dated before the payments it would contradict: Ignore, reason not contradicted.
7. A statement claim. Not verified: Ignore. Verified, but more than one bill or cycle could own it: Ignore, reason ambiguous owner. Verified with one owner: Statement.
8. A scheduled claim: Pending if it passes the hold rule, otherwise Notice, including when several bills could own it.
9. A received claim: Auto if every Auto condition holds, otherwise Ask.

| Outcome | All of these must hold | What happens |
| --- | --- | --- |
| Auto | Bound sender · verified, with the signer accepted by the final owner's binding revision · received claim reporting a completed payment · not from spam · exactly one bill and open cycle can own it, not as an early payment · amount from the binding's label, an Auto-eligible directory template or, from Phase 2, a learned position or enabled structured data · amount matches under the matching rules: equal to the remaining amount for a fixed or statement-backed cycle, or within ±15% of the last paid amount (or the user's range) for a variable bill whose binding has never produced a verified statement and whose usual-range setting is on, and never above a fixed or statement amount · binding has a recorded payment, or this is an exact match on an Auto-eligible template with the amount equal to expected · not demoted · not a copy · the amount is a paid amount, never an amount due or a balance · the cycle has no other accepted payment · a fresh stamp when a directory template supplied the amount | Payment applied and allocated; on a variable bill without a statement, the cycle closes at the paid amount, as assumed from the usual range (see Matching rules); holds end; the cycle's notification becomes the passive receipt at its original time, with Undo |
| Pending | Bound sender · verified · scheduled claim · not from spam · passes the reminder-hold rule below · a fresh stamp on a directory-template binding | The cycle's notification moves to the backup time, with backup wording, until the hold ends |
| Autopay assumed | The bill's "assume autopay worked" setting is on · a Pending payment for this cycle, whose owner is checked again · settlement has ended · a completed check covers the sender through the end of settlement, including spam, with no coverage gap and no failed, returned or cancellation claim · a fresh stamp on a directory-template binding | Cycle closed as assumed paid; that provenance stays with the payment everywhere |
| Statement | Bound sender · verified · statement claim · not from spam · no past-due amount, or $0.00 · exactly one bill and cycle can own it | Opens the cycle's window. With an amount from a directory template locator or a captured statement label whose meaning is due, statement balance or minimum due, and a fresh stamp on a template binding, it also sets the expected amount; an explicit $0.00 from such a locator closes the cycle as nothing due: reminders cancelled, no re-ask, and no miss counted against the binding. An explicit $0.00 past due can also settle earlier open cycles (see Old open cycles) |
| Ask | Bound sender · received claim · not from spam · any Auto condition fails · verdict is not failed for a duplicated header (key\_unavailable first waits for a retry, at most 72 hours or until the reminder); or a verified credit that matches an accepted payment still in its watch period | Actionable notification and inline card; unverified emails are marked as such, and a verified one gets "View email" on the bill screen |
| Notice | Bound sender · scheduled claim · not from spam · fails the hold rule (unverified, too small or ambiguous) or the stamp is stale | Shown on the bill; the reminder still fires, for the amount not yet scheduled. When several bills could own it, one Notice names the candidates, each keeps its full amount and ordinary reminder, and none counts anything as scheduled |
| Alert | Bound sender · verified · not on probation · failed, past-due or cancellation claim · the cycle is open | Immediate notification; any hold ends and the reminder returns |
| Reopen | Bound sender · verified · not on probation · a failed or returned claim tied to exactly one accepted payment, with the cycle no longer covered; a past-due amount above $0.00 for a closed cycle, on a statement dated after its payments took effect; or a cancellation of a scheduled or assumed payment on a closed cycle | For a failure or cancellation, the payment is marked failed or cancelled, with the date it took effect, and its allocations reversed, and the cycle reopens with its reminder. For a past-due amount, the cycle reopens for that amount with its reminder, every payment stays accepted, and BillTap asks whether one didn't go through |
| Correct | Bound sender · verified · not on probation · a failed or returned claim tied to exactly one accepted payment · other payments still cover the cycle | That payment is marked failed, with the date it took effect, and its allocations reversed; the bill stays paid, and the user is told |
| Reconcile | Bound sender · verified · not on probation · a failed or returned claim that could belong to more than one payment, or to none on a closed cycle | Ask which payment didn't go through, with "None of these"; nothing changes until answered |
| Review | Bound sender · failed, returned, past-due or cancellation claim · not verified, or from a binding on probation · not from spam · not failed for a duplicated header | "Check this payment" on the bill and a medium-priority notification with unverified or domain wording and no link; no change to payments or totals |
| Ignore | Set aside · in trash · a copy · from spam, unless a verified failed, returned, past-due or cancellation claim · verdict failed for a duplicated header on a received, scheduled or statement claim · an unverified or ambiguously owned statement · other · a credit that matches no accepted payment · a past-due statement that contradicts no payment | No bill change; logged with its reason |

Closing a cycle by any route ends every hold and backup reminder on it. When no claim qualifies, the normal reminder fires. Monitoring priority follows the outcome, and the outcome follows role and verdict together, never role alone, so an unverified failure notice raises a medium-priority review, never a high-priority alert.

Outcomes that rest on a directory template need a freshness stamp issued within 14 days (see Detection and trust). With an older stamp, Auto becomes Ask, Pending becomes Notice, Autopay assumed falls back to the backup Ask, and a statement only opens its window. Templates still pre-fill the Ask, nothing is demoted, and these outcomes resume at the next fresh stamp without a tap. The bill sheet and read log say Auto is paused and since when.

**The reminder-hold rule**

A scheduled payment may hold a reminder only when all of these are true:

- **One owner.** Its owner resolved to exactly one bill and cycle, not as an early payment (see Who owns a claim), and that owner is checked again when the hold ends.
- **Enough money.** It matches the amount the reminder is for under the matching rules: the cycle's expected amount minus payments already allocated, or within ±15% of the last paid amount (or the user's range) for a variable bill whose binding has never produced a verified statement. For a credit card, that is the amount the user tracks, the statement balance or the minimum if they chose it.
- **Still current.** No later claim has cancelled or changed it.
- **An end.** For an autopay, the hold ends when settlement ends: the end of the third US banking day after the scheduled date S. For a one-time scheduled payment, it ends at the end of the first US banking day after S, because billers rarely send the receipt on the day itself.
- **A backup.** When the hold starts, the cycle's notification moves to noon on the day after the hold ends, with backup wording, in one replace, so it fires even if no background run happens, while the overnight run still has time to change it. Closing the cycle rewrites it as the receipt (see One notification per cycle).

A scheduled amount smaller than what's due is a Notice. On a $100 bill with $10 scheduled, the bill shows $100 owed, $10 scheduled and $90 not yet scheduled; the reminder names the $90, and the paycheck view plans the $10. The $10 counts toward the balance only when a receipt or the user confirms it.

**Autopay**

| Evidence | State |
| --- | --- |
| Verified scheduled notice that passes the hold rule | Scheduled (Pending) |
| Scheduled date passed, no completion evidence | Awaiting confirmation |
| Verified receipt for the payment | Paid, reported by the biller |
| The user confirms | Paid, recorded by the user |
| The bill's "assume autopay worked" setting, settlement ended, a completed check with no failure | Assumed paid |

- **Settlement ends** at the end of the third US banking day after the scheduled date S, in the account's home time zone. Banking days skip weekends and Federal Reserve holidays, using the calendar shipped in the directory file.
- **Without the setting,** the backup Ask fires at noon the day after settlement ends: "Did your autopay clear?" Recording the answer closes the cycle. BillTap offers the setting once, after the user records an autopay cycle; it stays off unless the user turns it on.
- **With the setting,** Autopay assumed fires at the first completed check after settlement ends that leaves no coverage gap for the sender. Silence alone never closes a bill: if no such check completes, the backup Ask fires as above. A later verified receipt upgrades the payment from assumed to reported.
- **Example.** Autopay scheduled Wed Nov 25, 2026. Thanksgiving (Nov 26) is not a banking day, so settlement runs through Fri Nov 27, Mon Nov 30 and Tue Dec 1. Settlement ends at the end of Tue Dec 1, and the backup is set for noon Wed Dec 2. With the setting on, the overnight check closes the bill as assumed paid and cancels the backup; otherwise, or if no check completes, the backup Ask fires at noon.

## Matching, cycles and corrections

**Matching rules**

- **Expected amount.** The amount on a verified statement for this cycle. Without one, the bill's fixed amount, to the cent; a bill whose amount kind was never set is matched this way too, so a payment that differs asks. For a variable bill, within ±15% of the last paid amount, or within the user's range if set, but only when the binding has never produced a verified statement; when it has, and this cycle has none, a receipt goes to Ask, pre-filled. A settled amount replaces all of these: when the user says a payment was the whole bill, or Auto closes a variable bill (below), the cycle keeps that amount with the decision that set it and the amount it replaced. BillTap's refreshes of its own estimate never change it; only a later verified statement or a user correction can, each as a new recorded decision. Whether a bill's amount varies, and the user's range, is the user's own fact on the bill; binding a sender asks once when it was never set.
- **Partial payments.** A payment below the remaining amount of a fixed or statement-backed cycle → Ask, with "That was the whole bill" as an option, which sets the settled amount. Separate payments add up: two $50 payments cover a $100 bill, while two emails about the same $50 payment count once.
- **Variable bills: payment and settlement.** A verified receipt proves a payment, not the size of the bill. On a variable bill with no statement, a receipt within ±15% (or the user's range) is a one-tap Ask with "Whole bill" pre-filled. After the user confirms one, BillTap offers once: "Treat Xfinity payments in the usual range as the whole bill?" It stays off unless the user turns it on, and the bill keeps the switch. With it on, Auto records the payment as reported by the biller and closes the cycle with $0.00 due, settled as assumed from the usual range, with the decision and the estimate it replaced; that basis stays visible to Analysis. BillTap's estimate refreshes never change it; a later verified statement or a user correction starts a new decision.
- **Bills linked to a debt.** A payment from email on a card or loan bill reduces that bill's linked debt in the combined view, but only when it took effect after the debt's balance was last stated; before that, the balance already includes it. When the dates can't tell, the bill still settles, and the debt shows that its balance may already include the payment. BillTap's own debt records keep only what the user entered.
- **Credit cards.** A payment at or above the minimum due but below the statement balance → Ask, with "Paid minimum" as an option; the comparison uses the statement's minimum-due amount.
- **Overpayment.** Amount above expected → Ask, then record the actual amount.
- **Credits and refunds.** Shown on the bill for the user to see; they never prove or undo a payment by themselves. A verified refund whose amount equals an accepted payment still in its watch period, or that names its confirmation number, asks whether the cycle is still paid; "Not paid" reopens it as the user's decision.

**Who owns a claim**

Each claim's owner is decided once, before any outcome rule runs. The answer is one owner, several candidates, or none. What a claim is matched against depends on what it describes:

| Claim | Matched against |
| --- | --- |
| A return, failure or cancellation that identifies a payment | Existing payment attempts and their allocations, in any cycle, open or closed, including payments recorded under an earlier binding revision |
| A receipt confirming an assumed or scheduled payment | That existing attempt |
| Another email about an accepted payment | Existing attempts, by the same-payment test, before any new transfer is considered |
| A new receipt or scheduled payment | Every active binding on the account and its open cycles |
| A statement | The account, period and balance it names |

- **Only a biller account rules out.** A biller-account suffix in the email rules out every binding whose captured suffix differs. A card or bank-account suffix, an unknown suffix, or two biller-account suffixes that conflict rule nothing out. A bill ruled out sees nothing of the claim: no hold, allocation, Notice or Ask.
- **The final owner's rules.** Every automatic action rests on an interpretation its final owner accepts: the signer must be among that binding revision's accepted signing domains, and the amount and date must come from its label or the template digest it rests on. The signature check is shared; acceptance isn't, so no binding inherits another's authority.
- **Discovery isn't ownership.** Which binding's search found the email is provenance only, so the answer is the same whichever search finishes first.
- **Several candidates.** Neither Auto nor Pending applies. A received claim asks with a bill picker; a scheduled claim is one Notice, and every candidate keeps its full amount and ordinary reminder.
- **No owner.** No bill could own the claim: it is logged and changes nothing. A new payment from a bound sender with an open cycle always has an owner, early or not.
- **An earlier sender.** After a sender change, the earlier revision's sender is still read for corrections to payments recorded under it, until their watch periods end. Its claims can only correct those payments; they never create one.
- **Carried forward.** A Pending payment keeps its owner. When settlement ends, Autopay assumed checks that owner and every other condition again; if the binding moved to a new revision or the cycle changed during the hold, the claim is decided again. An unresolved owner never becomes an assumed payment because time passed.

**Check windows and cycle assignment**

Windows decide which cycle a payment belongs to, not which emails BillTap reads: every run fetches new mail from all bound senders (see Detection and trust).

- **Window opens** at the cycle's statement date when a verified statement arrived. Otherwise it opens at the later of the day after the previous cycle's paid mark and D−21 for monthly bills (D minus 70% of the cycle length for other frequencies). Credit card statements must go out at least 21 days before the due date, so people who pay on receipt fall inside.
- **Window closes** for extra checks at D+5, when re-ask starts. Later emails are still assigned by the rules below.
- **Oldest open cycle first.** A qualifying payment belongs to the oldest open cycle whose window has opened. Auto applies only when exactly one open cycle could own it; otherwise Ask which cycle it belongs to. When no open cycle's window has opened yet, such as a fixed bill paid 24 days early with no statement, the payment belongs to the oldest open cycle as an early payment. An early payment never reaches Auto or Pending: a receipt asks, naming that cycle, and a scheduled claim is a Notice.
- **Twin bindings.** When two or more active bindings share an account and sender, and no captured suffix tells them apart, the claim has several candidates: a receipt asks with a bill picker, and a scheduled notice is one Notice (see Who owns a claim).

**Home time zone.** Each account has a home time zone, an IANA zone taken from the phone when Gmail is connected. It changes only when the user confirms a prompt, shown after the phone's zone has differed for 7 days. Every day boundary uses it: windows, D+5, settlement, hold ends and noon backups. Each decision stores it. A date printed in an email is a calendar date with no zone, and a sent time becomes a date in the home zone.

**Old open cycles**

- **A later statement can settle one.** On a verified statement from an Auto-eligible template with a past-due locator, dated after an earlier open cycle's due date, an explicit $0.00 past due closes that cycle as settled per statement, under a fresh stamp. No payment is created and no amount is recorded, so the cycle stays out of spending totals. Undo applies, and a later past-due statement reopens it. When the user tracks a card's statement balance, $0.00 past due proves only the minimum, so BillTap asks instead.
- **Otherwise, one question.** When a new cycle opens while an earlier one is still open past D+5, one card asks about the earlier one: "I paid it", "Not yet" or "Skip". Skip closes it as skipped by the user.
- **A limit.** Three open past cycles on one binding prompt "Stop checking email for this bill?" Until a cycle is settled, a payment that could fit two open cycles still asks.

**Watch period and corrections**

After any paid mark, whether Auto, assumed, recorded or manual, BillTap keeps watching the bound sender. The watch lasts until the later of the next cycle's window opening and 14 days after the mark, but never more than 35 days, so annual bills aren't watched for months. The statement that opens the next window is always checked when it arrives.

- **A failure tied to a payment.** A verified failed or returned claim is matched to its payment by confirmation number, or by amount and date when exactly one accepted payment fits. That payment is marked failed, with the date the failure took effect, and its allocations reversed; the cycle reopens only if the remaining payments no longer cover it. Failed is final: a failed or cancelled payment is never restored. A later receipt tied to it, by its confirmation number or, with no conflicting one, by amount and a date within 5 days of the payment, is kept as evidence when it is dated on or before the failure; dated after the failure, it asks whether it is a new payment, because a biller may retry a returned payment. A receipt not tied to it is a new payment.
- **An ambiguous failure.** When the claim could belong to more than one payment, Reconcile asks which one.
- **Same day.** When a return or failure and a receipt for one attempt share an effective date, the return or failure wins, whichever arrived last, so a late receipt never brings a returned attempt back. A new transfer needs the same-payment test to fail.
- **Statements.** A past-due amount counts only against payments that took effect before the statement's date. A payment made after that date isn't contradicted, and the bill stays paid. When the dates can't be read, Ask. A statement never marks a payment failed: a past-due amount reopens the cycle for that amount and keeps every payment, and only a verified return tied to a payment, or the user, marks one failed.
- **Balance as of the statement.** A past-due amount on a verified statement is a claim about the remaining balance for that account on the statement date. From then on, the cycle owes that amount less payments that took effect after the statement date; earlier payments are already in the balance and are never subtracted again, and processing the same statement again changes nothing. When an earlier payment is returned, a return dated after the statement adds its amount back, and one dated on or before it is already in the balance. A return whose email gives only the date it was sent counts as on or before the statement when it was sent then; sent later, its date can't be told, and it goes to Reconcile. The failed payment keeps the return's date, so this still holds after Disconnect. A newer statement replaces the assertion.
- **Unverified failures.** Review shows "Check this payment" until the user answers. "It didn't go through" reopens the cycle as the user's decision. "I did pay" resolves that claim only and is kept with it, so a later, different notice is still evaluated.
- **Probation.** A user-captured binding is on probation until one payment recorded from an email of its current revision has passed its watch period uncontradicted; a manual mark doesn't count. Until then its failure notices produce Review, at medium priority, with no link.

**Undo and demotion**

- Every payment recorded from email, by Auto or by a tapped Record, shows Undo for 7 days from its first showing: the earlier of the passive receipt's scheduled time, when notifications are allowed and receipts are on, and the first time the bill list or bill sheet shows the payment; a tapped Record is shown at the tap. Until one of these happens, the period hasn't started. After that, the user removes it from payment history, which is logged as a user correction.
- Undoing an Auto payment, or a correction showing BillTap misread an email, demotes the binding to Ask for its next 2 cycles. Each cycle the user records counts one down, and Auto returns after the second. A verified reversal of a payment BillTap read correctly doesn't demote it, and neither does undoing a tapped Record.
- Undo never deletes the evidence; it records the decision as `rejected`. A copy of the email inherits the rejection.

## Scheduling and reminders

Every run does three things in order: queued work, mail acquisition, then decisions. No new mail skips acquisition only.

- **Queued work** runs every time: deadlines that have passed (settlement ends, holds end, Ask deadlines, windows opening), deferred downloads once on Wi‑Fi or in the foreground, signing-key retries, reminder and Monitoring updates still waiting to be delivered, and recovery of bill updates that conflicted with another change.
- **Acquisition** starts with the history check and fetches new mail from bound senders (see Detection and trust).
- **Decisions** apply the outcome rules to new claims and to claims whose deadlines have passed.

| When (D = due date, S = scheduled autopay date) | Purpose | Where it runs |
| --- | --- | --- |
| Every app open | Full run for all bound bills; show Ask cards | Foreground |
| Window opening to D−1, once a day | Catch early payments and close the bill before the reminder | Background, best effort |
| D, D+1, D+3, D+5 | Catch on-time and late confirmations | Background, best effort |
| S+1 and S+3 US banking days, then the first check after settlement ends | Confirm autopay or catch its failure | Background, best effort |
| After D+5 with no evidence | Stop extra checks; re-ask | Next app open or reminder |
| Watch period after a paid mark | Daily for 3 days, then every 2 days | Background, best effort |
| Nightly | Full run, deferred downloads on Wi‑Fi, key-cache refresh | iOS processing task; Android WorkManager |
| Outside any window or period | No extra checks; app-open and nightly runs still fetch new mail | — |
| Once a day (iOS, 1b experiment) | A generic wake-up push gives the phone a chance to check before reminders | Background, best effort |

**Platform mechanics**

- **iOS.** Reminders, backups and passive receipts are scheduled local notifications, so they fire without a background run. Checks use `BGAppRefreshTask` and a nightly `BGProcessingTask` that requires network; iOS decides when each runs, can stop a processing task early, and generally honors refresh requests only for apps the user opens regularly. The email store, its SQLite side files and the cached directory file all use file protection `completeUntilFirstUserAuthentication`, so runs on a locked phone can open them.
- **Android.** Periodic `WorkManager` jobs with a network constraint run the checks, with more predictable timing than iOS, subject to Doze and app standby. Reminders, backups and receipts use inexact alarms that fire while the device is idle (`setAndAllowWhileIdle()`), because the exact-alarm permission is denied by default to most new installs; on Android 12 and later they fire within an hour of the set time, or later under battery saver or Doze, which is close enough for reminders and backups. Every alarm is set again after a reboot, an app update and a time or time-zone change. A force-stopped app gets no alarms, so the next launch reconciles and shows any missed reminder at once.
- **Wake-up push (iOS, a 1b experiment).** One contentless background push a day goes to every install, connected or not, so the server learns nothing about email use. iOS treats it as low priority with no delivery guarantee and gives the app about 30 seconds, so it adds chances to check, not guarantees. It stops if the quiet cohort's check staleness doesn't improve.
- **Already paid? Check email.** Every reminder for a bound bill carries this action. It runs one check in the background time the system grants a notification action, and on a qualifying receipt rewrites the reminder as the receipt.
- **Run budget.** A run stops at a fixed budget of messages, mailbox operations and time (starting limits in Contracts and ownership) and resumes next run. Before fetching a page's messages, it saves their IDs and the next-page token, so a stopped run loses nothing. Queued work is never skipped.
- **Offline.** A check that cannot reach Gmail doesn't complete and is retried at the next opportunity. Reminders and backups fire on schedule regardless, and nothing is assumed paid without a completed check.

**Reminder rule**

Reminders keep firing on their normal schedule unless a payment has already closed the cycle or a hold covers it; then the cycle's notification fires as the receipt, or waits at the backup time for the hold to end. iOS cannot guarantee a check right before a reminder, so daily checks from the window's opening, the nightly run and the wake-up push are what make suppression reliable in practice, and "Already paid? Check email" covers the rest. Every hold moves its notification to the backup time in the same replace, so a missed run can delay a receipt but never lose a reminder.

Gmail push (`users.watch`) is not used, because it needs a server relay. A reminder-time push into the iOS notification extension that carries no Gmail data stays a Phase 2 candidate, decided on the quiet cohort's check staleness (see the Overview's phasing).

**One notification per cycle**

The reminder, its backup and the passive receipt are one scheduled notification per cycle and reminder slot, with a stable ID, updated in place. The feature adds no pending notifications, and every change is a single replace, so an interruption leaves either the old notification or the new one, never neither.

| Event | What happens to the cycle's notification |
| --- | --- |
| A hold starts | The earliest slot inside the hold moves to the backup time, with backup wording; other slots inside the hold are removed |
| The cycle closes | The earliest remaining slot is rewritten as the receipt, at its original time; later slots are removed |
| The cycle reopens, or a hold ends early | Rewritten as the reminder |

**iOS notification budget.** iOS keeps at most 64 pending notification requests per app. BillTap keeps at most 60 pending, soonest first, and tops them up on every run and app open. Over budget, it keeps reminders and backups by fire time first, then Ask deadlines, then receipts; receipts that don't fit merge into one daily digest, "3 bills already paid".

**Check staleness.** For each reminder that fired, the next run records the hours since the last completed check at that moment. The figures stay on the phone; staff builds report them. The target is 90% of reminders firing within 24 hours of a completed check. The bill sheet and Settings show "Last checked your email: today, 3:02 am". A third of staff devices run with foreground checks switched off, so only background runs count, and that quiet cohort decides the Phase 2 reminder-time push.

## Effects on the rest of BillTap

Email Payment Detection is an input to BillTap's existing systems, not a new silo. Each outcome feeds the surfaces that already depend on paid status, and every payment keeps its provenance: reported by the biller, recorded by the user, assumed, or only scheduled.

**Applying a decision**

- **Once.** Each change to a bill carries a key that makes repeating it harmless, and the bill revision it expects. If the bill changed after the decision was made, for example when the user tapped Record while a background run applied Auto, the decision is recomputed, so the payment is applied once. Email decisions, the user's entries and inbound sync all write a bill through one queue on the phone, so the revision check and the commit have no write between them, though the email store and synced history are separate.
- **All or nothing.** The decision, payment attempt, allocations, cycle revision and queued follow-up commit together, in the email store (see Data, privacy and compliance). The email's processed mark commits in the same transaction, so a failed save leaves the email to be decided again, never a payment without its evidence. Every route that changes money, whether a background run, the bill sheet, a notification action or a batch row, goes through this one store operation, which recognizes a repeat even after a restart.
- **The user's own payment.** "Yes, I paid" from an email card, and marking older cycles paid during catch-up, are manual payments in BillTap's records, which the email store's commit can't include. The decision saves a pending manual payment with an operation ID in the same commit; BillTap then records it, and a repeat of that ID never pays twice. Every run and cold start finishes a pending one. Until BillTap confirms it, the card reads "Saving your payment"; if BillTap refuses it, the card says why and stays actionable.
- **Durable follow-up.** Reminder changes and Monitoring events are queued in the same commit, each with its own effect ID, and delivered as queued work, so a crash between saving a payment and cancelling its reminder repairs itself on the next run. Delivery always applies the bill's newest saved revision, never the one that queued it, so a late "paid" update after an Undo leaves the reminder on. Changing a cycle's notification is a single replace, so a reminder is never removed before its backup or receipt exists.
- **Urgent first.** High-priority Monitoring events never wait behind a bill update that is blocked. When BillTap reports that an update conflicts with another change, recovery is queued work: reload the bill, recompute the change and apply it, with no manual step.
- **Current decision only.** A claim has one current actionable decision. Every card, notification action and batch row carries the decision ID, its revision and the binding revision it showed; an action on a superseded decision or an earlier binding revision changes nothing and shows the bill as it is now, so a rejection stands even if an older card is tapped later, and an old sender's card never teaches its replacement.
- **Own fields only.** BillTap's bill editor and its refreshes write only their own fields of a cycle, and this feature keeps its own in a per-cycle record on the phone, in the email store: the settled amount with its basis and the decision that set it, `closedRedacted`, `holdEndsAt` and `backupReminderAt`. Neither side writes the other's record, including during conflict recovery.
- **Synced records stay as entered.** Email evidence never edits a synced record. Evidence about a payment the user entered writes an overlay keyed to that payment, and the bill sheet, totals and paycheck view read the combined view on the phone (see Data, privacy and compliance).

| BillTap surface | What changes |
| --- | --- |
| Reminders | A closed cycle's notification becomes the passive receipt. Pending moves it to the backup time. Reopen and Alert restore the reminder. |
| Bill sheet | "Mark as Paid" becomes the receipt line with Undo, following the existing paid-state variation. Ask and "Check this payment" show inline. Defer and Mark to Cancel are unchanged. |
| Payment history | Each accepted payment saves its amount, date and provenance, as a manual mark does, tagged `source = email` and kept in the email store on this phone; history shows it through the combined view, beside what the user entered. |
| Paycheck view | Reported, recorded and assumed payments update remaining obligations and leftover; scheduled payments stay planned; a reopened bill restores them. Unverified claims change nothing. |
| Monitoring engine | Receives events (below) and applies its own rules on whether to surface them. |
| Insights and Analysis | Get more complete paid history, with each payment's provenance. Scheduled payments stay planned, assumed ones are flagged, and an email never implies which account the money left. That rule is about where the money came from: a payment on a card or loan bill still pays down that bill's own linked debt (see Matching rules). |
| Other devices | When the user picks a primary reminder device, reminders for all bills fire only there (see Data, privacy and compliance). Cycles due after email checking started, and unpaid in synced data, show a neutral state there instead of overdue (wording in Experience). |

**Monitoring events**

| Event | Raised when | Default priority |
| --- | --- | --- |
| `payment_failed` | Alert outcome | High |
| `payment_reopened` | Reopen outcome | High |
| `payment_corrected` | Correct outcome | Medium |
| `payment_needs_review` | Reconcile or Review outcome | Medium |
| `payment_missing_after_due` | D+5 with no evidence on a bound bill, after a completed check through D+5 | Medium |
| `amount_changed` | Recorded amount differs from expected beyond tolerance | Medium |
| `binding_broken` | 2 consecutive cycles with no matching email on a binding that used to match, each covered by a completed check through D+5. A cycle the user marked paid by hand counts; one with no completed check counts as neither a miss nor a match. A received email from the bound sender in the cycle's window is a match whatever its verdict or set-aside reason, and a cycle whose emails are in an unsupported language counts as neither | Low |
| `payment_confirmed` | Auto or a recorded Ask | Silent: state update only |
| `payment_assumed` | Autopay assumed | Silent: state update only |
| `payment_scheduled` | Pending or Notice outcome | Silent: state update only |

Silence stays first-class: monitoring must not surface `payment_confirmed`, `payment_assumed` or `payment_scheduled` as alerts. The passive receipt comes from the reminder system, not from monitoring.

**Bill edits**

| User action | Effect on this feature |
| --- | --- |
| Rename the bill | None; processor bindings keep the captured name |
| Change a fixed amount | Applies to open cycles with no statement and no settled amount |
| Change the due date or frequency | Windows are recomputed for open and future cycles; evidence is kept; holds are re-evaluated |
| Turn off email checking | The binding pauses; holds end and reminders return; payments stay |
| Delete or archive the bill | Its binding and evidence are erased; fingerprints stay while its payments stay |
| Defer, or Mark to Cancel | A receipt that arrives asks |
| Move the bill to a new sender | A new binding revision: learned facts, Auto basis, confirmations and probation start over; history stays; cards from the old sender expire, though it is still read for corrections to its payments; a hold resting on the old revision ends and its claim is decided again |

## Sources

- [HelpWithMyBank (OCC): statement timing](https://helpwithmybank.gov/help-topics/credit-cards/payments/making-payments/making-payments-statement.html): card statements must go out at least 21 days before the due date.
- [Gmail API usage limits](https://developers.google.com/gmail/api/reference/quota): cost of the history check and searches that the run budget relies on.
- [Apple: Pushing background updates to your app](https://developer.apple.com/documentation/usernotifications/pushing-background-updates-to-your-app): background pushes are low priority, with no delivery guarantee and about 30 seconds to run.
- [Apple developer forum: app refresh and force-quit](https://developer.apple.com/forums/thread/721584): refresh requests are generally honored only for apps the user opens regularly.
- [Apple developer forum: 64-notification limit](https://developer.apple.com/forums/thread/811171): an app keeps at most 64 pending notification requests.
- [Android: exact alarms are denied by default](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms): who is denied, and the inexact alarm to use while idle.
- [Android: Schedule alarms](https://developer.android.com/develop/background-work/services/alarms): inexact alarms fire within an hour of the trigger time on Android 12 and later, unless battery-saving restrictions apply.
