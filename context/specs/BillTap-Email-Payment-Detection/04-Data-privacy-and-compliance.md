# BillTap — Email Payment Detection: Data, privacy and compliance

Nov 26, 2026 · @Ben

Email and everything derived from it stays on the phone, which is both the product promise and the reason BillTap needs no server-side security assessment. This doc owns the mail connection, the data model, Google verification, data residency, and security and user controls. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Mail connection

v1 connects to Gmail through Google's API, called directly from the phone. Neither iOS nor Android lets a third-party app read the phone's built-in mail, so connecting the account is the only path. The pre-consent screen's wording is in the Experience doc.

| Provider | Method | Auth | Phase | Notes |
| --- | --- | --- | --- | --- |
| Gmail | Gmail API | OAuth 2.0, `gmail.readonly` | 1 | Restricted scope; Google verification required |
| Outlook.com, Hotmail, Microsoft 365 | Microsoft Graph | OAuth 2.0, `Mail.Read` | 2 | Same on-device pattern; key lookup approach still to decide |
| iCloud Mail, Yahoo, others | IMAP | App-specific password | 3 | Higher setup friction |
| Apple Mail app, Android Gmail app | Not available | — | Never | Not readable by third-party apps |

**Requirements**

- **Scope.** Request `gmail.readonly`, the narrowest Gmail scope that can search and read message content. Every mailbox-reading Gmail scope is restricted; there is no bills-only option.
- **OAuth flow.** Use Google's own sign-in SDKs, never an embedded web view. On Android, Google Identity Services for Android shows the Google accounts already on the phone and returns the grant to the app directly; Google disables custom URI scheme redirects for new Android clients by default, so a browser tab with a custom scheme isn't an option. On iOS, the Google Sign-In SDK uses the system browser sheet (`ASWebAuthenticationSession`) with PKCE and offers accounts already signed in to Google. Background runs must get fresh access without showing anything; device tests confirm this on both platforms. When Gmail rejects an Android access token, BillTap discards the cached token before asking Play services for a new one, so a dead token isn't handed back; only if the new one is refused too does the account wait for sign-in.
- **Token storage.** iOS: the refresh token in the Keychain with `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`, so background checks can read it while the phone is locked and it never syncs through iCloud Keychain. Android: Google Play services holds the grant; BillTap keeps at most a short-lived access token, encrypted with a Keystore key. Tokens are never sent to BillTap servers. Keychain items can outlive the app, so after a reinstall a saved token with no account in the email store is revoked, as a Disconnect revokes its grant, and deleted before any check runs.
- **Recipient set.** On connect and weekly after, read the account's verified send-as aliases (`users.settings.sendAs.list`). Signature checks accept mail addressed to the profile address, its Google-normalized forms, and those aliases exactly as Gmail lists them.
- **Multiple accounts.** A user can connect several inboxes, switched on in 1c; 1b uses one. Each binding records which account it belongs to.
- **Account check.** A sign-in for an account BillTap already knows names that account, and BillTap accepts the grant only if Gmail, asked for the mailbox's own address right after the grant, names the same mailbox and the `gmail.readonly` scope. A grant for another mailbox is rejected, so one mailbox's receipts are never applied to another's bindings. A new connection records the address Gmail reports, not the one the sign-in suggested. Google's consent screen lets the user leave email access unticked; such a grant creates no account. "Grant email access" asks again for the same account. "Cancel" revokes the partial grant, as a Disconnect revokes its grant, so a reconnect waits until Google confirms it; but when that Google account is already connected here, it revokes nothing, because revoking removes every grant BillTap holds for the account.
- **Connection generation.** Each account's connection has a generation number, raised on every connect, reconnect and disconnect. Every mailbox result and error carries the generation it ran under, and one from an older generation is dropped, so a sign-in failure from an old run can't mark a new connection as needing sign-in.
- **One email device.** Once BillTap syncs bills between devices, one device per BillTap account checks email, and a synced setting names it: "email checking is on, on this iPhone, since Nov 27". It names no bill. Connecting Gmail on a second device asks to move email checking there, by transfer or starting fresh. The old device clears its saved credentials at its next sync without revoking access, because revoking may end the app's access on every device; only an explicit Disconnect revokes. The handover finishes at the old device's next sync: until then it may keep checking, which is harmless because nothing it works out leaves it, and reminders follow the primary reminder device. A device check before 1c confirms how revocation behaves.
- **Phone-to-phone transfer (1c).** With the old phone in hand, it exports bindings, evidence, email payments, overlays, fingerprints and settings, encrypted with a one-time key shown as a QR code, over a direct local connection with no server. Tokens never move: the user signs in to Google on the new phone, and the account check requires the same mailbox. The import is all or nothing, keeps record IDs and raises the connection generation. The old phone then erases its email store and clears its credentials without revoking. Without the old phone, catch-up covers a new install (Experience, flow G).
- **Re-authorization.** Google ends the app's access when the user changes their password. On failure, set the account to `needs_reauth`, show one banner, and fall back to normal reminders. On Android, a background run that would need the user to act marks the account as needing sign-in right away, without retrying.
- **Blocked accounts.** A Google Workspace admin can block third-party apps, or limit Gmail to apps the organization trusts. When Google refuses sign-in for that reason, BillTap says the organization doesn't allow it, offers a personal account instead, and keeps the bills on normal reminders. It doesn't retry on its own.
- **Disconnect.** A resumable operation with its own ID and three recorded steps: erase the evidence store and strip evidence links from the kept ledger, clear the saved credentials, then confirm revocation with Google, on Android through Google's sign-in SDK so Play services also drops its cached grant. Each Disconnect revokes only the grant it was started for, and reconnecting waits until that revocation is confirmed, because Google's revocation removes every grant the app holds and can take a while to take full effect; offline, the Connect screen says BillTap is finishing the disconnect. After a crash, Disconnect resumes at its first unfinished step. Erasure removes the evidence store: observations, claims, bindings, decisions with their reason parameters, the read log, message IDs, completed checks and cached keys, including the store's SQLite side files. Payments already applied stay in the kept ledger, and so in the bill's history, with their amount and date, marked as confirmed by email, with no link. Explanations are rendered from fixed reason codes and erasable parameters, so nothing that survives names the sender or the message. A fingerprint of each such payment's email, and of each email the user rejected or undid, stays too: a one-way digest under a key that never leaves the phone, holding no content, so a receipt fetched again after reconnecting attaches to its payment or stays rejected.
- **Delete email data.** A separate action that does the same, also removes the fingerprints, and deletes from the kept ledger every payment that came from email together with its allocations, keeping payments the user entered. It also removes overlays, so manual payments return to what the user entered. A cycle that was closed stays closed with details removed: no reminders or due status, "Paid" with no amount or date, and no part in spending totals, so no payment record is left without an amount. A cycle that was open stays open with its reminder, and its amount due comes from BillTap's own estimate less payments the user entered. A cycle that a failed overlay or a past-due statement had reopened stays open with its reminder and reads "Reopened · details removed". BillTap keeps only which of the user's payments to check: the ones overlays had marked failed, or every payment the user entered on that cycle when a past-due statement reopened it. Each stays in history, flagged "Check this payment", and counts for nothing, so the cycle owes BillTap's estimate less the user's other payments. "I did pay" clears a flag; "It didn't go through" marks that payment failed as the user's decision.

