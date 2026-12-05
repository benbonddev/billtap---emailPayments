# BillTap — Email Payment Detection: Contracts and ownership

Nov 27, 2026 · @Ben

Each component has one owner and a fixed contract: what it takes, what it returns, and what happens when it runs twice or late. This doc owns component ownership, the contracts between components, mailbox error kinds, identity and time, and the starting limits; the rules each component applies live in the other docs. Part of the design package; the big picture is in [BillTap — Email Payment Detection: Overview](00-Overview.md).

## Ownership

Every fact has one writer. The worst failures come from one writer replacing a record that holds another writer's fields, and from an adapter pooling fields whose meanings differ.

| Component | Owns and writes | Never writes |
| --- | --- | --- |
| Mail connector | Account grants, the history cursor, page checkpoints and raw downloads | Verdicts, claims or anything on a bill |
| Signature verifier | Verdicts, with verification time, verifier version, key source and reason codes | Anything else; no other component issues a verdict |
| Biller directory | The installed rules file, freshness stamps and the highest accepted stamp sequence, template digests and qualification | Any binding's Auto permission |
| Detection pipeline | Observations and claims, each field with its meaning and source | Payments or reminders |
| Decision engine | Claim owners and proposed outcomes, computed without storage, network or notifications | Anything; the email store commits |
| Email store | The evidence store and kept ledger: email-sourced decisions, attempts and allocations, overlays, per-cycle state, processed marks and queued effects, in one commit | Synced records |
| Synced bill history | What the user entered | Anything derived from email |
| Delivery | The cycle's notification and Monitoring events, by effect ID, at the newest cycle revision | Payments or decisions |
| BillTap's bill editor and refreshes | BillTap's own cycle fields, such as the estimate and due date | The email store |
| User command boundary | Named actions carrying the decision ID, its revision and the binding revision the user saw | Anything directly; actions go through the email store, or through synced history for the user's own entries |

## Contracts

Names are illustrative; the inputs, the results and the behavior on a repeated, late or conflicting call are the requirement.

