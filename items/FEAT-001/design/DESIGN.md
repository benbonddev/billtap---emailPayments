---
revision: 17
item: FEAT-001
method: design-plan-next 0.3.2
rung: heavy
shelf_life: until any cited BillTap file changes at a new pinned commit, or 2027-01-31, whichever is first
---

# FEAT-001: Email Payment Detection foundation stage

## Overview

The Email Payment Detection module confirms bill payments from verified biller emails, on the
phone, with fixed rules and no AI (v2.13 specs, `context/specs/BillTap-Email-Payment-Detection/`).
This repository builds it as **its own implementation** (D-003), later handed back into BillTap,
which is read-only until the owner's Phase 2 (AUTHORITY.md).

This stage (D-001) designs the **whole module's architecture and every contract between its
components**, and builds the **foundation**: the record model with the evidence store and kept
ledger, the pure decision engine, the email-store commit on two stores, the application layer the
integration exercises need, and the test kit (fake host, fake mailbox, testbed, contract suites,
scenario catalog). It proves the module portions of integration exercises 20, 21 and 22
(07 "Acceptance: BillTap 1a", "Build order"). Detection, the Gmail connector, the signature verifier,
the biller directory, the scheduler and the mail-dependent API are FEAT-002's, built against the
contracts frozen here.

Everything this stage claims is **specified** by the v2.13 specs and this design; what is **built**
is what the slices land with their tests; nothing here is **available** to a BillTap user until the
owner's Phase 2 integrates it. Tests in this stage run production decision, store and application
code with the detection pipeline replaced by an evidence stand-in (DD-07), and with BillTap replaced
by the fake host. Every test's `describe` name begins with the substrate it ran on (`[logic]`,
`[memory-store]`, `[sqlite]`, `[fake-host]`), and every claim in the stage report carries the labels of
the tests behind it; no test in this stage is labelled `[real-adapter]` or `[device]` (SCOPE.md).

## Scope

- **S-A. Package and toolchain** (DD-01..DD-04): `src/` as the module package with relative imports
  only and zero runtime dependencies; TypeScript 5.8 strict-plus, Jest 29 with babel-jest; validation
  commands `npm run typecheck`, `npm test`, `npm run check`; handback by subtree with a manifest.
- **S-B. Core** (DD-05, DD-15, DD-19, DD-20): value types, the residency brand, anchored time, ports,
  in-module SHA-256 and HMAC-SHA-256, the pure banking calendar, the zone calendar port and its `Intl`
  implementation.
- **S-C. Records and stores** (DD-08, DD-12, DD-17): the 04 record model; the `EmailStore` port; the
  memory store and the SQLite store over an async driver; one store contract suite.
- **S-D. Decision engine** (03, 06): `acceptSigner`, `resolveOwner`, the evaluation order as data and
  `decide`, matching, allocation, statement balance-as-of, the hold rule, settlement, watch periods,
  Undo and demotion, freshness effects, shadow results, the anchored-time absence rule, the
  displacement rule, and `combineCycle` (DD-06).
- **S-E. Application layer** (07, DD-13, DD-14, DD-16, DD-21): `ingestEvidence`, the apply-decision
  flow with `guardedCommit` and reruns, pending manual payments with resume, `act` with card tokens,
  `reevaluate`, `markShown`, and the reads `cycleViews`, `billStatus`, `reminderPlans`, `attention`,
  `monitoringEvents`, `readLog`, `onChange`.
- **S-F. Test kit** (DD-07, DD-10, DD-11): fake host with `describeBillTapEmailHost`; fake mailbox with
  `describeMailConnector`; `describeEmailStore`; the testbed with evidence stand-in, privileged binding
  setup, `restart()` and `snapshot()`; the reference reminder engine. The scenario catalog file and its
  check are FEAT-002's (D-001); this stage's tests cite catalog IDs in their titles.
- **S-G. Contracts for FEAT-002 and the host** (DD-18): every 06 contract placed; FEAT-002 ports and
  seam records defined; host obligations documented with contracts and tests or recipes.

## Non-goals

- **Detection, verification, directory, connector, scheduler and sync behavior.** FEAT-002 builds them
  (D-001); their contracts are frozen here.
- **The mail-dependent API** (`connect`, `cancelPartialGrant`, `disconnect`, `deleteEmailData`,
  `findSenders`, `bindSender`, `dismissConnectPrompt`, inbox setup, `check`,
  `accounts`): FEAT-002, because each needs the connector or binding flows. Their signatures are
  frozen here as 07 gives them.
- **Any change to BillTap**: the owner's Phase 2. Missing host capabilities are obligations.
- **Reading or reusing the earlier email-payments code in BillTap** (D-003): no agent opens
  `src/services/email-payments/`, `__tests__/services/email-payments/` or
  `__tests__/services/email-payment-detection/` in the BillTap checkout, in design, review or build.
- **Real Gmail, DNS, device, or BillTap-adapter verification**: out of this stage by SCOPE.md.
- **The acceptance claim "module accepted for host integration"**: FEAT-002's (D-001).

## Conventions

- **Toolchain** (DD-02): TypeScript 5.8 with `strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noImplicitReturns`;
  Jest 29 with babel-jest, `@babel/preset-env` (Node target) and `@babel/preset-typescript`;
  `better-sqlite3` 11.10.0 as a dev dependency only; Node 22. No runtime dependency in `package.json`.
- **`Random`** (`src/ports/random.ts`, DD-40): `{ bytes(n: number): Uint8Array }`, taken by the store's
  one composition root (`openEmailStore`, C3) and used only for `storeNonce`; BillTap supplies it (H-10), the test kit a seeded one.
- **`npm run check`** (DD-03, DD-16, DD-19) fails on: a non-relative import in `src/` outside
  `src/testing/` (Node built-ins and dev dependencies are allowed in `src/testing/` only); any
  `dependencies` entry in `package.json` without a ruling; an ML or language-model package name
  anywhere (04 "The no-AI commitment"); `Date.now`, `new Date()` without an argument, `Math.random` or
  `crypto.getRandomValues` in `src/` outside the `Clock` implementation; an import of
  `src/testing/` from any **non-test** file outside it (test files are `**/__tests__/**` and `*.test.ts`);
  an export of `ingestEvidence` or any `src/testing/` symbol from `src/index.ts`; and `new MemoryEmailStore`
  or `new SqliteEmailStore` outside `src/app/openStore.ts` and the store suites (C14-2).
- **Every slice's ship criterion** includes `npm run typecheck && npm run check` besides its tests, and the
  coordinator records the three validation commands in `WORKSPACE.yaml` when S1 lands, so every later
  slice is checked by them.
- **Money** is whole US cents in a JavaScript number that is a safe integer (`Cents`); no floats are
  ever produced by arithmetic on money. **Civil dates** are `YYYY-MM-DD` strings compared
  lexically; **instants** are ISO 8601 UTC strings with `Z`.
- **No ambient time or randomness** in `src/` outside the `Clock` implementation;
  enforced by `npm run check`.
- **Results, not throws**: every outcome the specs name is a returned result; only a broken store or
  a programming error throws (07 "Expected outcomes never throw").
- **Claim labels** in this design: `verified` (read at the cited path and commit), `proposed — new`
  (created by this design), `assumed` (with flip cost), and spec citations as `03 "Outcomes"`.
- **Catalog IDs in tests**: a test that proves a scenario or must-not case names its ID in brackets in
  its title, for example `it('[SEQ-22] reopens for $20 and keeps both payments', …)`.
- **Module layout** (`proposed — new`):

```text
src/
  index.ts                 public entry point: createEmailPayments, public types (no seams)
  core/                    value types, brand, anchored time, ids, digests, calendars, results
  records/                 the 04 record model, codecs, schema version
  store/                   EmailStore port, MemoryEmailStore, SqliteEmailStore, SqlDriver port
  engine/                  pure: acceptSigner, resolveOwner, outcome table, decide, money, time, combineCycle
  app/                     ingestEvidence, apply flow, act, cards, reads, pending payments, onChange
  ports/                   BillTapEmailHost and FEAT-002 contracts (MailConnector, SignatureVerifier, ...)
  testing/                 test kit: fakes, suites, testbed, stand-ins, catalog (excluded from release)
scripts/check.mjs          the guard script behind `npm run check`
```

## Decisions

The register with alternatives and premises is `04_DECISIONS.md` (DD-01..DD-21); this section is its
public face for a reader of this file.

| ID | Decision (short) | Basis |
| --- | --- | --- |
| DD-01 | This repository is the package; relative imports; zero runtime deps | P-5 |
| DD-02 | TS 5.8 strict-plus; Jest 29 + babel-jest; better-sqlite3 for SQL tests | P-5, P-8 |
| DD-03 | Validation: `typecheck`, `test`, `check` | |
| DD-04 | Handback: subtree copy; manifest with runtime and test-only sections; not the occupied path | D-003 |
| DD-05 | Ports for outside capabilities only; banking calendar is pure engine logic | P-6 |
| DD-06 | One `combineCycle` for the combined-view arithmetic, called by engine and host | Upgrade Test |
| DD-07 | Evidence enters through `ingestEvidence(observation, claims)` | |
| DD-08 | Store port; memory and SQLite stores; one store contract suite | P-4, P-8 |
| DD-09 | Opaque occurrence keys; `replaces` lineage; the displacement rule | P-1 |
| DD-10 | Scenario catalog is FEAT-002's; tests here cite IDs in titles | D-001 |
| DD-11 | Fake host and fake mailbox each pass their contract suite | |
| DD-12 | Derived decision and effect IDs, plus a content digest | |
| DD-13 | Card tokens are store references | |
| DD-14 | Revisioned reminder plans; drop-older protocol in the reference engine | |
| DD-15 | Time governed by the transition table C4a; `runDeadlines` is the anchored entry | MN-47, MN-25 |
| DD-16 | Seams are module-internal; test kit fenced from release | |
| DD-17 | Async `SqlDriver`; every store operation, reads included, through one queue | |
| DD-18 | Contract inventory (in `Contracts` below) | D-001 |
| DD-19 | In-module SHA-256 and HMAC; `SecretStore`; `SignatureCrypto` port for FEAT-002 | |
| DD-20 | `EmailDerived<T>` is a frozen box with a runtime tag | |
| DD-21 | `recordUserPayment` carries every field a resume needs | P-2 |
| DD-22 | Cycle-level decisions: re-ask, earlier-cycle card, displaced-payment picker, missing-after-due | exercise 21 |
| DD-23 | Revisions by the write-effect table C3a; plan and card stamps inside the transaction via one finalizer | 06 |
| DD-24 | Interpretations per candidate owner in the evidence seam and on `Claim` | MN-59 |
| DD-25 | A "Yes, I paid" amount is the user's or BillTap's, never the email's | principle 1 |
| DD-27 | A BillTap payment after an email payment is linked, not doubled | 07, 01 H.3 |
| DD-28 | A past-due statement yields a past-due claim and a statement claim | 02, 03 |
| DD-29 | Reminder plan: email-side digest in the finalizer; built at read time with a host read | 03, EX-22 |
| DD-30 | A linked pair is one transfer: returns, Undo and BillTap removal handled as one | MN-04, EX-17 |
| DD-34 | A payment recorded through "Yes, I paid" is never linked or counted once with an email payment that was already counted when the user answered | C9-3 |
| DD-35 | "Yes, I paid" stays within BillTap's ceiling and always carries a settlement intent; pre-fill only when BillTap and the combined view agree | principle 4, principle 7, C9-2 |
| DD-38 | The host port is re-derived from BillTap's code, not taken from 07: BillTap's own remaining is authoritative for its side (a dated payment settles unless classed partial); no adjustment field | M-17, C10-1 |
| DD-39 | The adapter records "Yes, I paid" as a `reconciliation`-source payment, begin and finalize in one transaction, rolled back unless applied; outcomes map by class, and an unknown error with nothing written is a refusal | M-17, C10-2 |
| DD-40 | The identity salt carries a random per-store nonce, so a new store never repeats a lost store's IDs | C10 open item |
| DD-41 | Monitoring reads events by store sequence, not by device time | C10-3, SYNC-29 |
| DD-42 | A bill BillTap cannot read gets no money decision that run and a visible note; an occurrence BillTap has a question about is decided under 03's degraded-trust rule (protection-removing outcomes downgraded, protective ones unchanged) | M-17 1.4, principles 4, 5 and 7, C12-4, C14-1 |
| DD-43 | A refused "Yes, I paid" becomes a fresh "Couldn't save this payment" card, decided from a fresh read | 01, 07, C11-2 |
| DD-44 | (folded into DD-45) | C11-3 |
| DD-45 | A BillTap settle stands only while the payments it rested on, and its own amount, are unchanged: one exhaustive table | C11-3, C12-1, C12-2; 07 exercises 34, 37 |
| DD-46 | "Yes, I paid" on a cycle BillTap already shows settled is kept on the email side as the user's manual payment | C12-1 |
| DD-47 | Event keys are computed by the evidence seam; owner resolution runs once per event position, and an event with no single owner is one decision that asks | C12-3, C13-3 |
| DD-48 | Monitoring sequence numbers come from a never-erased store counter, with a store identity | C13-2 |
| DD-26 | Entry points and re-decision eligibility; awaitable `resume()`; `already_paid` terminal | |

Premise statuses: P-1, P-2, P-3, P-4 verified; P-6 verified in use by the host; P-5, P-7, P-8 assumed (`04_DECISIONS.md` section
3). Material unresolved obligations: none inside the module; host obligations are listed under
`Required Downstream Updates`.

## Contracts (seams: exact)

Names in this section are `proposed — new` unless a host citation says `verified`. Spec citations
are the authority for behavior; these shapes are the module's binding interface.

### C1. Core values and ports (`src/core/`)