## Data model and storage

These local records hold everything this feature needs, in an email store: a separate database file, encrypted at rest, in two parts. The evidence store holds what email showed: accounts, bindings, observations, claims, decisions, the read log, checkpoints and cached keys. The kept ledger, marked below, holds what stays after Disconnect: email-sourced payment attempts and their allocations, overlays on payments the user entered, fingerprints and this feature's per-cycle state. Both parts are in one file, so each decision is still one transaction. Synced bill history holds only what the user entered. The bill sheet, totals and paycheck view read a combined view computed on the phone: synced records, plus email records, plus overlays. The email store is excluded from cloud sync and from device backups (`isExcludedFromBackup` on iOS; `dataExtractionRules` and `fullBackupContent` on Android). After a phone restore, the user reconnects Gmail and catch-up settles past cycles (Experience, flow G).

```text
EmailAccount
  id, provider (gmail | outlook | imap)
  emailAddress
  recipientSet[]       // Google-normalized forms + verified send-as aliases as listed
  sendAsRefreshedAt
  historyCursor?       // Gmail historyId; advances only with a completed check
  tokenRef             // Keychain / Keystore key, never the token itself
  status               // active | needs_reauth | revoked
  connectedAt
  generation           // raised on every connect and disconnect; older results are dropped
  homeTimeZone         // IANA zone; changes only when the user confirms
  searchOwedFrom?      // a message that counts (added, or out of spam or trash) seen here; searches continue until a completed one runs 15 minutes past it

BillEmailBinding
  id, billId, accountId
  revision             // raised when the bill moves to a new sender; the learned fields below belong to one revision
  kind                 // biller | processor | payer
  senderDomain         // e.g. xfinity.com; From address and subdomains
  signingDomains[]     // accepted d= values; never shared email-provider domains
  payeeName?           // processor and payer bindings
  accountSuffix?       // biller account only, e.g. 4821; never a card or bank-account suffix
  subjectPatterns[]    // per role, from recorded emails or the directory
  ignoreSubjects[]     // marketing subjects, never fetched
  amountLocator?       // captured label, e.g. "Payment amount:"
  statementLabel?      // captured statement label, from 1c; candidate until a second cycle confirms it
  positionCandidates[] // Phase 2: amount positions from the first recorded email
  learnedPosition?     // Phase 2: position confirmed across two recorded cycles
  directoryEntryId?    // null for user-captured billers
  autoBasis?           // template ID and content digest that Auto rests on
  statementSeen        // the binding has produced a verified statement
  probation            // user-captured, until one recorded payment passes its watch period
  boundBy              // auto_association | user
  autoLevel            // ask | auto
  assumeAutopay        // the user's explicit setting; off by default
  rangeIsWholeBill     // the user's usual-range setting; off by default
  demotedCyclesLeft    // 0..2
  consecutiveMisses    // counts only cycles a completed check covered
  status               // active | broken | paused
  confirmedAt, lastMatchedAt

Observation            // one fetched email; no body stored
  id, accountId, providerMessageId
  discoveredVia        // the binding whose search found it; provenance only, never the owner
  location             // inbox | spam
  copyKeys             // Message-ID, body hash, verified signature b= values
  verdictClass         // verified | not_qualifying | unsigned | key_unavailable | key_retired | failed
  reasonCodes[]        // for failed: duplicated_header | body_hash_mismatch | signature_mismatch
  dkimDomain?, dkimSelector?, dkimAlgorithm?, keySizeBits?, dnssecAd?   // the signature that decided the verdict
  verifiedSigners[]    // domain and selector of every aligned signature that verified; the owner accepts any of them
  verifiedAt, verifierVersion
  keySource?           // cache | dns
  deferredReason?      // oversize | key_unavailable
  setAsideReason?      // over_budget | too_large | gone | download_failed | unsupported_language
  parserVersion, sentAt, observedAt

Claim                  // one assertion in an email; an email can carry several
  id, observationId
  kind                 // scheduled | received | failed | returned | cancelled | past_due | credit | statement
  amountCents?         // whole US cents
  currency             // usd | unsupported; an unsupported amount carries no number
  amountMeaning?       // paid | due | statement_balance | minimum_due | balance | past_due | scheduled | credit
  amountSource?        // locator | template | generic; Phase 2 adds position and schema_org
  locatorId?
  effectiveDate
  dateMeaning          // payment | scheduled | statement | due | sent
  identifiers[]        // value and meaning: biller_account | funding | processor_customer | unknown
  confirmationNumber?
  attemptId?

PaymentAttempt         // kept ledger: email-sourced attempts; manual marks stay in synced history
  id, billId
  amount, effectiveDate
  status               // scheduled | reported | recorded | assumed | failed | cancelled; failed and cancelled are final
  endedOn?             // the date a failure or cancellation took effect, kept for a statement's balance
  confirmationNumber?
  firstShownAt?        // starts the 7-day Undo period

Overlay                // kept ledger: email evidence about a payment the user entered; never synced
  id, paymentId        // the synced payment it describes
  evidenceIds[]        // stripped by Disconnect
  amount?, effectiveDate?   // as the email or the user's update says, on this phone only
  status?              // confirmed | failed, from a verified email or the user's answer
  failedOn?            // the date a failure took effect, kept for a statement's balance
  decisionId

Allocation             // kept ledger
  id, attemptId, cycleId, amount   // an attempt's live allocations never exceed its amount
  reversedAt?          // set when the attempt fails or is cancelled; it stays in the cycle's history and counts for nothing

PendingManualPayment   // a user's "Yes, I paid" from an email card, saved with its decision
  operationId          // BillTap recognizes a repeat, so a resumed save never pays twice
  cycleId, amount, paidOn
  state                // saving | recorded | refused; finished before Disconnect erases the evidence store

Decision
  id, revision, claimId, ruleId, rulesVersion, templateDigest?
  current              // false once a newer decision supersedes it
  owner?               // binding revision and cycle, or the existing attempt the claim describes
  candidates[]         // binding and cycle pairs, when several could
  acceptedSigner?      // the d= the owner's binding revision accepts
  ownerLocator?        // the owner's label or template digest the amount and date came from
  outcome              // auto | pending | autopay_assumed | statement | ask | notice | alert | reopen | correct | reconcile | review | ignore
  result               // applied | held | asked | reviewed | rejected | resolved_by_user | ignored | shadow
  reasons[]            // fixed codes, each with erasable parameters; explanations are rendered from these
  inputs               // cycle state, expected amount, binding state, demotion, completed check, stamp age, home zone, anchored time
  supersedes?          // the decision this one re-evaluates
  userAssertion?       // e.g. "I did pay", tied to this claim
  decidedAt

CompletedCheck
  id, accountId, generation
  senders[]            // bound senders, binding revisions and windows covered
  historyFrom, historyTo
  cutoffAt             // 60 s before acquisition starts, by anchored time; covers mail up to here only
  clockSkew            // device clock minus anchored time
  spamIncluded, allPagesFetched
  gaps[]               // sender and window with a set-aside or deferred message; blocks absence-based decisions
  bindingVersion, rulesVersion, completedAt

DkimKeyCache
  domain, selector, algorithm (rsa | ed25519), publicKey, keySizeBits
  dnssecAd, fetchedAt
  expiresAt            // DNS TTL, capped at 24 hours
  retiredAt?           // DNS reported these key bytes retired; a later live answer is used normally
  negativeUntil?       // a "no key" answer, cached for its TTL, at most 24 hours

ProcessedMessage       // committed in the same transaction as the email's decisions
  accountId, providerMessageId, location, processedAt   // pruned after 120 days

DirectoryVersion
  version              // must increase; an older file, or this version with other content, is rejected
  digest, signature, installedAt
  source               // bundled | downloaded; both pass the same version check
  complete             // set once the file and its details are written; startup loads the newest complete version
  templateDigests[]    // Auto eligibility rests on these, not on the version

FreshnessStamp
  sequence             // rises with every stamp; the highest accepted is kept and older ones are rejected
  activeVersion, fileDigest, issuedAt, autoOn, minimumAppVersion
  signature, fetchedAt // signed by the freshness key; Auto needs issuedAt within 14 days

EmailFingerprint       // kept ledger: kept through Disconnect; removed by Delete email data
  keyedDigest          // one-way digest of Message-ID and body hash, under a device-only key
  attemptId?           // the retained payment it attaches to
  rejected             // the user rejected or undid this email

DisconnectOperation    // reconnecting waits until its revocation is confirmed
  id, accountId, generation
  grantRef             // the grant this operation revokes; never a newer one
  reason               // user | partial_grant | orphaned_token; the last two have nothing to erase
  localErasedAt?, credentialsClearedAt?, revocationConfirmedAt?

CycleState             // kept ledger: this feature's per-cycle record, keyed by BillTap's cycle ID; never synced
  cycleId
  settledAmount?       // with its basis (user | assumed_from_range), the decision that set it and the amount it replaced
  closedBy?            // settled_per_statement
  balanceAssertion?    // a statement's past-due amount, its statement date and the decision that read it
  closedRedacted       // set only by Delete email data, on a closed cycle
  openRedacted?        // set only by Delete email data, on a cycle a failed overlay or past-due statement had reopened:
                       // the user's payments to check, by BillTap payment ID; no email amount or date
  holdEndsAt?          // settlement end, or the end of a one-time hold
  backupReminderAt?    // noon the day after holdEndsAt
  notificationIds[]    // one per reminder slot, updated in place
```