| Contract | Owner | Returns | Repeated, late or conflicting |
| --- | --- | --- | --- |
| `authorize(account, interactive)` | Mail connector | The granted account, scopes and expiry; sign-in required; or wrong account | A background call never shows anything. A grant naming another mailbox is never stored. It waits while a Disconnect for the account hasn't confirmed its revocation. |
| `search(account, generation, query, pageToken)` | Mail connector | Message IDs and the next-page token | Each page's IDs and token are checkpointed before its messages are fetched, so a stopped run resumes at the next page; an invalid token restarts that search from the last completed check. |
| `anchorTime(responseDate, monotonicNow)` | Scheduler | Anchored time and the device's skew | Taken from Google's first response in each run; with no response there is no completed check. |
| `verify(rawMessage, recipientSet, keys, at)` | Signature verifier | Verdict class, reason codes, the signing domain and selector of every aligned signature that verified, key source, verifier version and time | Key unavailable is retried as queued work, for at most 72 hours before the check may complete; any other verdict is stored once and reused by replay. The result is shared by every binding; whether its signer is accepted is decided for the final owner. |
| `acceptSigner(verdict, bindingRevision)` | Decision engine | Accepted when the binding revision accepts any of the verified aligned signers, or not accepted | Pure; asked for the final owner, never for the binding whose search found the email. |
| `activateDirectory(file, stamp, rootKey, at)` | Biller directory | Active version, digest and stamp age, or a rejection | An older version, or the active version with other content, is rejected, and so is a file whose received phrase holds a scheduled, failed, past-due or cancellation keyword, or that lists a sender domain with no aligned signing domain. A stamp signed by the wrong key, or naming a digest that isn't installed, is rejected. A stamp whose sequence is below the highest accepted, or equal to it with other content, is rejected. The last good file and stamp stand. The file and its details are written before it is reported active; startup loads the newest complete version, and the bundled file passes the same check. |
| `extractClaims(parts, bindingRevision, templateDigest)` | Detection pipeline | Claims whose every amount, date and identifier carries its value, meaning, source, locator and the event it belongs to; amounts are whole US cents or marked unsupported currency | The same input gives the same claims. It runs for each candidate owner whose label or template differs, and the decision uses the final owner's claims. |
| `resolveOwner(claim, attempts, bindings, cycles)` | Decision engine | The existing attempt the claim describes, one new owner (binding revision and cycle, marked early when the payment came before that cycle's window opened), the candidates, or none | Pure, and the same whichever binding's search found the email. A claim about an existing payment is matched in any cycle, open or closed; a new payment only in open cycles: the oldest whose window has opened or, when none has, the oldest as an early payment. A Pending payment keeps the answer, and settlement asks again. |
| `decide(claim, verdict, ownership, cycles, policy, at)` | Decision engine | An outcome with reasons, from the evaluation order in Decisions and scheduling | Pure, so it reruns after a conflict. An email's claims are decided in the order Decisions and scheduling sets, each against the state the earlier ones leave. |
| `commitDecision(decisionId, expected, changes, effects)` | Email store | Applied with the decision and evidence reference, already applied, or conflict | In its own transaction it checks everything the decision read from the email store: the bill's email revision, raised by any sender change, pause, setting change or user action on the bill; the account's connection generation; and the freshness stamp sequence and directory version. A repeated decision ID returns already applied, whichever surface sent it; a conflict, in BillTap's records or the email store, reloads and recomputes. The email's processed mark commits with the decision, so a failed commit leaves the email to be decided again. It runs in the bill's write queue, so no write lands between its revision check and its commit. |
| `resolveReview(claim, decisionId, decisionRevision, cycleRevision, bindingRevision, action)` | User command boundary | Applied, already applied, stale with the current decision, cycle changed, or sender changed | A stale action changes nothing, and the surface shows the current state. An action from an earlier binding revision records no money and teaches nothing. |
| `reconcileReminders(cycle, cycleRevision, desired)` | Delivery | Delivered or retry | One replace of the cycle's notification at the newest committed revision; an older revision changes nothing. |
| `publishMonitoring(effectId, priority, event)` | Delivery | Delivered, already delivered or retry | One effect ID delivers once, and a silent event stays silent on redelivery. |
| `completeCheck(account, generation, coverage, cutoff, checkpoint)` | Scheduler | Completed or not, with the mailbox interval covered, coverage gaps by sender and window, and any pages or deferred work left; or stale | A stale generation is dropped. Only a completed check counts toward a miss, a broken binding or an assumed payment, and a gap blocks those for its sender and window; messages handled while a search is unfinished don't count. |
| `saveCheckpoint(account, generation, expected, next)` | Mail connector | Saved or stale | Written apart from payment history. |
| `recordAuthFailure(account, generation)` | Mail connector | Needs sign-in, or stale | An error from an older generation never touches the current connection. |
| `resumeDisconnect(operationId)` | Data controls | Evidence erased, ledger stripped, credentials cleared and revocation, each done or pending | Resumes at the first unfinished step and revokes only the grant it was started for; reconnecting waits until that revocation is confirmed. |
| `transferEmailStore(package, oneTimeKey)` | Data controls | Imported, or rejected with nothing changed | All or nothing; keeps record IDs and raises the connection generation (1c). |
| `listOccurrences(bills, from, through)` | BillTap (host) | BillTap's own facts for those bills' cycles in the window, closed ones and the next one included, each with its revision; each bill's last paid amount at any age and its card target | Writes nothing, and never returns the combined view. |
| `guardedCommit(expected, commit)` | BillTap (host) | Committed, already applied, or changed, saying whether BillTap's records or the email store moved | Holds the bill's write queue, rechecks each revision, then runs the email-store commit, which makes its own checks; nothing inside it calls back into BillTap's writers. |
| `recordUserPayment(operationId, cycle, amount, date)` | BillTap (host) | Applied, already applied, already paid, or refused | A repeated operation ID never pays twice; every run and cold start resumes a pending one. |
| `readStatus()` | Any surface | Current status | Writes nothing. |

## Errors, identity and time

- **Four mailbox error kinds.** Every Gmail failure is one of: sign-in needed, message gone, page token invalid, or retry later. Sign-in needed goes through `recordAuthFailure`; a gone message is set aside; an invalid page token restarts that search from the last completed check; retry later backs off.
- **Fixed identity.** Record IDs combine the installation ID with a counter, and decision and effect IDs are stable, so a retry is recognized as the same work.
- **Injected clock.** Every timestamp on a record comes from an injected clock, so replays and tests produce identical records. Only a run's own time budget reads the device clock.
- **Pure calculations.** Outcome and allocation calculations run without storage, network or notifications, so they can rerun after a revision conflict, up to the limit below; then the operation fails and is retried as queued work.
- **Anchored time.** At the start of a run, BillTap reads the Date header on Google's first response; anchored time is that value plus elapsed monotonic time. Check cutoffs, signature age, settlement, hold ends and stamp freshness use it, and the completed check stores the device's skew. When skew exceeds 5 minutes, the run proceeds on anchored time and the bill sheet says the phone's clock looks wrong; local notifications still follow the device clock. No response from Google means no completed check, so a wrong phone clock can't end a settlement or a hold early.
- **One write queue per bill.** Email decisions, the user's manual entries and inbound sync write a bill through one queue on the phone, so a revision check and its commit have no write between them, though the email store and synced history are separate files.

## Starting limits

These are starting values. Measurements on the smallest supported phone, with a representative history, replace them before launch.

| Setting | Starting value |
| --- | --- |
| Work per run | 40 messages, 60 mailbox operations, 20 seconds |
| Gmail page | Up to 50 message IDs; a page of more than 500 is rejected as malformed |
| Parse budget per email | 128 KB of decoded text, 80 MIME parts, 12 levels of nesting |
| Retry backoff | 2 seconds, doubling to 1 hour; Gmail's Retry-After honored up to 24 hours |
| Run lease | The run's time limit plus 30 seconds |
| Delivery | 60-second lease, up to 50 items per pass |
| Revocation wait | Up to 10 seconds after local erasure, then retried as queued work |
| Calculation reruns | 12 per operation |
| Storage budgets | Bytes written per run, peak memory and time: set by measurement |
| Peak memory per run | 32 MB, with raw downloads streamed |
| Search lag allowance | 15 minutes past new mail, until contract tests measure Gmail's real lag |

## Who hands what to whom

One person can hold several roles, but each contract has one owner, so a change on one side has a named consumer and test on the other.

| Owner | Hands to the next implementer | Checks when it changes |
| --- | --- | --- |
| Directory and template author | A versioned template giving each locator its claim, meaning and eligibility, with a correctly read receipt, a look-alike statement, a scheduled notice and a summary of an earlier payment | Each document runs through the published template and the detector, and QA reports every changed case with its old and new role, amount, meaning, owner, outcome and reminder effect; authoring examples stay apart from held-out qualification emails |
| Mail and verification owners | Account-scoped sign-in, the raw-message interface and the stored verdict fields | Fakes compared with staff Gmail and DNS; a real receipt checked by an independent verifier; release builds expose only real adapters |
| Email-store owner | `commitDecision`, which applies a decision to email attempts, allocations, overlays and per-cycle state against an expected revision | Each new decision run through manual entry, refresh, retry and Undo, comparing the bill sheet, history and amount due after each step |
| UI, reminder and Monitoring owners | Named actions with the decision ID and revision shown; typed results, with delivery status reported separately | The same stale action from the bill sheet, a notification and a batch row; a pending delivery told apart from a rejected payment |
| Release engineering | Build checks: no ML frameworks, no QA inbox or test signing keys in release builds, and no email-store imports in sync, backup, analytics, logging or crash reporting | The canary scan and the catalog check pass on every build, and a clean checkout builds the exact parser and rules the tests use and reproduces the scenario report |
| BillTap app team | The host contracts, the combined reader, the derived store, reminder-engine inputs and background tasks, as the App integration work item lists | Its contract suite passes against both the fake host and the real one |

## Sources

- App integration work item, in the package as 07-BillTap-App-Integration.md: BillTap's side of these contracts.