```ts
export type Cents = number;            // a safe integer of whole US cents; money is never fractional
export type CivilDate = string;        // 'YYYY-MM-DD'
export type Instant = string;          // ISO 8601 UTC, ending in 'Z'
export type IanaZone = string;
export type BillId = string;
export type PaymentId = string;        // a payment the user entered in BillTap
export type OccurrenceKey = string;    // BillTap's opaque occurrence identifier, stored as-is (P-1)
export type EmailPaymentRef = string;  // an email PaymentAttempt id
export type CardToken = string;        // a Card record id (DD-13)

export interface EmailDerived<T> { readonly emailDerived: true; readonly value: T }   // DD-20: a frozen box
export function isEmailDerived(x: unknown): x is EmailDerived<unknown>;             // for BillTap's writers to refuse at run time
export function readEmailDerived<T>(box: EmailDerived<T>): T;                       // display and the derived store only (H-11)

export interface AnchoredInstant {     // DD-15
  readonly at: Instant;
  readonly source: 'google_date' | 'none';
  readonly skewMs: number;             // device clock minus anchored time; 0 when source is 'none'
}
export interface Clock { now(): Instant; monotonicMs(): number }       // device time only
export interface ZoneCalendar {
  civilDate(at: Instant, zone: IanaZone): CivilDate;
  instantAt(date: CivilDate, minuteOfDay: number, zone: IanaZone): Instant; // e.g. noon = 720
  isValidZone(zone: IanaZone): boolean;
}
export interface SecretStore {                 // device-only, survives app restarts, not reinstalls (DD-19)
  fingerprintKey(): Promise<Uint8Array>;      // 32 bytes
  installationId(): Promise<string>;          // the store's ID prefix (06 "Fixed identity")
}
```

- **Digests** (DD-19): `sha256Hex(data: Uint8Array | string): string`, `hmacSha256Hex(key: Uint8Array,
  data: Uint8Array | string): string` (UTF-8 for strings), `stableStringify(value): string` (sorted
  keys, no whitespace, `undefined` omitted). Proven on FIPS 180-4 example messages and RFC 4231 test
  cases 1 to 7.
