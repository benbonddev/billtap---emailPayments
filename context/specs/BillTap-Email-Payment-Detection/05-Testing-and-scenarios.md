# BillTap — Email Payment Detection: Testing and scenarios

Nov 26, 2026 · @Ben

A wrong "paid" is the defect that matters most, and a reminder held on a bad email is the same defect; every test here exists to prove neither can happen. This doc owns how the feature is tested, the scenario catalog, must-not cases and acceptance criteria. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Test layers

The engine does no I/O of its own (see Detection and trust), so almost everything can be tested without a real inbox, real DNS or real dates. Three layers, from fastest to broadest:

| Layer | What it covers | What is faked | What runs for real |
| --- | --- | --- | --- |
| Engine | Signature policy, parsing and tables, role rules, extraction, outcomes, settlement and window math | DNS answers, clock, holiday calendar | Cryptography, parsing, matching |
| Sync | History check and cursor, combined searches, spam rules, size caps and deferrals, cursor expiry, scenarios spanning weeks | Gmail, DNS, storage, clock and calendar, as stateful fakes | The whole sync loop and decision engine |
| BillTap surfaces | Bill sheet, receipts, Undo, Reopen, paycheck leftover, monitoring rules, lock-screen Ask | A scripted stand-in that emits outcomes, with no email or DNS | The surfaces' own logic and wording |

Surfaces never build emails or keys to test their own behavior. The scripted stand-in enforces the same rules as the real engine: an unverified email never gets a link, and its wording never names the biller as the sender.

## Fixtures and conformance

Fixtures answer two different questions, and need different sources.

**Does the logic decide correctly?** Generated signed emails. Tests generate a signing key once, sign readable HTML on the fly and register the key with the fake DNS, so changing $89.99 to $94.12 never breaks a stored file. Options cover tampered bodies, an extra From header, an l= tag, retired keys and DNS timeouts. Message-IDs and every other generated value are seeded, so replay snapshots and identity keys stay stable.

**Does the verifier match the real world?** A test signer and a verifier written by the same team can share a mistake and pass together. For example, Ed25519 for DKIM signs the SHA-256 hash of the header data, not the data itself. A test signer that signs the raw data, paired with a verifier built to match it, rejects every genuine Ed25519 email while every test passes. So verifier correctness comes only from outside sources:

- the example signed messages published in RFC 8463, for the cryptographic result only: they don't sign Content-Type, so BillTap's policy then marks them not qualifying;
- real signed receipts captured from staff inboxes for every directory biller and processor;
- every generated test email also verifying under an independent, established DKIM implementation.

**Fixture sets**

- **Golden email corpus.** Real signed receipts plus synthetic fixtures for each role, redesigned templates, receipts laid out as tables, and footers with failure words. Each fixture carries its expected role, amount and date with their meanings, verdict and outcome. Mixed-content receipts also show a balance, an amount due or the next scheduled date, and each directory template ships with a correctly read receipt, a look-alike statement, a scheduled notice and a summary of an earlier payment. Coverage is reported as distinct phrasings per role and template, never as fixture counts: 231 receipts that share one subject cover one phrasing.
- **Clause fixtures.** The worked sentences in Detection and trust, plus month names, modal verbs, negations and $0.00 lines.
- **Verifier vectors.** Any l= tag, duplicated headers, unsigned To, recipient normalization, signed Date without t=, 1024-bit keys, rsa-sha1, Ed25519, retired keys, tampered bodies, Public Suffix List alignment (such as co.uk and state.fl.us domains) and shared email-provider signatures.
- **Pattern check.** Fails any built-in pattern that needs backtracking, and any directory file that carries a pattern instead of literal text. Adversarial messages of 500 KB must still match in linear time, and hostile layouts (huge merged cells, deep nesting, hidden text) must stay within the same time and memory limits.
- **Deterministic replay.** The same fixture, rules version and stored verdict must give the same outcome. Snapshot tests fail on any change.

## Fakes, contract tests and device tests

Fakes encode assumptions about Gmail and DNS, so they get checked against reality. The Gmail fake models what the design relies on: `from:` matching display names as well as addresses, spam and trash skipped unless asked for, history cursors expiring after a long time offline, size estimates, folded headers, token revocation, rate limits, and paged results whose continuation token can be invalidated, and a search index that can hide a new message for a set time. The DNS fake models valid, timed-out, failed, removed and emptied keys, and a network that blocks dns.google.

- **Contract tests.** The same scenarios run on a schedule against real staff Gmail accounts and real DNS. Any difference between a fake and reality fails the run, and the fake is fixed before the next release.
- **Clock and calendar.** The virtual clock only moves forward. Tests read the same holiday calendar file the directory ships, so tests and production use one calendar.

**Built and tested before switch-on**

Every scenario runs against fakes from the start, whatever its phase; the phase in the catalog only says when it must also pass on real mail and real devices. Beyond the Gmail and DNS fakes, the harness provides:

- a directory and stamp signer with test keys for the root, rules and freshness roles, so Auto, stamps and template changes run without real qualification;
- a trigger for the wake-up push and for the "Already paid? Check email" action;
- a notification scheduler that enforces the iOS limit of 64 pending requests and replays Android reboots, app updates, time-zone changes and force-stops;
- the sync layer, backup, logs, analytics and crash-report sinks, with the canary seeded;
- a stand-in for the phone-to-phone connection;
- a Google response Date header that tests can set, for anchored-time and clock-skew tests;
- a second device on the same account, for the neutral state and moving email checking;
- a store and a notification scheduler that can fail any chosen write or delivery once, for interrupted commits, failed delivery and Undo.

**Device tests**

Some behavior can't be faked: iOS background scheduling, notification delivery, lock-screen actions, file protection on a locked phone, and backup exclusion. These run on physical iOS and Android devices before each release:

- a background run on a locked phone gets fresh Gmail access without showing anything, and reads the email store;
- a closed bill's reminder is replaced by the passive receipt;
- Record and Not this work from the lock screen only after unlock;
- the email store is absent from a device backup, and an app killed between saving a payment and updating its reminder ends with one payment and one receipt notice;
- "Already paid? Check email" completes a check in the time a notification action gets;
- the daily wake-up push wakes the app and runs a check;
- with 75 reminders due, iOS keeps the 60 soonest reminders and backups pending;
- an Android phone with an aggressive battery manager fires backups after a reboot and shows a missed reminder after a force-stop;
- an Android backup set for noon fires within an hour of noon, and the test records how late it fires under battery saver.

The beta's nagged-after-paid rate is the field check on background timing.

**QA virtual inbox**

QA builds can put the Gmail and DNS fakes behind the real engine, so testers drive scenarios on a device without a real account. It is absent from release builds, checked at build time, because in production it would be a way to forge "paid."

## Checks after every step

Eleven properties are checked after every step of every scenario, not only in the rows written for them. Generated inputs run through the same steps: random layouts, amounts, dates, time zones and clause orders. Any input that breaks a check is kept as a fixture.

| Check | Holds after every step |
| --- | --- |
| Trust direction | No payment is applied or corrected, and no reminder is held, unless the evidence is verified or the user decided; no unverified claim changes a payment or a total. |
| No links from unverified mail | Nothing built from unverified evidence links to the email or names the biller as its sender. |
| Replay | Replaying every decision from its stored claim, verdict and inputs, with DNS unavailable, gives the same outcome and rule ID. |
| Linear time and bounded memory | Doubling a message's size at most about doubles its processing time, and peak memory stays within the budget of the smallest extension the engine runs in. |
| Allocation | A payment's live allocations never exceed its amount, a failed or cancelled payment has none live, and copies of one email never create a second payment. |
| Backup reminders | Every hold's notification sits at its backup time, so no held reminder is ever without one. |
| Field meaning | No amount due, balance, scheduled amount or credit becomes a paid amount, and no due or scheduled date becomes a payment date. |
| Field ownership | BillTap's own edits and refreshes never change a settled amount or this feature's cycle fields, and a settled amount changes only through a recorded decision. |
| Residency | No synced or exported record differs from what the user entered. |
| Reminder present | The 60 soonest reminders and backups are pending, and no receipt displaced one. |
| One owner | Every hold, Pending payment, allocation and assumed payment traces to the one owner decided for its claim, and a bill its suffix rules out carries none of them. |

Time and memory are measured on the slowest supported phone, not as fixed milliseconds on build servers, where timings vary from run to run.

**Generated event sequences.** The worst bugs are orderings, so the harness generates orderings as well as layouts: emails of every role and verdict, every button including stale ones, BillTap refreshes and edits, a manual mark syncing in from another device, deadlines passing, a run stopping mid-page, the app dying at each commit and each delivery, Gmail or DNS unreachable, disconnect, reconnect and transfer, a directory update and a stale stamp. The eleven checks are the oracle, with a small reference model that says whether each cycle should be open. A failure shrinks to the shortest failing sequence, which joins the catalog as a SEQ row. A fixed-seed set runs on every change, and a long random run goes nightly with its seed logged.

