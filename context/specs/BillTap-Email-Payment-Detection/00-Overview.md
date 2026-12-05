# BillTap — Email Payment Detection: Overview

Nov 26, 2026 · @Ben · Status: Draft v2.13 for founder review

BillTap confirms bill payments from the biller's own email, verified and read on the user's phone, so marking bills paid becomes optional. This Overview is the big picture. Each detailed doc owns its rules; the Overview summarizes and links, and never restates them.

| Doc | What it owns |
| --- | --- |
| [BillTap — Email Payment Detection: Experience](01-Experience.md) | Flows A–H and every word the user sees |
| [BillTap — Email Payment Detection: Detection and trust](02-Detection-and-trust.md) | Engine, bindings, biller directory, sync, signature verification, role rules, extraction |
| [BillTap — Email Payment Detection: Decisions and scheduling](03-Decisions-and-scheduling.md) | Outcomes, matching, cycles, autopay settlement, watch period, scheduling, effects on the rest of BillTap |
| [BillTap — Email Payment Detection: Data, privacy and compliance](04-Data-privacy-and-compliance.md) | Mail connection, data model, Google verification and beta sign-in, the residency decision, security and user controls |
| [BillTap — Email Payment Detection: Testing and scenarios](05-Testing-and-scenarios.md) | Test layers, fixtures and conformance, contract and device tests, checks after every step, accuracy sets, the catalog as data, must-not cases, acceptance criteria |
| [BillTap — Email Payment Detection: Contracts and ownership](06-Contracts-and-ownership.md) | Component owners, contracts, mailbox error kinds, identity and time, starting limits |
| [BillTap — Email Payment Detection: App integration](07-BillTap-App-Integration.md) | Work item: BillTap's enhancements, host contract, acceptance exercises and build order |

## Vision

BillTap knows when a bill is paid without the user telling it. It reads the biller's payment confirmation in the user's own inbox, on the user's own phone, and checks the email's cryptographic signature before trusting it. There is no bank login, no AI, and no email ever leaves the device.

Reminders still arrive, but marking a bill paid becomes optional. Each cycle BillTap quietly checks the inbox and closes the bill itself. When the reminder would have fired, the user sees a quiet receipt naming the exact email that proved it. If the biller later says the payment failed, BillTap reopens the bill.

The promise in one line: **BillTap checks your inbox so you don't have to, and nothing in your inbox ever leaves your phone.**

This is a deliberate contrast with AI email assistants, which send inbox contents to cloud models with unclear use and retention. BillTap does one narrow job, with deterministic rules, on the device.

## Problem statement

Manual bill tracking fails at the last step: users forget to mark bills paid. Reminders then nag people who already paid, and the app's picture drifts from reality.

- **Friction every cycle.** Tapping "Mark as Paid" for every bill, every month, is the step users skip first.
- **Wrong reminders erode trust.** One reminder for a bill already paid teaches the user to ignore all reminders.
- **Stale state spreads.** Bill history, paycheck leftover, the monitoring engine and goal trajectories all depend on accurate paid status. One unmarked bill skews the whole picture.
- **Today's automation costs privacy.** Bank aggregators need bank credentials and share transaction data with a third party. AI email assistants send inbox contents to cloud models.
- **No private option exists.** Users who want automation without handing over their financial life have nothing to choose today.

## Goals and non-goals

v1 succeeds when a connected user's bills close themselves, safely, without a single email leaving the phone, and any mistake is caught by the biller's next email.

**Goals (v1)**

1. Detect payment for bound bills with no user action, and mark them paid with evidence.
2. Never remind a user about a bill already confirmed paid. Show the close instead, at the reminder's time.
3. Keep all email data on the device, including everything derived from it. No BillTap server touches mail, tokens, extracted fields or the paid status they set.
4. Use no AI or machine learning anywhere in the pipeline. Every decision traces to a rule.
5. Set up each bill with at most one tap, and none when the biller directory identifies the sender unambiguously.
6. Close a bill or hold a reminder only on a verified signature and an exact match. When unsure, ask.
7. Correct any payment the biller later reports as failed, and reopen the bill when nothing else covers it.

**Non-goals (v1)**

- Bank or card transaction analysis.
- General email assistant features: summarizing, replying, sorting the inbox.
- Paying bills from inside BillTap.
- Server-side processing or cross-device sync of email-derived data.
- Outlook and IMAP providers at launch. Gmail ships first.
- Payer bindings (bank bill pay, card or PayPal confirmations). Phase 2.
- Discovering new bills from the inbox. That is a Phase 3 candidate.
- Emails in languages other than English. BillTap reads English emails in v1.

