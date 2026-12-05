---
phase: questions
rung: heavy
drafted_by: dispatch
missions: 11
human_questions: 0
date: 2026-12-05
---

# 01_QUESTIONS: FEAT-001 knowledge inventory and question register

Goal-laden: this file never leaves the main designer. Researchers see only `02_MISSIONS.md`.

## Part 1: knowledge inventory

Labels: `verified` (with evidence), `assumed` (with why), `unknown`. Spec citations are to
`context/specs/BillTap-Email-Payment-Detection/` at source commit `5367f54`; host citations are to
BillTap `e7a512b`. Spec content is *specified*, never *built*.

Read in full by the main designer: all eight specs (00 to 07) and the README. In 05, the
catalog groups CYC and SEQ, the must-not cases, the ladder and the acceptance criteria were read
row by row; the BND, EXT, SIG, ROLE and SYNC groups were surveyed for counts and format (25, 24,
44, 18 and 40 rows), since they belong to FEAT-002's slices, and are read row by row when the
contracts they constrain are designed.

### K1. Item and scope facts

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K1.1 | FEAT-001 is the foundation stage: whole-module architecture and every inter-component contract designed and reviewed here; slices build the record model and evidence ledger, the pure decision engine, the email-store commit, and the fake host, fake mailbox and testbed; prove exercises 20, 21, 22 (module portions) | verified | D-001; REQUEST.md "Scope ruling" |
| K1.2 | BillTap is read-only; host changes are future obligations with tested seams | verified | AUTHORITY.md; SCOPE.md |
| K1.3 | Toolchain, layout, validation commands and handback format are unset and owed by this design | verified | WORKSPACE.yaml `validation: []`, `handback: null`; SCOPE.md "First design work" 2 |
| K1.4 | The module's eventual home is inside BillTap (React Native, TypeScript, Jest, path alias `@/` to `src/`); the integration doc names `@/services/email-payments/testing` for the test kit and `src/services/emailPayments/billTapEmailHost.ts` for the host adapter | verified (spec) | 07 "The module ships a test kit"; 07 "What the module calls" |
| K1.5 | The spec's API is TypeScript (`interface EmailPayments`, `BillTapEmailHost`, `HostBill`, `CardAction`, `ActResult`, `ReminderPlan`, `EmailCycleView`) and the names are proposals; "the shapes and results are the requirement" | verified (spec) | 07 "The API" |