**Executable outcome table.** The evaluation order in Decisions and scheduling is written once as data. Tests enumerate role, verdict and reason, mail location, copy or not, owner count, identifier meaning, payment link, probation, stamp age, coverage gaps, the usual-range setting and cycle state, and assert exactly one outcome for every combination. The outcome table in that doc is generated from the same data.

## Scenario catalog

Each row is a required test, and its ID is stable: a new scenario takes the next number in its group, and a retired ID is never reused. Rows that don't close a bill resolve to one of four safe behaviors: ask the user, fall back to a normal reminder, attach extra evidence, or reopen. None closes a bill on weaker proof. Trusted household forwarders and the reminder-time wake-up push get their own scenarios when Phase 2 starts.

**Catalog as data.** The catalog is one data file: ID, group, text, expected behaviour, phase and status (active, deferred or retired). Each test names the ID it proves, and the build fails on an active ID with no test, a test with an unknown ID, or a reused retired ID. The tables below and the must-not cases are exported from that file. Every active scenario runs against fakes from the start; its phase says when it must also pass on real mail and devices.

**Switch-on stages and deferrals.** Must pass on real mail and devices by 1c rather than 1b: BND-06, SYNC-14, SYNC-22, SEQ-12, SEQ-17, the assumed-autopay halves of CYC-08, CYC-10 and CYC-11, and the usual-range halves of CYC-02 and CYC-37. Scenarios that need a second device (SYNC-09, SYNC-23, SYNC-27, SYNC-33, SYNC-34 and SEQ-26) run against fakes now and pass on real devices once BillTap syncs bills between devices. Deferred to Phase 2 with their mechanisms: EXT-03, EXT-07, EXT-08, EXT-09, EXT-12, BND-07 and SEQ-15. Deferred with pinned keys: SIG-15, SIG-25 and SIG-26.

**Binding and first payment**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| BND-01 | Inbox connected, no bills bound | No searches or history checks run; nothing surfaces. |
| BND-02 | New directory bill; every match in the last 90 days comes from one listed sender with one account suffix | Bound automatically with no tap; the bill sheet shows "Change". |
| BND-03 | The biller's listed sender shows two account suffixes, ••••1111 and ••••2222, and a card suffix ••••9999 | Candidate sheet; never bound automatically. Two rows, Account ••••1111 and Account ••••2222; the card suffix makes no row. One tap captures that suffix, which then decides each email; without it, Ask. |
| BND-04 | First payment on a directory biller whose template is Auto-eligible: exact template match, verified, amount equal to expected | Auto; the reminder is replaced by the passive receipt. A template that hasn't qualified yet stays Ask. |
| BND-05 | First payment on a user-captured biller | Ask, never Auto. After Record, the next cycle can close by Auto. |
| BND-06 | Two utilities, JEA and City Water, email through one payment processor | Processor binding. The sheet splits the processor's row by payee only when the directory lists the processor for that biller or its subjects name the payees; otherwise the user picks the processor and then the payee. Auto needs the processor domain, the payee name and the suffix, plus a directory processor template or a recorded payment; a missing name or suffix → Ask. |
| BND-07 | One email covers two bills (bundle) | User binds both bills to the sender; the suffix or line item decides, else Ask. |
| BND-08 | Several first-payment Asks waiting | "3 payments found: Record all," each row visible and individually removable. |
| BND-09 | Marketing email from a bound sender whose subject is on the ignore list | Skipped at the header check; no raw download and no key lookup. |
| BND-10 | Biller changes its sending domain | Misses accumulate; `binding_broken` after 2 cycles, then re-ask leads with "Show emails" and rebinds in place. |
| BND-11 | Paid through bank bill pay, card or PayPal | No biller email → normal reminder in v1. Payer bindings arrive in Phase 2. |
| BND-12 | Paid in cash or in person | No qualifying email; normal reminder and manual mark. |
| BND-13 | The sender sheet includes xfinity-billing.com, which the directory doesn't list for Xfinity | Shown under "Other senders" as not a known address; picking it needs a second confirm; its wording names the domain. |
| BND-14 | A user-captured sender, bound a week ago with no payment past its watch, sends a verified "payment failed" email | Review at medium priority, with domain wording and no link. |
| BND-15 | An Ask from the old sender is open when the user moves the bill to a new user-captured sender; the user then taps Record on the old card | Nothing is recorded: "The sender for this bill changed. Review this payment again." The new sender has no recorded payments and no captured label and stays on probation; the bill's history is unchanged. |
| BND-16 | A bill moves to a new sender: once a user-captured one, once a sender on a qualified directory template | The bill and its history stay. The user-captured sender's first receipt asks and starts its own probation; the directory sender can close its first receipt by Auto (BND-04). No confirmation, label or statement history carries over. |
| BND-17 | The user picks an email in "Show emails" to repair a binding, and answers "Yes, paid" to a re-ask on another bill | The pick binds the sender and records no payment; the answer is a manual mark. Neither captures an amount label, counts toward Auto or ends probation. |
| BND-18 | A receipt closes October under the old sender; the user moves the bill to a new sender; then the old sender sends a verified return of that payment | The return still corrects October's payment (Reopen), because the old sender is read for corrections to its own payments until their watch ends. A new receipt from the old sender after the change creates nothing. |
| BND-19 | Two bindings share a From domain but accept different signing domains and amount labels; an email signed by the first binding's signer names the second binding's account; it is processed in both search orders | The decision is the same in both orders. The second binding doesn't accept the signer, so the email is unverified for it: Ask with unverified wording, never Auto or a hold. Neither binding inherits the other's signer or label. |
| BND-20 | During a payment's watch period, a processor sends a failure notice that leaves out the captured biller name | The search covers the processor's whole domain, so the notice is read. Tied to exactly one payment by confirmation number, it corrects that payment; otherwise Reconcile asks which one. If it can't be read, it leaves a coverage gap. |
| BND-21 | A bill whose amount kind was never set is bound: once alone, once in the setup sheet | Alone, the binding banner offers "Same each time" and "It changes", and nothing waits on the answer. While unset, the bill is matched as fixed, so a receipt that differs asks. The first time the user records a differing amount, BillTap asks once and saves the answer on the bill; the answer records no payment, and later binds don't ask. The setup sheet never asks. |
| BND-22 | A directory file whose Xfinity entry lists comcast.net as a sender with only xfinity.com as a signing domain; then a corrected file listing both, and a verified receipt from comcast.net signed by comcast.net | The first file is rejected and the last good one stays active. With the corrected file the receipt verifies for the Xfinity binding. A comcast.net receipt signed only by xfinity.com is unsigned. |
| BND-23 | First connect with 8 bills: 5 clear directory matches, 1 whose listed sender shows two accounts, 2 with no email in 90 days; 2 open past cycles with receipts, 20 and 60 days old | One "Set up from your inbox" sheet and no other: 5 bills bound in the matched line, two account rows for the sixth, the 2 quiet bills not listed, and both receipts pre-ticked, the 60-day one unverified. "Confirm" records both. Dismissing instead keeps the bills already bound and ends the overdue pause at once. |
| BND-24 | A bill whose only candidate is a sender the directory doesn't list for it, whose emails carry two account suffixes | One row for the sender, from headers only; no body is fetched. After the user picks it, BillTap reads its emails and asks "Which account is your Comcast bill?" with two rows. |
| BND-25 | No inbox connected; the user marks a directory bill paid by hand in three cycles running and taps "Not now" twice | The prompt shows once in each of the first two cycles and never again for that bill. A bill the directory doesn't know never shows it. |

