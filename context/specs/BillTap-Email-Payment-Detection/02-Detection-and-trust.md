# BillTap — Email Payment Detection: Detection and trust

Nov 26, 2026 · @Ben

The phone finds a bound sender's email, proves it came from that sender, and reads its role and amount with fixed rules, never AI. This doc owns the engine, bindings, the biller directory, sync, signature verification, role rules and extraction. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Architecture

Everything runs inside the BillTap app on the phone, with three outside connections: the user's mailbox at Google, Google Public DNS for billers' public signing keys, and a one-way download of the biller rules file and its daily freshness stamp. No BillTap server receives anything. The architecture diagram is in the Overview.

| Component | Responsibility |
| --- | --- |
| Mail connector | OAuth sign-in, token refresh, mailbox history check, combined bound-sender search, size-checked header fetches batched per page, one streamed raw download per message, send-as alias list |
| Biller directory | Bundled and downloaded rules: aliases, sender and signing domains, processors, subject patterns, extraction templates, the Public Suffix List and the US banking holiday calendar, plus a daily signed freshness stamp |
| Signature verifier | On-device DKIM verification (RSA and Ed25519), the only source of verdicts; keys from the cache, then Google Public DNS |
| Binding store | Bindings, captured labels, learned positions and the autopay flag |
| Scheduler | Runs queued work and deadlines, then the pipeline, on app open, in background refresh, in a nightly run and on the iOS wake-up push; tracks check windows, watch periods, holds and settlement |
| Detection pipeline | Sync, dedupe, header check, verify, parse, classify, extract, decide |
| Evidence ledger | Observations, claims and decisions, with verdict classes, reason codes, rule IDs and decision inputs; no email bodies |

**Engine requirements**

- One platform-neutral rules engine, with thin iOS and Android shells for networking, storage and scheduling.
- No I/O inside the engine. Gmail, DNS, storage, the clock and the holiday calendar sit behind replaceable interfaces, so tests and replay can supply them.
- Deterministic: the same inputs and stored verdicts give the same outcome on every platform. Record IDs and timestamps come from injected sources, so a replay produces identical records.
- Linear-time matching only, with no lookarounds or backreferences.
- Stays within the peak-memory limit in Contracts and ownership.
- Fixtures, rules and verifier test vectors are shared across platforms.

## Bindings and the biller directory

A binding links one BillTap bill to the email sender that proves its payments. It is made automatically for clear directory matches or by one tap, and every later search is exact.

**Binding kinds**

- **Biller binding.** The sender is the biller itself (`xfinity.com`): statements, "payment received," autopay notices, failures. Phase 1.
- **Processor binding.** The sender is a payment platform that emails on behalf of many billers, common for utilities and city services. The binding stores the processor's domain plus the biller name, as it appears in the processor's emails, and the account suffix that must appear in the email. That captured name is kept apart from the bill's title, so renaming the bill never breaks the search. Phase 1.
- **Payer binding.** The sender is whoever paid: a bank's bill pay, a card, PayPal. It stores the sender plus the payee name. Phase 2.

Processor and payer bindings are shared-sender bindings. When an email lacks the biller or payee name, or the suffix when one was captured, it goes to Ask.

**What a binding captures**

- Account, and sender domain (for example `xfinity.com`), matched on the From address and its subdomains, never the display name.
- Accepted signing domains (d= values), from the directory or the first recorded email. Shared email-provider domains (SendGrid, Amazon SES and similar) are never accepted.
- Subject patterns for each message role, taken from emails the user recorded or from the directory template.
- An ignore list of subject patterns for the sender's marketing mail, so those bodies are never fetched.
- Amount locator: the label found next to the amount in the recorded email, such as "Payment amount:".
- Learned position: when no label sits next to the amount, the amount's place in the layout, confirmed across two recorded cycles.
- Biller account suffix when present ("account ending in 4821"), to separate two bills from the same biller; a card or bank-account suffix is never captured.
- An autopay flag, set when the user records a cycle that autopay paid.

**What binding setup reads.** The search for a bill's senders reads only the sender, subject and date of the emails it finds. It opens a body only from senders the directory lists for that bill's biller, to see which account suffixes and payee names appear, and any other sender's emails only after the user picks that sender. Nothing read for the choice is kept, except emails from the sender that ends up bound, which are then processed like any other.