## Design principles

Seven rules govern every decision in this spec; when a design choice conflicts with one, the principle wins.

1. **On-device only.** The phone talks directly to Google: the Gmail API for mail and Google Public DNS for billers' public signing keys. BillTap servers never see mail, tokens, extracted fields or lookups. The only BillTap traffic about email is the one-way download of the rules file and its freshness stamp. The daily wake-up push on iOS is identical for every install and carries no data.
2. **No AI.** Detection uses sender bindings, signatures, templates, built-in patterns and keyword lists; downloaded rules are literal text only. No language models run, on-device or in the cloud, and nothing is trained.
3. **Deterministic and explainable.** The same email, rules and stored verdict always give the same result. Every decision stores the rule that fired, the verification verdict and the email it came from. Every automatic action can answer four questions: what happened, to which payment and bill, on what evidence, and with what authority to change it.
4. **Trust follows direction.** Evidence that changes a payment or holds a reminder must carry a verified signature. Weaker evidence may warn or ask, because a mistake there costs a tap, not a late fee, but it never changes the bill on its own. BillTap never presents an unverified email as coming from the biller.
5. **The user is the fallback.** When rules cannot decide, BillTap asks a one-tap question. It never guesses.
6. **Minimum data.** Fetch only messages from bound senders, headers first. Store extracted fields, a verdict and identity keys, never the email body.
7. **Asking beats being wrong.** A missed detection costs one reminder. A false "paid" can cost a late fee. When in doubt, ask.

Principle 3 extends BillTap's fiduciary-grade standard: every claim is reproducible from inputs. A verdict is recorded when an email is first processed and never recomputed against later DNS, so replay uses the stored verdict.

## How it works

**The life of a bill.** A user adds a bill, and BillTap binds it to the sender that emails about it: automatically when the directory is sure, otherwise with one tap. Each cycle, a verified payment email closes the bill and a quiet receipt replaces the reminder. If the biller later says the payment failed, BillTap reopens the bill; if the usual email stops arriving, it asks.

![A bill learns once, closes itself, and reopens if the biller disagrees](images/billtap-binding-lifecycle.png)

**What runs where.** Everything runs inside the app on the phone. Its only outside connections are the user's mailbox at Google, Google Public DNS for billers' public signing keys, and a one-way download of the biller rules file.

![Email stays on the phone; BillTap servers receive nothing](images/billtap-architecture.png)

No arrow points from the phone to a BillTap server; that absence is the design.

**The parts, and where each is specified**

- **Experience.** Users teach BillTap a bill once; afterwards BillTap only asks, shows a receipt, or reopens a bill the biller disputes. An unverified email never gets a link, and BillTap never says the biller sent it. [BillTap — Email Payment Detection: Experience](01-Experience.md)
- **Trust.** The phone verifies each email's DKIM signature itself and never trusts headers a sender could insert. Changing a payment or holding a reminder needs a verified signature; warning or asking doesn't. [BillTap — Email Payment Detection: Detection and trust](02-Detection-and-trust.md)
- **Reading emails.** Fixed rules assign each email a role (received, scheduled, failed, past due, cancelled, credit, statement) and read its amount from table structure, never with AI. [BillTap — Email Payment Detection: Detection and trust](02-Detection-and-trust.md)
- **Deciding.** Each email's claims are tied to payment attempts and land in one of twelve outcomes. A scheduled payment holds a reminder only when it covers what's due, autopay counts as paid only if the user chooses that, and a failure notice corrects the payment it names. [BillTap — Email Payment Detection: Decisions and scheduling](03-Decisions-and-scheduling.md)
- **Privacy.** Email and everything derived from it stays on the phone, out of sync and backups, which is also why no server-side security assessment applies. [BillTap — Email Payment Detection: Data, privacy and compliance](04-Data-privacy-and-compliance.md)
- **Quality.** Every edge case is a required test, and the verifier is checked against outside references, not just its own test signer. [BillTap — Email Payment Detection: Testing and scenarios](05-Testing-and-scenarios.md)
- **Contracts.** Each component has one owner and a contract for its inputs, results and retries, with starting limits until device measurements replace them. [BillTap — Email Payment Detection: Contracts and ownership](06-Contracts-and-ownership.md)

## Success metrics