- **Banking calendar** (DD-05, 03 "Autopay"): `bankingCalendar(input: { closuresAdded: CivilDate[];
  closuresRemoved: CivilDate[] }): BankingCalendar` with `isBankingDay(d)`, `addBankingDays(d, n)`,
  `endOfNthBankingDayAfter(d, n): CivilDate`. Federal Reserve holidays are computed from their fixed
  rules for any year (New Year's Day, Martin Luther King Jr. Day, Washington's Birthday, Memorial Day,
  Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving, Christmas). The
  observance rule is the Federal Reserve's published one: a holiday on a Sunday closes the following
  Monday; a holiday on a Saturday closes nothing extra (the Friday before stays a banking day). The
  rules follow 02 "Biller directory", and the authority for the test list is the Federal Reserve's
  published holiday schedule, and the
  directory's added and corrected closures are applied on top; weekends are never banking days. The
  calendar carries `version` (the rule code's version plus a digest of the closures); every decision
  stores it and each deadline it computed, so replay never recomputes a date with newer code.
- `ZoneCalendar`'s default implementation uses `Intl.DateTimeFormat` (P-6, verified in use by BillTap).

### C2. Records (`src/records/`): the 04 data model, persisted

Every record has `id: string` allocated by the store (C3) or derived from its decision (DD-12), except where a key is named. Part: **E** evidence
store, **K** kept ledger (04 "Data model and storage"). Field meanings are 04's; types below.

| Record | Part | Fields (types) |
| --- | --- | --- |
| `EmailAccount` | E | provider `'gmail'`; emailAddress; recipientSet `string[]`; sendAsRefreshedAt `Instant?`; historyCursor `string?`; tokenRef `string`; status `'active'\|'needs_reauth'\|'revoked'`; connectedAt `Instant`; generation `number`; homeTimeZone `IanaZone`; searchOwedFrom `Instant?` |
| `BillEmailBinding` | E | billId; accountId; revision `number`; kind `'biller'\|'processor'\|'payer'`; senderDomain; signingDomains `string[]`; payeeName?; accountSuffix?; subjectPatterns `{role, text}[]`; ignoreSubjects `string[]`; amountLocator?; statementLabel? `{label, meaning, confirmed}`; positionCandidates `unknown[]`; learnedPosition?; directoryEntryId?; autoBasis? `{templateId, digest}`; statementSeen `boolean`; probation `boolean`; boundBy `'auto_association'\|'user'`; autoLevel `'ask'\|'auto'`; assumeAutopay `boolean`; rangeIsWholeBill `boolean`; demotedCyclesLeft `0\|1\|2`; consecutiveMisses `number`; status `'active'\|'broken'\|'paused'`; offers `{assumeAutopay: 'unoffered'\|'offered'\|'declined', usualRange: …}`; confirmedAt `Instant?`; lastMatchedAt `Instant?` |
| `Observation` | E | accountId; providerMessageId; discoveredVia `{bindingId, revision}`; location `'inbox'\|'spam'`; copyKeys `{messageId?, bodyHash?, signatureValues: string[]}`; verdict `Verdict`; deferredReason?; setAsideReason?; parserVersion; sentAt `Instant`; observedAt `Instant` |
| `Verdict` (embedded) | E | class `'verified'\|'not_qualifying'\|'unsigned'\|'key_unavailable'\|'key_retired'\|'failed'`; reasonCodes `string[]`; decidingSignature? `{domain, selector, algorithm, keySizeBits, dnssecAd}`; verifiedSigners `{domain, selector}[]`; verifiedAt `Instant`; verifierVersion; keySource? `'cache'\|'dns'` |
| `Claim` | E | observationId; eventIndex `number` (the event's position in the email as the parser lists events, the same in every interpretation); eventKey `string` (computed by the evidence seam, DD-47: `${eventIndex}:${kind}` for a claim of the event's single owner, `${eventIndex}:owner` for an event with no single owner); interpretation `{bindingId, revision}` (DD-24); kind `'scheduled'\|'received'\|'failed'\|'returned'\|'cancelled'\|'past_due'\|'credit'\|'statement'`; amounts `{amountCents?, currency: 'usd'\|'unsupported', meaning (04 list), source: 'locator'\|'template'\|'generic', locatorId?, templateDigest?}[]` (a payment claim carries exactly one paid, scheduled, failed or credit amount; a statement may carry several, for example statement balance, minimum due and an explicit $0.00 past due); effectiveDate `CivilDate`; dateMeaning `'payment'\|'scheduled'\|'statement'\|'due'\|'sent'`; identifiers `{value, meaning: 'biller_account'\|'funding'\|'processor_customer'\|'unknown'}[]`; confirmationNumber?; scheduleId?; plainTextAgrees `boolean`; attemptId? |
| `PaymentAttempt` | K | billId; revision `number` (raised by any change to this attempt; payment-row tokens stamp it); bindingRevision; amountCents; effectiveDate; source `'scheduled'\|'reported'\|'recorded'\|'assumed'\|'manual'` (`manual`: DD-46, the user's "Yes, I paid" that BillTap could not take; no evidence); lifecycle `'scheduled'\|'accepted'\|'failed'\|'cancelled'\|'withdrawn'` (all but scheduled and accepted final); withdrawnBy? `'undo'\|'remove'` (a withdrawn payment counts for nothing, is never added back after a statement, and is left out of `emailPayments`; the read log keeps it); linkedPaymentId `PaymentId?` (DD-27); endedOn?; confirmationNumber?; scheduleId?; firstShownAt `Instant?`; evidenceIds `string[]` (stripped by Disconnect) |
| `Overlay` | K | billId; paymentId; evidenceIds; amountCents?; effectiveDate?; status? `'confirmed'\|'failed'`; failedOn?; decisionId `string \| null` (null after Disconnect strips evidence) |
| `Allocation` | K | billId; attemptId; occurrence `OccurrenceKey`; amountCents; reversedAt `Instant?`; suspendedAt `Instant?` (DD-09); mergedAt `Instant?` (DD-27); a live allocation has none of the three |
| `PendingManualPayment` | K | operationId (key); billId; occurrence; amountCents; amountSource `'user'\|'host_remaining'` (DD-25); countedEmailPayments `EmailPaymentRef[]` (DD-34); paidOn; paidAt `Instant`; timeZone; settlementIntent `'partial'\|'settled'`; expectedFingerprint; state `'saving'\|'recorded'\|'already_paid'\|'refused'` (DD-26); result? `{paymentId?, reason?}`; decisionId `string \| null` (DD-21) |
| `Decision` | E | subject `{kind: 'claim', eventKey, observationId} \| {kind: 'cycle', occurrence, prompt: 're_ask'\|'earlier_open'\|'missing_after_due'} \| {kind: 'cycle', occurrence, prompt: 'displaced_payment', attemptId}` (DD-22; one picker per suspended payment); revision; ruleId; rulesVersion; templateDigest?; current `boolean`; owner?; candidates `[]`; acceptedSigner?; ownerLocator?; outcome (03's twelve); result `'applied'\|'held'\|'asked'\|'reviewed'\|'rejected'\|'resolved_by_user'\|'ignored'\|'shadow'`; reasons `{code, params}[]`; inputs `DecisionInputs`; contentDigest; supersedes?; userAssertion?; decidedAt `Instant` |
| `Card` | E | kind (07's card list); decisionId; decisionRevision; billIds; occurrences; cycleRevisions `Record<OccurrenceKey, number>` (post-commit values, DD-23); hostFingerprints `Record<OccurrenceKey, string>` (from the same host read that supplied the card's amount); attemptRevision? (picker and payment-row cards); bindingRevision?; actions `CardAction['kind'][]`; state `'open'\|'answered'\|'stale'`; wording `{reasonCode, params}` (rendered by FEAT-002's wording rule) |
| `CompletedCheck` | E | accountId; generation; senders `{bindingId, revision, from, through}[]`; historyFrom; historyTo; cutoffAt; clockSkewMs; spamIncluded; allPagesFetched; gaps `{bindingId, from, through, reason}[]`; bindingVersion; rulesVersion; completedAt |
| `DkimKeyCache` | E | 04's fields, keyed by (domain, selector) |
| `ProcessedMessage` | E | key (accountId, providerMessageId, location); processedAt |
| `DirectoryVersion` | E | 04's fields; plus `closuresAdded`, `closuresRemoved` for the banking calendar |
| `FreshnessStamp` | E | 04's fields |
| `EmailFingerprint` | K | keyedDigest (key; HMAC-SHA-256 under `SecretStore.fingerprintKey`); attemptId?; rejected `boolean` |
| `DisconnectOperation` | E | 04's fields |
| `CycleState` | K | occurrence (key); billId; dueDate `CivilDate` (from watch reads, written only when it changes, DD-09); expected? `{amountCents, basis: 'statement'\|'minimum_due'\|'whole_bill'\|'assumed_from_range', decisionId: string\|null}`; minimumDue? `{amountCents, decisionId: string\|null}`; settledAmount? `{amountCents, basis: 'user'\|'assumed_from_range', decisionId: string\|null, replacedCents}`; closedBy? `'nothing_due'\|'settled_per_statement'\|'skipped'`; balanceAssertion? `{amountCents, statementDate, decisionId: string\|null}`; closedRedacted `boolean`; openRedacted? `{paymentsToCheck: PaymentId[]}`; holdEndsAt `Instant?`; backupReminderAt `Instant?`; displacedAt `Instant?` (DD-09); cycleRevision `number`; planRevision `number`; planDigest `string` (DD-23) |
| `MonitoringEvent` | E | effectId (key); seq `number` (from `StoreMeta.eventSeq`, increasing for the life of the store, DD-48); kind (03's ten); priority `'high'\|'medium'\|'low'\|'silent'`; billId; occurrence?; decisionId; createdAt |
| `ReadLogEntry` | E | observationId?; decisionId?; billId; reasonCode; params; at |
| `BillEmailState` | E | billId (key); emailRevision `number` (the write guard, DD-23) |
| `PageCheckpoint` | E | accountId; generation; searchKey; pageToken `string?`; messageIds `string[]`; savedAt (06 `search`, `saveCheckpoint`; written by FEAT-002's connector) |
| `StoreMeta` | store-level (never erased by data controls) | identitySalt (SHA-256 of the installation ID, `storeNonce` and `storeEpoch`); storeNonce (128 random bits drawn when the store is created from the `Random` port, C1, DD-40); eventSeq `number` (the monitoring sequence counter, never lowered, DD-48); storeEpoch `number` (raised by every data control that erases decisions; 0 at creation); schemaVersion `number`; installationId; idCounters `Record<RecordKind, number>` (allocated only inside `transact`) |

`DecisionInputs` (embedded, 04 `inputs`): cycle facts used, expected amount and basis, binding
revision state (autoLevel, demotedCyclesLeft, probation, statementSeen, autoBasis), completed check id
and coverage gaps consulted, stamp age in days and sequence, home zone, the device instant and the
`AnchoredInstant`, the banking-calendar version and every deadline computed, switches, **and every
input owner resolution consumed**: each candidate binding revision with its suffix and interpretation,
the existing attempts and allocations the same-payment test matched, and the host facts used (owed,
adjustments, the user's payments, amount kind and range, card target, last paid amount, remaining). Records a
decision creates take IDs derived from its decision ID and a local index (DD-12); every other new record
takes `${installationId}:${kind}:${counter}` from `StoreWriter.newId(kind)` inside the same transaction.
Replay (04 "Three replay promises") reproduces a decision from `Claim`, `Verdict` and `DecisionInputs`
alone.

**Schema version 1**; every record type has a codec (`encode`/`decode`) that rejects unknown fields
and returns a typed error; the SQLite schema stores each record as columns for its keys and indexes
plus one JSON column for the rest, with `schemaVersion` checked at open and forward migrations only.

### C3. The email store (`src/store/`)

```ts
export interface StoreExpectation {
  readonly bills: readonly { readonly billId: BillId; readonly emailRevision: number }[];
  readonly account?: { readonly accountId: string; readonly generation: number };
  readonly stampSequence?: number;
  readonly directoryVersion?: number;
}
export interface CommitIdentity { readonly decisionId: string; readonly contentDigest: string }
export type TransactResult =
  | { readonly kind: 'committed'; readonly emailRevisions: Readonly<Record<BillId, number>> }
  | { readonly kind: 'already_applied' }                       // same decisionId and contentDigest
  | { readonly kind: 'email_changed'; readonly what: readonly ('bill' | 'generation' | 'stamp' | 'directory' | 'identity')[] };

export interface EmailStore {
  read<T>(fn: (r: StoreReader) => Promise<T>): Promise<T>;   // a committed snapshot; writes nothing
  transact(
    expected: StoreExpectation,
    identities: readonly CommitIdentity[],   // every decision the commit carries; [] for a non-decision write
    fn: (w: StoreWriter) => Promise<void>,
  ): Promise<TransactResult>;
  close(): Promise<void>;
}
```

- `StoreReader` exposes, per record type, `get(id)`, `list(index, value)` over the indexes the engine
  and app need (by billId, by occurrence, by attemptId, by observationId, by claimId, by
  operationId, by state); `StoreWriter` extends it with `put(record)` and `remove(id)`.
- **Transaction rule** (DD-08, DD-17, DD-23): every store operation, `read` included, runs through one
  queue, so a read never observes a transaction in progress or a rolled-back write. `transact` checks
  `identities` first, in this order (C15-3): (1) a decision ID repeated within the commit throws, a
  programming error (DD-47); (2) any identity present in the store with another digest answers
  `email_changed: ['identity']`; (3) all present with equal digests answers `already_applied`; (4) some
  present with equal digests and some absent throws, since a commit's decisions are always written
  together; then each expectation, then runs `fn`. `fn`
  may await only the driver, never the host or any other port (the reverse of C5's rule). Then it
  compares each written record with its stored content: an identical write is dropped; the revisions in
  C3a are raised; the finalizer runs; it commits everything at once, or nothing on any throw. `StoreWriter.newId(kind)`
  allocates record IDs from `StoreMeta.idCounters` inside the transaction; `put` of a record whose ID is
  new to the writer but already stored throws. Every bill-scoped record names its `billId`. `read` never
  writes (MN-39).
### C3a. Write-effect table (DD-23): what each content change raises

An identical write raises nothing. "Bill" is the record's `billId`; "occurrence" is the cycle it
belongs to. Plan revisions and card stamps are computed by the store's finalizer inside the same
transaction (C3 "Finalizer").

| Record (fields) | `emailRevision` (bill) | `cycleRevision` (occurrence) | Notes |
| --- | --- | --- | --- |
| `BillEmailBinding` sender change (new revision), pause, settings (`assumeAutopay`, `rangeIsWholeBill`) | yes | every open occurrence of the bill | |
| `BillEmailBinding` other fields (offers, misses, `statementSeen`, probation, demotion, learned rules) | yes | no | guard only; no open card goes stale |
| `BillEmailBinding.lastMatchedAt` | no | no | bookkeeping |
| `PaymentAttempt` (source, lifecycle, amount, dates, `linkedPaymentId`) | yes | each occurrence it is allocated to | also raises the attempt's own `revision` |
| `PaymentAttempt.firstShownAt`, evidence-link stripping | no | no | `markShown` raises nothing and fires no `onChange` |
| `Allocation` | yes | its occurrence | allocate, reverse, suspend, merge |
| `Overlay` | yes | the occurrence of its user payment | |
| `CycleState` (expected, settled, closure, balance assertion, holds, displacement, redaction) | yes | that occurrence | |
| `CycleState.dueDate`, `planRevision`, `planDigest` | no | no | bookkeeping and derived |
| `PendingManualPayment` | yes | its occurrence | `onChange` fires with its bill |
| `Decision` that changes money, a hold or a closure | yes | its occurrence | |
| `Decision` or `Card` that only asks, notices or reviews | yes | no | a new question never stales another card |
| `EmailAccount.homeTimeZone` | yes, every bill on the account | every open occurrence on the account | |
| `EmailAccount.generation` | no (separate guard) | no | raised by connect, reconnect, Disconnect |
| `FreshnessStamp`, `DirectoryVersion` | no (separate guards: sequence, version) | no | |
| `Observation`, `Claim` alone, `ProcessedMessage`, `ReadLogEntry`, `MonitoringEvent`, `CompletedCheck`, `PageCheckpoint`, `DkimKeyCache`, `EmailFingerprint`, `DisconnectOperation`, `StoreMeta` | no | no | written in the commits that need them |

- **Commit identity** (DD-12): a decision's subject is a claim event (`observationId` and `eventKey`) or a
  cycle prompt (`occurrence` and `prompt`, plus `attemptId` for a picker); its ID is
  `sha256Hex(stableStringify({salt: identitySalt, subject, position}))`, so IDs never repeat across
  stores or after a data control erases decisions; a pending payment's `operationId` is `op:` plus its
  decision ID and is never reused (BillTap keeps request IDs forever);
  where `position` is its index in that subject's supersede chain. Records a decision creates take IDs
  `${decisionId}:${localIndex}`. Its `contentDigest` is `sha256Hex(stableStringify({subject, outcome,
  ruleId, owner, changes}))` with every timestamp, the acting surface and run metadata removed from
  `changes`; two identical taps from two surfaces therefore produce the same ID and digest and the second
  answers `already_applied` (SEQ-29). An effect ID is `sha256Hex(decisionId + ':' + effectKind)`.
- **One way to open the store** (C14-2): `openEmailStore({ driver?, random, secrets }): Promise<EmailStore>`
  in `src/app/openStore.ts` is the only constructor outside the store suites: no driver gives a
  `MemoryEmailStore`, a driver a `SqliteEmailStore`, and either is built with the module's own finalizer,
  so no store can run without it. The installation ID comes from `SecretStore.installationId()` when the
  store is created and from `StoreMeta` afterwards. `npm run check` fails on `new MemoryEmailStore` or
  `new SqliteEmailStore` anywhere else; the testbed and `createEmailPayments`' callers use
  `openEmailStore`.
- **Finalizer** (DD-23): the raw store constructors take one
  `finalize(w: StoreWriter, raised: RaisedRevisions)` hook, run inside every transaction after the C3a
  revisions are raised and before the commit; `openEmailStore` supplies the module's. It recomputes the **email-side plan
  digest** (DD-29: counted email payments and allocations, overlays, cycle state, holds, pending payments;
  question cards are not inputs, since they never change a reminder plan) of each occurrence whose `cycleRevision` rose or whose bill's binding settings
  changed, and raises `planRevision` when it differs; stamps every card written in the transaction with the post-commit
  revisions; and marks `stale` every open card whose stamps moved. It never creates or re-stamps a card
  on its own: a replacement card comes only from a new decision made with a fresh host read (`act` step 3,
  or `reevaluate`'s re-decision).
- **`act` order** (DD-13): (1) the card's decision already answered with this same action, and that
  answer was not deterministically refused → `already_applied` (a repeat tap, also after a restart;
  SEQ-29); (2) the decision superseded → `stale` with the current card; (3) the stamps of the card's kind,
  from the table below, differ → re-decide the subject against the fresh host read in one commit and
  answer `stale` with the new card; (4) decide and commit. A host fingerprint check re-reads the host
  outside the store queue. A **deterministic refusal** of `i_paid` (DD-43) is recorded by the run that
  received it with a fresh `listOccurrences` read and one `guardedCommit`: the pending payment ends
  `refused`, and the `i_paid` decision is superseded by an `asked` decision whose `payment_refused` card
  (01: "Couldn't save this payment", BillTap's reason, "Try again") is stamped from that read; "Try
  again" is `i_paid` (the user's amount offered again, editable) and makes a new decision with a new
  `operationId`. If that read fails, the pending payment is still marked `refused`, and the next run
  re-decides it (DD-26). The old card answers `stale` with the new one as `current`.
  An **unknown outcome** (a host throw) keeps the card on "Saving your payment"; every run retries the
  same `operationId`. Whenever `act` answers `stale` (step 2 or 3), the reason is `sender_changed` if the
  binding revision moved, else `cycle_changed` if a cycle revision or host fingerprint moved, else
  `decision_changed`.

| Card kinds | Stamps compared in step 3 |
| --- | --- |
| Questions: `ask`, `early_payment`, `receipt_after_return`, `two_cycles`, `two_bills`, `partial`, `card_below_balance`, `receipt_differs`, `another_payment_email`, `autopay_unconfirmed`, `re_ask`, `earlier_open`, `failure_unverified`, `reopened_after_delete`, `which_payment_failed`, `past_due_after_payments`, `refund_matches`, `catch_up_row`, `payment_refused` | decision revision; `cycleRevisions`; `hostFingerprints`; binding revision |
| `passive_receipt`, `payment_row` (Undo, remove) | the attempt's `revision` only (an unrelated change on the cycle never stales it) |
| `displaced_payment` (picker) | the attempt's `revision`; `hostFingerprints` of the offered occurrences |
| `offer_assume_autopay`, `offer_usual_range` | binding revision only |
- An `i_paid` amount and its `expectedFingerprint` both come from the host read stamped on the card
  (DD-25). Nothing else writes `planRevision`, `planDigest` or card stamps.
- **No store callback awaits the host**: neither `read`'s nor `transact`'s function, nor `finalize`, may
  call the host or any port other than the driver (P-3: `guardedCommit` holds BillTap's locks around
  `transact`).
- **Writers** (06 "Ownership"): every writer writes through `transact`: the app (decisions, user
  actions, pending payments, `markShown`); FEAT-002's connector (grants, `historyCursor`,
  `PageCheckpoint`, auth failures, with expectation `{account generation}`); its scheduler
  (`CompletedCheck`, with the generation); its directory (`DirectoryVersion`, `FreshnessStamp`, raising the
  version and sequence the guard checks); its data controls (`DisconnectOperation` steps, raising the
  generation).
- **SQL driver port**: `interface SqlDriver { exec(sql: string, params?: readonly SqlValue[]):
  Promise<void>; all<R>(sql, params?): Promise<R[]>; transaction<T>(fn: (tx: SqlDriver) => Promise<T>):
  Promise<T> }`. Adapters: `betterSqliteDriver(db)` in `src/testing/`, and an async interleaving fake in
  `src/testing/`; the op-sqlite adapter with encryption is a host obligation (H-08).

### C4. The decision engine (`src/engine/`): pure

```ts
export function acceptSigner(verdict: Verdict, binding: BindingRevisionView): boolean;   // 06
export function resolveOwner(input: OwnerInput): OwnerResolution;                         // 06, 03 "Who owns a claim"
export function decide(input: DecideInput): DecisionProposal[];                           // one per claim, 03's order
export function combineCycle(host: HostOccurrence, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle>; // DD-06, exported
// internal: combineFacts(host, facts: EmailCycleFacts), where EmailCycleFacts is EmailCycleView without links and cards
export const OUTCOME_RULES: readonly OutcomeRule[];                                        // 05 "Executable outcome table"

export type OwnerResolution =
  | { kind: 'existing_attempt'; attemptId: string }
  | { kind: 'owner'; binding: { bindingId: string; revision: number }; occurrence: OccurrenceKey; early: boolean }
  | { kind: 'candidates'; options: { binding: { bindingId: string; revision: number }; occurrence: OccurrenceKey }[] }
  | { kind: 'none' };

export interface OutcomeRule {
  readonly ruleId: string;          // stable, e.g. 'R6.reopen.failed_uncovered'
  readonly order: number;           // 03's evaluation order
  readonly outcome: Outcome;        // one of 03's twelve
  readonly when: (facts: OutcomeFacts) => boolean;
}

export interface DecisionProposal {
  readonly outcome: Outcome;
  readonly ruleId: string;
  readonly result: Decision['result'];      // 'shadow' when Auto is switched off (00 "Beta rollout")
  readonly reasons: readonly { code: string; params: Readonly<Record<string, string | number>> }[];
  readonly owner: OwnerResolution;
  readonly changes: readonly Change[];      // every record write the outcome implies
  readonly effects: readonly Effect[];      // Monitoring events and plan revisions
  readonly cards: readonly CardSpec[];
  readonly inputs: DecisionInputs;
}
```

- `decide` evaluates an email's claims in 03's order (statement, past-due, failed or returned,
  cancellation, received, scheduled, credit), each against the state the earlier ones leave, and returns
  one proposal per claim; the caller commits them together with the processed mark.
- `Change` kinds: `create_attempt`, `set_attempt_status`, `allocate`, `reverse_allocation`,
  `suspend_allocation`, `reallocate`, `set_settled_amount`, `set_balance_assertion`, `set_closure`,
  `set_hold`, `end_hold`, `put_overlay`, `create_pending_manual_payment`, `update_binding`,
  `supersede_decision`, `put_card`, `close_card`, `mark_processed`, `put_fingerprint`.
- `Effect` kinds: `monitoring_event` (03 "Monitoring events", effect ID per DD-12). Plan revisions are
  never an effect: the store's finalizer derives them (C3).
- **Time rule** (DD-15): `DecideInput` carries `device: Instant` and `anchored: AnchoredInstant`; the
  transition table C4a is exhaustive. Anchored deadline work runs only through the module-internal
  `runDeadlines(now: AnchoredInstant)` (`src/app/deadlines.ts`), which FEAT-002's scheduler calls and the
  testbed drives with a settable Google Date.
- **Windows and the watch read** (03 "Check windows", 07 "Two reads"): a cycle's window opens at its
  verified statement's date, otherwise at the later of the day after the previous cycle's paid mark and
  D − 21 for a monthly bill or D − round(0.7 × `cycleDays`) for any other cadence; it closes for extra
  checks at D + 5. The watch read asks `listOccurrences` from the earlier of the oldest payment still
  under watch and today − 35 days, through today + `cycleDays` (so the next cycle is always included).
- **Re-decision eligibility** (DD-26): `reevaluate` and `resume` re-decide a claim only when its current
  decision is open (asked, held, noticed, reviewed) and the digest of its non-clock inputs (the input
  digest: host fingerprints, cycle revisions, binding revision, settings, every owner-resolution input,
  the freshness stamp's sequence and whether it is fresh, and the occurrence's `uncertain` and its bill's
  `captureComplete`) differs from the stored one; `runDeadlines(now)` also re-decides every eligible open
  claim, anchored, which is where outcomes downgraded for freshness or BillTap certainty return without a
  tap (C15-2); `reevaluate` and `resume`, which carry no anchor, re-decide only to the outcomes C4a row 1
  allows and leave the rest to the next anchored run; an open card the finalizer marked stale is replaced this way; a
  decision whose pending payment ended `refused` with no superseding card is re-decided (DD-43); never an applied, rejected, resolved or ignored decision; a same-digest result writes
  nothing.
- **Owner resolution with interpretations** (DD-24, DD-47): `resolveOwner` runs once per `eventIndex`,
  over every interpretation's candidates, using interpretation-independent facts and each candidate's
  own interpretation. With a single final owner, that owner's claims for the event are decided, each keyed
  `eventIndex:kind`, each placed on its cycle by DD-28's rule. With no single owner (several candidates remain, whether their readings agree or
  differ in kind), the event is one decision keyed `eventIndex:owner` that asks or notices per 03 and is
  never Auto and never a hold, so one email never records on one bill while holding another's reminder.
- **Past-due statements** (DD-28): a statement with a past-due amount above $0.00 arrives as two claims
  of one event, a past-due claim and a statement claim carrying no past-due amount; 03's Statement row
  reads the statement claim's own fields. **Cycle placement** (C15-4): `resolveOwner` runs once per
  `eventIndex` and yields the owner and the event's occurrence; each claim of the event takes that
  occurrence, except the past-due claim, which takes the owner's occurrence immediately before it, so
  03 rule 6 reopens the paid cycle (exercise 20) rather than alerting on the open one.
### C4a. Transition table (DD-15): every engine transition, its trigger and its time

| Transition | Trigger | Time it uses | With no anchor |
| --- | --- | --- | --- |
| Auto, Record, attach to a manual payment, Ask, Notice, Statement, Alert, Reopen, Correct, Reconcile, Review, Ignore | a claim (evidence ingest) | anchored at ingest (FEAT-002's runs always have one) | a re-decision without an anchor produces only Ask, Notice, Alert, Reopen, Correct, Reconcile, Review, Ignore, or a statement's window opening; it never newly produces an outcome that needs a fresh stamp (Auto, Pending, Autopay assumed, a template statement amount) and never withdraws one on freshness grounds; those wait for `runDeadlines` |
| Any user answer through `act` | event | device (record timestamps) | unaffected |
| A close by any route ends every hold and backup on its cycle | event | none | unaffected (MN-25) |
| Pause, setting change, sender move end holds and re-decide | event | none | unaffected |
| Link of a BillTap payment to an email payment (DD-27) | event (`reevaluate`) | none | unaffected |
| Displacement (DD-09) | event (a watch read) with today's civil date | device date | runs (it only suspends and asks) |
| Hold ends at settlement end; Autopay assumed | deadline, protection-removing | anchored (plus a completed check with no coverage gap for assumed) | state stays; the backup notification already scheduled still fires |
| One-time hold ends (end of S+1 banking day) | deadline, protection-removing | anchored | state stays |
| Freshness: template outcomes paused after 14 days | deadline, by stamp age | anchored | carried forward from the last anchored decision |
| Watch period ends | deadline, protection-removing | anchored | still watched |
| Miss counted, `binding_broken`, `payment_missing_after_due` | deadline with a completed check through D+5 | anchored | not counted, not raised |
| D+5 re-ask (DD-22), earlier-cycle card, key-unavailable Ask after 72 hours | question-raising deadline | device | fires (asking is safe) |
| Undo period ends | deadline | device | ends; removal from history stays available |
| Demotion counts down | event (a recorded cycle) | none | unaffected |
| Window opening, early payment | date comparison of claim and cycle dates | none | unaffected |

- **Cycle-level decisions** (DD-22): `decideCycles(input: { cycles, bindings, attempts, checks, now }):
  DecisionProposal[]` raises the D+5 re-ask (worded for a completed check or not, 01 F.1), the
  earlier-cycle card (01 F.5), the displaced-payment picker (DD-09) and `payment_missing_after_due`
  (after a completed check through D+5 only); the re-ask and earlier-cycle cards offer `i_paid`.
- **Displacement** (DD-09): `displace(input: { cycles: CycleState[]; allocations: Allocation[];
  watchRead: HostBill[]; today: CivilDate }): DecisionProposal[]` marks each occurrence due on or after
  `today` by its stored `CycleState.dueDate` that holds email state and is absent from a watch read
  whose window covers that date (an occurrence merely outside the window is never displaced; a bill whose
  host status is deleted or cancelled is never displaced: its binding stops and its payments stay), and proposes
  the record-by-record changes and one cycle-picker card per suspended payment; with `replaces`
  lineage it proposes the move instead. A displaced key that later returns (BillTap re-projects
  old-segment slots once their date passes) un-suspends nothing: suspension ends only by the user's
  picker answer, which may choose the returned key, or by lineage. Record by record, in one commit:
  live allocations are suspended (kept, counted on no cycle, never reversed or double-counted; the
  payment stays accepted and shows as `needsPlacing`); each suspended payment raises one cycle-picker
  card whose answer re-allocates it under the chosen cycle's matching rules, never by Auto; the key's
  expected amount, settled amount, balance assertion and closure stay attached to it and count nowhere;
  its holds end, so the new occurrence's reminder is normal; a pending manual payment on it is resumed
  like any other (the host refuses `target_changed`, never `already_paid`); claims whose decision rested
  on it are decided again with reason `cycle_changed`.
- **Linking a BillTap payment** (DD-27): when a watch read shows a user payment and an accepted email
  payment on one cycle that pass the same-payment test (03 "How emails relate") and are not a pair DD-34
  excludes, one commit sets
  `PaymentAttempt.linkedPaymentId`, sets the email allocation's `mergedAt`, and writes an overlay
  confirming the user's entry with the email's evidence; when the amount or date differs beyond the test
  it raises 07's "Receipt differs from a payment you marked" card instead.
- **A linked pair is one transfer** (DD-30): a verified return, failure or cancellation resolved to the
  email side marks it failed and writes a failed overlay on the user's entry with the same date; rule 6's
  coverage test and `combineCycle` count the pair once whether or not the link is recorded yet (never a
  pair DD-34 excludes); Undo or
  remove of the email side removes the confirming overlay; when the user's entry disappears from
  BillTap, the email payment's merge ends and it counts again.
- **`combineCycle`** implements 07 "The combined view" steps 1 to 8 for one occurrence, with the branch
  of steps 4 and 5 that has no expected amount re-derived for BillTap's settlement law (DD-38, DD-45).
  With an expected amount, a statement balance or a closed state, 07's arithmetic over counted amounts
  stands: verified evidence of what was owed outranks BillTap's settle-by-date default. Without one,
  what's still owed is BillTap's side less the counted email payments BillTap does not hold (unlinked,
  never excluded by DD-34, and including DD-46's manual payments), floored at $0. **BillTap's side**:
  when `reconciled`, `remainingCents` plus the amounts of BillTap payments that no longer count or were
  reduced, capped at `owedCents`; otherwise $0 if at least one BillTap payment with intent `settled`
  still settles by the table below, and else `owedCents` less the BillTap payments that count, at their
  overlaid amounts. The principle: a settle declaration rests on its own amount and on the payments that
  preceded it.

  | What changed after a BillTap payment with intent `settled` (P) was dated | P still settles? |
  | --- | --- |
  | nothing below | yes |
  | an overlay confirms P at the same amount, or a link (DD-27) merges an email payment into P | yes |
  | an overlay changes P's amount ("Update", 07 exercise 37) | no |
  | P failed or was returned (an overlay, or its linked pair, DD-30) | no: P counts for nothing |
  | a payment of either side dated on or before P now counts for nothing or less: failed, returned, cancelled, withdrawn by Undo or remove (`withdrawnPayments`), displaced to another cycle (`needsPlacing`), or reduced by an Update | no |
  | a payment of either side dated after P changed in any way | yes |

  A payment dated on or before P that had already stopped counting when P was entered also ends P's
  settle; the cycle then reopens and asks, which costs a tap (principle 7). It returns `{ owedCents,
  remainingCents, settled, countedPayments, flaggedPayments, notYetScheduledCents, totalsCents, basis }`.
  Required tests: 07's worked example (CYC-41); exercises 33, 34 and 37 (`$10` due after Update); a
  settled-short BillTap payment alone ($0); a partial one; a reconciled remaining; one case per table
  row, including a $60 email payment, then $40 paid in BillTap with its default intent, then the $60
  returned, and then the same with the $60 undone instead (both leave $60 due).

### C5. The host port (`src/ports/host.ts`): 07 "What the module calls", extended

```ts
export interface BillTapEmailHost {
  listOccurrences(q: { billIds: BillId[]; from: CivilDate; through: CivilDate }): Promise<HostBill[]>;
  guardedCommit(
    expected: { occurrence: OccurrenceKey; fingerprint: string }[],
    commit: () => Promise<'committed' | 'already_applied' | 'email_changed'>,
  ): Promise<{ kind: 'committed' } | { kind: 'already_applied' } | { kind: 'changed'; where: 'billtap' | 'email' }>;
  recordUserPayment(r: {
    operationId: string; occurrence: OccurrenceKey; amountCents: Cents; paidOn: CivilDate;
    paidAt: Instant; timeZone: IanaZone; settlementIntent: 'partial' | 'settled';
    expectedFingerprint: string;   // DD-21: the HostOccurrence.fingerprint read (the full occurrence fingerprint, H-02);
                                   // the host checks it atomically with the payment's start (H-05)
  }): Promise<
    | { kind: 'applied' | 'already_applied'; paymentId: PaymentId }
    | { kind: 'already_paid' }                                                     // the named occurrence exists and owes nothing
    | { kind: 'refused'; reason: 'target_changed' | 'bill_changed' | 'debt_reconciliation_required' | 'account_changed'
        | 'conflict' | 'withdrawn_in_billtap' | 'needs_reconciliation' | 'amount_rejected' | 'other' }
  >;
}
// HostBill and HostOccurrence: 07's shapes re-derived from BillTap at e7a512b (M-17, DD-38). Changes to 07:
// HostBill
//   status: 'active' | 'paused' | 'canceled' | 'deleted'   // BillTap has active and canceled; paused needs H-07
//   captureComplete: boolean          // proposed — new (H-01): false only when BillTap cannot read this bill's
//                                     // history (DD-42)
//   amount, cardTarget                // 07's; absent in BillTap until H-06: the adapter reports kind 'unset', no cardTarget
//   lastPaid                          // BillTap's latest paid tuple at any age; its amount may be cumulative for that occurrence
//   recurrence: { frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'once' | 'other'; cycleDays: number }
//                                     // proposed — new (H-01, DD-31); BillTap holds it as BillRecurrence
//   debt.kind: 'card' | 'loan' | 'other'   // credit_card, line_of_credit → card; loan_* → loan; bnpl, iou, other → other
//                                     // (no card or loan rule applies to other)
//   debt.balanceAsOf: CivilDate | null     // BillTap's balanceObservedAt as a civil day in the home zone; null when never observed
// HostOccurrence (replaces 07's adjustmentCents, its remainingCents formula, state and pendingPayment)
//   key; fingerprint (the full occurrence fingerprint, H-02)
//   dueDate: CivilDate                // BillTap's effective due date (deferral applied)
//   owedCents                         // BillTap's target: the user's planned amount, else the bill amount
//   remainingCents                    // BillTap's own resolved remaining, authoritative for its side: 0 after any dated
//                                     // payment not classed partial, owed less progress after partial payments, and a
//                                     // reconciliation fact's figure when one governs
//   reconciled: boolean               // a reconciliation fact governs remainingCents
//   uncertain: boolean                // proposed — new (H-01): an open BillTap question names this occurrence or
//                                     // its schedule; caps its decisions at Ask (DD-42)
//   state: 'open' | 'settled' | 'canceled'; deferred: boolean; cancelling: boolean
//   payments: { paymentId: PaymentId; amountCents: Cents; paidOn: CivilDate; intent: 'settled' | 'partial' }[]
//                                     // BillTap's payments (paymentId = the request ID); a paid tuple written outside the payment
//                                     // lifecycle is one payment with an adapter-made stable ID
//   blockedBy: 'undo_window' | 'needs_check' | null   // an active BillTap attempt: inside its Undo window, or stuck at
//                                     // needs_reconciliation (BillTap's own; no exit in its UI today)
//   userPaymentCeilingCents: Cents | null   // proposed — new (H-01): the most a user payment may be; BillTap's
//                                     // remaining, or its preserved IOU capacity, or null for a bill paying a linked card
//   replaces?: OccurrenceKey[]        // DD-09 lineage; required of the host (H-03), absent in BillTap today
// EmailPaymentRef = the ID of an email-side PaymentAttempt (never a BillTap PaymentId)
```

`guardedCommit`'s `commit` callback runs the email-store `transact` and nothing else: it never calls
the host (P-3: the host's locks are non-reentrant).

**Host throws** are unknown outcomes, never refusals: a throw from `recordUserPayment` leaves the
pending payment `saving`, and the next `resume` or `reevaluate` retries it with the same `operationId`
(the host recognizes it, H-05); a throw from `guardedCommit` or `listOccurrences` ends that run's money
decisions, which are taken up again at the next run. A bill read with `captureComplete: false` (BillTap
could not read its history) is treated the same way for that bill alone (DD-42): no money decision, no
card minted from its stamps, reminders normal, and `billStatus` carries the note `billtap_unreadable`. An
occurrence marked `uncertain` (an open BillTap question names it or its schedule) is decided under 03's
own degraded-trust rule, the one a stale freshness stamp triggers (03 "Outcomes"): Auto becomes Ask,
Pending becomes Notice, Autopay assumed falls back to the backup Ask, and a statement only opens its
window; Correct becomes Reopen, because its "other payments still cover the cycle" test rests on
BillTap's uncertain facts. Alert, Reopen, Reconcile, Review and Ignore are unchanged, so every outcome
that adds protection still applies. The user's own answers (`act`) are never changed. The downgraded
outcomes return at the next read where the occurrence is certain, without a tap, and the card's reason is
`billtap_question`.

**`recordUserPayment` adapter procedure** (H-05, DD-39; the BillTap adapter's contract, derived from
every return kind and thrown code on BillTap's payment path at `e7a512b`, M-17 Parts 1.6, 2 and 3):

1. **Look up first.** If BillTap holds an attempt with this `operationId`, the adapter never rebuilds
   the request: `applied` → `already_applied` (`paymentId` = `operationId`); `canceled` → `refused:
   withdrawn_in_billtap` (that ID is spent; a new tap makes a new decision and a new `operationId`); any
   other status → `refused: needs_reconciliation`.
2. **Check in one writer transaction**, under the bill's locks, in this order (BillTap's own begin
   answers `terminal` before its staleness checks): the target missing, canceled or no longer an
   occurrence → `refused: target_changed`; settled with nothing remaining → `already_paid`; the full
   fingerprint (H-02) differs → `refused: bill_changed`; `blockedBy: 'undo_window'` → retried after the
   window, then `refused: conflict`; `blockedBy: 'needs_check'` → `refused: needs_reconciliation`; an
   amount above `userPaymentCeilingCents` → `refused: amount_rejected`.
3. **Record in the same transaction**: source `reconciliation`, `postedOn` = `paidOn`, `paidAt` = the
   bookkeeping instant, the request's `timeZone`, `undoWindowMs` 0, `cashInclusion` `unknown`,
   `debtInclusion` `excluded` for a linked debt and `not_linked` otherwise, `settlementIntent` from the
   request, `dueDate` = the row's raw due date, and BillTap's display fingerprint read in this
   transaction as `expectedBillFingerprint`. Begin, then finalize with flush; any finalize result other
   than `applied` rolls the whole transaction back, so the adapter never leaves an attempt `provisional`
   or `needs_reconciliation` (precedent: `billPaymentReversal.ts:741-780`).
4. **Map by class** (M-17 Part 2): codes caused by a state change since the read (target, source,
   obligation, materialization, terminal, binding, debt observation) → re-read: target gone →
   `target_changed`, else `bill_changed`. Codes that repeat for the same state (schema errors,
   `payment_record_unreadable`, `payment_target_unpayable`, `binding_ambiguous`, overpayment, debt
   capacity, corrupt history or facts, a protected historical record, `payment_effects_conflict`) →
   `refused` with `amount_rejected`, `debt_reconciliation_required` or `other`. Transient codes (an
   account reset in progress or an invalidated read, a changed lock set, `payment_attempt_changed`,
   SQLite busy, the active-attempt index race) → the adapter throws: an unknown outcome, retried with the
   same `operationId`. Any other error → step 1 again: an attempt found maps as there; none found means
   nothing was written, so the answer is `refused: other`.

Deterministic refusals are results, never throws, and the transient set is closed, so no request is
retried forever.

### C6. The evidence seam (`src/app/ingest.ts`): module-internal (DD-07, DD-16)

```ts
export function ingestEvidence(
  deps: AppDeps,
  input: {
    observation: ObservationInput;
    identifiers: { suffixes: { value: string; meaning: string }[]; confirmationNumbers: string[]; scheduleIds: string[] };
    interpretations: { bindings: { bindingId: string; revision: number }[]; claims: ClaimInput[] }[];   // DD-24
    now: AnchoredInstant;
  },
): Promise<IngestResult>;
// ObservationInput and ClaimInput are Observation and Claim (C2) without ids, eventKey and attemptId.
// The seam computes each eventKey (DD-47) and answers { kind: 'ignored', reason: 'malformed_evidence' }
// when one interpretation repeats a key, and { kind: 'ignored', reason: 'duplicate' } per the text below.
// IngestResult = { kind: 'decided'; decisionIds: string[] } | { kind: 'ignored'; reason } | { kind: 'deferred'; reason }
```

Not exported from `src/index.ts`. Callers: FEAT-002's pipeline; `src/testing/`. **One commit**
(C15-1): the observation's ID is derived from the message key (`sha256Hex(stableStringify({salt:
identitySalt, accountId, providerMessageId, location}))`), each claim's from the observation ID, its
`eventKey` and its interpretation index; `ingestEvidence` reads the host, decides, and writes the
observation, its claims, their decisions and `ProcessedMessage` in one `guardedCommit`, so a failure
leaves nothing and the pipeline's next run ingests the message again. **Repeated ingest** of a message
already stored answers `ignored: 'duplicate'`, except when the stored verdict was temporary
(`key_unavailable`, 02 line 128) and the new one differs: then the new claims supersede the stored ones
and their decisions are decided again in the same kind of single commit.

### C7. The public API built in this stage (`src/index.ts`)

`createEmailPayments(deps: { host: BillTapEmailHost; store: EmailStore; clock: Clock;
zones: ZoneCalendar; secrets: SecretStore; switches: Switches; mail?: MailConnector; verifier?:
SignatureVerifier; directory?: DirectorySource }): EmailPayments` (the optional dependencies are
FEAT-002's), returning `EmailPaymentsCore`: the methods built in this stage, with 07's signatures,
plus `resume(): Promise<ResumeReport>` (DD-26), which walks every pending payment still `saving`,
whatever its binding's status. FEAT-002 completes 07's `EmailPayments` by adding the
mail-dependent methods; nothing is stubbed.
Built and behaving in this stage: `resume`, `reevaluate`, `setBillSettings` (mail-independent), `markShown`, `act`, `cycleViews`,
`billStatus`, `reminderPlans`, `attention`, `monitoringEvents`, `readLog`, `onChange`.
`reevaluate(billIds)` runs a watch read, the DD-27 link, displacement, cycle-level decisions,
re-decision of eligible claims, and the resume of those bills' pending payments; `resume()` does the same for every
bound bill and is awaited by its caller. `EmailCycleView` gains `needsPlacing?: { ref; amountCents;
paidOn; source; card }[]` (DD-09), and each `emailPayments` item gains `linkedTo?: PaymentId` (DD-27), and the view gains `manualPayments`
(DD-34) and `withdrawnPayments?: { ref: EmailPaymentRef; amountCents; effectiveDate; withdrawnBy }[]`
(DD-45; they count for nothing and are read only by the settle table): a
linked email payment counts for nothing in `combineCycle`, and the user's entry counts once. Types `CardAction`, `ActResult`, `EmailCycleView`,
`EmailBillStatus`, `ReminderPlan`, `AttentionItem` are 07's, with two additions:

- `reminderPlans` returns `Map<OccurrenceKey, EmailDerived<{ plan: ReminderPlan; revision: number;
  hostFingerprint: string }>>` (DD-14, DD-29): it reads a store snapshot, then `listOccurrences` outside
  the store queue, then builds each plan through `combineCycle`; `revision` is `CycleState.planRevision`
  (raised when the email side changes), and `hostFingerprint` is the occurrence fingerprint it read.
- **Public types not defined in 07** (`proposed — new`; BillTap consumes them, changes are additive):

```ts
export type CardKind =
  | 'ask' | 'early_payment' | 'receipt_after_return' | 'two_cycles' | 'two_bills' | 'partial'
  | 'card_below_balance' | 'receipt_differs' | 'another_payment_email' | 'autopay_unconfirmed'
  | 're_ask' | 'earlier_open' | 'failure_unverified' | 'reopened_after_delete' | 'which_payment_failed'
  | 'past_due_after_payments' | 'refund_matches' | 'offer_assume_autopay' | 'offer_usual_range'
  | 'catch_up_row' | 'displaced_payment' | 'passive_receipt' | 'payment_row'
  | 'payment_refused';   // DD-43; 01's "Couldn't save this payment"
export interface Card {
  token: CardToken; kind: CardKind; billIds: BillId[]; occurrences: OccurrenceKey[];
  actions: CardAction['kind'][]; amountCents?: Cents; paidOn?: CivilDate;
  verified: boolean; link: EmailLink | null; priority: 'high' | 'medium' | 'low';
  wording: { reasonCode: string; params: Readonly<Record<string, string | number>> }; // rendered by FEAT-002's wording rule (01)
}
export interface AttentionItem { card: Card; notify: boolean }   // one actionable notification at card.priority (07 "Reminders")
// monitoringEvents(afterSeq: number): Promise<{ storeId: string; events: EmailMonitoringEvent[] }>, replacing
// 07's `since: Instant` (DD-41, DD-48): events in `seq` order after the given seq; storeId is derived from
// storeNonce; BillTap keeps (storeId, last seq), starts from 0 when storeId changes, and dedupes by effectId (H-12)
export interface EmailMonitoringEvent {
  effectId: string; seq: number;
  kind: 'payment_failed' | 'payment_reopened' | 'payment_corrected' | 'payment_needs_review'
    | 'payment_missing_after_due' | 'amount_changed' | 'binding_broken' | 'payment_confirmed'
    | 'payment_assumed' | 'payment_scheduled';
  priority: 'high' | 'medium' | 'low' | 'silent'; billId: BillId; occurrence?: OccurrenceKey; at: Instant;
}
export interface ReadLogPage {
  entries: { at: Instant; billId: BillId; reasonCode: string; params: Readonly<Record<string, string | number>>;
             verdictClass?: Verdict['class']; decisionOutcome?: string }[];
  next: string | null;
}
export interface ResumeReport { resumed: number; recorded: number; alreadyPaid: number; refused: number; stillSaving: number; billIds: BillId[] }
```
- `ActResult`'s `refused.reason` is a fixed code (C5's refusal reasons, plus `above_billtap_amount` and
  `settlement_required`); `stale.reason` is 07's three, chosen by a fixed precedence (C4 `act` order).
- Every read that returns a value derived from email (`cycleViews`, `reminderPlans`, `attention`,
  `monitoringEvents`, `readLog`, `billStatus`'s cards, and `combineCycle`) returns it boxed as
  `EmailDerived<…>` (DD-20).
- **The date of `i_paid`**: `paidOn` defaults to today in the account's home zone, and the request's
  `timeZone` is that same zone, so BillTap's future-date check (`postedOn` after today in the request's
  zone, `billPaymentLifecycle.ts:118-121`) never refuses a travelling user's answer.
- **The amount of `i_paid`** (DD-25, DD-35): the card offers `HostOccurrence.remainingCents` from the
  decision's own watch read only when it is above zero and equals `combineCycle`'s remaining for the
  cycle; otherwise the user types it. Never an email-derived figure. Before anything is saved, `act`
  refuses an amount above `userPaymentCeilingCents` (`refused: above_billtap_amount`; the card stays
  actionable and shows BillTap's remaining, and correcting the bill in BillTap moves the fingerprint, so
  the next tap decides afresh). The settlement intent is `partial` whenever the decision counted an email payment in
  the cycle: BillTap does not hold those (DD-34), so its remaining must stay arithmetic for a later
  return to reopen the cycle. Otherwise it is `settled` when the amount is at least BillTap's remaining;
  below it, the user's answer decides: `i_paid` gains `paidInFull?: boolean` (proposed — new on 07's
  `CardAction`), the card may pre-select "paid in full" when the amount equals `combineCycle`'s
  remaining, and a lower amount with no answer is refused `settlement_required` before anything is
  saved. A `paidInFull` answer on a cycle with counted email payments is kept on the email side as
  `CycleState.settledAmount` with basis `user`.
- **"Yes, I paid" when BillTap already shows the cycle settled** (DD-46): when BillTap's own
  `remainingCents` is $0 but the combined view still owes (07 exercise 37's $10), BillTap has nothing to
  take, so `act` writes no BillTap payment: the user's amount, at most the combined remaining, is kept as
  an email-side `PaymentAttempt` with source `manual`, counted in the combined view and totals, never
  written to BillTap, and never linked by DD-27. It appears in `emailPayments` with source `manual` and
  is never labelled as confirmed by email. Data controls (FEAT-002 must keep these rules): Disconnect
  keeps it as `manual`; Delete email data removes it together with the email facts it complemented, since
  without them BillTap's own records already show the cycle settled, and the read log records the
  removal. This departs from 04's "manual marks stay in synced history" (04 line 108), which cannot hold
  when BillTap shows the occurrence settled.
- **Manual payments are never folded into earlier email payments** (DD-34): a payment recorded through
  `i_paid` is never linked (DD-27), merged, or counted once (DD-30, rule 6, `combineCycle`) with an email
  payment that was counted in the cycle when that decision was made. The pending payment stores those
  refs, and `EmailCycleView` exposes `manualPayments?: { paymentId: PaymentId; notLinkableTo: EmailPaymentRef[] }[]` so
  `combineCycle` and BillTap's reader apply the rule. An email payment that arrives later can still
  confirm the user's entry by DD-27.
- `needsPlacing` rows attach to each open occurrence of the bill that the displaced payment's picker
  offers.

**Every value this design adds to or changes in 07's types** (one place; each is `proposed — new`
until the owner's Phase 2 adopts it):

| 07 type | Change | Ruling |
| --- | --- | --- |
| `HostBill`, `HostOccurrence` | C5's re-derived shapes (`captureComplete`, `recurrence`, `debt.kind` with `other`, nullable `balanceAsOf`; `remainingCents` as BillTap's own, `reconciled`, `uncertain`, `state` with `deferred` and `cancelling`, `payments[].intent`, `blockedBy`, `userPaymentCeilingCents`, `replaces`; no `adjustmentCents`, no `pendingPayment`) | DD-09, DD-31, DD-38, DD-42 |
| `recordUserPayment` request | `paidAt`, `timeZone`, `settlementIntent`, `expectedFingerprint` | DD-21, DD-35, DD-36 |
| `recordUserPayment` result | refusal reasons as C5 lists | DD-39 |
| `CardKind` | `payment_refused` | DD-43 |
| `CardAction` `i_paid` | `paidInFull?: boolean` | DD-35 |
| `ActResult` `refused.reason` | `above_billtap_amount`, `settlement_required` | DD-35 |
| `EmailCycleView` | `needsPlacing`, `emailPayments[].linkedTo`, `emailPayments[].source` `manual`, `manualPayments`, `withdrawnPayments` | DD-09, DD-27, DD-34, DD-45, DD-46 |
| `monitoringEvents` | `(afterSeq)` returning `{ storeId, events }`; `EmailMonitoringEvent.seq` | DD-41, DD-48 |
| `billStatus` notes and card reasons | `billtap_unreadable`, `billtap_question` | DD-42 |
| `EmailPayments` | `resume(): Promise<ResumeReport>` | DD-26 |

`Switches`: `{ autoEnabled: boolean; assumeAutopayAvailable: boolean; processorBindings: boolean;
usualRangeAvailable: boolean }` (00 "Phasing and rollout"); with `autoEnabled: false` an Auto decision
is stored with result `shadow` and the claim becomes an Ask; the shadow decision's ID adds `role:
'shadow'` to the ID preimage, so it never shares its Ask's ID (C15-3).

### C8. Contracts defined here, built in FEAT-002 (`src/ports/`)

Shapes are frozen now; FEAT-002 may extend them only by ruling.

- `MailConnector` (06 `authorize`, `search`, `saveCheckpoint`, `recordAuthFailure`; 02 "Sync and
  pipeline"): `authorize(accountId, interactive)`, `history(account, generation, cursor)`,
  `search(account, generation, query, pageToken)` (≤ 50 IDs a page; > 500 rejected as malformed),
  `getMetadata(account, generation, ids)`, `getRaw(account, generation, id)` (streamed), `sendAsAliases`,
  `revoke(grantRef)`; every result carries the `generation` it ran under and a `responseDate` for
  anchored time; every error is one of `sign_in_needed | message_gone | page_token_invalid |
  retry_later` (06 "Four mailbox error kinds").
- `SignatureVerifier`: `verify(raw: AsyncIterable<Uint8Array>, recipientSet: string[], keys: KeyResolver,
  at: AnchoredInstant): Promise<Verdict>` (02 "Signature verification"); `SignatureCrypto`:
  `rsaSha256Verify(key, data, sig)`, `ed25519Verify(key, data, sig)` (DD-19); `KeyResolver`:
  `resolve(domain, selector): Promise<{kind:'key', …} | {kind:'unavailable'} | {kind:'retired'}>`.
- `DirectorySource`: `activeFile()`, `stamp()`, `activate(file, stamp)` with 06's rejection rules.
- The pipeline's output is C6's input; `CompletedCheck` (C2) is the scheduler's output the engine reads.
- Placement of the rest of 06 "Contracts": `saveCheckpoint` and `recordAuthFailure` are the
  connector's, writing `PageCheckpoint` and the account's status through `transact` with the generation
  expectation; `completeCheck` is the scheduler's, writing `CompletedCheck` the same way;
  `activateDirectory` is the directory's, writing `DirectoryVersion` and `FreshnessStamp` and raising
  the version and sequence the guard checks; `resumeDisconnect` and `transferEmailStore` are data
  controls', writing `DisconnectOperation` steps and raising the generation. All are FEAT-002's and all
  write only through `transact`.

### C9. The test kit (`src/testing/`), fenced from release (DD-16)

- `createFakeHost()`: 07's fake with `addBill`, `payByHand`, `startUndoWindowPayment`,
  `editReconciliation`, `editBill` (including an anchor or frequency change that re-keys upcoming
  occurrences, with or without `replaces`), `deleteBill`, `holdLocks`, `failNext('commit' | 'reconcile' |
  'record_user_payment', when?: 'before_write' | 'after_write')` (a throw before or after the host's own
  write), and per-call `recordUserPayment` behaviors (refusals by reason); its `recordUserPayment` follows C5's
  mapping table row by row (configurable per call to produce each BillTap outcome). It implements BillTap's settlement law (a
  payment's `intent`, `settled` by default; `editReconciliation` setting a governing remaining), `blockedBy`
  for Undo-window and stuck attempts, `captureComplete`, and the DD-39 procedure, so S5 and S6 run the
  Phase 2 seams; a configurable finalize may return `needs_reconciliation`, as BillTap's does, which the
  procedure rolls back and maps. Like BillTap, it keeps two fingerprints: the full one it reports (moved by bill edits, reconciliation edits, payments still
  in their Undo window and every completed payment, H-02) and a display one moved only by bill edits; `recordUserPayment` checks the
  full one, and refuses amounts above `userPaymentCeilingCents` and a missing intent below the remaining.
- `describeBillTapEmailHost(name, makeHost)`: 07's list, plus one case per row of C5's mapping table (a
  full hand payment before a resume answers `already_paid`, a partial one `bill_changed`), plus DD-09 and
  DD-21 cases (a re-keying edit
  after an email close with and without `replaces`; a missing target answers `refused: target_changed`,
  never `already_paid`; a repeat after a bill edit; a partial amount; a debt-linked bill's refusal).
- `describeEmailStore(name, makeStore)`: C3's rules, atomicity under an injected throw, reopen, and the
  finalizer through `openEmailStore` (cards stamped with post-commit revisions, stale cards marked,
  `planRevision` raised when the plan digest changes); S7 reruns it on SQLite.
- `createFakeMailbox()` and `describeMailConnector(name, makeConnector)`: 05 "Fakes" behaviors
  (`from:` matching display names, spam and trash skipped unless asked, history cursor expiry, size
  estimates, folded headers, token revocation, rate limits, invalidated page tokens, a search index that
  hides a message for a set time, the four error kinds, generations).
- `createTestbed(opts?)`: fake host, memory store (or a given store), fixed clock with a settable Google
  Date and skew, fixed fingerprint key, evidence stand-in (`t.evidence.receipt({...})`,
  `.statement`, `.scheduled`, `.failed`, each with a verdict), privileged `t.bind(billId, sender, opts)`,
  `t.restart()`, `t.snapshot(billId)` (through `combineCycle`), `t.reminders` (the reference reminder
  engine, DD-14), `t.app` (the `EmailPayments` instance), `t.deadlines(now)` (drives `runDeadlines`),
  and privileged writers through `transact` for what FEAT-002 will own: `t.completeCheck(accountId, opts)`
  (writes a `CompletedCheck` as the scheduler will), `t.activateStamp(...)`,
  `t.raiseGeneration(accountId)`, and `t.crashAfterCommit()` (the next commit lands, then the app is
  dropped before any host call, as a crash would leave it).

### C10. Seam-closure census (heavy rung)

| Seam | Writer(s) | Readers | Serializer | Version / migration | Cache / hydration | Terminal rules | Delete / reset | Fingerprint / equality | Concurrency peers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C2 records in a store | through `transact` only: the app; FEAT-002's connector, scheduler, directory and data controls (C3 "Writers") | engine (through app reads), app reads, store suite | per-record codec; SQLite JSON column | `StoreMeta.schemaVersion` = 1; forward migrations; open fails on a newer version | none: every read hits the store snapshot | failed/cancelled attempts final; decisions superseded, never rewritten; allocations reversed or suspended, never deleted | FEAT-002 data controls (Disconnect, Delete email data) over the E/K split; account reset is a host obligation (H-09) | decision ID + content digest (DD-12); `emailRevision`, `cycleRevision`, `planRevision` (DD-23) | every store operation through one queue; host locks via `guardedCommit`; generation, stamp and directory writers |
| C3 `EmailStore` port | memory and SQLite stores | app | n/a | port version fixed in this stage | none | `email_changed` reruns the decision (≤ 12) | `close()` | identity check before expectations | single writer queue |
| Decision and operation identity | the app's commit (C3 "Commit identity") | store identity check; BillTap's request-ID replay | SHA-256 preimage `{salt, subject, position}` | `identitySalt` changes with `storeEpoch`; never reused | none | an `operationId` is never reused | data controls raise `storeEpoch` (FEAT-002) | ID and content digest (DD-12) | every commit; BillTap's lifecycle |
| C5 host port | BillTap adapter (Phase 2), fake host | app, host suite | host's | `replaces` optional field; adding fields only by ruling | none: read each run | `already_paid` only for an existing occurrence | n/a | occurrence fingerprint | BillTap writers (widget, sync, payment sheet) through `guardedCommit` |
| C6 evidence seam | FEAT-002 pipeline, testing | app | C2 codecs | with C2 | none | set-aside observations become Ignore with reason | with C2 | copy keys; ProcessedMessage | one email's claims in one commit |
| C7 public API outputs | app | BillTap surfaces, reminder engine, Monitoring (Phase 2) | n/a (in memory) | additive only | none | stale card answers `stale` | n/a | `reminderPlans` revision | `act` from several surfaces; background apply |

### C11. Interleaving matrix (heavy rung)

| Op A | Op B | A then B | B then A | Crash after A | Restart / recovery |
| --- | --- | --- | --- | --- | --- |
| Background decision commit (Auto) | `act(record)` on the same claim | B's card is stale (decision changed) → `stale`, no second payment (SEQ-08) | A's decision for the same claim is superseded by the user's; A's `transact` sees the bill's email revision moved → `email_changed` → recompute sees the attempt → no second payment | A committed: payment, allocation, processed mark together (MN-53) | nothing pending; a re-run of A is `already_applied` (DD-12) |
| `act(record)` from the sheet | `act(record)` from a notification, same token | second answers `already_applied` (SEQ-29) | symmetric | first committed | repeat answers `already_applied` |
| `act(i_paid)` commit | `recordUserPayment` resume | resume finds `saving` and calls host with the same `operationId` | resume before commit cannot exist: nothing pending | pending record saved, host not called | every run and cold start resumes `saving` records (exercise 21, SEQ-37) |
| `ingestEvidence` | a crash or throw before its commit | nothing written; the pipeline's next run ingests the message again and decides once | n/a | nothing | the next pipeline run (FEAT-002), or the testbed's second ingest |
| Host `payByHand` | email decision commit | `guardedCommit` sees the fingerprint moved → `changed: billtap` → rerun (SEQ-36) | the hand payment lands after commit; `reevaluate` links it by the same-payment test (07 "How a decision is applied") | email commit done; host payment then arrives | `reevaluate` after `BILL_PAYMENT_STATUS_CHANGED` (host obligation H-12) |
| Undo (`act(undo)`) | delivery of an older plan | the reference engine drops the older revision (exercise 22) | the newer plan replaces the older | Undo committed; plan revision raised | next `reminderPlans` read returns the newer revision |
| Displacement (re-keying edit) | `act` on a card for the displaced occurrence | card is stale (`cycle_changed` raises the email revision) | the user's answer commits first; displacement then suspends its allocations | displacement committed | the cycle-picker card stays until answered |
| `markShown` | `act(undo)` with a token minted before it | Undo applies: `markShown` raises no revision (DD-23; exercise 38) | the Undo commits; `markShown` then writes `firstShownAt` on a rejected payment, harmlessly | `firstShownAt` saved | n/a |
| `read` | `transact` in progress | the read waits in the store queue and sees the committed result | the read completes first and sees the prior state | the transaction rolled back: no read ever saw its writes | n/a |
| `resume` of a pending payment | a BillTap hand payment on the same occurrence between the `i_paid` commit and the resume | the fingerprint moved, so the host answers `refused: bill_changed` (or `already_paid` when nothing is owed); the pending record ends in that state and the card stays actionable; the payment is never recorded twice | n/a (the resume follows the commit) | pending record saved, host not yet called | the next `resume` or `reevaluate` calls the host with the same `operationId` |
| `resume` | `resume` (two callers) | the second finds the record no longer `saving`, or the host answers `already_applied`; one payment | symmetric | either recorded once | n/a |
| Directory stamp activation | background decision commit | the commit's stamp expectation fails → `email_changed` → rerun under the new stamp (SEQ-38) | the decision commits first under the old stamp | either committed whole | n/a |
| Disconnect or reconnect (generation raise) | background decision commit | the generation expectation fails → rerun or drop (MN-37, MN-69) | the decision commits first; Disconnect then strips its evidence links | either committed whole | `resumeDisconnect` continues at its first unfinished step (FEAT-002) |
| Pause or setting change | background decision commit | commit sees the bill's email revision moved → `email_changed` → rerun under the new setting (SEQ-38) | the decision commits first; the pause then ends holds | either committed whole | n/a |

## Slices

Nine slices. Every slice ships with its own tests; its ship criterion names the command that proves
it. Tests that pin a catalog row cite its ID. Expected figures in scenario tests come from the
scenarios gate (module-build step 1), never from the code. Slices at depth 0 and 1 may carry exact
working sets; deeper slices carry intent, contract and ship criterion, and their implementer
re-grounds against the code that exists by then (altitude contract).

### S1. Package, toolchain and core (depth 0)
- **Intent:** the repository builds, type-checks, tests and guards itself; the core values, digests,
  banking calendar and zone calendar exist.
- **Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `babel.config.js`, `jest.config.js`,
  `scripts/check.mjs`, `src/core/*`, tests under `src/core/__tests__/` and `scripts/__tests__/`.
- **Contracts touched:** C1, DD-02, DD-03, DD-19.
- **Downstream consumers affected:** every later slice.
- **Blast radius:** none outside this repository (new files only; earned by `git ls-files` at the
  source commit, which has no `src/`).
- **Tests:** SHA-256 on FIPS 180-4 examples and HMAC-SHA-256 on RFC 4231 cases 1 to 7; Federal Reserve
  holidays for 2026 and 2027 and observance shifts against a hand-worked list; `endOfNthBankingDayAfter(
  '2026-11-25', 3) === '2026-12-01'` (03 "Autopay" example); `ZoneCalendar` conversions around a DST
  change in `America/New_York`; `check.mjs` refuses a fixture with a non-relative import, a runtime
  dependency, a `Date.now()` in `src/engine/`, an ML package name, and a runtime import of
  `src/testing/` from a production file (and accepts it from a test file); the calendar version changes
  when the closures change; the holiday list is hand-worked from the Federal Reserve's published
  holiday schedule, including a Saturday holiday whose Friday stays a banking day.
- **Ship criterion:** `npm ci && npm run typecheck && npm test && npm run check` exits 0 on a clean
  checkout.
- **Depends on:** nothing.

### S2. Records and the store contract, on the memory store (depth 1)
- **Intent:** the 04 record model exists with codecs, every contract type is declared, and the
  `EmailStore` contract is executable and met by `MemoryEmailStore`.
- **Files:** `src/records/*`, `src/store/port.ts`, `src/store/memory.ts`, `src/ports/*` and
  `src/app/types.ts` (type declarations only: C5 host types, C7 public types including `CardAction`,
  `ActResult`, `EmailCycleView`, `ReminderPlan`, `Card`, `AttentionItem`, the engine's `Outcome`, and C8's
  FEAT-002 ports), `src/testing/storeSuite.ts`, tests.
- **Contracts touched:** C2, C3, and the type declarations of C4, C5, C7, C8.
- **Downstream consumers affected:** S3..S9.
- **Blast radius:** new files only.
- **Tests:** codec round-trip and unknown-field rejection for every record; `describeEmailStore`
  against `MemoryEmailStore`: `committed` raises each touched bill's email revision; a stale expectation
  answers `email_changed` naming what moved (bill, generation, stamp, directory); same decision ID and
  digest answers `already_applied`, same ID with another digest answers `email_changed: identity`; an
  injected throw inside `fn` commits nothing; two concurrent `transact` calls never interleave; a `read`
  issued while a `transact` is suspended mid-`fn` sees none of its writes; an identical write raises no
  revision; a change on one occurrence raises that occurrence's `cycleRevision` only; `read` leaves every
  record and revision unchanged (MN-39).
- **Ship criterion:** `npm test -- src/store src/records && npm run typecheck && npm run check` exits 0 with `describeEmailStore('memory')`
  passing every case.
- **Depends on:** S1.

### S3. Engine I: ownership, outcomes and money (depth 2)
- **Intent:** the pure engine decides every untimed outcome correctly and computes the combined view.
- **Files:** `src/engine/` (acceptSigner, resolveOwner, outcome table, decide, matching, allocation,
  balance-as-of, combineCycle, displacement proposals), tests.
- **Contracts touched:** C4.
- **Downstream consumers affected:** S4, S6; the host's future reader through `combineCycle` (H-11).
- **Blast radius:** new files only.
- **Tests:** the executable outcome table (05): enumerate role, verdict and reason, location, copy, BillTap certainty (`uncertain`),
  owner count, identifier meaning, payment link, probation, stamp age, coverage gap, usual-range
  setting and cycle state; every combination gets exactly one outcome by first match over
  `OUTCOME_RULES`, and that outcome satisfies its row of 03's "All of these must hold" table, encoded as
  an independent oracle from 03's text (not from `OUTCOME_RULES`); an overlap is reported only when two
  matching rules' 03 rows both hold for one combination; replay: every decision decided again from its
  stored claim, verdict and `DecisionInputs` alone gives the same outcome and rule ID; a card statement with a statement balance and a minimum due sets `expected` per the card target and
  keeps `minimumDue` (CYC-03, exercise 39); an explicit $0.00 past due settles an earlier open cycle
  (CYC-29); one email with two
  candidate interpretations decides identically in both discovery orders; one event read as received by
  bill A's binding and as scheduled by bill B's, with both candidates left, is one `eventIndex:owner`
  decision that asks, with no payment recorded and no hold (DD-47); exercise 20's statement (two $50
  payments, then a Nov 1 statement with $20 past due) yields a statement claim on the open cycle and a
  past-due claim that reopens the paid cycle for $20 (DD-28); with the amount from the
  final owner's interpretation (DD-24, MN-59); `combineCycle` on 07's worked example and CYC-41's steps,
  and on a settled-short BillTap payment, a partial one, a reconciled remaining, a failed settling payment,
  and an expected amount that outranks BillTap's settle (DD-38); scenarios for CYC-01..03,
  CYC-05..07, CYC-13..18, CYC-21, CYC-26, CYC-29..31, CYC-33..35, CYC-37..39, CYC-41, CYC-44, SEQ-01,
  SEQ-02, SEQ-03, SEQ-10, SEQ-13, SEQ-14, SEQ-19, SEQ-21, SEQ-22, SEQ-35, SEQ-39, SEQ-40 at the engine
  layer; must-not cases MN-01..05, MN-07, MN-13, MN-15..19, MN-27, MN-33, MN-34, MN-40, MN-50, MN-51,
  MN-54, MN-57..59, MN-61, MN-62, MN-67, MN-68; the DD-09 displacement proposals with and without
  `replaces`; rule 6 and `combineCycle` count a linked pair once, with and without the link recorded
  (DD-30).
- **Ship criterion:** `npm test -- src/engine && npm run typecheck && npm run check` exits 0, including the outcome-table enumerator with zero
  combinations whose first-match outcome violates the 03 oracle without a recorded decision (DD-28 is
  one), and the replay test.
- **Depends on:** S2.

### S4. Engine II: time (depth 3)
- **Intent:** windows, early payments, the hold rule and backup time, settlement on banking days,
  assumed autopay, watch periods, Undo and demotion, freshness effects, shadow results and the
  time rule (DD-15), and the cycle-level decisions (DD-22).
- **Files:** `src/engine/` time modules, tests.
- **Contracts touched:** C4 (`DecideInput.now`, DD-15).
- **Downstream consumers affected:** S6.
- **Blast radius:** new files only.
- **Tests:** CYC-04, CYC-08..12, CYC-19, CYC-20, CYC-22..25, CYC-27, CYC-28, CYC-32, CYC-36, CYC-40,
  CYC-42 (engine portion), CYC-43, SEQ-04, SEQ-05, SEQ-11, SEQ-12, SEQ-17, SEQ-18, SEQ-24, SEQ-27; MN-06,
  MN-25, MN-35, MN-44, MN-47, MN-60; with `source: 'none'` no hold or settlement ends and nothing is
  assumed; every row of C4a at the engine layer; the cycle-level decisions of DD-22: the D+5 re-ask with and without a completed check
  (01 F.1), the earlier-cycle card (CYC-32), `payment_missing_after_due` only after a completed check
  through D+5, each offering the 07 actions for its card.
- **Ship criterion:** `npm test -- src/engine && npm run typecheck && npm run check` exits 0 with the time suites included.
- **Depends on:** S3.

### S5. Host port, fake host and the host contract suite (depth 1)
- **Intent:** the host contract is executable and the fake host meets it.
- **Files:** `src/ports/host.ts`, `src/testing/fakeHost.ts`, `src/testing/hostSuite.ts`, tests.
- **Contracts touched:** C5, C9.
- **Downstream consumers affected:** S6; the Phase 2 BillTap adapter (H-01..H-05).
- **Blast radius:** new files only.
- **Tests:** `describeBillTapEmailHost('fake', createFakeHost)`: every case of 07 "One contract suite
  runs against both hosts" plus DD-09 and DD-21 cases (C9); a reconciliation edit or an Undo-window
  payment moves the reported fingerprint, and `recordUserPayment` then refuses `bill_changed` even though
  the display fingerprint is unchanged (C9-1); `remainingCents` follows BillTap's law (settled short,
  partial, reconciled), never 07's formula; one case per step and class of the DD-39 procedure, including
  a spent (`canceled`) `operationId`, a stuck BillTap attempt, an unknown error with nothing written
  (`refused: other`), and no attempt left behind by any refusal.
- **Ship criterion:** `npm test -- src/testing/hostSuite && npm run typecheck && npm run check` exits 0, with
  every case of 07's list, one case per row of C5's mapping table, and the DD-09 and DD-21 cases passing.
- **Depends on:** S2 (its types).

### S6. Application layer, testbed and exercises 20, 21, 22 (depth 4)
- **Intent:** the module applies decisions through the host's guarded commit, acts on cards, resumes
  pending manual payments, exposes the reads, and proves the module portions of the three exercises.
- **Files:** `src/app/*`, `src/index.ts`, `src/testing/testbed.ts`, `src/testing/evidence.ts`,
  `src/testing/referenceReminders.ts`, tests.
- **Contracts touched:** C6, C7, C9.
- **Downstream consumers affected:** S7, S9; FEAT-002's pipeline (C6) and API completion (C7).
- **Blast radius:** new files only.
- **Tests:** **Exercise 20** (07; SEQ-22, CYC-41): two accepted $50 payments on a $100 cycle, then a
  verified statement dated Nov 1 with $20 past due naming neither → history keeps both, $20 due, the
  plan reverts to the reminder, and a card asks whether one didn't go through; CYC-41's later steps.
  **Exercise 21** (SEQ-37, MN-65): at D+5 with no evidence the re-ask card appears (DD-22, a production
  path); `act(i_paid)` on it, restart right after the decision commits → resumed once with the same
  `operationId`, the card reads "Saving your payment" until then; the host refusing → the card shows
  the reason and stays actionable: the refusal half uses a partial hand payment before the `resume`, so
  the fingerprint moves and the fake refuses `bill_changed`; tapping again makes a new decision from a
  fresh read with a new `operationId`, recorded once. **Exercise 22** (SEQ-23, SEQ-31): a paid plan computed
  and held, Undo, the restored reminder delivered, the old plan released → the reference engine drops the
  older revision and the reminder stays. Also SEQ-08, SEQ-20, SEQ-29, SEQ-30, SEQ-36, SEQ-38, MN-31,
  MN-39, MN-52, MN-53, MN-69, exercises 2, 3, 7, 26, 32, 35 at the module layer, and a re-keying edit
  after an email close (DD-09) with and without `replaces`, the suspended payment shown as
  `needsPlacing` and the new occurrence's reminder on. Also: Auto, then `markShown`, then `act(undo)`
  with the token minted before `markShown` applies (exercise 38's module portion); an unrelated commit on
  another cycle of the same bill leaves an open Ask actionable; a resume result fires `onChange` with its
  bill; `already_paid` closes the card, including after a full hand payment that moved the fingerprint;
  a refused `i_paid` yields a `payment_refused` card stamped from a fresh read, "Try again" records with a
  new `operationId`, and tapping the old card answers `stale` with the new card (DD-43); every `recordUserPayment` amount equals the user's input or the
  host's remaining amount at decision time, and a cycle with an email part-payment, or an overlay that
  makes BillTap's remaining differ from the combined remaining, makes `i_paid` require a typed amount
  (DD-25); an amount above the ceiling is refused with nothing saved, and an amount below BillTap's
  remaining needs `paidInFull` (DD-35); with a $50 email part-payment on a $100 cycle, `i_paid` of $50
  paid in full reaches the host with intent `partial`, settles the cycle in the combined view, is never
  linked to the email payment, and a later return of the email payment reopens $50 while the user's
  entry stays accepted (DD-34, DD-35); a bill read with `captureComplete: false` gets no money decision,
  keeps its reminders and shows the note, and on an `uncertain` occurrence an Auto-eligible receipt asks,
  a verified return reopens the cycle with its reminder on, and a user's "Yes, I paid" applies as usual
  (DD-42); an ingest that throws before its commit leaves nothing and a second ingest decides once; a
  repeated ingest answers `duplicate`, and a `key_unavailable` Ask is replaced when the same message is
  ingested again with a verified verdict; an Ask downgraded by a stale stamp or `uncertain` returns to
  Auto at the next `runDeadlines` once the stamp is fresh or the occurrence certain, with no tap (C15-2);
  exercise 37's $10 cleared by `i_paid` as a `manual` payment with no host call (DD-46); a
  statement with past-due and statement claims commits two decisions with distinct IDs (DD-47); the D+5 re-ask after `t.completeCheck` (app layer); an unanchored close (`payByHand` then `reevaluate`) and an unanchored
  `act(record)` on the autopay Ask end the hold and clear the backup at once (MN-25); a BillTap payment
  landing after an email payment on the same cycle is linked into one payment with an overlay, and a
  differing amount asks instead (DD-27); `setBillSettings` pausing a bill ends its holds, and a pause,
  a stamp activation or a generation raise between a decision's read and its commit makes the commit
  answer `email_changed` and rerun (exercise 35, SEQ-38, MN-69); a `reevaluate` with nothing changed
  writes nothing; a host throw after its own write leaves the payment `saving` and the retry records it once;
  an Undo token stays actionable after an unrelated money change on the same cycle; a linked pair
  (DD-30): a verified return of the email side reopens the cycle and marks the user's entry failed, Undo
  of the email side leaves the user's entry as entered, removing the user's entry in BillTap makes the
  email payment count again, and a return before the link is recorded gives the same result; a card goes `stale`
  after a BillTap edit to its occurrence (07 "One token per card"); two payments displaced from one
  occurrence get two pickers, each placing its own payment; a repeat tap after a restart answers
  `already_applied` (SEQ-29); a stale Ask is replaced
  by a fresh card only through a new decision with a fresh host read (`act` or `reevaluate`), never by
  re-stamping; a linked payment counts once; displacement never touches a deleted bill; after every exercise step, every committed decision
  replays to the same outcome and rule ID with the host and store disconnected, and the testbed asserts
  05's "Checks after every step" that the module can see (trust direction, no links from unverified
  mail, allocation, backup reminders, field meaning, field ownership); `[EX-21]`'s restart
  awaits `resume()`.
- **Build split** (C13): S6 is built and reviewed as two parts. **S6.1**: the application layer without
  the manual payment path (every test above not about `i_paid`, pending payments or `resume`), proving
  `[EX-20]` and `[EX-22]`; test files under `src/app/__tests__/core/`. **S6.2**: `i_paid`, pending
  payments, `resume`, DD-39, DD-43 and DD-46, proving `[EX-21]`; test files under
  `src/app/__tests__/manual/`; depends on S6.1.
- **Ship criterion:** S6.1: `npm test -- src/app/__tests__/core src/testing && npm run typecheck && npm
  run check` exits 0 with `[EX-20]` and `[EX-22]` passing on the memory store. S6.2: `npm test --
  src/app && npm run typecheck && npm run check` exits 0 with `[EX-20]`, `[EX-21]` and `[EX-22]` passing
  on the memory store.
- **Depends on:** S4, S5.

### S7. The SQLite store (depth 5)
- **Intent:** the production store persists the record model in SQLite over an async driver and meets
  the same contract.
- **Files:** `src/store/sqlite.ts`, `src/store/sqlDriver.ts`, `src/store/migrations.ts`,
  `src/testing/betterSqliteDriver.ts`, `src/testing/interleavingDriver.ts`, tests.
- **Contracts touched:** C2 (schema), C3.
- **Downstream consumers affected:** S9; the Phase 2 op-sqlite adapter (H-08).
- **Blast radius:** new files only.
- **Tests:** `describeEmailStore` on `better-sqlite3` and on the interleaving async fake, including the
  isolation cases (a read during a suspended transaction sees none of its writes; after an injected
  throw no read ever saw them); open, close
  and reopen keep every record; a newer `schemaVersion` refuses to open; exercises 20, 21, 22 re-run on
  the SQLite store.
- **Ship criterion:** `npm test -- src/store && npm run typecheck && npm run check` exits 0, and the `[EX-20]`, `[EX-21]`, `[EX-22]` tests pass
  with `createTestbed({ store: 'sqlite' })`.
- **Depends on:** S6.

### S8. Fake mailbox, the connector contract suite and FEAT-002 contracts (depth 1)
- **Intent:** the mailbox contract is executable and the fake meets it; FEAT-002's port types exist.
- **Files:** `src/ports/mail.ts`, `src/ports/verifier.ts`, `src/ports/directory.ts`,
  `src/testing/fakeMailbox.ts`, `src/testing/mailSuite.ts`, tests.
- **Contracts touched:** C8, C9.
- **Downstream consumers affected:** FEAT-002's connector, sync and verifier.
- **Blast radius:** new files only.
- **Tests:** `describeMailConnector('fake', createFakeMailbox)` over C9's behaviors.
- **Ship criterion:** `npm test -- src/testing/mailSuite && npm run typecheck && npm run check` exits 0, with
  one case per C9 mailbox behavior and per error kind passing.
- **Depends on:** S2 (its types).

### S9. Context, host obligations and handback (depth 6)
- **Intent:** what was built is recorded for its consumers, and the handback can be produced and
  checked.
- **Shapes:** `reminderPlans`, `createEmailPayments` and the other public shapes are taken from C7 as
  written, together with C7's table of departures from 07.
- **Files:** `context/CONTRACTS.md`, `context/HOST-OBLIGATIONS.md`, `scripts/handback-manifest.mjs`,
  `WORKSPACE.yaml` (`validation`, `handback`), tests.
- **Contracts touched:** DD-04, DD-18.
- **Downstream consumers affected:** FEAT-002; the owner's Phase 2.
- **Blast radius:** `WORKSPACE.yaml` (shared record, coordinator-written); new files otherwise.
- **Tests:** the manifest generator is deterministic (two runs, identical bytes) and lists every file
  under `src/` with its SHA-256 in two sections, runtime and test-only (`src/testing/`); every obligation H-01..H-17 names a contract and
  a suite case or recipe.
- **Ship criterion:** `npm run handback:manifest && npm run check` exit 0, and `WORKSPACE.yaml` names
  the three validation commands and `handback: subtree`.
- **Depends on:** S6, S7, S8.

**Decomposition audit (depth 6 > 2).** Every edge is a real ordering: records before the engine that
writes them; ownership and money before time rules that use remaining amounts; the engine and the
host fake before the application that drives both; the application before the SQLite store, whose
ship criterion re-runs the exercises; everything before the handback inventory. S3 and S4 are kept
apart because each is independently verifiable and together they exceed one reviewable unit; S5 and
S8 hang off S2 and run in parallel.

## Critical Path

S1 → S2 → S3 → S4 → S6 → S7 → S9. S5 and S8 run beside it after S2. The exercises prove out at S6;
S7 re-proves them on the production store.

## Risk Checkpoints

- **After S3:** the outcome-table enumerator shows exactly one rule per combination. If it cannot, the
  evaluation order as written in 03 is ambiguous for some input: record the case as a decision with
  rationale before S4.
- **After S6:** the three exercises pass at the module layer; the coordinator reads each test against
  07 before S7 starts.
- **Throughout:** `guardedCommit` holds BillTap's global writer lock while the store queue runs the
  commit, so every BillTap bill and debt write waits on it; commits stay short by construction (no host
  call and no extra read inside `transact`, C3).

## Required Downstream Updates

Host obligations for the owner's Phase 2 (BillTap is not changed in this work). S9 writes them into
`context/HOST-OBLIGATIONS.md`, each with its contract and a suite case or recipe.

| ID | Obligation | Evidence (BillTap at `e7a512b`) |
| --- | --- | --- |
| H-01 | `listOccurrences` in the shape of C5 (DD-38): the watch and catch-up windows as a filter over the occurrences BillTap already enumerates; closed cycles; the last payment at any age; BillTap's own `remainingCents`, `reconciled`, `state` with `deferred` and `cancelling`, payments with their intent (a paid tuple written outside the lifecycle as one payment), `blockedBy`; `captureComplete` (unreadable history only) and per-occurrence `uncertain` (BillTap's question codes classified by whether they name the occurrence or its schedule); `debt.kind` and `balanceAsOf` mapped as C5 states; the bill's `recurrence` and each occurrence's `userPaymentCeilingCents`. BillTap's reader loads every bill per call, so the module asks once per run for all the bills it needs | M-17 Part 1; `billPaymentTarget.ts:211-272`; `openObligations.ts:23-63, 200-330`; `billObligationRepository.ts:14-23` |
| H-02 | The full occurrence fingerprint, composed by the adapter: BillTap's `sourceFingerprint`, the reconciliation facts naming the target, the linked debt's evidence and `balanceRevision`, and the active attempt's ID, status and revision | `openObligations.ts:104-126`; `billCurrentObligations.ts:168-182`; `billPaymentLifecycle.ts:176-186` (M-2, M-17) |
| H-03 | **Required:** `replaces` lineage for re-keyed occurrences, and one answer from both obligation readers on the new anchor slot (the module handles its absence defensively until then) | M-16; gate round 2 |
| H-04 | `guardedCommit` under `withBindingWriter` then `withBillOccurrencesLocks` over every candidate's root (bill birth IDs mapped to row IDs), calling nothing re-entrant inside; an account reset in progress or a changed lock set throws (an unknown outcome); the commit callback stays short because `withBindingWriter` is one global lane for every BillTap money writer; if BillTap's lock-set retry runs the callback again, `transact` answers `already_applied` for the decisions already committed | `keyedMutex.ts:13-38`; lock order (M-3) |
| H-05 | `recordUserPayment` as C5's DD-39 procedure: look up by `operationId` first and never rebuild a request BillTap holds; one writer transaction with the full-fingerprint check, `reconciliation` source, begin and finalize, rolled back unless applied; outcomes by class with a closed transient set; `refused: other` when nothing was written. On a linked debt the payment writes BillTap's debt ledger, so 07's "ledger stays the same" test applies to email payments only | `paymentAttempt.ts:45-73`; `billPaymentLifecycle.ts:101-189, 641-656, 658-887`; `billPaymentAttemptRepository.ts:100-118`; `billPaymentReversal.ts:741-780`; `paymentOrchestrationService.ts:377-584, 591-762` (M-1, M-17) |
| H-06 | Amount kind, amount range and card target on the bill and in the editor | absent (M-4) |
| H-07 | A bill status the module can read for paused checking, or the module's own pause only | status is `'active' \| 'canceled'` (`src/types/bill.ts:31`) |
| H-08 | An op-sqlite `SqlDriver` adapter with encryption at rest, `completeUntilFirstUserAuthentication`, and backup exclusion on iOS and Android | no encryption, no iOS exclusion (M-14) |
| H-09 | Account reset participation for the email store and the derived store | reset guard sees only `sqliteTable(` (M-14) |
| H-10 | `SecretStore` on Keychain or Keystore; `Random` on the platform's secure random source; `ZoneCalendar` checked on Hermes | no secure storage (M-6, M-14); P-6 |
| H-11 | `readCombinedBills` calling `combineCycle`; writers refusing `EmailDerived` boxes (`isEmailDerived`) at run time and by type; `readEmailDerived` used only for display and the derived store; the differential canary | absent (M-14) |
| H-12 | `BILL_EMAIL_STATE_CHANGED` and its exhaustive switches; `reevaluate` after `BILL_PAYMENT_STATUS_CHANGED`; Monitoring reads `monitoringEvents(afterSeq)`, keeps the store ID and last `seq`, restarts from 0 on a new store ID, and dedupes by effect ID (DD-41, DD-48) | `invalidationRules.ts:23`, `domainRevisionTracker.ts:20`, `eventNormalizer.ts:423` (M-12) |
| H-13 | Reminder engine: email inputs, drop-older by revision, the 60-pending budget with the digest, email-dependent records in the derived store, background tasks | `reconciler.ts:327-364`, `engine/compile.ts:191-193`, no background tasks (M-11) |
| H-14 | The combined debt view with a date-based balance-as-of rule (BillTap has no date comparison today) | `paymentOrchestrationService.ts:661-669, 715` (M-13) |
| H-15 | Release builds exclude the test kit and link no ML framework | DD-16; 04 "The no-AI commitment" |
| H-16 | The subtree placed at a path other than `src/services/email-payments/` | D-003 |
| H-17 | Call `resume()` at every cold start and `reevaluate([billId])` after BillTap's own payment events for a bound bill | DD-26; 07 "Signals" |

## Verified Safe Without Changes

- BillTap's payment lifecycle idempotence (P-2) and lock order (P-3) are used as they are; the module
  asks nothing different of them, only the adapter obligations above.
- No existing module code is changed: none exists (the source path is new).

## Residual Risks Accepted

| Assumption or risk | Flip cost | When checked |
| --- | --- | --- |
| Disconnect (FEAT-002) erases evidence some kept records reference (cards behind Undo tokens) | kept decision references are nullable in schema 1; FEAT-002 must leave every kept reference valid or null | FEAT-002's data-controls design |
| `already_paid` from BillTap while an email balance assertion still says the cycle owes (a 07 tension, narrow) | the "Yes, I paid" card closes; the combined view keeps the asserted amount and its past-due card stays until answered | S6 test; FEAT-002 wording |
| Decision IDs re-derived for a re-fetched email after Disconnect (FEAT-002) | FEAT-002 confirms no kept reference collides with a re-derived ID | FEAT-002's data-controls design |
| Reminder-plan revisions after data controls; BillTap's engine applying newest-wins; one store instance per file; the test kit inside BillTap's app type-check | FEAT-002 raises plan revisions in its data controls through the finalizer; H-13 and H-15 | FEAT-002 design; Phase 2 |
| P-5: stricter settings compile under BillTap's | a compile fix at handback | Phase 2 compile |
| P-6: `Intl` IANA zones (verified in use by BillTap) | one `ZoneCalendar` adapter | Phase 2 device test (H-10) |
| P-7: the specs are consistent where relied on | a recorded decision per inconsistency | during S3 and S4 (Risk Checkpoints) |
| P-8: npm installs work here | none (environment) | S1 |
| Displacement asks the user to place a suspended payment; until answered the payment shows as "needs placing" and counts for nothing, so the new occurrence reads due and its reminder fires | one tap per re-keying edit after an email close, and possibly one reminder | accepted under principle 7 until H-03 lineage lands |
| How many real bills BillTap marks unreadable or with open questions (DD-42), and so how often Auto, Pending and Autopay assumed are downgraded | protective outcomes are never downgraded, so a high rate costs taps and held reminders, not late fees | Phase 2: measure on real data when the adapter classifies question codes (H-01) |
| DD-45 ends a settle when a payment dated before it had already stopped counting when it was entered | the cycle reopens and asks; one tap (principle 7) | accepted by design |
| FEAT-002's signature verifier takes a streamed body while the core SHA-256 here is one-shot | FEAT-002 adds an incremental hash or buffers within 02's size limit | FEAT-002's verifier slice |