**Extraction**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| EXT-01 | Receipt table with labels in a header row and values below (Prior balance · Payment amount · New balance) | The amount comes from the cell below "Payment amount," not the first amount in the row. |
| EXT-02 | Label in a merged cell, then a cell holding only ":", then the value | Spacer skipped; the value is found. |
| EXT-03 | User-captured biller with no label beside the amount and a fixed promo amount in every email | A position is learned only from two recorded cycles with different amounts, so the promo drops out; the third cycle can close by Auto. |
| EXT-04 | Biller redesigns its email; sender matches but the label is gone | Ask. After 2 such cycles, prompt the user to re-confirm so the label is recaptured. |
| EXT-05 | Unfamiliar layout with several unlabeled amounts | No amount; Ask with nothing pre-filled. |
| EXT-06 | Amount written as -$89.99, $89.995, $12,34.00, €89.99, CAD $89.99 or C$89.99; or as $1250.00 or $1,250.00 | The first six aren't read as an amount; Ask. $1250.00 and $1,250.00 are read as 125,000 cents, and US$89.99 is read. Non-USD bills are out of scope for v1. |
| EXT-07 | Directory biller with structured data enabled; the data says a $124.50 payment completed, and $124.50 is visible | Auto, with structured data as the amount source. |
| EXT-08 | Structured data is an invoice (amount due) only | Sets the expected amount; never closes the bill. |
| EXT-09 | Structured data says $89.99 but the visible text says "Payment received: $10.00" | Structured data ignored; the email goes to Ask with the visible $10.00. |
| EXT-10 | Statement with hidden text saying "Payment received $89.99" | Hidden text removed; the email stays a statement and the cycle stays due. |
| EXT-11 | Table whose merged cells would cover more than 10,000 grid positions | The table yields no values → Ask, within the time and memory limits. |
| EXT-12 | Bundle email with line items "Unit A $75.00" and "Unit B $75.00" and a "Total $150.00" row | On an Auto-eligible template with a line-item layout: two $75.00 claims, and the total row is skipped. On a user-captured or generic layout: Ask. |
| EXT-13 | On an Auto-eligible template, a thank-you email that shows only "Remaining balance $100.00," "Amount due $100.00" and a due date | No payment; the reminder stays on. A due amount or balance never becomes a paid amount. |
| EXT-14 | A receipt showing "Payment amount $40.00" and "Remaining balance $100.00" | One received claim for $40.00, read from the paid amount; the partial-payment rule applies. |
| EXT-15 | A receipt with no labelled payment date that adds "Next autopay draft scheduled for Nov 28, 2026" | The payment date is the email's sent date, marked as such; Nov 28 is a scheduled date and never the payment date. |
| EXT-16 | A 10 MB message with deep nesting, and an email over the parse budget | The first stays within the time and memory limits on the smallest supported phone. The second gets no claims, is set aside as Ignore with reason over budget, and leaves the reminder unchanged. |
| EXT-17 | A message over every size cap sits ahead of a valid receipt from the same sender | The receipt is evaluated on schedule; the oversized message is set aside with its reason and never blocks later mail. |
| EXT-18 | A verified statement whose only amount comes from generic extraction | Opens the window; sets no expected amount; can't close the cycle as nothing due. |
| EXT-19 | A card statement showing statement balance, minimum due and current balance | Each keeps its meaning; the expected amount is the one the user tracks. |
| EXT-20 | A receipt with desktop and mobile copies switched by a media query; then one whose copies show different amounts | First: one claim. Second: no Auto; Ask. |
| EXT-21 | The same otherwise qualifying receipt arrives once as CAD $75.00 and once as US$75.00, each next to the binding's learned label | CAD: unsupported currency with no number; no Auto, Ask. US$: 7,500 US cents, and it can close by Auto. |
| EXT-22 | A receipt has lost the captured label "Payment amount", and another label, "Amount paid", gives exactly the expected $75.00 | Ask; the new label is captured only when the user records it. Agreement on the number never adopts a new locator. |
| EXT-23 | A receipt shows "Account ending in 2222" and "Paid with Visa ending in 1111"; two bills on that sender captured 1111 and 2222; the two lines appear in both orders, and the card varies | 2222 is the biller account and 1111 the funding card in every variant, so the owner is the 2222 bill each time. A suffix whose meaning can't be told rules nothing out. |
| EXT-24 | Otherwise qualifying receipts show "$75.00 CAD" and "$75.00 Canadian" | Both are unsupported currency with no number; Ask. "$75.00 USD" is read. |

**Signatures and spoofing**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| SIG-01 | Genuine Ed25519-signed message (the RFC 8463 example) | The signature checks out cryptographically; BillTap's policy then marks it `not_qualifying`, because the example doesn't sign Content-Type. |
| SIG-02 | Receipt body altered after signing | `failed` (body hash); Ask with unverified wording, as for an unsigned email. |
| SIG-03 | Duplicated From, Sender, To, Subject or Date header, such as an unsigned From added above the signed one | `failed`; never closes a bill or holds a reminder. |
| SIG-04 | Signature with an l= tag and text appended after the signed length | `not_qualifying`; Ask with unverified wording. |
| SIG-05 | Unsigned email carrying a forged Authentication-Results header that says dkim=pass | `unsigned`; Ask with "We couldn't verify this email." |
| SIG-06 | Signed by a different domain under the same multi-label public suffix (two unrelated .fl.us domains) | Not aligned: `unsigned`. |
| SIG-07 | Biller signs only with its email provider's domain (SendGrid, Amazon SES), even one the directory names | Not aligned; Ask every cycle. |
| SIG-08 | Signed with rsa-sha1, or with an RSA key under 1024 bits | `not_qualifying`; Ask. A 1024-bit key qualifies. |
| SIG-09 | Genuine receipt signed for another person's address, delivered to this inbox | `not_qualifying` (recipient); Ask. |
| SIG-10 | A partner's receipts auto-forwarded to this inbox | Fails the recipient check; Ask until trusted household forwarders arrive in Phase 2. |
| SIG-11 | Genuine receipt more than 45 days old, re-imported into the inbox | `not_qualifying` (age); Ask. |
| SIG-12 | Biller doesn't sign, or signs in a way that doesn't qualify | Ask every cycle, one tap from the notification. |
| SIG-13 | Biller rotates its signing key | Live lookup finds the new key. An older email whose key was removed shows "signing key retired" and goes to Ask. |
| SIG-14 | Signing key removed while a cycle is open | New emails signed with it go to Ask as "signing key retired"; no security alert. |
| SIG-15 | DNS times out and a valid pinned key exists | Verified with the pin. |
| SIG-16 | DNS says the key is gone (no record, or an empty p=) | `key_retired`; Ask; no security alert. |
| SIG-17 | DNS unavailable, still unavailable when the reminder is due | Retried each run; Ask at the reminder. |
| SIG-18 | Biller removes its key after a receipt was verified; the decision is replayed later | Stored verdict used: same outcome and rule ID, with no DNS lookup. |
| SIG-19 | Spoofed email posing as the biller | Fails verification, so it never closes a bill or holds a reminder. A spoofed failure notice flags the bill for review with unverified wording and no link; it changes nothing on its own. |
| SIG-20 | Payment recorded from an unverified email | Receipt line reads "recorded by you," never names the biller as sender, and has no link. |
| SIG-21 | A second Content-Type header added above the signed one | `failed`; never closes a bill or holds a reminder. |
| SIG-22 | Unsigned top-level Content-Transfer-Encoding changed to quoted-printable | `not_qualifying`; Ask. |
| SIG-23 | The HTML part says $89.99 was received; the plain-text part says $8.99, or only says "View this email in a browser" | With $8.99: no Auto and no hold; Ask. With the boilerplate line: Auto isn't blocked. |
| SIG-24 | Signed To is an external send-as alias with a +tag or different case (Pat+bills@example.com for the alias pat@example.com) | `not_qualifying` (recipient): no normalization outside Google-hosted addresses. |
| SIG-25 | DNS outage, and the only key is a pin past its 30-day expiry | `key_unavailable`; Ask. |
| SIG-26 | DNS once reported a key retired; later, during an outage, the directory still pins it | Stays `key_retired`; the pin can't restore it. |
| SIG-27 | An older signed directory file is served after a newer one | Rejected; a template the newer file removed stays removed. |
| SIG-28 | A signature whose x= expiry had already passed when BillTap first verified it; and a receipt verified earlier whose x= passes later | The first doesn't qualify (age); Ask. The second stays verified on replay. |
| SIG-29 | Two signatures: a valid aligned one and a broken one, whether aligned or from the email provider | Verified: the broken signature is ignored, as RFC 6376 directs. |
| SIG-30 | A failure notice with two top-level From headers, one the biller's and one an attacker's | Skipped at the header check; never reaches Review. |
| SIG-31 | Re-authorization asks for mailbox A, and Google's answer names mailbox B | Grant rejected; nothing from B is applied to A's bindings. |
| SIG-32 | A signed directory file with the active version number but different content | Rejected; the last good file stays active. |
| SIG-33 | A new directory file changes only the holiday calendar; a later one changes a template's amount locator | First: the next receipt stays on Auto. Second: Auto only once the template is requalified for its new digest, and each binding's next receipt asks once. |
| SIG-34 | A directory file whose qualified template names no qualifying emails or date, or that carries a pattern instead of literal text | The whole file is rejected; the last good file stays active. |
| SIG-35 | The same approved real receipt is processed on iOS and on Android | One raw download on each phone feeds both the verifier and the parser; both store the same verdict, verification details, claims and outcome. |
| SIG-36 | The newest freshness stamp is 15 days old | Auto and holds on template bindings become Ask and Notice; they resume at the next fresh stamp with no tap; nothing is demoted. |
| SIG-37 | A stamp arrives with Auto off, then a newer one with Auto on | Ask from the first fetch; Auto resumes after the second, because its sequence is higher. |
| SIG-38 | A stamp signed by the rules key or an unknown key, or naming a digest that isn't installed | Rejected; the last good stamp stands. |
| SIG-39 | Receipts from one binding fail the body hash on two cycles running | Ask each time with unverified wording; the bill sheet says its emails aren't verifying; no miss is counted. |
| SIG-40 | A signed directory file lists "your payment has been scheduled" as a received phrase for a template | The whole file is rejected; the last good file stays active. |
| SIG-41 | A newer file that removed a template is installed; the app is killed and reopened offline with the rules server unreachable. Separately, an install is interrupted between writing the file and activating it | The installed file loads, not the older bundled one, and a receipt the removed template used to match doesn't reach Auto: the test reads that decision, not only the version shown. After the interruption, startup loads one complete version whose details name that file. |
| SIG-42 | The phone accepts a stamp with Auto off at sequence 101; a cache then serves the earlier Auto-on stamp at sequence 100, still within 14 days; the phone restarts offline; later a stamp at 102 turns Auto on | Sequence 100 is rejected and Auto stays off through the restart; the stamp at 102 turns it back on. A second stamp at 101 with other content is rejected. |
| SIG-43 | A failure notice with two top-level Sender headers that the header check misses and only the full download shows | Failed for a duplicated header; Ignore, logged. It never reaches Review, and the bill doesn't change. |
| SIG-44 | A receipt with two aligned signatures that both verify, d=xfinity.com and d=email.xfinity.com, for a binding that accepts only email.xfinity.com | Verified for that binding, and the decision records email.xfinity.com as the accepted signer. |