**Sender changes.** Moving a bill to a new sender, from re-ask or a repair, keeps the bill, its history and its earlier decisions, but starts a new revision of the binding. Signing domains, subject patterns, the amount locator, the statement label, the account suffix, the Auto basis, the payments recorded from its emails, statement history and probation all belong to the revision that earned them, so an earlier sender's confirmations never promote its replacement. A user-captured replacement starts its own probation and asks on its first receipt; a replacement on a qualified directory template can close its first receipt by Auto. Cards and actions from an earlier revision expire (see Decisions and scheduling). The earlier sender is still read for corrections to payments recorded under its revision, until their watch periods end, but it can't create payments.

**Biller directory**

A curated, rules-only file that ships with the app. At launch it covers the top 30 US billers (telecom, utilities, insurance, streaming, credit cards and loans) and the payment processors most used by US utilities. One processor template covers every biller that uses it. The same signed file carries the Public Suffix List and the US banking holiday calendar. The engine also computes the Federal Reserve holidays from their fixed rules, so the calendar stays right across a year boundary even when the phone misses directory updates; the directory file only adds or corrects closures.

| Field | Example |
| --- | --- |
| Canonical name | Xfinity |
| Aliases | Comcast, Comcast Xfinity, Xfinity Internet |
| Sender domains | xfinity.com, comcast.net |
| Signing domains (d=) | xfinity.com, comcast.net |
| Subject phrases by role | received: "Thank you for your payment" |
| Amount and date templates | Labels and table locators, each naming its field and meaning (amount paid, amount due or balance; payment, scheduled, statement or due date) |
| Structured data | Whether this biller's emails carry schema.org payment data, confirmed in the corpus (Phase 2) |
| Keyword overrides | Biller-specific wording for scheduled, failed, past due or credit |

The example values illustrate the format; real entries are verified against live emails before release. Each template also carries an Auto-eligibility flag, set only after it passes template qualification (see Testing and scenarios); until then its biller is Ask-only. A template marked qualified must name the reviewed emails it qualified on and a qualification date no later than the file's issue date, or the whole file is rejected.

**Directory updates**

- Signed, versioned file served from a BillTap CDN, so templates can be fixed without an app release.
- The app always downloads the whole file, never a per-biller lookup. The request reveals nothing about which bills the user has.
- A file that fails its signature check is discarded; the last good version stays active. A file whose version is older than the active one is rejected, so an old file can't bring back a removed template. So is a file with the active version number but different content.
- A file is also rejected whole when any phrase it lists for the received role contains a scheduled, failed, past-due or cancellation keyword, from the built-in lists or the file's own overrides, so no template can make "Your payment has been scheduled" read as a receipt. So is a file that lists a sender domain with no signing domain aligned with it, such as comcast.net with only xfinity.com, because mail from that sender could never verify.
- Installing writes the verified file and its details in full before reporting it active, and startup loads the newest complete installed file. The file bundled with the app passes the same version check, so it never replaces a newer installed one, and an install interrupted at any point leaves the previous complete version active. A freshness stamp counts only for the digest of the file actually loaded.
- The file is literal data only: phrases, labels, table locators, domains, the suffix list and holidays. It never carries patterns or code, so a bad or compromised update can change what BillTap looks for but never how it runs. Amount, date, suffix and confirmation-number rules live in the app.
- The file never expires as a whole; templates stay in force until a newer file changes or removes them. The freshness stamp below says whether it is still current.
- Template health is measured from staff inboxes. The on-device `template_miss` count is sent only if Google allows count telemetry (see Data, privacy and compliance).

**Template changes.** Each template carries a digest of its content, and each binding records the template and digest its Auto rests on, refreshed by every Auto or recorded payment. A new file that leaves a template's digest unchanged, such as a holiday, suffix-list or key update, changes nothing for its bindings. A changed template is Auto-eligible only when its qualification names the new digest. When the change touches the locator for an amount or a date, each binding's next receipt also goes to Ask once, and recording it restores Auto.

**Freshness stamp**