**Three replay promises**

- **Historical replay.** A decision's stored claim, verdict and inputs reproduce it, with no DNS and no email. Raw emails aren't kept, so parsing isn't replayed; the stored claims are.
- **Repeat delivery.** Applying a committed bill change again has no further effect.
- **Re-evaluation.** New evidence or state produces a new decision linked to the one it supersedes; old decisions are never rewritten.

Payment-history entries that came from email keep their amount, date and provenance on the device only.

**What each control keeps**

| Record | Disconnect | Delete email data |
| --- | --- | --- |
| Accounts, bindings, observations, claims, decisions, read log, checkpoints, completed checks and cached keys | Deleted | Deleted |
| Email payment attempts and their allocations | Kept with amount, date, status, the date a failure took effect and "confirmed by email"; reversed allocations kept; evidence links stripped | Deleted |
| Overlays on payments the user entered | Kept with their effect on the payment, including the date a failure took effect; evidence links stripped | Deleted; manual payments return to what the user entered, apart from flags on a reopened cycle |
| Fingerprints | Kept | Deleted |
| Per-cycle state | Kept: settled amounts, closures and statement balances; holds end and reminders return | Closed cycles, with details removed; reopened cycles, with only the user's payments to check |
| Saved credentials and Google access | Cleared and revoked | Cleared and revoked |