**Role rules**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| ROLE-01 | "Your automatic payment of $89.99 was declined; to avoid interruption, update your card if it expired." | Failed: only the advice clause is masked. |
| ROLE-02 | "Thank you for your payment of $89.99. A $29 fee may apply if your payment is returned." | Received. |
| ROLE-03 | "We could not process your payment of $89.99." and "Your May payment of $89.99 was declined." | Failed; never masked. |
| ROLE-04 | "You have no past due balance and your card was not declined." | Other; ignored. |
| ROLE-05 | Receipt footer mentions returned payments or late fees | Footer cut; the receipt stays received. |
| ROLE-06 | Neutral subject; "payment failed" within 200 characters of the amount, "autopay scheduled" farther away | Failed. |
| ROLE-07 | Courtesy credit, statement credit or refund, even for the bill's exact amount | Credit; ignored; the bill stays due. |
| ROLE-08 | Statement showing past due $0.00, then one showing past due $89.99 | The first is a statement and leaves the previous cycle alone; the second reopens the previous cycle, unless a payment made after the statement's date covers it. |
| ROLE-09 | "No payment received for your October bill." and "Your scheduled payment of $89.99 was cancelled." | The first masks "payment received," so it's Other; the second is Cancelled and ends any hold (Alert). |
| ROLE-10 | "Thank you for your payment of $89.99. A returned payment will incur a $29 fee." and the same receipt with "Returned payments are subject to a $29 fee." | Received both times. |
| ROLE-11 | "Your payment of $89.99 was returned, and a $29 fee has been charged." | Failed. |
| ROLE-12 | "Your payment was refunded." | Credit; never Failed. |
| ROLE-13 | A receipt that adds "Your next payment is scheduled for Dec 18" | Received, never Scheduled. |
| ROLE-14 | A verified "refund of $89.99" arrives 3 days after an accepted $89.99 payment | Ask: "Is October still paid?"; "Not paid" reopens the cycle. |
| ROLE-15 | "Your payment has been scheduled", with "Payment amount: $75.00" and "Your payment is scheduled for 10/05/2026", sent Oct 3 on an established binding with a matching amount; assumed autopay off | A scheduled claim: $75.00 scheduled for Oct 5, no paid amount and no payment date. Zero payments; Pending if the hold rule passes, otherwise Notice. |
| ROLE-16 | "Your payment summary" says "Last month we received your payment" beside $75.00, this cycle's exact amount | No receipt: this cycle stays open with its reminder, and nothing is recorded for any cycle. |
| ROLE-17 | A failure email whose heading reads only "Returned payment" above "Payment amount: $89.99"; and a receipt saying "Returned payments may incur a $29 fee" | The first is Failed: the heading reports the event. The second stays Received. |
| ROLE-18 | "Thank you for your payment of $1,250.00", followed by a table whose "Past due balance" cell sits beside $0.00 | Received; the $0.00 masks the past-due phrase. |

**Cycles, autopay and contradictions**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| CYC-01 | Seasonal bill: a verified statement sets $194.20, far above the usual $110; the receipt is $194.20 | Auto: exact match to the statement. |
| CYC-02 | Variable bill whose binding has never produced a statement, last paid $100.00; a receipt for $113.00, $90.00, $121.00 or $80.00 | $113.00 and $90.00 are within ±15%: with the usual-range setting on → Auto, closed as assumed from the usual range; with it off → Ask, with "Whole bill" pre-filled. $121.00 and $80.00 → Ask, and `amount_changed` once recorded. |
| CYC-03 | Partial payment ($50 of $89.99), or a card payment at the minimum but below the balance | Ask: "Paid $50 of $89.99?" leaves the rest due; the card adds "Paid minimum." |
| CYC-04 | Payment made the day the statement arrives, 22 days before the due date | The window opened at the statement; Auto closes this cycle. |
| CYC-05 | Late payment for the previous cycle | Assigned to the oldest open cycle; with two open cycles, Ask which month. |
| CYC-06 | Duplicate confirmations ("received" then "posted") | Same payment: attached as evidence, never counted twice or applied to the next cycle. |
| CYC-07 | Two bindings on one sender, the same amount, no suffix | Never Auto or Pending. A receipt asks with a bill picker; a scheduled notice is one Notice, with nothing scheduled on either bill and both reminders unchanged. |
| CYC-08 | Autopay sends only a verified "scheduled" notice | Pending until the scheduled date; Ask when settlement ends. After Record, BillTap offers the "assume autopay worked" setting; only with it on do later cycles close as assumed paid. |
| CYC-09 | Unverified "autopay scheduled" email | Notice; the reminder still fires. |
| CYC-10 | Autopay scheduled Wed Nov 25, 2026; checks run Thu, Fri, Sun, Tue evening and Wed | Pending through Tue Dec 1, including the Tue evening check. On Wed Dec 2 it closes as assumed paid at the first completed check if the setting is on; otherwise BillTap asks. |
| CYC-11 | Phone offline or token expired through autopay settlement | The backup Ask fires when settlement ends, with no background run needed; nothing is assumed paid without a completed check. |
| CYC-12 | Holiday weekend delays a returned autopay | Settlement counts US banking days, and the watch lasts at least 14 days. |
| CYC-13 | Verified bounce lands in spam after an Auto close | Reopen, with high priority. |
| CYC-14 | Verified bounce lands in spam while autopay is Pending | Alert: the cycle is still open. |
| CYC-15 | Unverified bounce in spam, or anything in trash | Nothing changes. |
| CYC-16 | Payment returned 12 days after an Auto close | Reopen; counted as a payment reversal, not a detection error, and the binding isn't demoted. |
| CYC-17 | User taps Undo, then the same receipt is moved, restored or re-imported | Identity keys match; it inherits the rejection and never closes the bill. |
| CYC-18 | Verified statement showing $0.00 due (a credit balance) for an open cycle | Statement closes the cycle as nothing due; no re-ask at D+5, and no miss counted against the binding. |
| CYC-19 | Annual bill paid early | Extra checks and spam searches stop 35 days after the paid mark; next year's statement still opens the next window. |
| CYC-20 | Verified autopay notice with schedule ID SCH-100, then a verified receipt for the same cycle and amount with transaction ID TXN-999 | The receipt closes the cycle and takes over the scheduled payment; the hold and backup are cancelled, and no "Did your autopay clear?" fires. |
| CYC-21 | A $100 fixed bill is paid $90 and the user taps "That was the whole bill"; then BillTap refreshes its estimate, and separately a bill update conflicts with another change | Both routes leave one $90 payment and nothing due, and the settled amount keeps the decision that set it. With a verified $100 statement, a $90 payment recorded as partial leaves $10 due. |
| CYC-22 | Two cycles closed by hand, each with a completed check through D+5 and no matching email | The binding is marked broken, and BillTap asks once to find the new sender, offering "Stop checking email for this bill." |
| CYC-23 | Two cycles pass with no completed check (phone off, no runs) on a binding that used to match | No misses counted; the binding stays active. |
| CYC-24 | Auto closes the bill at D−20, and the passive receipt shows at D−3 | Undo still works at D−1, and for 7 days from D−3. |
| CYC-25 | The user taps Record on the wrong email | Undo within 7 days reverses it without demoting the binding; after that, removing it from payment history is logged as a user correction. |
| CYC-26 | A variable bill whose binding has statement history; this cycle has no statement; the receipt is within 15% of the last amount | Ask, pre-filled; never Auto. |
| CYC-27 | On an Auto-eligible template: "Your bill is ready: $89.99 due Oct 7. AutoPay will charge your card on Oct 5." | Two claims: Statement sets $89.99; Pending moves the reminder to its backup time. |
| CYC-28 | The same email on a user-captured binding | Statement opens the window; a Notice mentions autopay; the reminder fires. |
| CYC-29 | September is paid by bank bill pay and stays open; the Oct 1 statement, dated after September's due date, shows $0.00 past due | September closes as settled per statement, with no payment or amount. |
| CYC-30 | The same statement dated before September's due date, or on a template with no past-due locator | September stays open. |
| CYC-31 | A verified cancellation arrives after the cycle closed as assumed paid | Reopen; the assumed payment is marked cancelled. |
| CYC-32 | October's cycle opens while September is still open past D+5 | One card: "September still shows unpaid", with three answers. |
| CYC-33 | A verified "payment returned" email for $75.00 arrives for a closed cycle whose only payment was $89.99 | Reconcile, with "None of these"; nothing changes until answered. |
| CYC-34 | Two $75.00 bills on one sender, due Oct 5, suffixes 1111 and 2222, assumed autopay on for both; a verified notice says "Your autopay of $75.00 is scheduled for 10/05/2026. Account ending in 2222." | Only 2222 is Pending, its reminder at the backup time. 1111 sees nothing: $75.00 owed, ordinary reminder, no allocation. Only 2222 can close as assumed paid at settlement; a later receipt for 2222 upgrades that payment in place, and 1111 still owes $75.00. |
| CYC-35 | The same notice with no suffix | One Notice; nothing scheduled on either bill; both reminders at their ordinary times and full amounts. Neither is ever assumed paid, however long passes. |
| CYC-36 | A bill is Pending on a verified notice; the user moves the bill to a new sender before settlement ends | The hold ends and the claim is decided again: the old sender no longer owns it, so the reminder returns and nothing is assumed paid. |
| CYC-37 | A variable bill last paid $75.00, with a $75.00 estimate, no statement history and an Oct 5 due date; a verified receipt for $70.00 on Oct 3. Controls: the same cycle with a verified $75.00 statement; and a sender with statements in earlier cycles but none this cycle | With the usual-range setting off: Ask, "Was that the whole bill?", with "Whole bill" pre-filled, and confirming it offers the setting. With it on: one $70.00 payment, reported by the biller, and $0.00 due, closed as assumed from the usual range with the $75.00 estimate kept; the list and sheet read paid and the reminder becomes the passive receipt, also after an estimate refresh. With the statement: Ask, and Partial leaves $5.00 due with the reminder. Without this cycle's statement: Ask, pre-filled (CYC-26). |
| CYC-38 | A $100.00 payment closes October; November opens; a verified return names October's confirmation number | October's payment is marked failed and October reopens (Reopen); November is untouched. |
| CYC-39 | October closed as assumed paid; November opens; a verified receipt for October's autopay arrives | It attaches to October's assumed payment and upgrades it to reported; November is untouched, and no second payment is created. |
| CYC-40 | A verified autopay notice makes October Pending, with assumed autopay on; before settlement ends, a failure notice from the same sender arrives that is over the parse budget, or fails to download three times | The check still completes, but the gap blocks Autopay assumed for that sender and window, and the backup Ask fires. Other bills close as usual. |
| CYC-41 | A $100.00 cycle with two accepted $50.00 payments; a verified statement dated Nov 1 shows $20.00 past due; a $10.00 payment on Nov 3; the same statement processed again; another $10.00 payment. Variants: one $50.00 payment is returned Oct 28, Nov 4, or with no readable date | Owed after each step: $0.00, $20.00, $10.00, $10.00, $0.00; both $50.00 payments stay in history. A return dated Oct 28 is already in the balance; one dated Nov 4 adds $50.00; one with no readable date goes to Reconcile. |
| CYC-42 | A card bill linked to a debt; the user refreshes the card balance to $925 after a $75 payment clears; the verified $75 receipt arrives later. Variant: the receipt's date can't be placed against the refresh | The bill is paid and the combined balance stays $925, because the payment took effect before the balance was stated. In the variant the bill still settles, and the debt shows that its balance may already include the payment. BillTap's own debt records are unchanged. |
| CYC-43 | Autopay scheduled Wed Nov 25, 2026, with Thanksgiving on Thursday; a verified receipt for the same amount with transaction ID TXN-999, dated Tue Dec 1 during settlement, or Wed Dec 2 after the cycle closed as assumed paid | Dec 1: the receipt takes over the scheduled payment and closes the cycle, with no "Same payment, or a second one?". Dec 2: it upgrades the assumed payment to reported. No second payment either way. |
| CYC-44 | A fixed $89.99 bill due Oct 30, September paid, no statement; a verified receipt for $89.99 dated Oct 6; separately, a verified autopay notice for a payment scheduled Oct 6 | The receipt asks "Record it for October?", pre-filled; never Auto, never left without an owner, and still answerable after the window opens on Oct 9. The scheduled notice is a Notice, and the reminder still fires. |