A small signed stamp, issued daily, says the installed file is still current. Auto needs a recent stamp; nothing else does.

- The phone fetches the stamp on each nightly run and app open, at most once in 24 hours, and fetches the file only when the stamp names a new digest. The stamp carries the active version, the file digest, its issue time, whether Auto is on, the minimum app version, and a sequence number that rises with every stamp.
- Outcomes that rest on a directory template need a stamp issued within the last 14 days, by anchored time (see Contracts and ownership). The effect on each outcome is in Decisions and scheduling. User-captured bindings don't depend on the stamp.
- A new stamp with the same digest changes nothing for bindings, so a stamp can't cause a mass demotion.
- **No rollback.** The phone saves the highest sequence it has accepted and rejects an older stamp, or one with the same sequence and different content, so a replayed Auto-on stamp can't lift a shutdown; only a newer stamp can.
- **Two switches.** To stop one template, publish a file with its eligibility removed; online phones pick it up within a day. To stop all of them, publish a stamp with Auto off; offline phones stop on their own at 14 days.

| Signing role | Where the key lives | Signs | Replaced by |
| --- | --- | --- | --- |
| Root | Offline, split two-of-three across hardware tokens; its public half ships in the app | The other two keys | An app release |
| Rules | Offline; two people sign each file | Each directory file | A root-signed key list |
| Freshness | Online, automated | The daily stamp | A root-signed key list |

The freshness key can say a file is current or switch Auto off; it can't change a rule. Every published file digest goes in a public append-only log, so anyone can check what shipped. If a key is compromised, BillTap publishes a stamp with Auto off, then ships a release with new keys. Test builds carry their own test keys for all three roles so every Auto path can be exercised against fakes; release builds trust only the production root, checked at build time.

**Rule capture**

When a user records an email, BillTap saves which sender, subject pattern and amount label worked. That is a saved rule, not a trained model. Captured rules cover billers the directory does not know, and re-confirming after a redesign repairs a rule locally. From 1c, statements get the same treatment with no extra tap: when the user records a payment, BillTap looks for a verified statement from the same sender in that cycle's window, and if it shows exactly one labelled amount equal to the recorded amount, saves that label as a candidate. A second cycle with a different amount confirms it; until then, that binding's statements only open windows. Rules are learned only from an email the user records as a payment. Picking an email in the sender sheet or from "Show emails" captures only what recognizes the sender (its domain, signing domains and subject patterns) and records no payment. A "Yes, paid" answer to a re-ask is a manual mark. Neither captures an amount label, counts as a recorded payment toward Auto, or ends probation.

## Sync and pipeline

Each check runs eight deterministic stages. Because there is no AI, the whole pipeline is cheap enough to run in the background on every supported phone.