Both controls run as one resumable operation with each step recorded, so a crash between steps resumes where it stopped. Evidence links are stripped before evidence is erased, so a kept payment never points at a missing record.

**Storage discipline**

- Reads write nothing: showing a status, a bill or the read log never changes storage.
- A step that changes nothing writes nothing. A run with no new mail writes only its completed check and mailbox checkpoint, never payment history, and delivery runs because work is queued, not because a command ran.
- Mailbox checkpoints are saved apart from payment history, so advancing a cursor never rewrites a user's history.
- Each financial decision commits in one transaction with the email's processed mark, guarded by the bill revision it read; a conflict reloads the bill and recomputes before committing.
- Read-log entries, processed messages with no evidence and delivered effects are pruned after 120 days; fingerprints and allocations stay as long as their payment.
- A wrong key or damaged store gives a controlled error, leaves the data as it was, and falls back to normal reminders.
- Write, memory and time budgets are set from measurements on the smallest supported phone with a representative history (see Contracts and ownership).
- Email-derived values sit in a wrapper type that the sync, backup, analytics, logging and crash-report encoders refuse to write, and a build check stops those modules importing the email store or the combined view, the same way as the no-AI check.

## Verification, residency and store labels

Keeping email and everything derived from it on the device is both the product promise and the compliance strategy. It avoids Google's paid third-party security assessment and lets BillTap say, truthfully, that it collects no email data.