**Sync, privacy and devices**

| ID | Scenario | Expected behavior |
| --- | --- | --- |
| SYNC-01 | 15 bound bills and no new mail, while the user reads, archives and stars other mail and saves a draft | One history check, and the run ends; no search is owed afterwards either. |
| SYNC-02 | Phone offline until Gmail's history cursor expires | The search covers all mail from bound senders since the last completed check, with spam only where a watch or settlement period applies and never trash; nothing is skipped. |
| SYNC-03 | Background run on cellular finds a 14 KB receipt and a 4.5 MB one | The small one is processed; the large one is deferred and processed alone on Wi‑Fi, or goes to Ask if still deferred at reminder time. Nothing is processed twice. |
| SYNC-04 | Home zone Eastern. A receipt with no printed payment date is sent at 12:30 am Eastern on the day a window opens (9:30 pm the day before in Pacific time) | Its sent date is that day in the home zone, so it belongs to the new window; search bounds are epoch seconds, so the receipt is fetched. |
| SYNC-05 | A downloaded directory file fails its signature check | Discarded; the last good version stays active. |
| SYNC-06 | Token revoked or password changed | Account set to `needs_reauth`; one banner; reminders continue. |
| SYNC-07 | Gmail rate limit or quota error | Exponential backoff; resume next run. |
| SYNC-08 | User deletes the email in Gmail later | The bill stays paid with its amount and date; the link shows "email no longer available." |
| SYNC-09 | A tablet shares the BillTap account and the iPhone is the primary reminder device | Reminders for all bills fire only on the iPhone, and sync carries only the device choice, nothing about which bills use email; if the iPhone hasn't checked in for 3 days, the tablet resumes reminders and says why. |
| SYNC-10 | User taps Disconnect, or Delete email data | Disconnect: access revoked, including the cached grant on Android, and email store deleted in the same session; applied payments keep their amount and date, with no link. Delete email data also deletes the payments that came from email and their allocations, keeps payments the user entered, marks closed cycles closed with details removed, and keeps open cycles open with their reminders; the allocation check still holds. |
| SYNC-11 | Lock screen, device backup, cloud sync payload, logs, analytics and crash reports | Lock-screen content follows the platform rules in Data, privacy and compliance, and actions need unlock. The canary method checks the rest: with a sentinel amount, biller and Message-ID seeded in the email store (SYNC-24), none appears in any of them. |
| SYNC-12 | Work account whose admin blocks third-party access to Gmail | Sign-in refused; BillTap shows the organization message and offers a personal account; bills stay on normal reminders; no automatic retries. |
| SYNC-13 | A receipt arrives just as the history check runs, before Gmail's search index has it | That run misses it; the next run searches again with a 5-minute overlap and finds it, even if no newer mail arrived. |
| SYNC-14 | User renames a processor-bound bill from "JEA" to "Electric" | Searches still use the captured name "JEA"; the next receipt still closes by Auto. |
| SYNC-15 | The app is killed after Disconnect's local erasure, before revocation is confirmed; the user reopens it and reconnects; then the old run's sign-in failure arrives | Disconnect resumes at its next step, and reconnecting goes ahead once its revocation is confirmed; the stale failure is dropped, and the new connection stays active. |
| SYNC-16 | The user records a $20 partial from a receipt and undoes another receipt, then disconnects, reconnects and binds again | The bill shows $20 paid; the re-fetched receipt attaches to the retained payment; the undone receipt stays rejected and never pays. |
| SYNC-17 | Delete email data with an open $100 cycle holding a $20 email partial, and a closed cycle paid by email | The open cycle stays open with its reminder, its amount due from BillTap's estimate; the closed cycle shows "Paid" with no amount. |
| SYNC-18 | A status read with nothing queued, and a run with no new mail | The read writes nothing; the run writes only its completed check and checkpoint, never payment history. |
| SYNC-19 | A run stops midway through a Gmail page and the next run resumes | No receipt is lost and no payment is duplicated. |
| SYNC-20 | The email store is opened with the wrong key, or its data is damaged | A controlled error; the data stays as it was, and bills fall back to normal reminders. |
| SYNC-21 | New install; Gmail connected; five past cycles open, three with receipts in the last 90 days | One catch-up sheet; found receipts pre-ticked; no overdue reminders until answered, for at most 3 days. |
| SYNC-22 | Email checking moves from an old phone to a new one by QR code | Bindings, evidence and payments arrive intact; tokens don't move; the old phone erases its store and clears its credentials without revoking. |
| SYNC-23 | A tablet on the account views a cycle the phone closed by email | The tablet shows the neutral state, with no overdue styling or alert. |
| SYNC-24 | A sentinel amount ($13,371.37), biller ("Zzyzx Utilities") and Message-ID are seeded in the email store; the full catalog runs | No sentinel appears in sync payloads, the backup, logs, analytics or crash reports. |
| SYNC-25 | 25 bills with three reminder slots each need 75 pending notifications on iOS | The 60 soonest reminders and backups are pending; receipts over budget merge into one digest. |
| SYNC-26 | An Android phone reboots, then changes time zone, with holds active | Every alarm is set again; a reminder missed during a force-stop shows at the next launch. |
| SYNC-27 | Gmail is connected on a second device | It asks to move email checking; the first device clears its credentials at its next sync, without revoking. |
| SYNC-28 | A network blocks dns.google for three days while Gmail works | Receipts ask at reminder time; the check completes after the 72-hour bound; one notice explains. |
| SYNC-29 | The phone's clock is set three days ahead during autopay settlement | The run uses anchored time; nothing settles or is assumed early. |
| SYNC-30 | A sender string unique to the test is seeded in an email payment's evidence and in its explanation; the user disconnects and reopens the app | The read log, explanations and every record readable through normal interfaces hold no trace of the sender, and the store's SQLite side files are gone. The payment still reads "Paid · confirmed by email, Oct 3 · $75.00", and a re-fetched receipt attaches to it, never paying again. Delete email data then removes the payment and its fingerprint. |
| SYNC-31 | Disconnect erases local evidence, then the app stops before revocation is confirmed; the user asks to reconnect; the old operation resumes | Reconnecting waits until the old revocation is confirmed, so the new grant is never revoked; offline, the Connect screen says BillTap is finishing the disconnect. The test checks Google's side, not only the callbacks. |
| SYNC-32 | Disconnect, then separately Delete email data, each with the app killed after every step | Each resumes where it stopped. A kept payment never points at erased evidence, and every record ends as the retention table says. |
| SYNC-33 | Email checking moves to a new phone while the old phone can reach Google but not BillTap sync | The old phone keeps checking until its next sync, then clears its credentials without revoking. Nothing it works out leaves it, and reminders follow the primary reminder device. |
| SYNC-34 | The iPhone checks email and is the primary reminder device; rent has no email binding and is overdue; the tablet is viewed with the iPhone active, silent for 3 days, and with no primary device set | The tablet follows the reminder table each time: rent reads neutral with no overdue alert, and due-date reminders come from the iPhone, resume on the tablet after 3 days of silence, or fire as usual with no primary. |
| SYNC-35 | A $100.00 cycle with two accepted $50.00 email payments and a verified Nov 1 statement showing $20.00 past due; one payment is returned Nov 4; then Disconnect | $70.00 owed before and after Disconnect. October's history still shows the returned payment as failed on Nov 4, with no link. |
| SYNC-36 | A $100.00 cycle with two $50.00 payments the user entered; a verified return reopens it for one of them; then Delete email data. Variant: a past-due statement had reopened it instead | The cycle stays open with its reminder: "Reopened · details removed · $50.00 due", with the returned payment flagged "Check this payment". "I did pay" clears the flag and the cycle closes; "It didn't go through" keeps $50.00 due. In the variant both payments are flagged and $100.00 is due until the user answers. No email amount or date is kept. |
| SYNC-37 | A verified failure notice the user deleted is restored from trash 20 days later, during the watch period | The history check shows it leaving trash, the search reaches back 45 days, and the notice is evaluated as inbox mail. |
| SYNC-38 | Google sign-in returns without email access ticked: for a new account, then for an account already connected that needed to sign in again. Each time the user taps "Grant email access", then repeats and taps "Cancel" | No account is created and nothing is checked. "Grant email access" asks Google again for the same account. "Cancel" revokes the new account's partial grant, and connecting again waits until Google confirms it. For the account already connected it revokes nothing, and the account keeps waiting for sign-in. |
| SYNC-39 | iOS: BillTap is deleted and reinstalled; the Keychain still holds a token and the email store has no account | Before any check, the token is revoked and deleted; no mail is read, Settings shows Gmail not connected, and connecting again waits until Google confirms the revocation. |
| SYNC-40 | Android: Gmail rejects the access token Play services hands back | The cached token is discarded and a new one requested without showing anything; the run continues. Only when the new token is refused too does the account wait for sign-in, with one banner. |