The north-star metric is bills on autopilot: cycles closed with no tap, out of all cycles of all bills for connected users, held against a near-zero rate of incorrect Auto decisions. Targets below are proposed for the v1 beta and should be revisited once there is baseline data.

| Metric | Definition | Proposed beta target |
| --- | --- | --- |
| Bills on autopilot (north star) | Cycles closed with no tap, out of all cycles of all bills for connected users | Baseline in beta |
| Email close rate | Bound-bill cycles closed by Auto, assumed autopay or a one-tap Ask, out of bound bills | ≥ 70% |
| Binding coverage | Bills with an active binding, out of all bills of connected users | Baseline in beta |
| Incorrect Auto decisions | Auto decisions that read the wrong amount, bill, cycle or payment meaning, on the held-out set and staff spot-checks against biller records | 0 on at least 598 independent held-out cases, a 0.5% ceiling at 95% confidence for the population they sample |
| Wrong holds and statement settlements | Holds and statement closures later shown wrong, counted apart from Auto decisions | 0 on the held-out set; baseline in beta |
| Payment reversals | Correctly read payments the biller later reversed | Baseline in beta; not a detection error |
| Observed correction rate | Auto and assumed payments later undone or corrected | < 0.5% |
| Unresolved outcomes | Cycles still without enough evidence after their watch ends | Baseline in beta |
| Verified coverage | Received emails from bound senders with verdict `verified` | Measured in the coverage spike before 1b |
| Alert precision | Verified Alerts and Reopens not dismissed with "I did pay" | Baseline in beta |
| Binding success | New bills bound automatically or by a picked sender | ≥ 60% |
| Notification load | Notifications per bill-cycle for connected users, divided by the same for unconnected users | At most 1.0 |
| Asks per user per month | Ask, Reconcile and Review cards shown | Baseline in beta |
| Check staleness | Hours since the last completed check when a reminder fires | 90% within 24 hours |
| Nag-after-paid rate | Reminders sent after a qualifying confirmation was already in the inbox | < 5% |
| Template health | `template_miss` outcomes per 100 directory-bound checks, with no biller identity | Baseline in beta |
| Connect conversion | Users shown the pre-consent screen who finish Google sign-in | Baseline in beta |
| Manual-mark reduction | Manual "Mark as Paid" taps per connected user vs. unconnected users | Baseline in beta |

For external users these counts stay on the phone until Google confirms that count telemetry is allowed; until then, beta metrics come from staff accounts, the held-out set and spot-checks against biller records. No email content or biller identity is sent to measure them.

## Phasing and rollout

Gmail ships first; each later phase starts only when the one before meets its gate. Phases are ordered, not dated. Within Phase 1, stages decide what is switched on for real users, not what gets built.

1. **Phase 1: Gmail launch, switched on in three stages**
   - **Built from the start.** Everything in Phase 1 is built behind switches and tested against fakes, so no stage waits on another to be written. Stages decide only what is switched on for real users.
   - **1a, one biller end to end.** One biller on a staff phone with a real BillTap payment history, plus catch-up on a new install. The neutral state on a second device joins once BillTap syncs bills between devices; until then the gate is for a single device (approved by Ben, Nov 28). It also takes the biller's real receipt, scheduled notice and a look-alike summary through the production parser to their claim, meaning, owner and bill action, with two same-amount bills on that sender; runs duplicate Record, an interrupted commit, failed delivery and Undo against the real store; and shows recovery from page two, a cold start with the rules server unreachable, and Disconnect followed by reopening. **Gate:** the bill sheet, history, amount due and the device reminder agree at every step, and for each payment the team can say which bill it belongs to, why the email proves it, what happened to each reminder, and what the user sees after a retry, restart or Undo.
   - **1b, staff.** Gmail connect; biller bindings with the domain-showing sender sheet; templates for the 8 to 10 billers staff use most, and label capture for the rest; live key lookups; every role rule; every outcome except Autopay assumed; the watcher; Undo and demotion; the spam search for failures; one inbox; the freshness stamp, shadow agreement, the notification budget and the iOS wake-up push experiment. **Gate:** staff on Ask-only, then shadow agreement, then Auto for staff.
   - **1c, external beta.** Processor bindings; assumed autopay and the usual-range setting; the rest of the 30-biller directory; several inboxes; phone-to-phone transfer; statement-label capture. **Gate:** Google verification approved; zero incorrect Auto decisions on at least 598 independent held-out cases under the case rules; every Auto-eligible template qualified; observed correction rate under 0.5% in the staff beta.