**Google verification**

- `gmail.readonly` is a restricted scope, so BillTap must pass restricted-scope verification: privacy policy, scope justification and a demo video.
- Google requires the annual security assessment when an app stores or transmits restricted scope data on servers. An app that keeps it on the user's device still goes through verification but not the assessment.
- Google names consolidating a user's own email for their direct benefit, such as expense tracking, as a permitted use.
- Limited Use applies: no ads, no selling, no transfer, no use beyond the user-facing feature.

**Beta sign-in plan**

- **Two Google Cloud projects.** A testing project stays in Testing status, with staff's personal Gmail accounts allowlisted (up to 100). The production project is submitted for restricted-scope verification on day one, stating that all Gmail-derived data stays on the device.
- **No unverified production use.** External users never sign in to the production project before approval, because Google can block unverified restricted-scope apps outright.
- **Weekly re-consent.** Testing authorizations expire after 7 days, so the app shows a one-tap re-consent prompt. Until it's done, bills fall back to normal reminders.
- An Internal (Workspace-only) app doesn't help: staff bills arrive in personal Gmail accounts, which an Internal app refuses.

**Data residency**

**The residency decision.** Phase 1 keeps everything derived from email on the phone (option A), and the verification submission states it. BillTap doesn't wait for a written answer from Google, because reviewers classify an app only at submission. Option B is decided with BillTap's own sync work, before sync ships, weighing the whole cost of each. Device-only means catch-up, transfer, an incomplete picture on other devices and reminder handover; sync means sharing and recovering a key, sync conflicts and deletion, and the assessment. The inputs are a current assessment quote and BillTap's own counts of multi-device accounts, shared accounts and reinstalls per month; none depend on email, so they are gathered now.