**Sequences**

Each row is a chain of events where rules that are fine alone could interact badly.

| ID | Sequence | Expected behavior |
| --- | --- | --- |
| SEQ-01 | A receipt with confirmation 123456 closes the bill; 3 days later a verified notice says payment 123456 was returned | The return is evaluated as its own claim and tied to that payment → Reopen. |
| SEQ-02 | Payment A fails; retry B succeeds and closes the bill; A's delayed failure notice arrives | A is marked failed; B still covers the cycle, so the bill stays paid. |
| SEQ-03 | A $10 payment is scheduled against a $100 bill | Notice: the bill shows $100 owed, $10 scheduled and $90 not yet scheduled; the reminder names the $90, and the paycheck view plans the $10, which counts toward the balance only once a receipt or the user confirms it. |
| SEQ-04 | No new mail while a key retry, a deferred download or a settlement deadline comes due | The queued work still runs. |
| SEQ-05 | First cycle after binding: statement Oct 1, payment Oct 2, due Oct 30 | Both emails are fetched; the window opens at the statement; Auto closes October. |
| SEQ-06 | A failure notice sits on a later page of results, or the spam search hasn't finished | The check stays incomplete; nothing that needs a completed check happens. |
| SEQ-07 | The user moves a receipt from spam to the inbox | Evaluated again as inbox mail. |
| SEQ-08 | The user taps Record on a notification while a background run applies Auto to the same receipt | One payment is applied. |
| SEQ-09 | The app is killed after a payment is saved but before its reminder is cancelled | The next run cancels the reminder; the receipt notice fires once. |
| SEQ-10 | The user marks the bill paid, then the matching receipt arrives | The receipt attaches to that payment; no second payment. |
| SEQ-11 | No background run for 5 days during a hold | The backup reminder scheduled when the hold started fires on time. |
| SEQ-12 | A run starts before settlement ends and finishes after | Its check covers mail only up to its start; Autopay assumed waits for the next completed check. |
| SEQ-13 | A past-due statement dated Monday arrives Wednesday, after a Tuesday payment | Not a contradiction; the bill stays paid. |
| SEQ-14 | Two separate $50 payments on a $100 bill, then a second email about the first payment | The second payment goes to Ask ("Same payment, or a second one?"). Once the user says second, both are allocated and the cycle closes; the extra email about the first counts once. |
| SEQ-15 | One email covers two bills with separate line items | Two claims, each allocated to its own bill; the payment's total is never allocated twice. |
| SEQ-16 | A receipt lands in spam Oct 1; a check completes Oct 2; the user moves the receipt to the inbox Oct 4 | The move out of spam widens the search back past Oct 1; the receipt is found and evaluated as inbox mail. |
| SEQ-17 | Autopay settlement ends at midnight after Tue Dec 1, the backup is set for noon Wed Dec 2, and the overnight check completes at 3:00 am Wed | With the setting on, the bill closes as assumed paid and the backup is cancelled before it fires. |
| SEQ-18 | User taps Undo on an Auto close, then records cycle 2 and cycle 3 | Cycles 2 and 3 stay Ask, counting down; cycle 4 closes by Auto. |
| SEQ-19 | A $50 receipt with reference REF-1 is recorded as a partial on a $100 bill; two days later a "payment posted" email for $50 arrives with REF-9 | Ask: "Same payment, or a second one?"; never Auto. |
| SEQ-20 | The user rejects the current card, then taps Record on an older notification for the same claim | The rejection stands; the old action changes nothing and shows the bill as it is now. |
| SEQ-21 | The user marks $100 paid by hand; a verified receipt arrives for $90 on Oct 3, or for $100 dated 12 days from the mark | Ask: "Xfinity says $90.00 on Oct 3. Update your $100.00 entry?" Updating changes the existing payment; there is never a second one. |
| SEQ-22 | Two $50 payments are accepted, then a verified statement shows $20 past due for that cycle and names neither | The cycle reopens for $20 with its reminder; both payments stay accepted; BillTap asks whether one didn't go through. |
| SEQ-23 | The app is killed after a payment is saved and before its reminder update; the user then taps Undo, and the old paid-state update is delivered late | One payment and one receipt notice; after Undo the reminder stays on, at the newer revision. |
| SEQ-24 | A switch to a reminder hold is interrupted before the backup is scheduled | Holds by construction: the notification moves to the backup time in one replace, so an interruption leaves the reminder or the backup, never neither. |
| SEQ-25 | A paid-state update is parked on a conflict, then a failure alert is queued for the same cycle | The alert is delivered while the update waits; the update recovers as queued work with no manual step. |
| SEQ-26 | The phone closes October by email; a partner then marks October paid on a tablet | The mark attaches to the email payment; one payment. |
| SEQ-27 | The user flies from New York to Tokyo during settlement | Deadlines stay on the home zone; a prompt offers the new zone after 7 days. |
| SEQ-28 | An iPhone set to always show previews, with "Hide amounts in notifications" on | The Ask shows no amount and one "Review" action. |
| SEQ-29 | The bill sheet and a notification both submit Record for the same $75.00 Ask and revision | One attempt and one $75.00 allocation; the second caller gets already applied and shows the same payment; one reminder update. |
| SEQ-30 | The decision write fails once after Record, then the app restarts | Before the retry, no paid state shows without its evidence; after it, one payment with a receipt the user can open and a working Undo. |
| SEQ-31 | Reminder delivery fails after a payment commits, and the user taps Undo before delivery resumes | The payment stays recorded until Undo. Afterwards the device's scheduled notification is the reminder at Undo's revision and the bill reads $75.00 due; the test reads both. |
| SEQ-32 | The only valid receipt sits on Gmail's page two; the run stops after page one, and the app restarts with no new mail | The next run resumes from the saved token and reaches the receipt: exactly one payment. Until then the check reads incomplete, and nothing that needs a completed check happens. |
| SEQ-33 | Gmail's search hides a new receipt through two runs, then shows it, with no further mailbox change | Searches keep running past the new mail for 15 minutes, so a later run finds the receipt; no absence-based decision uses coverage from before then. |
| SEQ-34 | A new binding is added while nothing new has arrived in the mailbox | Its sender is searched over its window anyway; the "nothing changed" shortcut waits until it is covered. |
| SEQ-35 | A receipt and a return for the same attempt share an effective date, and the receipt is processed last | The attempt stays returned; the late receipt neither brings it back nor creates a second payment. |
| SEQ-36 | A manual entry from a widget, or later one synced from another device, lands between an email decision's revision check and its commit | The bill's write queue orders them: the decision recomputes against the new revision, and the bill ends with one payment. |
| SEQ-37 | The user answers "Yes, I paid" on an email card and the app stops right after the decision commits; separately, BillTap refuses the manual payment | On restart the pending payment is recorded once, with the same operation ID, and until then the card reads "Saving your payment". When BillTap refuses it, the card says why and stays actionable; nothing is recorded twice. |
| SEQ-38 | A background check decides Auto for a receipt; before it commits, the user taps "Stop checking email for this bill", a Disconnect starts, or a new freshness stamp turns Auto off | The commit is refused and the claim decided again: nothing recorded on the paused bill, nothing after Disconnect, and Ask under the new stamp. |
| SEQ-39 | An accepted $89.99 payment on Oct 1, confirmation C-1, is returned Oct 8. Then three late receipts: C-1 dated Oct 1; no confirmation number, dated Oct 3; C-1 dated Oct 12 | The first two are kept as evidence and the payment stays failed. The third asks whether it is a new payment. The failed payment is never restored. |
| SEQ-40 | One verified email says the Oct 1 $89.99 payment, C-1, was returned on Oct 6, and a new $89.99 payment, C-2, was received Oct 7 | The return is decided first and reopens October; the receipt then pays it. One commit; October ends paid, with the Oct 1 payment failed. |

