---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 1
map_source: inline-unreviewed
date: 2026-12-05
---

# Gate Verdict: FEAT-001 foundation stage, approach A (contract-first foundation in a standalone package)

Reviewed artifact: `/home/claude/billtap---emailpayments/items/FEAT-001/design/05_APPROACH.md`
(branch `item/FEAT-001`, commit `3a3e041`). Host evidence was read at BillTap
`e7a512b0aaf8094ba3b731859a12f80146a06fd5` (`claud_system`), as `context/HOST-REFERENCE.md` pins.

**Independence.** This is a blind, mounted gate. I did not open `00_ORIENT.md` through
`04_DECISIONS.md` or `research/M-*.md`. Every premise below was checked directly against the specs,
the rulings and BillTap source. Under D-003 I did not open BillTap's `src/services/email-payments/`
or either of its excluded test trees. One repository-wide grep listed a filename under that path
(`src/services/email-payments/docs/SOURCE-SPEC.md`). I did not open that file and used nothing from
it. Later greps excluded the path. I ignored the owner framing in the artifact ("the supplied design
is the direction") as a reason to pass the gate. I read it only as a scope mandate.

## Proposal (verbatim summary)

FEAT-001 builds the emailPayments module as a standalone, zero-dependency TypeScript package in this
workspace's `src/`. Every platform capability sits behind a port. The stage builds the spec 04
record model in one database (evidence store plus kept ledger), an email-store port with snapshot
reads and a guarded `transact`, and two store implementations (in-memory and SQLite). It also builds
a complete pure decision engine, one shared `combineCycle` combined-view function, an
`ingestEvidence` seam that stands in for FEAT-002 detection, and the application layer that
exercises 20, 21 and 22 need. The test kit has a fake host and a fake mailbox, each with its own
contract suite, plus a testbed and a reference reminder engine. The v2.13 scenario catalog is kept
as data. At handback, `src/` is copied into a BillTap folder chosen in Phase 2, with a manifest and a
host-obligations document.

## Inline Map

**inline — unreviewed** (`map_source: inline-unreviewed`). This is the mounted blind mode. Gate
confidence is not lowered for that reason alone. It is lowered only where noted.

- **Authority.** AUTHORITY.md (main) and D-001 say FEAT-001 designs the whole module's architecture
  and every contract between its components, and builds the record model, evidence ledger, pure
  engine, email-store commit, fake host, fake mailbox and testbed, proving exercises 20 to 22. D-003
  makes the module an independent implementation and marks `src/services/email-payments/` as
  occupied. Deviations from the supplied design must pass the Upgrade Test and be recorded as
  rulings. BillTap is read-only.
- **Spec seams relied on.** 06 Contracts (`resolveOwner`, `decide`, `commitDecision`,
  `resolveReview`, `completeCheck`, `anchorTime`, `resumeDisconnect`, host methods). 06 "Errors,
  identity and time" (injected clock, **anchored time**, fixed identity, one write queue per bill).
  07 "The API", "How a decision is applied", "The combined view", "Residency" (`EmailDerived<T>`),
  "Testing and acceptance". 04 "Data model and storage". 03 "Outcomes", "Undo and demotion",
  "Autopay". 02 "Architecture" (no I/O in the engine; computed Fed holidays plus directory closures).
- **Host facts read here.**
  - Occurrence key = `JSON(['bill-target:v1', rootBirthId, occurrenceSegmentId, originRawDueDay])`
    (`src/domain/bills/sourceTarget.ts:23-46`).
  - Slots from a replaced schedule segment are projected only through yesterday
    (`src/domain/bills/currentOccurrenceSlots.ts:24, 59-67`). Only materialized chains keep their
    born target (`:82-94`). A one-time reschedule keeps its born target (`:69`).
  - The payment lifecycle replays by request ID but compares the full request digest
    (`src/services-v2/services/billPaymentLifecycle.ts:109-114`;
    `src/domain/bills/paymentAttempt.ts:227-231`).
  - Lock order is account lease, then one **global** topology mutex, then sorted bill keys, then SQL
    (`billDebtWriteAuthority.ts:14, 29-55`; `billService.ts:484-514`; `keyedMutex.ts:13-38`).
  - Production SQLite is `@op-engineering/op-sqlite` behind an awaited transaction queue
    (`package.json:73`; `src/database/awaitedTransactionOwner.ts`). Tests use `better-sqlite3`
    11.10.0.
  - The lockfile pins `typescript` 5.8.3 and `jest` 29.7.0 (`package-lock.json`).

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| P-1 | The occurrence ID is opaque. It is stable under amount edits, deferral and one-time reschedule. Upcoming slots are re-keyed after an anchor or frequency edit, with no lineage. | verified | `sourceTarget.ts:23-46` (no amount in the key). `currentOccurrenceSlots.ts:59-67` (old segment through yesterday), `:69` (one-time keeps born target), `:85-87` (deferral changes only the effective day). `sourceHistory.ts` carries segment IDs and no predecessor field. Additional fact: only **materialized** chains keep their key (`currentOccurrenceSlots.ts:82-94`), and email payments never materialize a BillTap occurrence. So email-only-paid upcoming cycles are exactly the ones that re-key. |
| P-2 | The lifecycle returns the stored status for a repeated request ID. It throws `payment_request_conflict` on different content and returns `terminal` when nothing is owed. | verified, with a condition the approach does not carry | `billPaymentLifecycle.ts:110-114, 130`. The replay holds only when the **whole request** is byte-identical (`paymentAttempt.ts:227-231`, the digest of the full request). That request has fields spec 07's `recordUserPayment` lacks (see A-9). `payment_account_changed` is thrown before the replay check (`:108-109`). |
| P-3 | Bill locks are non-reentrant with no timeout. The order is account lease, topology mutex, sorted bill keys, SQL transaction. | verified | `keyedMutex.ts:13-38`. `billDebtWriteAuthority.ts:29-55` (`withBindingWriter` = account lease plus `topologyMutex('bill-debt-topology')`, one global key). `billService.ts:484-514`. |
| P-4 | BillTap lacks the listed capabilities. | verified for the subset I checked; the rest unverified here but not load-bearing for module fit | Checked: the obligations reader starts at today (`billCurrentObligations.ts:134`). There is no background-task registration and no backup-exclusion key in `ios/`, `android/` or `src/` (grep, excluding the D-003 path). There is no encryption key in the database client. Each item is a host obligation behind a port, so a mistake costs a line in the obligations document, not a module seam. |
| P-5 | Code that compiles under stricter flags compiles under BillTap's app settings. | assumed (acceptable) | Toolchain parity is verified: the BillTap lockfile pins `typescript` 5.8.3, `jest` 29.7.0 and `better-sqlite3` 11.10.0. The `@react-native/typescript-config` base (lib, target) is not installed, so it is unreadable. Flip cost is low. |
| P-6 | BillTap's runtime provides IANA zones through `Intl`. | verified by host reliance (not device proof) | BillTap production code already depends on it under Hermes: `calendar.ts:27`, `paymentAttempt.ts:60-67`, `android/gradle.properties:39` (`hermesEnabled=true`). |
| P-7 | The v2.13 specs are internally consistent where this stage relies on them. | assumed | One tension found: spec 07 places the test kit at `@/services/email-payments/testing` and the host at `src/services/emailPayments/`. D-003 marks the first path occupied. The approach already avoids it. |
| P-8 | `better-sqlite3` and Jest 29 install here. | assumed | BillTap pins the same versions. The first slice proves it. |
| A-9 | Spec 07's `recordUserPayment({operationId, occurrence, amountCents, paidOn})` is enough for BillTap's lifecycle to record once, and to recognize a repeat. | **wrong as stated** | The request schema requires `settlementIntent` (partial or settled), `debtInclusion`, `expectedBillFingerprint`, an instant `paidAt`, `timeZone`, `accountEpoch` and `source` (`paymentAttempt.ts:45-73`). Finalize refuses a partial with no intent and a linked debt with `unknown` or `not_linked` inclusion (`paymentOrchestrationService.ts:634-635, 651-657`, reached from `billPaymentLifecycle.ts:776`). The replay compares the whole-request digest (`:110-114`). An adapter that rebuilds the request on resume, with a fresh fingerprint or time, gets `payment_request_conflict`, not `already_applied`. |
| A-10 | The approach's "displaced" fallback keeps every kept-ledger fact keyed to a vanished occurrence correct. | unverified | Item 11 defines what happens to holds, pending manual payments and claims. It does not define what happens to allocations of accepted email payments, settled amounts, balance assertions, closures or `CycleState` keyed to the dead key. See P-1 for why this is the common re-key case. |
| A-11 | One injected `Clock` port is enough for every time the engine decides with. | **wrong** | 06 "Anchored time" says check cutoffs, signature age, settlement, hold ends and stamp freshness use anchored time (Google Date header plus monotonic elapsed time). With no Google response, there is no completed check, and a wrong phone clock can't end a hold (MN-47). FEAT-001 builds settlement, holds, watch periods and stamp effects, and its `act` and `reevaluate` paths run with no Google response. |
| A-12 | Email-store writes are serialized by the host's `guardedCommit`. | unverified (implicit) | The spec contract promises a per-bill queue (06, `guardedCommit`). The real host is globally serialized today only through the topology mutex (`billDebtWriteAuthority.ts:14, 29-33`), which is a host detail. Several email-store writes never go through `guardedCommit`: `markShown`, settings, checkpoints, data controls. The `transact` checks of connection generation, stamp sequence and directory version are account-wide or store-wide, not per bill. |
| A-13 | Testing the SQL store on `better-sqlite3` represents the production driver. | unverified | `better-sqlite3` is synchronous. BillTap's production driver is op-sqlite (`package.json:73`), and BillTap needed an awaited transaction queue for it (`src/database/awaitedTransactionOwner.ts`). The approach does not pin the driver port's sync or async transaction contract. |
| A-14 | "Zero runtime dependencies", frozen now, is compatible with the whole module. | unverified | FEAT-001 needs SHA-256 for derived IDs and a keyed digest for `EmailFingerprint`. FEAT-002's verifier needs RSA, Ed25519 and SHA-256 (02, 05 "Verifier vectors"). The device-only fingerprint key needs a platform secret port. None of this is placed. |
| A-15 | `ingestEvidence` and the "privileged setup seam" cannot be reached by production callers. | unverified (not stated) | Both create verified evidence or bindings without the mail path. 05 "QA virtual inbox" says a path like this "would be a way to forge 'paid'" and must be absent from release builds. 06 "Release engineering" says the same. |
| A-16 | The banking calendar is a platform capability. | wrong placement | 02 "Biller directory": the engine computes Federal Reserve holidays from their fixed rules, and the directory file only adds or corrects closures. 05: tests and production use one calendar. |
| A-17 | Values returned by the module's combined-view and cycle reads need no residency brand. | unverified (not stated) | 07 "Residency": every value the combined reader adds is `EmailDerived<T>`. The `EmailCycleView` comment says "Every value is EmailDerived". Moving the arithmetic into the module (item 7) makes that brand a module-exported seam type. |
| A-18 | A decision ID derived from claim ID and supersede position identifies the decision's content. | unverified | Two routes can decide the same claim at the same position with different content, such as a background Auto racing a tapped answer. A same-ID, different-content commit must not read as `already_applied`. BillTap's lifecycle guards this with a content digest (`billPaymentLifecycle.ts:110-114`). |

## Verdict & Reasoning

**Verdict (d): incomplete.** The direction is sound, and most of it is an upgrade I would keep:

- A contract-first, I/O-free engine behind ports matches 02 "Engine requirements" and 06
  "Pure calculations".
- The guarded commit and the stable derived IDs carry 06 "Fixed identity" and 03
  "Applying a decision".
- One `combineCycle` passes the Upgrade Test against two drifting implementations of the money
  arithmetic.
- The fake host and fake mailbox have contract suites, and the handback is location-independent and
  avoids the D-003 path.
- The toolchain matches BillTap's lockfile.

The slice order is risk-early, and it meets D-001 and the SCOPE "First design work" list.

The approach cannot clear as fits-as-is for two reasons:

1. **Two seams that FEAT-001 freezes rest on facts that are wrong or unverified (A-9, A-10).**
   FEAT-001 freezes the host port, the kept-ledger record shapes and a fake-host contract suite
   "that the real adapters must later pass". If those shapes are wrong, the record model, store
   schema and contract suite all move, which is the flip test failing at a seam.
2. **Three whole-module invariants are not accounted for: anchored time, the trust boundary of the
   evidence seam, and store-owned write serialization (A-11, A-15, A-12/A-13).** The FEAT-001 engine
   and store are the components that must enforce them.

Each gap can be closed inside the coordinator's design mandate. None needs an owner decision, so this
is (d), not (e).

## Missing Elements (verdict d only)

Ranked by likelihood times impact. Each has a confidence tier.

**M1. The displaced-occurrence rule is missing its record-level semantics (high; confidence high).**
Item 11 says what happens to holds, pending payments and claims when an upcoming occurrence that
holds email state vanishes. The design must also state what happens to the following, on the
displaced key:

- live **allocations** of accepted email payments;
- the **settled amount**, **balance assertion** and **closure** on that key;
- **pending manual payments** whose `recordUserPayment` target no longer exists (BillTap may answer
  `terminal`, which the port maps to `already_paid`, which would silently lose the "Yes, I paid"
  and break MN-65).

The common path is an early Auto close of an upcoming cycle followed by a due-date edit. Only
materialized chains keep their key (`currentOccurrenceSlots.ts:82-94`), and the module never
materializes one. "Affected claims are decided again" does not cover it: `resolveOwner` matches an
existing attempt to that attempt, which leaves the allocation on the dead key, so the new cycle reads
due after it was paid.

Name the rule and its ship criterion. An illustrative direction that does not design the slice:
displaced allocations are suspended rather than reversed, they never count twice and they never Auto
re-home. The attempt goes to a one-tap cycle picker under principle 7. A pending payment on a
displaced key resolves to an actionable refused or Ask state, never to `already_paid`. Add
contract-suite cases (`editBill` anchor or frequency change after an email close, with and without
`replaces`).

**M2. The `recordUserPayment` port shape is not reconciled with the lifecycle (high; confidence
high).** Fix the port and the `PendingManualPayment` record now, because exercise 21 and the
fake-host contract suite freeze them in this stage. At minimum, decide which party supplies each
lifecycle input:

- **Module-supplied facts** go on the port and are persisted in `PendingManualPayment` at decision
  commit: the settlement intent (the card context knows partial or whole), and the occurrence
  fingerprint and anchored instant read at decision time, so a resumed call is byte-identical.
- **Host obligations** go in the obligations document with contract-suite cases: look up an
  existing attempt by `operationId` before rebuilding a request; map `payment_request_conflict`,
  `payment_pending`, `payment_account_changed` and `payment_source_changed` to the port's results;
  and handle debt inclusion for linked bills, where `unknown` is refused today
  (`paymentOrchestrationService.ts:651-657`). Without this, every "Yes, I paid" on a debt-linked
  bill reads refused.

Also add the cases to the contract suite: a repeat after a bill edit, and a partial amount.

**M3. Anchored time is missing (high-medium; confidence high).** Add it as a decision input with
provenance, distinct from `Clock`. It drives settlement end, hold end, watch period, Undo window,
Ask deadlines and stamp freshness. State the absence rule: a run with no anchor this run (every
FEAT-001 `act` and `reevaluate`) performs no deadline-driven transition that ends a hold or
settlement or assumes payment. The device clock drives only run budgets and local notification
times. The testbed needs a settable Google Date and skew. Without this, MN-47 is not enforceable by
the engine FEAT-001 builds.

**M4. The trust boundary of the evidence and setup seams is undefined (medium-high; confidence
high).** State the following:

- `ingestEvidence` is module-internal (FEAT-002's pipeline is its only production caller). It is not
  on the `EmailPayments` API and not importable by host code.
- The privileged binding seam lives only in the test kit.
- `npm run check` enforces both import boundaries.
- The handback manifest fences `testing/` so release builds can exclude it, mirroring 06 "Release
  engineering" and 05 "QA virtual inbox".

**M5. The email-store transaction contract is unpinned (medium; confidence medium-high).** The
store, not the host, owns one-writer serialization across the whole store (A-12). The SQL driver
port must declare whether a transaction callback may await. Test it against an async driver fake
that interleaves, as well as `better-sqlite3`, because production is op-sqlite (A-13). Run one store
contract suite against both stores, covering `already_applied`, `email_changed`, atomicity under an
injected failure and reads that write nothing. Give the ship criterion: re-run at least exercise 21
on the SQLite store when it lands. The slice order proves exercises 20 to 22 before the SQL store
exists, while alternative C's rejection says the SQL store is what proves crash and restart.

**M6. The whole-module contract inventory is missing (medium; confidence medium).** D-001's FEAT-001
deliverable is "every contract between its components". The approach names four FEAT-002 ports and
the evidence seam. Map every row of 06 "Contracts" to one of three columns:

- built in FEAT-001;
- defined in FEAT-001 and built in FEAT-002 (for example `anchorTime`, `completeCheck` and coverage
  gaps, `extractClaims` into `ingestEvidence`, `activateDirectory`, `resumeDisconnect`,
  `transferEmailStore`, `acceptSigner`);
- host.

Then name the seam records FEAT-001's engine reads from each.

**M7. Crypto and secret placement is unstated under "zero runtime dependencies" (medium; confidence
medium).** Decide now, because the rule is frozen in this stage, where SHA-256 and HMAC (FEAT-001:
derived IDs, `EmailFingerprint.keyedDigest`) and RSA and Ed25519 (FEAT-002 verifier) come from. The
options are an in-module implementation proven on external vectors, or a host crypto port. Also name
the port for the device-only fingerprint key. If a vetted dependency is ever preferred for the
verifier, record that as a ruling, because the `npm run check` dependency guard would otherwise
forbid it.

**M8. Banking calendar ownership is misplaced (low-medium; confidence high).** Federal Reserve
holiday rules are engine logic (pure, in-module, FEAT-001, needed for settlement and the spec 03
Thanksgiving example). Directory closures arrive through `DirectorySource` (FEAT-002). The calendar
is one composed value that tests and production share, not a platform port beside `Clock`.

**M9. The `EmailDerived<T>` brand is missing on module outputs (low-medium; confidence medium).**
`combineCycle`, `cycleViews` and the other reads that return email-derived figures carry the
residency brand as part of the exported type, so BillTap's future writers can refuse them at
compile time (07 "Residency").

## Notes (not gate-blocking)

- **A-18.** Pair each derived decision ID with a content digest. A same-ID, different-content commit
  then returns stale or changed rather than `already_applied`.
- **Catalog staging.** Reporting owed IDs without failing until the final stage departs from 05
  ("the build fails on an active ID with no test"). It reads as staging, not a shortcut. Record it,
  and each other deviation (`combineCycle` placement, `replaces` lineage, the extra ports, revisioned
  `reminderPlans`, the handback location), as a ruling, as AUTHORITY requires.
- **"Upcoming" in item 11.** It includes today: old-segment slots are kept only through yesterday
  (`currentOccurrenceSlots.ts:24, 65-66`).

## Resolution Record

Routing for verdict (d), recorded by the main designer on 2026-12-05: fold the missing elements, then
one re-gate (the method's limit). Each finding's disposition follows the covenant
(truth · relationship · closure).

| Finding | Truth | Relationship | Closure |
| --- | --- | --- | --- |
| M1 displaced-occurrence record semantics | confirmed: old-segment generated slots end yesterday and only materialized chains keep their key (`currentOccurrenceSlots.ts:23-24, 59-94`, read firsthand); the module never materializes a host occurrence | owed: 03 "Bill edits" (evidence kept, holds re-evaluated), MN-65, MN-16, principle 7 | addressed in DD-09 (revised): record-by-record rule, owning slice, contract-suite cases |
| M2 `recordUserPayment` shape vs lifecycle | confirmed-in-different-form: the request schema needs `settlementIntent`, `expectedBillFingerprint`, `paidAt`, `timeZone`, `debtInclusion` (`paymentAttempt.ts:45-73`, firsthand); a repeat is recognized by semantic digest, not raw bytes (`billPaymentLifecycle.ts:110-114`); unknown debt inclusion on a linked bill is refused (`paymentOrchestrationService.ts:651-657`, firsthand) | owed: exercise 21, MN-65, 07 `recordUserPayment` | addressed in DD-21: module-supplied fields persisted at decision commit, host-side mapping as obligations with suite cases |
| M3 anchored time | confirmed: 06 "Anchored time"; MN-47 | owed | addressed in DD-15 |
| M4 trust boundary of evidence and setup seams | confirmed: the approach stated none | owed: 05 "QA virtual inbox" (absent from release builds), 06 "Release engineering", principle 4 | addressed in DD-16 |
| M5 store transaction contract | confirmed: production driver is async op-sqlite (M-6); the approach did not pin serialization or an async-driver test | owed: 06 `commitDecision`, MN-53 | addressed in DD-08 (revised) and DD-17 |
| M6 contract inventory | confirmed | owed: D-001 | addressed: `05_APPROACH.md` "Contract inventory" |
| M7 crypto and secret placement | confirmed | owed: DD-12 (digests), 04 fingerprints, 02 verifier | addressed in DD-19 |
| M8 banking calendar placement | confirmed | owed: 02 "Biller directory" (engine computes Federal Reserve holidays) | addressed: DD-05 (revised) |
| M9 `EmailDerived<T>` brand | confirmed | owed: 07 "Residency", 04 storage discipline | addressed in DD-20 |
| A-18 decision ID with content digest | confirmed (a same-ID, different-content commit must not read as applied) | owed: DD-12's purpose | addressed: DD-12 (revised) |
| Catalog staging and other deviations as rulings | confirmed: AUTHORITY.md requires each deviation recorded with its reason | owed | addressed: the departures are listed in `04_DECISIONS.md` section 5 and recorded in `decisions/DECISIONS.md` at the design merge |
| "Upcoming" includes today | confirmed (`currentOccurrenceSlots.ts:24`) | owed | addressed: DD-09 wording |

