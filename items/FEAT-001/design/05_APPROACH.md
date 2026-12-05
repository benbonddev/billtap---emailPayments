# 05_APPROACH: FEAT-001 foundation stage, approach for the architecture gate

## Where everything is

| What | Location (read-only for the reviewer) |
| --- | --- |
| Module workspace repository (this design's home) | `/home/claude/billtap---emailpayments` on branch `item/FEAT-001`; the module source root `src/` does not exist yet |
| Product specs, v2.13 (the product authority) | `/home/claude/billtap---emailpayments-src/context/specs/BillTap-Email-Payment-Detection/` (00-Overview to 07-BillTap-App-Integration) |
| Scope and host reference | `/home/claude/billtap---emailpayments-src/context/SCOPE.md`, `context/HOST-REFERENCE.md` |
| Rulings in force | `/home/claude/billtap---emailpayments-main/decisions/DECISIONS.md` (D-001, D-002, D-003) and `AUTHORITY.md` |
| Host application, read-only reference | `/home/claude/billtap` (BillTap, branch `claud_system`, commit `e7a512b0aaf8094ba3b731859a12f80146a06fd5`). Never modified by this work. **Out of scope by owner ruling D-003, not to be opened: `src/services/email-payments/`, `__tests__/services/email-payments/`, `__tests__/services/email-payment-detection/`** |
| Research reports this approach rests on | `/home/claude/billtap---emailpayments/items/FEAT-001/design/research/M-*.md` |

## Goal summary

Build the Email Payment Detection module, a deterministic, on-device, no-AI engine that confirms
bill payments from verified biller emails, as **its own implementation** in the workspace
repository, later handed back into BillTap. BillTap is read-only now; integrating it is the owner's
later Phase 2. The work is split (owner ruling D-001):

- **FEAT-001, this stage (the foundation):** design and review the **whole module's architecture and
  every contract between its components**; build the record model (evidence store and kept
  ledger), the pure decision engine, the email-store commit, the application layer the integration
  exercises need, and the test kit (fake host, fake mailbox, testbed); prove the module portions of
  integration exercises 20, 21 and 22 (07 "Acceptance", "Build order"); choose the toolchain,
  layout, validation commands and handback format; document every host capability the module needs
  and BillTap lacks as a future host obligation with a contract test or recipe.
- **FEAT-002, later:** the rest (Gmail connector, signature verifier, biller directory, MIME parsing,
  role rules and extraction, scheduler and sync, binding flows, data controls, Auto rollout switches,
  full scenario-catalog coverage), each slice designed against the code FEAT-001 lands. FEAT-002
  carries the acceptance claim "module accepted for host integration".

Owner guidance (AUTHORITY.md, 2026-12-05): the supplied design is the direction; gaps are filled in
design; deviations are allowed when strictly better, never as shortcuts.

## The chosen approach (A): contract-first foundation in a standalone package

1. **The workspace repository is the module package** (`src/`): relative imports only, zero runtime
   dependencies, every platform capability behind a port: `Clock` (device time: run budgets and
   notification times only), `IdSource`, `ZoneCalendar` (IANA zone conversions), `SecretStore` (the
   device-only fingerprint key), `EmailStore`, `BillTapEmailHost` (spec 07's three methods, extended
   per items 9 and 11), and the FEAT-002 ports defined now as contracts (`MailConnector`,
   `SignatureVerifier`, `SignatureCrypto`, `KeyResolver`, `DirectorySource`). The banking calendar is
   **not** a port: Federal Reserve holidays are computed in-module from their fixed rules and composed
   with the directory's added closures as data.
2. **Toolchain:** TypeScript 5.8 with flags stricter than BillTap's app config (`strict`,
   `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`,
   `noFallthroughCasesInSwitch`, `noImplicitReturns`); Jest 29 with babel-jest and
   `@babel/preset-typescript` (BillTap's runner family); `better-sqlite3` for the SQL store's tests.
   Validation commands: `npm run typecheck`, `npm test`, `npm run check` (import, dependency, no-AI,
   no-ambient-clock/randomness and catalog guards).
3. **Handback:** replacement of a defined module subtree: `src/` copied into a BillTap folder chosen
   in Phase 2 (not the occupied `src/services/email-payments/`), with a digest manifest, the source
   commit, the settings it was verified under, and the host-obligations document.
4. **Record model:** the records of spec 04 "Data model and storage" (accounts, bindings with
   revisions, observations, claims, payment attempts, overlays, allocations, pending manual payments,
   decisions, completed checks, fingerprints, per-cycle state, directory versions, stamps, disconnect
   operations), split into evidence store and kept ledger in one database.
5. **Email store:** a port with `read(fn)` (snapshot, no writes) and `transact(expected, fn)` (one
   atomic unit that first checks each touched bill's email revision, the connection generation, the
   freshness stamp sequence and the directory version, else answers `email_changed`). **The store
   serializes its own writes** with one writer queue, whatever the driver. Two implementations built
   here: in-memory, and SQLite over an **asynchronous** `SqlDriver` port (`transaction(fn)` where `fn`
   may await) with a versioned schema and migrations. **One store contract suite** (`already_applied`,
   `email_changed`, atomicity under an injected failure, reads that write nothing, reopen) runs against
   the memory store, the SQLite store on `better-sqlite3`, and the SQLite store on an asynchronous
   interleaving driver fake (production uses async op-sqlite). Encryption at rest, file protection and
   backup exclusion belong to the platform driver (host obligations: BillTap has none today).
6. **Pure decision engine, complete:** owner resolution (06 `resolveOwner`), the evaluation order as
   one data table driving `decide` (03 "Outcomes", all twelve outcomes), matching rules, allocation,
   statement balance-as-of arithmetic, the reminder-hold rule, settlement with the banking calendar,
   watch periods, Undo and demotion, freshness-stamp effects and the shadow result when Auto is off.
   Inputs include completed-check and coverage records that FEAT-002's sync will produce, and
   **anchored time** (`AnchoredInstant { at, source: 'google_date' | 'none', skew }`): settlement end,
   hold end, watch end, Ask deadlines and stamp freshness use it, and **a run with no anchor performs
   no deadline-driven transition that ends a hold or settlement, assumes a payment or treats a stamp as
   fresh** (MN-47). Every `act`, `reevaluate` and cold start in this stage is such a run.
7. **One combined-view function** (an upgrade on the spec's means): `combineCycle(hostOccurrence,
   emailCycle)` implements 07 "The combined view" once. The engine uses it for every remaining-amount
   decision; BillTap's future `readCombinedBills` calls it instead of re-implementing money rules.
8. **Evidence seam:** detection output enters through `ingestEvidence(observation, claims)`, whose
   shape is exactly spec 04's Observation and Claim records with stored verdicts and field meanings.
   FEAT-002's pipeline is its production producer; here the testbed's evidence stand-in produces
   it, so the exercises run production decision, store and application code with detection replaced.
   **Trust boundary:** `ingestEvidence` is module-internal and absent from the public entry point; the
   evidence stand-in and the privileged binding setup live only in `src/testing/`; `npm run check`
   fails any runtime import of `src/testing/` and any public export of either seam; the handback
   manifest fences `src/testing/` so release builds exclude it (the release-build check is a host
   obligation).
9. **Application layer for the exercises:** the apply-decision flow of 07 "How a decision is applied"
   (read, decide, `guardedCommit` around the email-store commit, up to 12 reruns, finish pending
   manual payments, announce), `act(card, action)` with card tokens and stale detection, the
   `i_paid` pending-manual-payment flow with resume on restart (the pending record persists every
   field a resumed `recordUserPayment` needs: `operationId`, occurrence, amount, `paidOn`, `paidAt`,
   `timeZone`, `settlementIntent`, the occurrence fingerprint read at decision time; results
   `applied | already_applied | already_paid | refused(reason)`, with `already_paid` only when the
   named occurrence exists and owes nothing; BillTap's request mapping, debt inclusion and
   operation-ID lookup are host obligations with contract-suite cases), `reevaluate`, `markShown`, and the
   reads `cycleViews`, `billStatus`, `reminderPlans` (revisioned), `attention`, `monitoringEvents`,
   `onChange`. Mail-dependent API methods (`connect`, `findSenders`, `bindSender`, inbox setup,
   `check`, data controls) are FEAT-002's; the testbed binds bills through a privileged setup seam.
10. **Derived, stable IDs with content digests:** decision IDs are digests of claim ID and supersede
    position, and each decision stores a digest of its content; `already_applied` needs both to
    match (same ID, different content reruns). Effect IDs are digests of decision ID and effect kind.
    SHA-256 and HMAC-SHA-256 are in-module pure TypeScript proven on external vectors (FIPS 180-4,
    RFC 4231); RSA and Ed25519 for FEAT-002's verifier sit behind a `SignatureCrypto` port whose
    implementation FEAT-002 rules on; no runtime package enters `src/` without a ruling.
11. **Cycle identity:** per-cycle state is keyed by BillTap's opaque occurrence identifier. BillTap
    re-keys occurrences due today or later on anchor or frequency edits, keeps no lineage, and keeps a
    key only for occurrences it materialized, which an email close never does (M-16;
    `currentOccurrenceSlots.ts:23-24, 59-94`). The host port gains an optional `replaces` lineage field
    (a host obligation); with it, open email state moves to the replacing key and is decided again.
    Without it, an occurrence due today or later that holds email state and is absent from a watch read
    covering its due date is **displaced**, in one commit: live allocations are **suspended** (kept,
    counted on no cycle, never reversed or double-counted; the payment stays accepted and in history),
    and each suspended payment raises one cycle-picker card whose answer re-allocates it under the
    chosen cycle's matching rules, never by Auto; the key's settled amount, balance assertion, closure
    and holds stay attached to it and count nowhere (holds end, so the new occurrence's reminder is
    normal); a pending manual payment is resumed normally and the host must answer `refused:
    target_changed` for a missing target, never `already_paid`; affected claims are decided again
    (`cycle_changed`). Contract-suite cases cover an anchor or frequency edit after an email close,
    with and without `replaces`.
12. **Test kit with contract suites:** a fake host and a fake mailbox, each passing a contract suite
    built here (`describeBillTapEmailHost`, `describeMailConnector`) that the real adapters must
    later pass; a testbed (fixed clock, in-memory store, `restart()`, `snapshot(billId)` through
    `combineCycle`); a reference reminder engine applying only non-older plan revisions (the protocol
    BillTap's engine must adopt).
13. **Residency brand:** every exported read returning email-derived values (`combineCycle` results,
    `cycleViews`, `reminderPlans`, `attention`, `monitoringEvents`, `readLog`) carries the
    `EmailDerived<T>` brand in its exported type; BillTap's writers refusing it is a host obligation.
14. **Scenario catalog as data:** every v2.13 scenario and must-not row transcribed with ID, group,
    text, expected behavior, phase and status; a check fails on unknown, duplicate or reused-retired
    IDs and reports active IDs without tests as owed, becoming a failure under a flag the final
    module stage turns on.

**Intended slice order (risk-early):** toolchain, core types, in-module digests and the catalog →
record model, the store contract suite and the in-memory store → the pure decision engine and
`combineCycle` → the application layer with the fake host and its contract suite, proving exercises
20, 21 and 22 → the SQLite store, which passes the same store suite (on `better-sqlite3` and on the
async interleaving fake) and **re-runs exercises 20 to 22 on SQLite** as its ship criterion → the
fake mailbox with its contract suite → host-obligations document, contract inventory and handback
manifest.

## Contract inventory (spec 06 "Contracts")

| Contract | Owner | This stage | Seam record the foundation engine reads |
| --- | --- | --- | --- |
| `authorize` | Mail connector | defined; built in FEAT-002 | account `generation` |
| `search` | Mail connector | defined; fake built here with its suite; real in FEAT-002 | none (sync only) |
| `anchorTime` | Scheduler | defined (`AnchoredInstant`); producer built in FEAT-002 | `AnchoredInstant` |
| `verify` | Signature verifier | defined (`Verdict` record); built in FEAT-002 | verdict class, reason codes, verified signers |
| `acceptSigner` | Decision engine | **built** (pure) | binding revision's accepted signing domains |
| `activateDirectory` | Biller directory | defined; built in FEAT-002 | directory version, template digests, stamp sequence and age, added closures |
| `extractClaims` | Detection pipeline | defined (= `ingestEvidence`'s Claim records); built in FEAT-002 | claims with meanings, sources, locators |
| `resolveOwner` | Decision engine | **built** (pure) | |
| `decide` | Decision engine | **built** (pure) | |
| `commitDecision` | Email store | **built** (both stores) | |
| `resolveReview` | User command boundary | **built** (`act`) | |
| `reconcileReminders` | Delivery | module side **built** (`reminderPlans`, revisioned); scheduling is the host's | |
| `publishMonitoring` | Delivery | module side **built** (`monitoringEvents` with effect IDs); consumption is the host's | |
| `completeCheck` | Scheduler | defined (`CompletedCheck`, coverage gaps); built in FEAT-002 | completed check, coverage gaps by sender and window |
| `saveCheckpoint`, `recordAuthFailure` | Mail connector | defined; built in FEAT-002 | none |
| `resumeDisconnect`, `transferEmailStore` | Data controls | defined (store split into evidence and kept ledger; operation records); built in FEAT-002 | |
| `listOccurrences`, `guardedCommit`, `recordUserPayment` | BillTap (host) | port defined (with DD-09 lineage and DD-21 fields); fake built with its suite; real adapter is Phase 2 | host occurrences, fingerprints |
| `readStatus` | Any surface | **built** for the reads this stage exposes | |

## Alternatives considered

| Approach | Why not chosen |
| --- | --- |
| B. Detection-first: build the Gmail connector, verifier and parser before the engine | Moves FEAT-002's work into the foundation and delays the money logic the spec calls riskiest (00 "Next build"); exercises 20 to 22 do not need detection |
| C. Engine-only: the pure engine and an in-memory store, no SQL store and no application layer | Without the application layer the exercises cannot run at all, and the SQL store is production code the module owns whose persisted schema, reopen and async-driver behavior only it can prove; the exercises therefore run first on the in-memory store and again on SQLite |
| D. Build inside a BillTap clone using its types | BillTap is read-only (AUTHORITY.md); couples the module to host internals; contradicts the handback-by-subtree decision |
| E. Re-implement the combined-view rules in BillTap only, as 07's prose places them | Two implementations of money arithmetic that can drift; the engine needs the same arithmetic to decide |

## Assumption ledger and premises

| P | Premise | Status | Evidence or rationale |
| --- | --- | --- | --- |
| P-1 | BillTap's occurrence identifier is opaque; stable under amount edits, deferral and one-time reschedules; upcoming occurrences re-keyed after anchor or frequency edits; no lineage | verified | research M-5, M-16; `src/domain/bills/sourceTarget.ts:23-43`; `src/domain/bills/currentOccurrenceSlots.ts:59-67` |
| P-2 | BillTap's lifecycle returns the stored status for a repeated request ID, throws `payment_request_conflict` on different content, returns `terminal` when nothing is owed | verified | M-1; `src/services-v2/services/billPaymentLifecycle.ts:110-137` |
| P-3 | BillTap's bill locks are non-reentrant with no timeout, acquired account lease → topology mutex → sorted bill keys → SQL transaction | verified | M-3; `src/utils/keyedMutex.ts:13-38` |
| P-4 | BillTap lacks amount kind, range, card target, paused status, a fingerprint covering in-flight attempts, a caller `from`, a last-paid-at-any-age field, a date-based balance-as-of rule, background tasks, reminder revision checks, a derived store, database encryption, iOS backup exclusion | verified | `03_RESEARCH.md` section 3; M-2, M-4, M-11, M-13, M-14 |
| P-5 | Code compiling under this repository's stricter settings compiles under BillTap's app settings | assumed | BillTap's base React Native TS config is unreadable (no `node_modules`); flip cost low (a compile fix at handback) |
| P-6 | BillTap's runtime provides IANA zones via `Intl` | assumed | unverifiable here; isolated behind the `ZoneCalendar` port |
| P-7 | The v2.13 specs are internally consistent where this stage relies on them | assumed | inconsistencies found in design become recorded decisions |
| P-8 | `better-sqlite3` and Jest 29 install from npm here | assumed | verified by the first slice |

## Material unresolved obligations

- Every P-4 gap is a **future host obligation**, documented with its contract and a test or recipe;
  none blocks module work because the module reaches the host only through its port and fakes.
- The spec's claim that BillTap's payment path already distinguishes payments dated before a stated
  debt balance is **false** (M-13); the design records the date rule as a host obligation of the
  future combined debt view, not as existing behavior.
- Real Gmail, DNS, device and BillTap-adapter verification are out of this stage by scope.