## Measuring accuracy

A correction rate shows what got noticed, not what was right, so accuracy is measured directly.

- **Held-out set.** Labelled emails and decisions that are never used to write or tune templates. Only mature cycles count: ones whose watch period has ended.
- **An independent case.** At most 3 cycles per template and mailbox, and no template supplies more than 5% of the set. That forces at least 20 templates and about 200 template-and-mailbox pairs into 598 cases. Only real receipts count toward the 598.
- **Template qualification.** A directory template earns Auto eligibility on real emails from at least 2 mailboxes and 2 cycles, covering each layout the biller sends: one-time and autopay, full and partial. It needs signed fields present, a reliable account identity, unambiguous payment wording and correct amounts. A template seen in one mailbox qualifies for staff Auto only. Until then its biller is Ask-only. Qualification names the emails it was earned on, the date and the template's content digest, and a change to the template's content must earn it again. Each qualification shows the wordings and layouts that tell this template's completed payment from its scheduled notice and from a summary of an earlier payment, with the outcome of each. A template change is reported case by case, with the old and new role, amount, meaning, owner, outcome and reminder effect, so a scheduled notice turning into a payment shows even when the number of Auto decisions doesn't change.
- **Negative set.** Each template ships look-alikes that must yield no paid amount: its statement, scheduled notice, summary of an earlier payment, failure notice, credit, marketing email and a receipt for another account. This is a separate gate that allows zero Auto decisions.
- **Mutation set.** Generated variants of each real receipt: the paid line dropped, the paid and balance labels swapped, a second amount added, the currency marker changed, columns reordered, the amount hidden, the plain-text part altered. A mutation may turn Auto into Ask or Ignore, but never into Auto with a different amount, bill or cycle. This is a separate gate, and it needs no labelling. It has two families. Meaning mutations are re-signed with the test keys and must verify before they are judged, so a safe result shows the meaning was caught, not that the signature broke. Wire tampering keeps the original signature and must fail verification.
- **Spot checks.** Staff sample Auto and assumed decisions and check them against the biller's own records.
- **The bar.** 598 independent, correctly labelled decisions with zero errors put the error rate below 0.5% with 95% confidence (1 − 0.05^(1/n) < 0.005). That bound holds under the binomial model for the population the cases sample; it says nothing about wrong holds, statement settlements or non-receipts read as receipts, which the negative set and the separate rates below cover.

| Ceiling at 95% confidence | Cases with zero errors | Ten-bill household at the ceiling |
| --- | --- | --- |
| 0.5% | 598 | One wrong close in about 20 months |
| 0.2% | 1,497 | One in about 50 months |
| 0.1% | 2,995 | One in about 100 months |

The external beta accepts the 0.5% ceiling. The watcher catches some errors, when a correcting email arrives in time and can be read, but it doesn't bound their harm. Under these case rules, staff mailboxes can't supply 2,995 cases, so a tighter ceiling needs counts from external users and is revisited with option B (see Data, privacy and compliance).

**What each result supports**

| Evidence | What it supports |
| --- | --- |
| Held-out set | The errors observed in that set, and the bound above for the population it samples |
| Negative and mutation sets | That the specified safety properties hold |
| Template qualification | Auto eligibility for the reviewed template and layouts |
| Staff spot checks and live samples | Error estimates for a stated population and sampling method |
| Separate rates | Wrong closes, wrong holds and wrong statement settlements, each counted on its own |

## Ladder, must-not cases and acceptance

**Scenario ladder**

Each step adds one change to the step before it. At every step the test reads back the balance, payment history, the sender's Auto permission and the scheduled reminder on the device, not only the outcome.

1. Connect Gmail; no bills bound → no checks run, nothing surfaces.
2. Add a directory bill with one sender → automatic association, no status change.
3. Add a bill whose sender shows two suffixes → candidate sheet, never automatic.
4. First payment on an Auto-eligible template, exact match, verified, amount equals expected → Auto with receipt.
5. First payment on a user-captured biller → Ask, never Auto.
6. Next cycle's verified confirmation → Auto; the reminder is replaced by the passive receipt.
7. Biller sends "payment returned" 3 days later → Reopen, reminder restored, counted as a payment reversal.
8. Autopay cycle with the phone offline through settlement → the backup Ask fires when settlement ends; nothing is assumed.
9. A verified "payment returned" notice lands in spam → Reopen.
10. Phone offline until the history cursor expires → the combined search recovers the missed receipt.
11. User taps Undo → demoted to Ask for 2 cycles.
12. Biller redesigns its template → Ask, then recapture prompt.
13. Biller changes domain → `binding_broken`, re-ask, rebind.
14. An Ask card from before the domain change is tapped after the rebind → nothing recorded; the new sender's permission, label and confirmations are unchanged.

**Must-not cases**