2. **Phase 2: Wider coverage**
   - Structured data, learned positions and line-item bundles, each once 1b shows it is needed.
   - Outlook and Microsoft 365 through Microsoft Graph, with its own key-lookup decision.
   - Payer bindings for the largest banks' bill-pay confirmations.
   - Trusted household forwarders: a partner's auto-forwarded receipts count when the user adds the partner's address and the biller's original signature still verifies.
   - A reminder-time wake-up push into the iOS notification extension, if the quiet staff cohort misses the check-staleness target and a feasibility check passes. The extension can only edit an incoming push, not a scheduled local reminder, and has about 30 seconds; if it runs out, the push's original text shows. So the push carries no Gmail data and safe generic text, and the push and the local reminder need a protocol that shows exactly one of them.
   - Encrypted outcome sync (option B), if it is chosen with BillTap's own sync.
   - History backfill: import up to 6 months of past confirmations at binding time, each one recorded by the user.
   - **Gate:** email close rate at or above 70% for Gmail users.
3. **Phase 3: Discovery and reach**
   - IMAP for iCloud, Yahoo and others.
   - Bill suggestions: "We see emails from Geico. Add it as a bill?" Always user-confirmed.

**Next build: one biller, end to end**

Before the directory grows, the next implementation run takes one biller and one real BillTap payment history through a manual mark and its matching receipt, a BillTap refresh of the bill, a later returned payment and a reminder retry. At each step the bill sheet, payment history, amount due and the reminder on a real device must agree. This exercises shared payment attempts and allocations, the riskiest part of the design, while failures are still easy to trace. It is stage 1a for a single device, and it adds a new install with catch-up and the demonstrations listed under 1a. BillTap's side of the build is the App integration work item, in the same folder.

**Beta rollout**

- **Staff run Ask-only.** Auto stays off, so every detection is an Ask. The verifier and the watcher run from day one.
- **Sign-in.** Staff use a separate Google project in Testing status. The production project goes to Google for verification on day one, and external users never sign in before approval. Details: [BillTap — Email Payment Detection: Data, privacy and compliance](04-Data-privacy-and-compliance.md)
- **External beta after approval.** It uses the production project. Auto turns on per template through the directory once it is qualified and shows no disagreement in its last 30 staff shadow cycles. During Ask-only, the engine stores the Auto decision it would have made, with result shadow, and compares it with the user's tap. On external phones shadow results stay local, and a binding whose first Ask disagrees with its shadow decision stays on Ask until two cycles agree.

## Open questions

- [ ] Option B: with BillTap's own sync work, decide whether to sync encrypted outcomes and take Google's annual security assessment. Needs a current assessment quote and BillTap's counts of multi-device accounts, shared accounts and reinstalls per month. None of these depend on email, so gather them now.
- [ ] Coverage spike, before 1b: what share of staff receipts from the 30 candidate billers pass the header, alignment, signed-header and recipient rules? Two days of work.
- [ ] Does revoking access on one device end the app's access on the user's other devices? Device check before 1c; until then, moving email checking clears credentials without revoking.
- [ ] May BillTap send outcome counts (no content, no biller identity) from external users? Google's Limited Use rules cover aggregated and derived data too. Ask in writing; until answered, external counts stay on the phone.
- [ ] Which 30 billers and which payment processors make the launch directory? Needs US market-share data by category.
- [ ] For Phase 2: which billers carry schema.org payment data? Check the corpus before enabling it for any of them.
- [ ] Outlook has no first-party resolver like Google Public DNS. Should Phase 2 use Oblivious DoH, or another resolver?
- [ ] What are the minimum iOS and Android versions for launch?
- [ ] What write, memory and time budgets fit the smallest supported phone? Measure with a representative history before launch; the starting limits in Contracts and ownership stand until then.

## Sources

- [Restricted scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification): the security assessment applies when restricted data is stored or transmitted on servers.
- [Apple Developer Forums: Notification Service Extension memory](https://developer.apple.com/forums/thread/807554): the extension is limited to 24 MB, which constrains the Phase 2 wake-up push.
- [Apple: Modifying content in newly delivered notifications](https://developer.apple.com/documentation/usernotifications/modifying-content-in-newly-delivered-notifications): the extension edits remote notifications only, has about 30 seconds, and shows the original content if it doesn't finish.
- Each detailed doc lists the sources for its own rules.