1. **Sync.** Ask Gmail whether anything changed since the last completed check (`users.history.list` from the account's history cursor, every page, asking only for added messages and label removals). The phone reads the records itself: only a message added, other than a draft or mail the user sent that didn't reach their inbox, or a message leaving spam or trash counts. Marking mail read, archiving, starring and other label changes don't. If nothing counts, no search is owed, and every bound sender is covered up to the last cutoff, acquisition ends there; queued work still runs (see Decisions and scheduling). Otherwise run one combined search over the bound senders' domains, from 5 minutes before the last completed check's cutoff to this run's cutoff, at most 90 days back, and list matching message IDs only; the overlap costs nothing, because processed messages are skipped. Gmail's search dates use a message's original arrival time, so when the history check shows mail leaving spam or trash, the search reaches back 45 days, the signature age limit, or to the oldest open cycle's window if that is older, still at most 90 days. Gmail's search index can lag the history check, so after a run sees a message that counts, later runs keep searching from 15 minutes before that point until a completed search has run at least 15 minutes past it, even if nothing else arrives. Contract tests measure the real lag on staff accounts. Check windows don't limit this search; they decide later which cycle a payment belongs to. Processor domains join the combined search like any other sender: the captured biller name and suffix are checked after parsing, not in the query, so a notice that leaves them out is still read. Mail the processor sends about the user's other billers is read on the phone, listed in "What BillTap read" and ignored.
2. **Dedupe.** Skip any message already processed at its current location; a message that moved from spam to the inbox is processed again. A copy of an earlier email (same body hash, plus the same Message-ID or the same verified signature) reuses that email's result and never applies its effects twice. A shared confirmation number or amount is payment correlation, decided later (see Decisions and scheduling), never deduplication.
3. **Header check.** Fetch headers only (`format=metadata`) for IDs the search returned, batched into one request per page. Skip any message with more than one top-level From header. Parse the From address and require its domain to match a binding; Gmail's `from:` search also matches display names, so the search alone proves nothing. Skip subjects on the binding's ignore list. Check the size estimate against the cap.
4. **Verify.** Fetch the raw message (`format=raw`) once, decoding it in pieces as it streams through the body hash and the MIME parser so no step holds the whole message, and verify its DKIM signature on the device; the same bytes feed the parser, and Gmail's separately parsed copy is never fetched. Only the signature verifier issues a verdict, stored with the observation.
5. **Parse.** Decode MIME and parse the HTML part as a document tree, keeping table structure. Remove hidden content (defined below), then styles, scripts and comments, then cut the footer. The `text/plain` part is a cross-check. Parsing stops at a fixed budget of decoded text, MIME parts and nesting depth (starting values in Contracts and ownership), and attachments and quoted replies are never read. An email over the budget gets no claims and is set aside as Ignore, reason over budget; the bill's reminder is unaffected.
6. **Classify role.** Assign each claim a role from the primary text: received, scheduled, failed, past due, cancelled, credit, statement or other.
7. **Extract.** Pull each claim's amount and effective date, each with its meaning, plus its account suffix and confirmation number; one email can carry several claims, such as a bundle covering two bills. Sources in order: the binding's label, the directory template, then generic rules. Phase 2 adds learned positions after the label and schema.org data after the template.
8. **Decide.** Tie each claim to a payment attempt and apply the outcome rules (in Decisions and scheduling), recording a decision with its inputs.

**Hidden content.** An element is hidden when it carries the hidden attribute, or when an inline style or a single-class rule in the email's own style block sets display:none, visibility:hidden, opacity:0, a zero height or width with overflow hidden, or a font size of 0. Hiding follows inheritance: a child that sets its own font size or visibility is visible again, as in common column layouts. Outlook-only blocks sit inside conditional comments and go with them. Hidden text never counts toward role or amount. Rules inside @media blocks are ignored when deciding what is hidden, so the desktop and mobile copies of a block both stay visible. Identical label and value pairs collapse into one; copies that disagree on a value are treated like disagreeing HTML and plain text: no Auto, no hold, Ask.

**Language.** BillTap reads English emails in v1. When an email's Content-Language header or its HTML lang attribute names another language and no template matches, the email is set aside as Ignore, reason unsupported language. Those cycles count as neither misses nor matches.

Outside binding setup, BillTap never fetches headers for messages outside the bound senders' search results. It doesn't read other mail's headers to cross-check Gmail's change list either; the search-lag allowance and the coverage rule below keep absence-based decisions safe within that limit. The history cursor advances only with a completed check, so no message is skipped.

**Completed check.** A run completes a check only when it fetched every page of the history check and of each required search, normal mail and spam where a watch or settlement period needs it, and left no deferred download or key retry for the senders it covers. A key retry blocks a completed check for at most 72 hours, or until the cycle's next reminder if that is sooner. After that the observation counts as covered with its key-unavailable verdict: a receipt goes to Ask with unverified wording, and the check may complete. Later runs still retry while the signature is under 45 days old, and a late success creates a superseding decision. The check records the account, the senders and windows covered, the mailbox checkpoint, the cutoff time, and the binding and rules versions. The cutoff is set 60 seconds before acquisition starts, by anchored time (see Contracts and ownership), to allow for Gmail's search-index lag, so a run that starts before a deadline and ends after it covers mail only up to that point. Anything that needs a completed check, such as assumed autopay or "no confirmation found", uses this record, never a last-sync time.

**Coverage.** A completed check means every message was accounted for, not that every message was read. A message from a bound sender that was set aside or is still deferred, inside a watch or settlement window, leaves a coverage gap for that sender and window, recorded with the check. Decisions that rest on something not arriving need coverage with no gap that ends at least 15 minutes before the run's last search: assumed autopay, "we didn't see" wording, and a counted miss. Other senders and windows are unaffected, and the backup Ask still fires. Coverage is kept per binding revision, so a new or changed binding is searched over its window even when nothing new has arrived.

**Example query**

```text
from:(xfinity.com OR {domain2} OR {domain3}) after:{lastCheckCutoffEpochSeconds} before:{runCutoffEpochSeconds}
```

Bound domains are grouped up to 15 per query. There is no subject filter, because failure and autopay notices often have subjects like "Action needed on your account." The Gmail API reads `after:` and `before:` dates as midnight Pacific time, so BillTap always passes epoch seconds.

**Spam and trash**

Gmail's search skips spam and trash by default. During watch periods and autopay settlement, the same search also runs with `in:spam`. A message from spam counts only as a verified failure, return, past-due or cancellation notice. Anything else from spam, and everything in trash, is ignored. A message the user moves from spam or trash to the inbox shows up in the history check and is evaluated as inbox mail, with the search reaching back as Sync describes.

**Size caps**

Raw downloads are capped by connection: 2.5 MB on cellular in the background, 10 MB otherwise. A larger message is recorded as deferred and retried on Wi‑Fi or in the foreground. If it is still deferred when the reminder is due, the bill goes to Ask. A message that can never be processed is set aside so it never blocks the mail behind it: one over 10 MB, one Gmail reports gone, or one whose download fails 3 times on Wi‑Fi or in the foreground. It gets outcome Ignore with its reason, and it doesn't stop a check from completing. Inside a watch or settlement window it leaves a coverage gap (see Completed check).

## Signature verification

`Authentication-Results` and ARC headers are never trusted; they are unsigned text that a sender can insert. The phone verifies DKIM itself:

- **Header gate.** A message with more than one top-level From, Sender, To, Subject, Date, Content-Type, Content-Transfer-Encoding or MIME-Version header fails verification, so an extra header can't change what the user sees or how the body is decoded. Headers inside MIME parts don't count, and a signature that lists a header name more often than it appears (oversigning) is fine.
- **Alignment.** The signing domain (d=) shares the From address's organizational domain, computed with the Public Suffix List. Every aligned signature that verified is kept. Whether a signer is accepted is decided for the binding revision that finally owns the claim: its accepted signing domains must include the d= of at least one of them. Shared email-provider domains never align.
- **Signed headers.** The signature covers From, To, Subject, Date and Content-Type, in the order its h= tag lists them. A top-level Content-Transfer-Encoding of quoted-printable or base64 must be signed too, because it changes how the signed bytes are decoded.
- **Recipient.** The signed To is in the account's recipient set: the profile address; for gmail.com and googlemail.com, its lowercase form without dots or +tag; for the profile's own Google Workspace domain, lowercase without +tag; and verified send-as aliases exactly as Gmail lists them, with no normalization, since other providers' addressing rules differ. Mail forwarded from an address the user hasn't verified in Gmail does not qualify.
- **Age.** The t= tag if present, otherwise the signed Date, within 45 days. A signature whose x= expiry had already passed when BillTap first verified it doesn't qualify.
- **Body length.** Any signature with an l= tag does not qualify.
- **Algorithms.** `rsa-sha256` with keys of 1024 to 4096 bits, or `ed25519-sha256`. `ed25519-sha256` signs the SHA-256 hash of the canonicalized header data, not the data itself (RFC 8463). `rsa-sha1` and shorter keys do not qualify. The body hash is checked before any key lookup. Signatures are judged one by one: unaligned ones are ignored, and the best result among aligned ones counts, in this order: verified, key unavailable, not qualifying, key retired, failed. With no aligned signature, the message is unsigned. A broken signature never outweighs a valid aligned one, as RFC 6376 directs; the header gate still fails the whole message.
- **Key source.** A cache keyed by (d, s) that honors DNS TTL, capped at 24 hours; then an RFC 8484 DNS-over-HTTPS query to Google Public DNS, with EDNS padding and no client subnet. There are no pinned keys. Retirement is recorded per key: domain, selector and key bytes. A negative DNS answer is cached for its TTL, at most 24 hours, and a later live answer for the same selector, with the same key or a new one, is used normally. Trust in a revoked key lasts at most the 24-hour cache. When dns.google fails on three days running while Gmail works, BillTap says so once and asks the user to confirm payments until it can check. Pinned keys come back only if staff data show key-unavailable verdicts on more than 2% of verifications, and then need a named owner, an automated check of each key from two networks, and a publish at least every 14 days.
- **Verify once.** The verdict is computed when the email is first processed and stored with its verification time, verifier version, the signing domain and selector of every aligned signature that verified, key source and reason codes. Old emails are never re-verified against today's DNS; replay uses the stored verdict. No other component, command or user action can supply a verdict.

**One interpretation.** Every field used for an automatic action comes from one unambiguous, authenticated reading of the message: the parser reads exactly the top-level header occurrences the verifier checked. When the HTML and plain-text parts both give a role or an amount and they conflict, or the plain-text part lists amounts that leave out the HTML amount, the email can't reach Auto or hold a reminder; it goes to Ask. A boilerplate or empty plain-text part, such as "View this email in a browser," isn't a disagreement.

| Verdict class | Meaning | Close a bill or hold a reminder | Ask | Warn (Review) |
| --- | --- | --- | --- | --- |
| verified | Qualifying signature passed | Yes | Yes | Yes, naming the biller |
| not\_qualifying | Signature valid, but a policy rule failed: recipient, age, l= present, algorithm, key size or signed headers | No | Yes | Yes, with unverified wording |
| unsigned | No aligned signature | No | Yes | Yes, with unverified wording |
| key\_unavailable | DNS timeout or SERVFAIL | Not yet; retried next run | If still unavailable when the reminder is due, or after 72 hours | Yes, with unverified wording |
| key\_retired | No key record, or an empty p= | No | Yes | Yes, with unverified wording |
| failed | Body hash or signature mismatch, or a duplicated From, Sender, To, Subject, Date, Content-Type, Content-Transfer-Encoding or MIME-Version header | No | For a body-hash or signature mismatch, yes, as for unsigned; for a duplicated header, no, logged and ignored | For a body-hash or signature mismatch, yes, with unverified wording; for a duplicated header, no, logged and ignored |

A retired key shows in the log as "signing key retired," not as a failed signature, and raises no security alert. These six classes name every verification result in the read log, evidence records and tests. Reopening needs verified; the rule is in Decisions and scheduling. After two cycles in a row with a signature mismatch on one binding, the bill sheet says its emails aren't verifying on this phone. Staff builds report mismatches by verifier version, so a jump after a release flags a verifier bug.

## Role rules and extraction

**Role keywords**

| Role | Example phrases |
| --- | --- |
| Failed | payment failed, declined, returned, unsuccessful, couldn't process, could not process, reversed |
| Past due | past due, overdue, late fee charged, missed payment, final notice |
| Credit | refund issued, refund processed, refunded, statement credit, promotional credit, courtesy credit, dispute credit, billing adjustment |
| Scheduled | payment scheduled, autopay scheduled, is scheduled, has been scheduled, scheduled for, will be charged, upcoming payment |
| Cancelled | scheduled payment cancelled, autopay cancelled, payment canceled, autopay turned off |
| Received | payment received, thank you for your payment, payment processed, payment posted |
| Statement | your bill is ready, statement is available, amount due |

**Role rules**

- **Primary text.** Only the subject and the visible body above the footer count. The footer starts at the first block with an unsubscribe link, "manage preferences," privacy and terms links together, "this email was sent to," "do not reply," or a © notice.
- **Clauses.** Text is split into sentences, then into clauses at ; : — – and parentheses, and before ", but", ", so", ", please", ", however" and conditional triggers.
- **Conditional masking.** A trigger masks role phrases from the trigger to the end of its own clause, never in earlier clauses. Triggers: if, unless, in case, to avoid, in order to, provided that, subject to, should your, and may or might used as verbs. "Could" is not a trigger, and "May" before a date or the word "payment" is the month.
- **Failure words as modifiers.** A failure word right before "payment," "payments" or "check," as in "returned payment," names a kind of payment, not what happened to this one, and doesn't count. A subject or heading that is only that phrase, such as "Returned payment", reports the event, so it counts.
- **Fee and policy sentences.** In a clause that names a fee, failed and past-due phrases are masked unless the clause says the fee was charged or assessed. "Returned payments are subject to a $29 fee" is policy text; "a $29 fee has been charged" is not.
- **Negation and zero.** No, not, never or without within 4 words before any role phrase masks it, so "No payment received" is not a receipt. A $0.00 amount masks a failed or past-due phrase too, judged before clauses are split: when it follows the phrase on the same line with at most three words and an optional colon between, as in "Past due amount: $0.00", or sits in the table cell paired with a label that contains the phrase, such as a "Past due balance" cell beside $0.00.
- **Credits.** A credit phrase makes the email a credit unless its subject is a payment receipt. Credits never change bill status.
- **Precedence.** Failed, past-due and cancellation phrases decide when they appear in the subject, or in the body within 200 characters of the extracted amount or in its table row or column. Otherwise the subject decides; if it is neutral, the role phrase nearest the extracted amount decides.
- **Completed payments only.** A received claim needs wording that a payment was completed, such as the received phrases in the table above. An email whose payment wording only says a payment is scheduled, will be charged or is upcoming is scheduled, never received, whatever phrase its subject matches; directory phrases follow the same rules as built-in ones. A receipt that also mentions a future payment stays received, and the future date belongs to that payment, never to this one.
- **Earlier payments.** In a clause that refers to an earlier payment or period (last month, last payment, previous payment, recent payments, payment history), received phrases are masked, so a summary of an earlier payment is never a receipt for an open cycle, and the bill keeps its reminder.
- **Statements.** A statement with a labeled past-due amount above $0.00 counts as past due for the previous cycle.
- **Other.** A message that matches no list is `other` and never changes bill status.

Worked examples (each is also a test fixture):

| Sentence | Role |
| --- | --- |
| Your automatic payment of $89.99 was declined; to avoid service interruption, please update your card if it has expired. | Failed |
| We could not process your payment of $89.99. | Failed |
| Your May payment of $89.99 was declined. | Failed |
| Thank you for your payment of $89.99. Past due amount: $0.00. A $29 fee may apply if your payment is returned. | Received |
| A promotional credit of $15.00 has been applied to your account ending in 4821. | Credit |
| Thank you for your payment of $89.99. A returned payment will incur a $29 fee. | Received |
| Thank you for your payment of $89.99. Returned payments are subject to a $29 fee. | Received |
| Your payment of $89.99 was returned, and a $29 fee has been charged. | Failed |
| Your payment was refunded. | Credit |
| Thank you for your payment of $89.99 on Nov 3. Your next payment is scheduled for Dec 18. | Received, paid Nov 3 |
| Your payment has been scheduled. Payment amount: $75.00. Your payment is scheduled for 10/05/2026. | Scheduled, for Oct 5; no paid amount |
| Your payment summary: Last month we received your payment of $89.99. | Other: no receipt for an open cycle |
| A heading that reads only "Returned payment", above "Payment amount: $89.99" | Failed |

**Extraction rules**

All matching runs in linear time, with no lookarounds or backreferences. Built-in patterns that need backtracking are rejected, and boundary rules run on the matched token instead; the directory carries literal text only.

| Field | Rule |
| --- | --- |
| Amount | `$`, an optional space, whole dollars in comma groups of three (1,250) or as up to 7 digits with no commas (1250), and optionally exactly two decimals. Rejected if a minus sign or digit comes right before it, or a digit, comma-digit or third decimal right after it, so a malformed group such as $12,34.00 is never read. Also rejected when letters come right before the dollar sign (C$, CA$, A$, MX$), or a currency code and a space do (CAD $89.99); US$ and USD are the exceptions. A currency code or name right after the amount ($89.99 CAD, $89.99 Canadian) rejects it the same way, except USD. A read amount is kept as whole US cents; one rejected for its currency is kept as unsupported currency, with no number, so no later step can compare it with the bill. |
| Date | A payment date is a date next to "payment date," "paid on" or "processed on"; else the email's Date header, marked as the sent date. A date next to "scheduled for," "next payment" or "due" is a scheduled or due date, never a payment date. |
| Suffix | "ending in," "ending," "acct" or "account," an optional #, "no." or "number," then masks (\*, x, •, -) and digits; the last four digits win. Each suffix gets a meaning from its locator or clause: biller account (a template's account locator, or "account" with no payment-method word in the clause), funding card or bank account (a card brand, card, debit, credit, checking, savings, bank, "paid with" or "payment method" in the clause), processor customer ID (only through a template locator that names it), or unknown. |
| Confirmation number | "confirmation" or "reference," then #, "number" or "no.," then 6 or more letters, digits or hyphens including at least one digit. |

- **Labels on tables.** A label resolves to the value in its own cell after it, the next cell to the right (skipping one spacer cell that is empty or holds only punctuation, such as a colon), or the cell below it when its row is a header row. Merged cells are expanded first: a cell spanning several columns or rows fills every grid position it covers. A table that would cover more than 10,000 grid positions yields no values. Outside tables, the value on the same line after the label, or alone on the next line. Generic labels: payment amount, amount paid, total paid.
- **Learned positions.** Phase 2. When a recorded email has no label next to the amount, BillTap saves the amount's position: its table axis, nearby header text and element path. The next recorded cycle with a different amount keeps only the position both share. If none or several survive, nothing is learned. A confirmed position counts like a captured label.
- **Structured data.** Phase 2. Payment data in schema.org form is read only for directory billers whose emails the corpus shows carry it, and only when the same amount also appears in the visible text. An invoice's `totalPaymentDue` can set the expected amount; it proves payment only when the data states the payment completed.

**Field meaning.** Every amount and date keeps its meaning from the label or locator that found it through parsing, the decision and the read log. An amount is paid, due, a statement balance, a minimum due, a balance, past due, scheduled or a credit; a date is a payment, scheduled, statement, due or sent date. A directory template names the meaning of each locator, and a learned position takes the meaning of the field the user confirmed. For a card bill, the expected amount is the one the user tracks, and "Paid minimum" compares against the minimum due. A received claim takes its amount only from a paid amount, so an email that shows only "Amount due" or "Remaining balance" yields no payment and leaves the reminder as it is. Each amount and date belongs to the event its wording describes. In "We received $75.00 for November. Your next payment is scheduled for December 18," $75.00 is paid and Dec 18 belongs to the scheduled payment. The sent date stands in for a payment date only once the email's event is known to be a completed payment. Identifiers keep a meaning too, and only a biller-account suffix can rule a bill out; a funding, unknown or conflicting suffix rules nothing out.

Generic extraction can only lead to Ask. Auto requires the amount to come from the final owner's label or learned position, a directory template, or enabled structured data. An email with several candidate amounts and none of these yields no amount. When a binding's captured label is missing, another label that happens to give the expected amount never takes its place: the email asks, and only the user's Record captures the new label. One email yields one payment claim; line-item layouts that yield one claim per line item arrive in Phase 2. A statement's own claim can come with a past-due claim for the previous cycle and, on an Auto-eligible template that names both locators, with a scheduled claim for this one, whose amount is its own labelled amount when present and otherwise the amount due. On any other layout, an autopay sentence in a statement yields a scheduled claim that can only end as a Notice.

## Sources

- [Gmail API usage limits](https://developers.google.com/gmail/api/reference/quota): `history.list` costs 2 quota units, `messages.list` 5.
- [Gmail API: Searching for messages](https://developers.google.com/gmail/api/guides/filtering): query dates are read as Pacific time; epoch seconds give exact bounds.
- [Gmail email sender guidelines](https://support.google.com/mail/answer/81126): all senders need SPF or DKIM; bulk senders need SPF, DKIM and DMARC.
- [RFC 8463](https://datatracker.ietf.org/doc/html/rfc8463): Ed25519 for DKIM signs the SHA-256 hash of the header data.
- RFC 6376 (DKIM signatures, including §8.15 on extra header fields), RFC 8301 (key sizes and rsa-sha1), RFC 8484 (DNS over HTTPS) and RFC 8467 (EDNS padding).