| ID | Must not |
| --- | --- |
| MN-01 | A failed, scheduled, past-due, cancelled or credit email never closes a bill. A statement never closes a bill as paid; it can close a cycle only as nothing due or settled per statement, from an explicit $0.00 on a qualifying locator. |
| MN-02 | An email without a verified signature never closes a bill, changes a payment or holds a reminder. |
| MN-03 | A failed, returned, past-due or cancellation claim is never skipped as a duplicate, even when it shares a receipt's confirmation number. |
| MN-04 | A late failure notice for one payment never reopens a bill that another payment covers. |
| MN-05 | A scheduled payment smaller than the amount due never holds the reminder. |
| MN-06 | Autopay is never assumed paid unless the user turned the setting on, and never without a completed check covering settlement. |
| MN-07 | Unverified mail in spam never changes anything. |
| MN-08 | An unverified email never gets a link, and its wording never names the biller as the sender, including on a payment the user recorded from it. |
| MN-09 | A receipt whose footer mentions returned payments or late fees is never classified failed or past due. |
| MN-10 | "We could not process your payment" and "Your May payment was declined" are never masked. |
| MN-11 | "No payment received" is never read as a receipt. |
| MN-12 | Hidden text never counts toward role or amount. |
| MN-13 | A credit or refund never changes a bill by itself. |
| MN-14 | An amount in another currency (CAD $89.99, C$89.99) is never read as dollars. |
| MN-15 | A payment for an earlier open cycle never closes a later one by Auto. |
| MN-16 | Two emails about the same payment never count as two payments, and a duplicate "posted" email never closes the next cycle. |
| MN-17 | Two bindings on one sender without distinct suffixes never close by Auto or hold a reminder. |
| MN-18 | A generically extracted amount never reaches Auto. |
| MN-19 | A first payment on a user-captured binding, or on a template that hasn't qualified, never reaches Auto. |
| MN-20 | A message with a duplicated From, Sender, To, Subject, Date, Content-Type, Content-Transfer-Encoding or MIME-Version header never verifies. |
| MN-21 | A signature from a shared email-provider domain never aligns. |
| MN-22 | `Authentication-Results` and ARC headers never change a verdict. |
| MN-23 | `payment_confirmed`, `payment_assumed` and `payment_scheduled` never surface as alerts. |
| MN-24 | A broken signature never outweighs a valid aligned one. |
| MN-25 | Closing a cycle never leaves a hold or backup reminder behind on it. |
| MN-26 | Sync never carries which bills use email checking. |
| MN-27 | A due amount, balance or scheduled amount never becomes a paid amount, and a due or scheduled date never becomes a payment date. |
| MN-28 | A fee or policy sentence, or a failure word right before "payment," never makes a receipt a failure. |
| MN-29 | A directory update that leaves a template's content unchanged never changes its Auto eligibility. |
| MN-30 | A downloaded rules file never carries a pattern or code. |
| MN-31 | An out-of-date card or notification action never changes a payment. |
| MN-32 | BillTap's own refreshes and edits never change a settled amount or this feature's cycle fields. |
| MN-33 | A second payment on a cycle that already has one never closes it by Auto. |
| MN-34 | A statement never marks a payment failed. |
| MN-35 | A miss is never counted without a completed check. |
| MN-36 | A high-priority alert never waits behind a blocked bill update. |
| MN-37 | A result or error from an older connection never changes the current one. |
| MN-38 | An email fetched again after reconnecting never pays twice, and an undone one never pays. |
| MN-39 | A read never writes. |
| MN-40 | A statement amount from generic extraction never sets an expected amount or closes a cycle. |
| MN-41 | A user-captured binding's wording never names the biller as the sender. |
| MN-42 | A binding on probation never raises a high-priority alert. |
| MN-43 | Email evidence never changes a synced record. |
| MN-44 | A stale freshness stamp never demotes a binding and never leaves Auto on. |
| MN-45 | A signature mismatch on a receipt is never silent. |
| MN-46 | A key retry never blocks a completed check for more than 72 hours. |
| MN-47 | A wrong phone clock never ends a settlement or a hold early. |
| MN-48 | A receipt never displaces a reminder or a backup. |
| MN-49 | A scheduled payment, or an earlier payment mentioned in a summary, never becomes a received payment. |
| MN-50 | A claim never has more than one owner; a bill its suffix rules out never holds, allocates or assumes anything from it, and an unresolved owner never becomes an assumed payment because time passed. |
| MN-51 | An earlier sender's confirmations, labels or statement history never count for its replacement, and a card from an earlier binding revision never records money or teaches a rule. |
| MN-52 | A user decision never records money twice, whichever surfaces submit it. |
| MN-53 | A payment is never visible without its committed decision and evidence, and an email is never marked processed without its decision. |
| MN-54 | An Auto close never leaves its cycle showing an amount due. |
| MN-55 | An older rules file, bundled or downloaded, never loads after a newer one is installed. |
| MN-56 | After Disconnect, no explanation, read-log entry or retained record names the sender or the message. |
| MN-57 | A claim that identifies an existing payment never creates a new one, and never changes a cycle other than that payment's. |
| MN-58 | A funding-card, unknown or conflicting suffix never rules a bill out. |
| MN-59 | No automatic action uses a signer, label or template that its final owner's binding revision doesn't accept. |
| MN-60 | A coverage gap never supports an absence-based decision: assumed autopay, "we didn't see" wording or a counted miss. |
| MN-61 | A variable-bill receipt in the usual range never closes its cycle unless the user turned the usual-range setting on. |
| MN-62 | A statement's balance is never reduced again by payments it already reflects. |
| MN-63 | An older Disconnect never revokes or clears a newer connection. |
| MN-64 | An older or conflicting freshness stamp never replaces the newest accepted one. |
| MN-65 | A "Yes, I paid" from an email card is never lost, and never recorded twice. |
| MN-66 | A payment from email never changes BillTap's own debt records, and never lowers a debt balance that already includes it. |
| MN-67 | A failed or cancelled payment is never counted as paid again because a later email describes it. |
| MN-68 | A new payment from a bound sender is never left without an owner because its cycle's window hasn't opened. |
| MN-69 | A decision is never committed after the email store changed under it: a sender change, a pause, a setting change, a user action, or a new connection generation, freshness stamp or directory version. |
| MN-70 | Delete email data never closes a cycle that was open, and never keeps an email amount or date. |
| MN-71 | A message with a duplicated singleton header never reaches Review or changes a bill. |
| MN-72 | During binding setup, no email body is read from a sender the user hasn't picked, unless the directory lists it for that bill's biller. |
| MN-73 | A grant without email access never creates an account, and canceling it never revokes a connection that already exists. |

**Acceptance criteria**

- [ ] The detection module makes network requests only to the Gmail API, Google's OAuth token endpoint (`oauth2.googleapis.com`, for token refresh and revoke), the directory CDN and `dns.google`, verified by traffic inspection.
- [ ] Outside binding setup, no headers or bodies are fetched for messages outside the bound senders' search results; during setup, no body is fetched from a sender the user hasn't picked unless the directory lists it for that bill's biller.
- [ ] Every built-in pattern runs in linear time on adversarial inputs, and the directory file carries literal text only.
- [ ] The verifier's signature check passes on the example messages in RFC 8463, and every generated test email also verifies under an independent DKIM implementation.
- [ ] Contract tests against real staff Gmail accounts and real DNS pass before each release.
- [ ] The eleven checks after every step hold across the scenario catalog and the generated inputs.
- [ ] The build fails if the detection module links any ML or language-model framework.
- [ ] The QA virtual inbox is absent from release builds.
- [ ] Zero incorrect Auto decisions on at least 598 independent held-out cases, and every Auto-eligible template has passed qualification.
- [ ] Binding takes no tap for an unambiguous directory match and one tap when a candidate exists.
- [ ] A reminder never fires for a bill closed by a check that ran before the reminder's time.
- [ ] Every hold moves its reminder to the backup time in the same replace that starts it.
- [ ] Applying the same decision twice, two Record taps from different surfaces, or a Record tap racing a background run, changes the bill once.
- [ ] A background run on a locked phone gets fresh Gmail access without showing anything, or goes to needs-reauth without retrying when it can't, and can open the email store, its SQLite side files and the cached directory file, on both iOS and Android.
- [ ] The email store, and figures computed from it, are absent from cloud sync payloads and device backups.
- [ ] Disconnect revokes access, including the cached grant on Android, and deletes the email store in the same session; Delete email data also deletes email-sourced payments and their allocations, marks closed cycles closed with details removed, keeps open cycles open with their reminders, and keeps reopened cycles open with only the user's payments to check; a Disconnect interrupted at any step finishes on the next launch.
- [ ] No email content, extracted field or biller identity appears in logs, crash reports or analytics, and external builds send no outcome counts until Google approves.
- [ ] Every card and notification action carries a decision ID and revision, and acting on a stale one changes nothing.
- [ ] A status read writes nothing, a run with no new mail never rewrites payment history, and write, memory and time budgets come from measurements on the smallest supported phone.
- [ ] The catalog file gives every active scenario and must-not ID a test, and the build fails otherwise.
- [ ] Every active scenario passes against the fakes before its switch-on stage, and on real mail and devices by its phase.
- [ ] Release builds carry no test signing keys, checked at build time.
- [ ] The canary scan finds no sentinel in sync payloads, the backup, logs, analytics or crash reports.
- [ ] A clean checkout builds the exact parser and rules the tests use and reproduces the scenario report.

## Sources

- [RFC 8463](https://datatracker.ietf.org/doc/html/rfc8463): Ed25519 for DKIM signs the SHA-256 hash of the header data; includes example signed messages.
- [Gmail API: Searching for messages](https://developers.google.com/gmail/api/guides/filtering): search behavior the Gmail fake must match.