**While BillTap has no sync.** BillTap's records today are a local database that device backups include. The rules for synced history apply to it unchanged, so nothing derived from email is written there. Each device keeps its own bills, so the rules for other devices below (the neutral state, the primary reminder device, one email device and the reminder table) switch on only when BillTap syncs bills between devices (approved by Ben, Nov 28).

| Aspect | A. Device-only (Phase 1) | B. Encrypted outcome sync (option) |
| --- | --- | --- |
| What leaves the phone | Nothing derived from email | One record per closed cycle: paid status, amount, date and provenance class, encrypted with a key only the user's devices hold |
| What stays | Everything | Emails, tokens, evidence, senders, message IDs and bindings |
| Google | Verification | Verification plus the annual security assessment |
| Cost | Catch-up, the neutral state and one email device | The assessment fee, plus sharing a key between the user's devices |
| Promise | Unchanged | "Nothing in your inbox ever leaves your phone" still holds; Goal 3 and Principle 1 narrow to email, tokens and evidence |
| New phone | Catch-up or transfer | Paid status returns from sync |
| Other devices | Neutral state | Correct paid status |

The storage split makes option B a change in one place: email payments and overlays would sync as encrypted outcomes, and the engine wouldn't change.

- Email-derived data never leaves the phone: observations, claims, bindings, payments an email set, and anything computed from them, such as a paycheck leftover, forecast, goal status, debt balance or monitoring record that counted an email payment. None of it enters BillTap's cloud sync, device backups or analytics. Other devices compute their figures from synced data only.
- A bill closed by email therefore shows as paid only on the email device. On every other device, a cycle due after email checking started and unpaid in synced data shows a neutral state instead of overdue, with no overdue alert, and paycheck and forecast figures there note that they may not include bills confirmed by email. This applies to all bills, because sync can't say which ones use email, so a truly unpaid bill also reads neutral there. A rent bill with no email binding that is genuinely overdue reads neutral on the tablet too; that cost weighs in the option B decision. Marking a bill paid on another device still works: on the email device the mark attaches to an email payment that already closed the cycle, and a different amount asks.
- **Primary reminder device.** The user can pick one device with Gmail connected to deliver reminders for all bills; BillTap suggests it when Gmail is connected. It is one device-wide setting, synced like other settings, and says nothing about which bills use email, so sync carries nothing from email. Without it, every device reminds as usual, and devices that can't see email confirmations may remind about bills already paid. If the primary device hasn't checked in for 3 days, other devices resume reminders and say why. The table below sets each case.
- DNS lookups go from the phone to Google over HTTPS. They name only a biller's signing domain and selector, never the user or the email.
- The daily wake-up push (iOS) is identical for every install, connected or not, and carries no data.

**Reminders on other devices**

| Situation | Due-date reminders on other devices | Overdue display on other devices |
| --- | --- | --- |
| A primary reminder device is set and checked in within 3 days | None; the primary device sends them | Neutral state, no overdue alert |
| A primary reminder device is set but silent for 3 days | Resume, saying why | Neutral state, no overdue alert |
| No primary reminder device | As usual, and may remind about bills already paid by email | Neutral state, no overdue alert |
| No device on the account checks email | As usual | As usual |

The email device reminds and shows overdue status from its own data.

**Store privacy labels**

Email-derived data never leaves the device, so it should be declarable as not collected on both stores. Confirm the exact wording when filing.

## Security and user controls

**Security controls**

