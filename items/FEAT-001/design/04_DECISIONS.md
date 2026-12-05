# 04_DECISIONS: current design basis, premises and locked decisions

Main designer: the coordinator session (Claude Opus 5.5). Authority order: `AUTHORITY.md` (owner
mandate, D-001, D-003, the owner's guidance on deviations), then the v2.13 specs, then rulings,
then `context/`. Evidence: `03_RESEARCH.md`. Spec citations are to
`context/specs/BillTap-Email-Payment-Detection/` at source commit `5367f54`.

## 1. Current design basis

**What must be achieved (FEAT-001, D-001).**
- O1. The whole module's architecture and every contract between its components, designed and
  reviewed here, so FEAT-002's per-slice designs build against reviewed seams.
- O2. Built in this repository as production code: the record model with the evidence store and
  kept ledger, the pure decision engine, the email-store commit, and the application layer the
  exercises need; plus the test kit: fake host, fake mailbox and testbed.
- O3. The module portions of integration exercises 20, 21 and 22 proved early (SCOPE.md, "First
  design work" 4).
- O4. Toolchain, source layout, validation commands and handback format chosen (SCOPE.md 2).
- O5. Every host capability the module relies on and BillTap lacks recorded as a future host
  obligation with its contract and an acceptance test or recipe (SCOPE.md).

**What must remain true.** The seven design principles (00-Overview); BillTap untouched (AUTHORITY.md);
the earlier email-payments code neither read nor copied (D-003); no expected figure from code under
test; specified, built and available kept apart; deviations only when strictly better, never a
shortcut (owner guidance, 2026-12-05); the supplied scenario IDs and their phase and status preserved
(SCOPE.md).

**What the current system provides (relevant to the candidate).** No module source exists. BillTap
provides, read-only: an idempotent manual-payment lifecycle keyed by request ID with a digest
conflict and a `terminal` owes-nothing result; an obligations reader whose window starts at the
caller's `calendarAsOf`; a payment-obligation fingerprint that excludes in-flight attempts;
non-reentrant keyed locks acquired in a fixed order; an opaque versioned occurrence identifier;
TypeScript 5.8 and Jest 29 with babel-jest; `better-sqlite3` for SQL tests. BillTap lacks every
capability listed in `03_RESEARCH.md` section 3 as absent, plus a date-based balance-as-of rule.

**What is proposed.** Section 4 (locked decisions) and `05_APPROACH.md`.

**What remains unresolved.**
| Item | Decision it affects | What resolves it | Owner |
| --- | --- | --- | --- |
| None open. M-16 resolved DD-09 (2026-12-05) | | | |

## 2. Reconciliation of the request

- **Right:** the split of D-001; the v2.13 design as product authority; BillTap read-only.
- **Corrected factual claims (from research, not rulings):** the spec's host file paths for
  notifications; the spec's belief that BillTap's payment path already distinguishes a payment
  dated before a stated debt balance (it does not; it relies on a caller-declared inclusion
  checked by balance revision).
- **Missed by the request, needed to ship this stage:** a way for detection evidence to enter the
  decision path before FEAT-002 builds detection (DD-07); a single owner for the combined-view
  arithmetic, which the decision engine needs and the spec places only in BillTap's reader (DD-06);
  a time-zone port, since every day boundary depends on an IANA zone and Hermes's zone support is
  unverified (DD-05).

## 3. Premise registry

| P | Premise | Status | Evidence or rationale |
| --- | --- | --- | --- |
| P-1 | BillTap's occurrence identifier is an opaque string; it is unchanged by amount edits, deferral and one-time reschedules; after an anchor or frequency edit, past occurrences keep theirs and upcoming ones are re-keyed, with no lineage link | verified | M-5, M-16; `sourceTarget.ts:23-43`; `currentOccurrenceSlots.ts:59-67`; `billSourceCalendarParticipant.ts:146-175` |
| P-2 | BillTap's payment lifecycle returns the stored status for a repeated request ID, refuses the same ID with different content, and returns `terminal` when nothing is owed | verified | M-1; `billPaymentLifecycle.ts:110-137` (firsthand) |
| P-3 | BillTap's bill locks are non-reentrant, have no timeout, and are acquired account lease → topology mutex → sorted bill keys → SQL transaction | verified | M-3; `keyedMutex.ts:13-38` (firsthand) |
| P-4 | BillTap lacks: amount kind, range, card target, paused status, a fingerprint covering in-flight attempts, a caller `from`, a last-paid-at-any-age field, a date-based balance-as-of rule, background tasks, reminder revision checks, a derived store, database encryption, iOS backup exclusion, the email events | verified | `03_RESEARCH.md` section 3 |
| P-5 | Code that compiles under this repository's stricter TypeScript settings compiles under BillTap's app settings | assumed | stricter flags only add errors; the base RN config is unread (M-6 trail cold). Flip cost: low, a compile fix when handed back. Checked in Phase 2 by compiling in BillTap |
| P-6 | BillTap's runtime (Hermes) provides `Intl.DateTimeFormat` with IANA time zones | assumed | not verifiable here; the module depends only on a `ZoneCalendar` port (DD-05), so a wrong guess costs one adapter, not the engine |
| P-7 | The v2.13 specs are the product authority and are internally consistent where this stage relies on them | verified (authority) / assumed (consistency) | AUTHORITY.md; inconsistencies found during design are recorded as decisions with rationale |
| P-8 | `better-sqlite3` and Jest 29 install from the npm registry in this environment | assumed | network allowlist includes npm; verified by the first slice's setup |

## 4. Locked decisions

Each cites what it stands on. "Upgrade" marks a departure from the spec's suggested means that
passes the Upgrade Test (goals intact, strictly better, fits, fully designed).

| ID | Decision | Rationale | Alternatives rejected | Decided by | Premises |
| --- | --- | --- | --- | --- | --- |
| DD-01 | **This repository is the module package.** Source under `src/`, organised by component (core, records, engine, store, application, ports, testing; FEAT-002 adds connector, verifier, directory, detection, scheduler). Relative imports only, zero runtime dependencies; every platform capability behind a port | Drops into BillTap at any path; satisfies the no-AI and no-network-library rules by construction; BillTap's `@/` alias is not needed | An npm package with built JS (adds a build and a publish step BillTap does not need); importing BillTap types (would couple to a read-only host) | main | P-5 |
| DD-02 | **Toolchain:** TypeScript 5.8 (BillTap's resolved version) with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noImplicitReturns`; Jest 29 with babel-jest and `@babel/preset-typescript` (BillTap's runner and transform family); `better-sqlite3` 11.10.0 as a dev dependency for the SQL store's tests; Node 22 | Stricter than BillTap's app config, so it compiles there (P-5); tests use plain Jest globals so they can later run in BillTap; type-check is a separate command because babel-jest does not type-check, as in BillTap | Vitest (a different runner from the host); ts-jest (a different transform from the host's) | main | P-5, P-8 |
| DD-03 | **Validation commands:** `npm run typecheck` (`tsc --noEmit -p tsconfig.json`), `npm test` (Jest, all tests), `npm run check` (the module's guard script: relative-imports-only and no runtime dependencies in `src/` outside `src/testing/`, no ML or language-model framework anywhere, no wall clock or ambient randomness in `src/` outside clock and ID ports, no `src/testing/` import from runtime code, and the catalog check of DD-10). Recorded in `WORKSPACE.yaml` when the first slice lands | Each command proves one claim; together they are the builder's claim check | Folding checks into tests only (hides which guard failed) | main | |
| DD-04 | **Handback: replacement of a defined module subtree.** The `src/` tree, copied as-is to a BillTap folder chosen in the owner's Phase 2 (not `src/services/email-payments/`, which is occupied; D-003), with a manifest of files and SHA-256 digests, the source commit, the compiler and Jest settings it was verified under, and the host-obligations document | Relative imports make the location free; a manifest makes the copy checkable | A git subtree or package (adds machinery; the copy is small and verified by digest) | main | P-5 |
| DD-05 | **Ports for every outside capability:** `Clock` (instants; anchored time is FEAT-002's), `IdSource` (installation ID plus counter, persisted with the store), `ZoneCalendar` (instant → civil date and time in an IANA zone, and back), `BankingCalendar` (Federal Reserve holidays from fixed rules plus directory corrections, pure), `EmailStore` (DD-08), `BillTapEmailHost` (spec 07, unchanged), `MailConnector`, `SignatureVerifier`, `KeyResolver`, `DirectorySource` (contracts only in this stage) | The spec's engine requirement (no I/O in the engine; clock and calendar replaceable); the time zone is a port because its runtime support is unverified (P-6) | Calling `Intl` or `Date` inside the engine | main | P-6 |
| DD-06 | **Upgrade: the combined-view arithmetic is one pure module function**, `combineCycle(hostOccurrence, emailCycle)`, implementing the eight rules of 07 "The combined view". The decision engine uses it for every "remaining amount" it needs, `cycleViews` exposes its inputs, and the host's future `readCombinedBills` calls it instead of re-implementing the rules | The engine cannot decide Auto, holds or partial payments without the remaining amount the combined rules define; one implementation cannot drift between module and host; it is tested here against hand-worked scenarios. Goals intact: BillTap still owns its reader and every surface | Re-implementing the rules in BillTap as the spec's prose implies (two implementations of money arithmetic; the module's would be untested against the host's) | main (Upgrade Test passed: goals intact, one owner, fits the host's call site, fully specified by 07) | P-7 |
| DD-07 | **Evidence enters the decision path through one seam**, `ingestEvidence(observation, claims)`: an observation with its stored verdict and its claims with field meanings, exactly the records of 04 "Data model". FEAT-002's pipeline is its production producer; in this stage the testbed's evidence stand-in is its producer, so exercises run production decision, store and application code with detection replaced | Lets this stage prove exercises 20 to 22 without building detection; the seam is the record contract the spec already defines, so FEAT-002 plugs in without change | Building the parser and verifier first (moves FEAT-002 work into this stage and delays the riskiest money logic) | main | |
| DD-08 | **The email store is a port with two implementations, both built here:** `EmailStore.read(fn)` (a consistent snapshot, writes nothing) and `EmailStore.transact(expected, fn)` (one atomic unit of work that first checks the expected email revision of every bill it touches, the account's connection generation, the freshness stamp sequence and the directory version, then applies changes, or answers `email_changed`). `MemoryEmailStore` for tests and the testbed; `SqliteEmailStore` over a minimal `SqlDriver` port, with a versioned schema and migrations, verified with `better-sqlite3`. Encryption at rest, the on-device file location, file protection and backup exclusion are the platform driver's, recorded as host obligations | 06 `commitDecision` requires one transaction with these checks; a real SQL store is production code the module owns; BillTap has no encrypted SQLite today (M-14) | One store only (memory cannot prove the persisted schema; SQL-only makes every test slower) | main | P-4, P-8 |
| DD-09 | **Per-cycle state, allocations, holds and pending manual payments are keyed by BillTap's occurrence identifier, stored opaque, and the module never loses email state when an identifier disappears.** The host port gains an optional lineage field (`HostOccurrence.replaces?: OccurrenceKey[]`, `proposed — new`, a host obligation). With lineage, open email state moves to the replacing occurrence in one commit. Without it (BillTap today), an upcoming occurrence that holds open email state and is no longer returned by a watch read is marked **displaced**: its holds end (the reminder returns through the new occurrence's normal plan), its pending manual payment stays pending against its operation ID, and each claim whose decision rested on it is decided again with reason `cycle_changed`, so its payment is re-allocated by owner resolution or asked about; nothing is dropped, nothing is assumed | 03 "Bill edits": a due-date or frequency change recomputes windows, keeps evidence and re-evaluates holds; M-16: no lineage exists and upcoming occurrences are re-keyed; principle 7 (asking beats being wrong) | Keying by bill and due date (breaks on any due-date edit); assuming identifiers are stable (false by M-16) | main | P-1 |
| DD-10 | **The scenario catalog is a data file built in this stage**, every v2.13 row (BND, EXT, SIG, ROLE, CYC, SYNC, SEQ, MN) with ID, group, text, expected behavior, phase and status transcribed from 05, and a check that fails on an unknown ID cited by a test, a reused retired ID, or a duplicate; active IDs without a test are reported as owed, and become a failure under a `--require-complete` flag that the final module stage turns on | Tests in this stage cite catalog IDs from their first commit; FEAT-002 completes coverage; the final stage's acceptance requires completeness | Failing the build now on all unowned IDs (blocks every slice until FEAT-002 is done) | main | |
| DD-11 | **The fake host and the fake mailbox each implement their port and each pass a contract suite built in this stage:** `describeBillTapEmailHost(name, makeHost)` (07's list) and `describeMailConnector(name, makeConnector)` (the Gmail behaviors 05 says the fake must model). The suites are the fakes' first consumers; the real BillTap adapter (Phase 2) and the real Gmail adapter (FEAT-002) must pass the same suites | The spec requires one suite per port for fake and real; building each fake with its suite keeps it from being a dormant enabler and pins the mailbox contract before FEAT-002 | Building the fake mailbox with no consumer until FEAT-002 | main | |
| DD-12 | **Decision and effect IDs are derived, not drawn:** a decision ID is a digest of the claim ID and the decision's position in that claim's supersede chain; an effect ID is a digest of the decision ID and the effect kind. A recompute after a crash yields the same IDs, so the store answers `already_applied` | 06 "Fixed identity"; 03 "Applying a decision, Once" | Random IDs plus a dedupe table (a second source of truth) | main | |
| DD-13 | **Card tokens are store references:** a token names a card record, and the record carries the decision ID and revision, the email revision and the binding revision it showed; `act` resolves the token and answers `stale` when any has moved | 07 "One token per card"; callers never handle revisions | Self-describing signed tokens (needs a key, adds crypto to a local-only path) | main | |
| DD-14 | **Reminder plans and Monitoring events are pulled, revisioned outputs.** `reminderPlans` returns each cycle's plan with the email revision it was computed from; Monitoring events are rows with effect IDs, committed with their decision. The test kit includes a reference reminder engine that applies only a plan whose revision is not older than the last applied, which is the protocol BillTap's engine must adopt (a host obligation) | 07 "Reminders": the module schedules nothing; exercise 22's module portion is the revisioned plan and the drop-older protocol | Push delivery from the module (contradicts 07) | main | |