### K2. Architecture (specified)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K2.1 | Components: mail connector, biller directory, signature verifier, binding store, scheduler, detection pipeline, evidence ledger; plus decision engine, email store, delivery, user command boundary, data controls | verified (spec) | 02 "Architecture"; 06 "Ownership" |
| K2.2 | One platform-neutral rules engine; no I/O inside it; Gmail, DNS, storage, clock and holiday calendar behind replaceable interfaces; deterministic, with record IDs and timestamps from injected sources; linear-time matching only; fixtures shared across platforms | verified (spec) | 02 "Engine requirements" |
| K2.3 | Every fact has one writer (ownership table); decision engine is pure and writes nothing; the email store commits | verified (spec) | 06 "Ownership" |
| K2.4 | Record IDs combine installation ID with a counter; decision and effect IDs are stable; every record timestamp from an injected clock; anchored time = Google response Date + monotonic elapsed | verified (spec) | 06 "Errors, identity and time" |
| K2.5 | Calculation reruns: 12 per operation, then the operation fails and is retried as queued work | verified (spec) | 06 "Starting limits"; 07 "How a decision is applied" step 4 |
| K2.6 | The module never writes BillTap except `recordUserPayment` (the user's own "Yes, I paid") | verified (spec) | 07 "Terms and ownership" |

### K3. Record model (specified; 03 and 06)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K3.1 | Records: Observation, Claim, Payment attempt, Allocation, Decision, Settled amount, Balance assertion | verified (spec) | 03 "Payments, claims and allocations" |
| K3.2 | Each claim keeps three times: effective, sent, observed; arrival order never decides what happened to money | verified (spec) | 03 same |
| K3.3 | A payment's live allocations never exceed its amount; failure or cancellation reverses allocations (not deletes) | verified (spec) | 03 same |
| K3.4 | A claim has at most one current actionable decision; newer supersedes; decisions carry owner, outcome, inputs, ID, revision | verified (spec) | 03 same |
| K3.5 | Relationship tests: copy of one email (same body hash + same Message-ID or same verified signature); same payment (confirmation number; receipt+receipt within 5 days; receipt+scheduled/assumed within S−2 to S+5 banking days; no conflicting confirmation number; schedule ID never conflicts with transaction ID) | verified (spec) | 03 "How emails relate" |
| K3.6 | Claim evaluation order within one email: statement, past-due, failed or returned, cancellation, received, scheduled, credit; all commit with the processed mark | verified (spec) | 03 "Outcomes" |

### K4. Decision engine (specified; 03)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K4.1 | 12 outcomes: Auto, Pending, Autopay assumed, Statement, Ask, Notice, Alert, Reopen, Correct, Reconcile, Review, Ignore; first-match order of 9 rules, written once as data, tests and table generated from it | verified (spec) | 03 "Outcomes" |
| K4.2 | Owner resolution precedes outcome rules; answer is one owner, several candidates, or none; only a biller-account suffix rules out; discovery is not ownership; early payments never reach Auto/Pending | verified (spec) | 03 "Who owns a claim"; "Check windows" |
| K4.3 | Matching rules: expected amount (statement > fixed to the cent > variable ±15% only without statement history); settled amount replaces all; partial, overpayment, card minimum, credits | verified (spec) | 03 "Matching rules" |
| K4.4 | Reminder-hold rule: one owner, enough money, still current, an end (autopay: end of 3rd US banking day after S; one-time: end of 1st), a backup at noon the day after the hold ends | verified (spec) | 03 "The reminder-hold rule" |
| K4.5 | Balance-as-of-statement arithmetic: remaining = past-due amount less payments effective after the statement date; returns dated after add back; reprocessing changes nothing; worked example $50+$50, $20 past due Nov 1 → $20; $10 Nov 3 → $10; return Nov 4 → $60; return Oct 28 → $10 | verified (spec) | 03 "Balance as of the statement"; 07 "The combined view" |
| K4.6 | Freshness stamp (14 days) gates template-based Auto, Pending, Autopay assumed and statement amount-setting | verified (spec) | 03 "Outcomes" last paragraph |
| K4.7 | Undo: 7 days from first showing; demotion to Ask for 2 cycles; evidence never deleted, decision recorded `rejected` | verified (spec) | 03 "Undo and demotion" |
| K4.8 | Watch period: later of next window opening and mark+14 days, at most 35 days | verified (spec) | 03 "Watch period" |
| K4.9 | Home time zone per account; every day boundary uses it | verified (spec) | 03 "Home time zone" |

### K5. Application and the combined view (specified; 03 and 07)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K5.1 | Apply a decision: read (`listOccurrences`, watch window) → decide (pure) → `guardedCommit(fingerprints, commit)` where commit checks bill email revision, connection generation, stamp sequence and directory version, and writes decision + payment/overlay + allocations + per-cycle state + Monitoring event + pending manual payment + processed mark in one transaction → on `changed` rerun ≤12 → finish pending `recordUserPayment` → `onChange` | verified (spec) | 07 "How a decision is applied" |
| K5.2 | `i_paid` saves a pending manual payment with an `operationId` in the decision commit; module then calls `recordUserPayment` outside the commit; every run and cold start resumes it; card reads "Saving your payment" until confirmed; refused keeps card actionable | verified (spec) | 03 "The user's own payment"; 07 API bullets |
| K5.3 | Delivery applies the newest saved revision; reminder change is one replace; effect IDs deliver once | verified (spec) | 03 "Durable follow-up"; 06 `reconcileReminders`, `publishMonitoring` |
| K5.4 | The combined-view rules (8 steps) are specified in 07; BillTap's `readCombinedBills` applies them, fed by the module's `cycleViews` | verified (spec) | 07 "The combined view" |
| K5.5 | The module's reminder output is `reminderPlans()` and `attention()`; BillTap's engine schedules; the module schedules nothing | verified (spec) | 07 "Reminders" |

### K6. Host contract (specified; 07) and host facts (to verify)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K6.1 | `BillTapEmailHost`: `listOccurrences`, `guardedCommit`, `recordUserPayment`; `HostBill` shape including fingerprint, remainingCents = max(0, owed − adjustment − payments), `pendingPayment`, debt | verified (spec) | 07 "What the module calls" |
| K6.2 | The spec cites host line numbers (`billCurrentObligations.ts:123-134`, `:156-185`; `billService.ts:483`; `billPaymentLifecycle.ts:110`; `currentSettlement.ts:44`; `reminderRuntime.ts:173`, `:160`; `reconciler.ts:327`; `compile.ts:191`; `paymentOrchestrationService.ts:648-668`; `reminderStateRepository.ts:33`; `billsSource.ts:90`, `:104`) without pinning a revision | unknown | HOST-REFERENCE.md: research leads, not proof |
| K6.3 | Of the setup's 11 research leads, 7 exist at the cited paths at `e7a512b`; the 4 notification files live under `src/services/notifications/` | verified | coordinator check 2026-12-05 (`test -f`) |
| K6.4 | (Existence only; content out of scope under D-003.) BillTap contains a prior, unwired implementation, `src/services/email-payments/` (about 11,200 lines; "billtap-email-payments 1.0.0", imported 2026-10-20 from an Oct 20 spec), with tests under `__tests__/services/email-payments/` and npm scripts; and orphaned tests under `__tests__/services/email-payment-detection/` importing a missing `@/services/email-payment-detection/` source | verified (existence only) | coordinator check 2026-12-05; its README and `docs/BILLTAP-IMPORT.md`, `docs/SOURCE-SPEC.md` (dated Oct 20, 2026) |
| K6.5 | (withdrawn) The prior implementation is out of scope: not inspected, reused or copied | verified (ruling) | D-003 |
| K6.6 | The real behavior of BillTap's occurrence locks, fingerprint, manual-payment lifecycle and its request-ID idempotence, `listOccurrences`-equivalent reader | unknown | to research |

### K7. Data model, residency and data controls (specified; 04)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K7.1 | One email store: a separate SQLite file, encrypted at rest, excluded from sync and backups, in two parts in one file so a decision is one transaction: the **evidence store** (accounts, bindings, observations, claims, decisions, read log, checkpoints, completed checks, cached keys) and the **kept ledger** (email payment attempts, allocations, overlays, fingerprints, per-cycle state) | verified (spec) | 04 "Data model and storage" |
| K7.2 | Record schemas: EmailAccount, BillEmailBinding (with revision), Observation, Claim, PaymentAttempt, Overlay, Allocation, PendingManualPayment, Decision, CompletedCheck, DkimKeyCache, ProcessedMessage, DirectoryVersion, FreshnessStamp, EmailFingerprint, DisconnectOperation, CycleState | verified (spec) | 04 schema block |
| K7.3 | Three replay promises: historical replay from stored claim, verdict and inputs (no DNS, no email; parsing not replayed); repeat delivery has no further effect; re-evaluation creates a new superseding decision, never rewrites | verified (spec) | 04 "Three replay promises" |
| K7.4 | Disconnect and Delete email data: resumable operations with recorded steps; evidence links stripped before evidence erased; what each keeps (table) | verified (spec) | 04 "What each control keeps"; "Mail connection" |
| K7.5 | Storage discipline: reads write nothing; a no-op writes nothing; checkpoints apart from payment history; a damaged store gives a controlled error and falls back to normal reminders; pruning after 120 days | verified (spec) | 04 "Storage discipline" |
| K7.6 | `EmailDerived<T>` wrapper refused by sync, backup, analytics, logging and crash encoders; import build check; differential canary (BillTap side) | verified (spec) | 04; 07 "Residency" |
| K7.7 | No-AI build check: the detection module may not link any ML or language-model framework | verified (spec) | 04 "The no-AI commitment" |
| K7.8 | Reason codes with erasable parameters render every explanation, so nothing surviving Disconnect names sender or message | verified (spec) | 04 Disconnect bullet; MN-56 |
| K7.9 | Commands accept a fixed field list; errors are short codes carrying no mail content, addresses, amounts or tokens | verified (spec) | 04 "Security controls" |

### K8. Testing (specified; 05)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K8.1 | Three layers: engine (crypto, parsing, matching real; DNS, clock, calendar faked), sync (Gmail, DNS, storage, clock as stateful fakes), BillTap surfaces (scripted stand-in) | verified (spec) | 05 "Test layers" |
| K8.2 | Eleven checks after every step: trust direction, no links from unverified mail, replay, linear time and bounded memory, allocation, backup reminders, field meaning, field ownership, residency, reminder present, one owner; generated event sequences with a small reference model as oracle; shrinking into SEQ rows | verified (spec) | 05 "Checks after every step" |
| K8.3 | Executable outcome table: evaluation order written once as data; tests enumerate the input space and assert exactly one outcome per combination | verified (spec) | 05 same |
| K8.4 | Catalog as data: one file with ID, group, text, expected behavior, phase, status; build fails on an active ID with no test, an unknown ID, or a reused retired ID; 235 rows (BND 25, EXT 24, SIG 44, ROLE 18, CYC 44, SYNC 40, SEQ 40) plus MN-01..MN-73 | verified (spec) | 05 "Scenario catalog"; "Must-not cases"; row count by the main designer |
| K8.5 | Harness needs: directory and stamp signer with test keys; triggers; notification scheduler (64 limit, Android replays); sinks with canary; transfer stand-in; settable Google Date header; second device; store and scheduler that fail a chosen write or delivery once | verified (spec) | 05 "Built and tested before switch-on" |
| K8.6 | Test kit exports (07): `createFakeHost()` with `payByHand`, `startUndoWindowPayment`, `editReconciliation`, `editBill`, `deleteBill`, `holdLocks`, `failNext('commit'|'reconcile'|'record_user_payment')`; `createFakeMailbox()`; `createTestbed()` with `restart()` and `snapshot(billId)`; one contract suite `describeBillTapEmailHost(name, makeHost)` for fake and real hosts | verified (spec) | 07 "Testing and acceptance" |
| K8.7 | Exercise 20 (module portion): two accepted $50 payments on a $100 cycle, verified statement dated Nov 1 showing $20 past due naming neither → history keeps both, $20 due, reminder returns, ask whether one didn't go through; holds "with a real reconstructed obligation attached" (host part deferred). Catalog: SEQ-22, CYC-41 | verified (spec) | 07 exercise 20; 05 SEQ-22, CYC-41 |
| K8.8 | Exercise 21: "Yes, I paid", stop right after the decision commits; repeat with BillTap refusing → on restart recorded once with the same `operationId`; card reads "Saving your payment" until then; refused shows why and stays actionable. Catalog: SEQ-37; MN-65 | verified (spec) | 07 exercise 21; 05 SEQ-37 |
| K8.9 | Exercise 22: compile a "paid" plan and hold it; Undo; let the restored reminder deliver; release the old plan → old plan dropped, restored reminder stays. Catalog: SEQ-23, SEQ-31. Module portion: revisioned `reminderPlans` and delivery at newest revision; the engine-side drop of older plans is BillTap's | verified (spec) | 07 exercise 22; 05 SEQ-23, SEQ-31 |

### K9. Experience (specified; 01)

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K9.1 | Flows A to H; one wording rule: biller named only for verified mail on directory bindings, domain for user-captured; unverified mail never linked or attributed | verified (spec) | 01 "Flows", "Wording" |
| K9.2 | Every answer maps to exactly one `CardAction` or method; a contract test walks the wording table against the action table | verified (spec) | 07 "Every button has one action" |
| K9.3 | Stale card: changes nothing, opens the bill as it is now; after a sender change says so ("The sender for this bill changed. Review this payment again.") | verified (spec) | 01 C.7; wording table |

### K10. Detection and trust (specified; 02): what the foundation must leave room for

| # | Fact | Label | Evidence |
| --- | --- | --- | --- |
| K10.1 | Pipeline stages: sync, dedupe, header check, verify, parse, classify, extract, decide | verified (spec) | 02 "Sync and pipeline" |
| K10.2 | Verdict classes: verified, not_qualifying, unsigned, key_unavailable, key_retired, failed (with reason codes); verdict computed once, stored, never recomputed | verified (spec) | 02 "Signature verification" |
| K10.3 | Field meaning travels with every amount, date and identifier from locator to decision; only a biller-account suffix rules out | verified (spec) | 02 "Field meaning" |
| K10.4 | Completed check and coverage gaps are records the decision engine consumes (absence-based decisions need coverage with no gap ending at least 15 minutes before the last search) | verified (spec) | 02 "Completed check", "Coverage" |
| K10.5 | Directory file and freshness stamp: signed, versioned, literal data only; stamp sequence monotonic; Auto needs a stamp within 14 days | verified (spec) | 02 "Biller directory", "Freshness stamp" |

## Part 1b: mental walk (notes)

- **Where it lives.** Nowhere yet. The module is new source in this repository; its eventual consumer
  is BillTap (React Native 0.80, TypeScript, Jest, `@/` alias). A prior implementation of an
  earlier spec sits unwired in BillTap. Placement, toolchain and package boundary are this
  design's decisions.
- **Patterns to match.** BillTap's TypeScript conventions and compiler strictness, so the module
  drops in; the prior implementation's choices are evidence, not authority.
- **Contracts to satisfy.** The v2.13 public API (07) and host contract (`BillTapEmailHost`);
  the record model (04); the contracts table (06). Host-side shapes the module consumes
  (`HostBill`, fingerprints, `OccurrenceKey`, `PaymentId`) must match what BillTap can provide,
  or be recorded as future host obligations.
- **What breaks if it changes.** Nothing in BillTap now (read-only). Inside the module: the
  record model and commit contract are the seams every later slice depends on.
- **How it is tested.** A test kit is itself a deliverable: fake host, fake mailbox, testbed,
  the catalog as data, and the eleven checks. Real-host contract runs are deferred.
- **Claims to verify (Type C).** The spec's host line citations (K6.2); the existence and nature
  of the prior implementation (K6.4, K6.5); that BillTap's lifecycle already recognizes a
  repeated request ID; that `readCurrentBillObligations` starts at today.

## Part 2: routed question register

| Q | Question | Route | Blocking | Notes |
| --- | --- | --- | --- | --- |
| Q-01 | What does BillTap's occurrence reconstruction return today (shape, keys, window parameters, fingerprint inputs), and what would a `listOccurrences` adapter need beyond it? | research | yes (host seam types) | Type A+B; verifies 07's citations |
| Q-02 | How do BillTap's write locks work (`withBindingWriter`, `withBillOccurrencesLocks`): ordering, reentrancy, lock scope, interplay with cash reconciliation? | research | yes (`guardedCommit` semantics) | Type A |
| Q-03 | How does BillTap's manual-payment lifecycle handle a repeated request ID, refusals, terminal states, and the in-app Undo window? | research | yes (`recordUserPayment` results) | Type A+B |
| Q-04 | What test harness does BillTap have for real-SQLite lifecycle tests, and how would a shared host contract suite later run against it? | research | no | Type A |
| Q-05 | (withdrawn, D-003) What does the prior `src/services/email-payments/` implementation contain, component by component (data model, persistence and transactions, decision logic, outbox, API, tests)? | research | yes (reuse or rebuild) | Type A; neutral inventory, no conformance verdict |
| Q-06 | (withdrawn, D-003) What did the orphaned `email-payment-detection` tests expect of their missing module, and does its source exist anywhere in the repository? | research | no | Type C |
| Q-07 | What toolchain must the module match to drop into BillTap later (TypeScript and Jest config, path aliases, module resolution, available dependencies such as SQLite drivers and `tsx`, Node version)? | research | yes (toolchain choice) | Type B+C |
| Q-08 | What storage stack does BillTap use (SQLite driver, encryption, transaction API, backup exclusion), and how is a second database file opened? | research | yes (email-store commit) | Type A |
| Q-09 | What inputs and revision handling does BillTap's reminder engine have (`deriveBillReminderInputs`, runtime, reconciler, compile budget), so `ReminderPlan` and `attention()` can feed it? | research | no (contract shape for later) | Type B |
| Q-10 | How does BillTap resolve current settlement and debt replay (`resolveCurrentBillSettlement` precedence, `debtInterestReplay`, balance-as-of in `paymentOrchestrationService`), so `cycleViews` matches the combined reader's needs? | research | no | Type B |
| Q-11 | How are BillTap's identifiers, civil dates, money and time zones represented (OccurrenceKey, PaymentId, cents, ISO dates, zone handling, ID generation)? | research | yes (shared types) | Type B |
| Q-12 | Which BillTap events and cache rules exist for payment status (`BILL_PAYMENT_STATUS_CHANGED`, `invalidationRules.ts`), for the `onChange` contract? | research | no | Type B; may bundle with Q-09 |
| Q-13 | Where does the module's source live and how does it hand back (this repository as the package, handed back as a subtree or package into BillTap)? | design decision (main) | no | Not an owner question: SCOPE.md assigns it to the design |
| Q-14 | (withdrawn, D-003) Port, adapt or rebuild the prior implementation, per component? | design decision (main), after Q-05 | no | Recorded as a ruling with evidence |

No human questions at this point. No consultant is bound for this module.

## Part 3: mission adjudication (drafted_by: dispatch)

A blind Sonnet drafter (payload: REQUEST.md, SCOPE.md, HOST-REFERENCE.md, the specs and a
read-only browse of BillTap; no access to this file) returned 14 candidate missions. Adjudication:

| Drafted | Became | Change |
| --- | --- | --- |
| M-1..M-7 | M-1..M-7 | Adopted; light edits (M-4 asks for balance with revision and as-of; M-6 adds `exactOptionalPropertyTypes`) |
| M-8 (prior tree, public surface) | M-8 + M-9 | Split: M-8 public surface, ports, state, storage and commit boundaries; new M-9 traces the prior tree's domain records and decision logic in depth (Q-05). Removed the anchoring phrase "should be none" from the boundary-import check |
| M-9 | M-10 | Adopted (Q-06) |
| M-10..M-13 | M-11..M-14 | Adopted; M-14 adds a database-encryption finding (Q-08) |
| M-14 (ratchet and paid-field readers) | dropped | Its subject (routing BillTap's paid-field readers through a combined reader) is a host Phase 2 obligation, not a fact this stage's design depends on; the design records it as a future host obligation citing the spec's figure as unverified |
| none | M-15 | Added: the prior tree's detection, directory and connector components, since this stage designs the whole module's architecture and contracts (Q-05) |

Register mapping: Q-01 → M-2, M-5; Q-02 → M-3; Q-03 → M-1; Q-04 → M-7; Q-05 → M-8, M-9, M-15;
Q-06 → M-10; Q-07 → M-6; Q-08 → M-14; Q-09 → M-11; Q-10 → M-13; Q-11 → M-4, M-5; Q-12 → M-12.
Q-13 and Q-14 remain the main designer's decisions after research.

Sanitization: every block re-read as a researcher would; `tools/validate_missions.py` exit 0
(15 missions, 0 fails) with forbidden tokens `receipt`, `Auto`, `foundation`, `the feature`,
`the module`, `the design`, `detection pipeline`, `late fee`, `on-device`, `privacy`.

## Part 4: D-003 (2026-12-05)

The owner ruled the earlier email-payments code in BillTap out of scope: not inspected, reused or copied. Missions M-8, M-9, M-10 and M-15 were stopped before writing and withdrawn; Q-05, Q-06 and Q-14 are withdrawn; K6.5 is closed by the ruling. The mission drafter's notes about that code are not used. Remaining missions: M-1..M-7 and M-11..M-14 (11). In M-6's report, findings about `tsconfig.email-payments.json` and `scripts/check-email-payments-boundaries.js` are excluded when folded.