- Tokens in Keychain or Keystore, device-only; email store encrypted at rest.
- Crash reports, logs and analytics never include email content, extracted fields or biller identity. Outcome and verdict counts stay on the phone for external users: Google's Limited Use rules also cover data aggregated or derived from Gmail, so sending even counts waits on Google's written answer (see the Overview's open questions). Staff builds report counts from staff accounts.
- On iOS, what a locked phone shows follows the owner's preview setting, which an app can read but not change. The notification title carries the biller name only and the body the amount, date and question; when previews are hidden, the category shows only the title, with "Unlock to review". When the phone always shows previews, BillTap's "Hide amounts in notifications" setting, on by default, sends a body with no amount and one "Review" action that opens the app. On Android, notifications use private visibility with a public version that shows the biller only. On both, actions require unlock.
- Unverified emails are never linked or attributed to the biller; the rule and its wording are in the Experience doc. Spam is searched only for failure and past-due notices from bound senders, and only verified ones count.
- Directory files and freshness stamps are signature-checked before use, under three signing roles (see Detection and trust).
- Test-only paths, such as a QA virtual inbox and the test signing keys, are absent from release builds, checked at build time.
- Every user command accepts a fixed list of fields and rejects any other; errors are short codes that never carry mail content, addresses, amounts or tokens. The mail connector keeps only the fields the engine needs and drops message snippets and Gmail's error text.

**User controls**

- Per-bill toggle to turn email checking off.
- "What BillTap read": every email used or ignored, with sender, date, the verdict in plain words ("verified," "couldn't verify," "signing key retired"), every evaluation and re-evaluation with the decision it produced, and each decision the user made on it.
- Passive receipt notices can be switched off.
- Disconnect, or disconnect and delete email data, in one tap each, from Settings.
- "Last checked your email" on the bill sheet and in Settings.
- "Hide amounts in notifications", on by default.

**The no-AI commitment, enforced**

The detection module may not import any ML or language-model framework, including Foundation Models, Core ML, ML Kit GenAI or TensorFlow Lite. A build check fails if one is linked. This turns the marketing promise into an engineering rule.

## Sources

- [Gmail API scopes](https://developers.google.com/gmail/api/auth/scopes): restricted scopes and when a security assessment applies.
- [Restricted scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification): the assessment applies when restricted data is stored or transmitted on servers.
- [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy): Limited Use covers data aggregated, anonymized or derived from restricted scopes, not only the raw data.
- [Google: Get smart about preparing your app for OAuth verification](https://developers.googleblog.com/en/get-smart-about-preparing-your-app-for-oauth-verification/): keeping restricted data on the user's device avoids the assessment.
- [Google: Elevating user trust in our API ecosystem](https://developers.googleblog.com/en/elevating-user-trust-in-our-api-ecosystem/): permitted uses.
- [Google Cloud: Manage app audience](https://support.google.com/cloud/answer/15549945): Testing-status authorizations expire seven days after consent; Internal apps refuse users outside the organization.
- [Google Cloud: Unverified apps](https://support.google.com/cloud/answer/7454865): warnings shown for unverified sensitive and restricted scopes.
- [Google Cloud: Requesting minimum scopes](https://support.google.com/cloud/answer/13807380): separate projects for testing and production.
- [Google: Improving user safety in OAuth flows through new OAuth custom URI scheme restrictions](https://developers.googleblog.com/en/improving-user-safety-in-oauth-flows-through-new-oauth-custom-uri-scheme-restrictions/): new Android clients can't use custom URI scheme redirects by default; Google recommends Google Identity Services for Android.
- [Google Workspace Admin Help: Control which third-party & internal apps access Google Workspace data](https://support.google.com/a/answer/60757): admins can block apps or limit Gmail to trusted apps.
- [Google developer forum: is the assessment required when mail is processed on-device](https://discuss.google.dev/t/gmail-restricted-scope-is-the-casa-assessment-required-when-mail-is-processed-on-device-and-only-a-derived-subscription-list-reaches-our-server/398372): a community reply, not marked as Google staff; there is no channel to pre-classify an app.
- [Switch Labs: CASA Tier 2 and Tier 3 providers and pricing](https://www.switchlabs.dev/post/casa-tier-2-tier-3-security-review-providers-pricing-and-the-cheapest-option): lab prices listed as of 2024, from $540 for Tier 2; get a current quote.
- [Apple developer forum: Lock Screen appearance](https://developer.apple.com/forums/thread/697894): the owner's Show Previews setting decides what a locked iPhone shows, and an app can't change it.
