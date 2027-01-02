# Contracts as built

What the module's slices built, as later slices must use it. The design's contracts are in
`items/FEAT-001/design/08_HANDOFF.md` ("Contracts"); this file records what the code actually provides,
where it is, and the choices the build settled that the design left open. Each section names the slice
and commit it was written from. Specified, built and available are kept apart: everything here is
**built** at the commit named; nothing is **available** to a BillTap user until the owner's Phase 2.

## Toolchain and validation (FEAT-001-S1)

- **Package:** `package.json`, no runtime dependency of any kind; dev toolchain pinned exactly (TypeScript
  5.8.3, Jest 29.7.0 with babel-jest and Babel 7 presets, better-sqlite3 11.10.0 with its types, Jest and
  Node types). Install with `npm ci`.
- **Validation commands** (recorded in `WORKSPACE.yaml`):
  - `npm run typecheck`: `tsc --noEmit -p tsconfig.json` (production `src/`: the test kit and tests are
    excluded and **no ambient types** are loaded, so production code cannot use a Node or Jest API even by
    type) and then `tsc --noEmit -p tsconfig.test.json` (the test kit `src/testing/`, every test and the
    guard's tests, with Jest and Node types).
  - `npm test`: Jest over `**/*.test.ts` in `src/` and `scripts/`.
  - `npm run check`: `scripts/check.mjs`, the guard (below). Exit 0 clean, 1 violations, 2 bad `--root`.
- **Tests** use plain Jest globals and relative imports only (R1 binds test files in `src/` too); a test's
  `describe` name begins with its substrate (`[logic]`, `[memory-store]`, `[sqlite]`, `[fake-host]`).
- **Compiler strictness:** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noImplicitReturns`, `isolatedModules`.

## The guard, `scripts/check.mjs` (FEAT-001-S1)

Rules, all parsed with the TypeScript compiler (comments and strings never count):

| Rule | Refuses |
| --- | --- |
| R1 import | a non-relative import in `src/` outside `src/testing/`; in `src/testing/`, anything but a Node built-in or a devDependency |
| R2 dependency | an entry in `dependencies`, `optionalDependencies`, `peerDependencies` or bundled dependencies without a ruling |
| R3 no-ai | an ML or language-model package in any dependency section, in `package-lock.json`, or imported anywhere in the repository |
| R4 ambient | device time or randomness in `src/` outside `src/core/systemClock.ts` (`Date.now`, `new Date()`, `Date()`, `Math.random`, `crypto.*` randomness, `performance.now`, `format()` without a date, aliases of those globals, non-deterministic `crypto`/`perf_hooks` imports), and any import of `src/core/systemClock` from a non-test `src/` file but `src/index.ts` |
| R5 test-kit | a runtime import of `src/testing/`, or of a test file, from a non-test file outside `src/testing/` |
| R6 public-api | `src/index.ts` exporting `ingestEvidence` or a test-kit symbol, resolved with the type checker through aliases, barrels, namespaces and `.js` specifiers |
| R7 store-root | constructing a `MemoryEmailStore` or `SqliteEmailStore` (judged by the constructed type) outside `src/app/openStore.ts` and `src/testing/storeSuite.ts` |

The allow-lists are constants at the top of `check.mjs`: `RULED_DEPENDENCIES` (package → ruling ID; empty),
`CLOCK_FILES`, `CLOCK_IMPORTERS` (`src/index.ts`), `STORE_ROOT_FILES`, `CRYPTO_ALLOWED`. A slice that must
change one records the change and its reason in its report and the slice's closing ruling. Known limits
(accepted in S1's review): a function wrapping `ingestEvidence` is not detected (R6), and R4 is a deny-list
of syntactic forms that deliberate code can evade; code review is the backstop for both.

## C1 core (`src/core/`, FEAT-001-S1)

Import from `src/core/index.ts` (relative path). Every name below is built and tested.

- **Types** (`types.ts`): `Cents`, `CivilDate`, `Instant`, `IanaZone`, `BillId`, `PaymentId`,
  `OccurrenceKey`, `EmailPaymentRef`, `CardToken`, `AnchoredInstant`, and the ports `Clock`,
  `ZoneCalendar`, `SecretStore`, exactly as C1 gives them.
- **Instants** (`time.ts`): accepted as ISO 8601 UTC ending in `Z` with 0 to 3 fraction digits; **written**
  in one canonical form, `YYYY-MM-DDTHH:MM:SS.sssZ` (what `toISOString` writes), so instants the module
  writes compare lexically. `parseInstant`, `isInstant`, `isCanonicalInstant`, `instantToMs`,
  `instantFromMs`, `canonicalInstant`, `compareInstants`. Years 0001..9999. **Obligation:** store and
  compare only canonical instants (convert with `canonicalInstant` at every boundary that receives one).
- **Civil dates** (`civilDate.ts`, exported in part): `isCivilDate`, `parseCivilDate`, `addDays`,
  `weekday` (0 Sunday .. 6 Saturday). Pure integer arithmetic, no `Date`; years 0001..9999, outside which
  a `RangeError` is thrown.
- **Residency box** (`emailDerived.ts`): `EmailDerived<T>`, `emailDerived(value)` (module-internal
  constructor; frozen box), `isEmailDerived`, `readEmailDerived`. **Obligation (S6):** `src/index.ts`
  exports core names explicitly (no `export * from './core'`) and never exports `emailDerived`.
- **Digests** (`digest.ts`): `sha256`, `sha256Hex`, `hmacSha256`, `hmacSha256Hex`, `utf8Bytes`, `toHex`,
  `stableStringify`. Strings are hashed as UTF-8 (a lone surrogate as U+FFFD). `stableStringify` is JSON
  with keys sorted at every depth by UTF-16 code units, no whitespace between tokens, `undefined` object
  properties omitted, arrays in order, `-0` as `0`; it **throws `TypeError`** on anything it cannot write
  faithfully (non-finite numbers, `undefined` at top level or in arrays, holes, arrays with extra
  properties, symbol keys, bigint, functions, symbols, non-plain objects, cycles). One-shot only (no
  streaming hash; FEAT-002's verifier buffers within 02's size limit or adds one).
- **Banking calendar** (`bankingCalendar.ts`): `bankingCalendar({ closuresAdded, closuresRemoved })` →
  `{ version, isBankingDay, addBankingDays, endOfNthBankingDayAfter }`, plus `federalReserveHolidays(year)`,
  `federalReserveClosures(year)` and `BANKING_RULES_VERSION` (`'fed-holidays-1'`).
  - The eleven Federal Reserve holidays from their fixed rules, every year; a Sunday holiday closes the
    Monday after; a Saturday holiday closes nothing; weekends are never banking days; directory closures
    apply on top (an added date closes a weekday; a removed date reopens a computed closure).
  - `addBankingDays(d, n) === endOfNthBankingDayAfter(d, n)`: the n-th banking day strictly after `d`, for
    whole `n ≥ 1`; other `n` throw `RangeError`.
  - `version` = `fed-holidays-1+<sha256 of stableStringify({ added, removed })>` over the sorted,
    de-duplicated lists. A date in both lists, or a malformed date, throws `RangeError`.
  - **Obligations:** every decision stores `version` and each deadline it computed (C1, DD-05), so replay
    never recomputes a date; the directory loader (FEAT-002) validates closure lists before building a
    calendar; callers pass small banking-day counts only (the specs use 1 to 3) and the loader bounds any
    count it reads, because a huge count walks day by day to year 9999 before failing.
- **Zone calendar** (`zoneCalendar.ts`): `intlZoneCalendar()` implements `ZoneCalendar` on
  `Intl.DateTimeFormat`.
  - `civilDate(at, zone)`: the wall date, chosen by Intl's month and day among the UTC date and a day either
    side (Intl's era-less year is never used); a result outside 0001..9999 throws `RangeError`.
  - `instantAt(date, minuteOfDay, zone)`: canonical instant; a skipped wall minute moves forward by the gap
    and a repeated one takes the earlier instant (Temporal's "compatible"); minutes outside 0..1439 throw.
  - `isValidZone(zone)`: the runtime knows the zone and every segment starts with a capital letter;
    offsets and lower-case variants are refused. Not a canonicalizer (links and upper-case variants of
    renamed links are accepted as written).
  - **Obligations:** time zones are reached only through `ZoneCalendar` with an explicit zone; no `src/`
    code uses `Date` local getters, `toLocale*`, or `Intl` without a `timeZone` (device-zone dependence,
    not caught by the guard). Hermes conformance is host obligation H-10.
- **Clock** (`systemClock.ts`): `systemClock()` returns a `Clock` (`now()` canonical; `monotonicMs()` from
  `performance.now()`). It is **not** in the core barrel: only `src/index.ts` may import it (R4), so every
  component receives time as an injected `Clock` (C7).

## C2 records (`src/records/`, FEAT-001-S2)

- **Model:** every C2 record kind has one schema in `records.ts`; its type is inferred from the schema
  (`RecordOf<K>`, plus named aliases such as `PaymentAttempt`, `CycleState`, `CardRecord`). `RECORD_KINDS` lists
  them. Schema version 1 (`SCHEMA_VERSION`).
- **Additions to C2 (ruling D-007):** `Decision.billId: BillId | null` and `Decision.occurrence:
  OccurrenceKey | null` (C3: every bill-scoped record names its bill); `offers.usualRange` takes
  `'unoffered' | 'offered' | 'declined'`; `DecisionInputs` is plain JSON (`json` schema) until S3 gives its
  fields (S3 tightens the `inputs` schema, a ruled change); `StoreMeta.cycleFloors` (below).
- **Keys:** a record is stored under its `id`, or its C2 key (`CycleState.occurrence`,
  `PendingManualPayment.operationId`, `EmailFingerprint.keyedDigest`, `MonitoringEvent.effectId`,
  `BillEmailState.billId`, `ProcessedMessage` and `DkimKeyCache` composite keys via `compositeKey`). A key
  part may not contain U+0000; a key may not be `__proto__`.
- **Codecs** (`codec.ts`): `decode(kind, value)` returns `{ ok, value } | { ok: false, error: { code, path } }`
  (`unknown_field`, `missing_field`, `wrong_type`, `bad_value`), refusing unknown fields at any depth, array
  holes and `__proto__` keys; `encode(kind, record)` throws on a misfit. Maps (`dict`, `json`) encode with
  sorted keys; **instants are always written canonically**; so equal content has one encoding.
  `decodeMetaValue` / `encodeMeta` / `decodeMeta` for `StoreMeta`.

## C3 the email store (`src/store/`, FEAT-001-S2)

- **Port** (`port.ts`): C3's `EmailStore`, `StoreExpectation`, `CommitIdentity`, `TransactResult` exactly, with
  the reader and writer typed by record kind: `get(kind, key)` (`undefined` when missing), `list(kind,
  field?, value?)` (strict JSON equality; an absent field never matches `null`; dotted paths allowed;
  results in key order), `meta()`; the writer adds `put(kind, record)`, `remove(kind, key)`, `newId(kind)`,
  `nextEventSeq()` and `raiseStoreEpoch()`. `RaisedRevisions` gives the finalizer the raised bills,
  occurrences and attempts, the bills whose binding guards changed, and every changed record (`changed`).
- **Kernel** (`kernel.ts`): one implementation of the C3 transaction rule over any `StoreBackend` (`get`,
  `all`, `find`, `meta`, `commit`, `close`); the memory store is a backend (`MemoryEmailStore`,
  `MemoryStorage`), and **S7's SQLite store must be another backend of the same kernel**, not a second
  implementation. What the kernel guarantees (all tested): one FIFO queue for reads and transactions;
  identities checked first in C3's order, then every expectation (`what` names each moved guard once, in the
  order bill, generation, stamp, directory; the directory guard is the highest *complete* version); read
  before write; store-managed fields (`emailRevision`, `cycleRevision`, `planRevision`, `planDigest`,
  `PaymentAttempt.revision`) taken from the committed record, never lowered, raised once per commit by one;
  identical writes dropped; C3a raises (`effects.ts`); a removed cycle leaves a revision floor so a cycle
  created again starts above it; a cycle cannot be removed while an allocation, pending payment or money
  decision names it; a raise of a cycle that has no `CycleState` throws; every identity a commit carries must
  be written as that decision with its digest; an unawaited writer call fails the transaction; writers and
  readers refuse use outside their phase; the finalizer may only stamp cards written in the commit, mark open
  cards stale, and set a cycle's plan fields (never lowering a plan revision); all or nothing on any throw.
  A new store persists its `StoreMeta` (16-byte nonce from `Random`) at its first commit.
- **C3a details settled here:** a decision changes money, a hold or a closure when its `result` is `applied`,
  `held` or `resolved_by_user`; a binding raises every open cycle of its bill (both bills when moved) when its
  revision, sender fields, status or settings change, and only its bill otherwise (`lastMatchedAt` alone
  raises nothing); an attempt's `firstShownAt` or stripped evidence raises nothing, while added evidence
  raises it; an `Overlay` raises its bill only (no occurrence field yet).
- **Suite** (`src/testing/storeSuite.ts`): `describeEmailStore(name, factory)` runs every settled S2 scenario
  plus a backend contract (index matching, overlays on index lookups, meta surviving a reopen of named
  storage). `memoryStoreFactory`, `seededRandom`, `noopFinalizer`, `recordingFinalizer`. `StoreFactory`'s
  optional `storage` names persistent storage a later store reopens.
- **Obligations on later slices:**
  - **S3, S6:** every record names the bill of the cycle it names (`Allocation.billId`, `Decision.billId`); a
    money-changing decision always has its bill and occurrence; a cycle's `CycleState` is written (with its due
    date from the host read) before or with anything that belongs to it.
  - **S6:** the finalizer calls none of `newId`, `nextEventSeq`, `raiseStoreEpoch`; every new `Decision` a
    commit writes is listed in its `identities`; an `Overlay` raises the occurrence of its user payment once S6
    gives overlays that link; `openEmailStore` is the only constructor (R7); a store callback never calls the
    store.
  - **S7:** the SQLite backend implements `find` by index with the same matching rule, sorts keys in UTF-16
    code-unit order (the reader sorting as the writer), persists `StoreMeta` with every commit, and adds the
    reopen cases C9 asks for; one store instance per database file (the kernel caches `StoreMeta`).
  - **FEAT-002:** data controls that remove cycles remove everything that names them first; an
    `EmailAccount` is never re-created with a lower `generation`.

## C4, C5 the decision engine (`src/engine/`, FEAT-001-S3; written at d732126)

Pure: no store, host, clock, network or device zone. Everything it reads is in its arguments. The rules behind it:
`items/FEAT-001-S3/fix-C18/08_HANDOFF.md` (C4 to C7, C10 to C13), amended by `fix-X55-X68/CHANGE.md` and by A1 to A43 of
`items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`; the later one governs.

- **`decide(DecideInput)`** gives one `DecisionProposal` for each decision of an email, in 03's order, each against the
  state that the earlier ones leave: outcome, rule ID, reasons, `changes` (every record write), `effects` (monitoring
  events), `cards`, and `inputs`. It throws on malformed evidence; `malformedEvidence(events)` lists the problems first.
  Its result doesn't depend on the order of the collections handed in.
- **`applyChanges(state, changes, proposal)`** is the one meaning of a `Change`. S6 writes the same.
- **`replay(verdict, inputs)`** decides again from the stored verdict and `DecisionInputs` (version 2;
  `decodeDecisionInputs` reads them) and gives the same outcome, rule and facts.
- **The combined view:** `combineCycle(host, view)` for BillTap's reader, `cycleFacts(key, state)` for the view from stored
  records, `combineFacts` beneath both. One function, so the reader and the engine can't differ. `remainingCents` is what is
  owed. Where `atLeastCents` is there, the emails fit two figures: the month is **not** confirmed, `remainingCents` is the
  higher one, and the reminder stays on.
- **The balance question:** `balanceQuestion(before, after, billId)` gives the months to ask about, `balanceAnswer(state,
  occurrence, amount, on)` the change that the answer makes, `closuresThatFall(state, billId)` the closures that no longer
  stand, `otherMonthsOwe` what the card says of other months.
- **`displace(DisplaceInput)`** gives the pickers and moves for an occurrence that a watch read no longer shows.
- **New optional record fields** (the schema stays version 1, since no store has shipped): `PaymentAttempt.noticeSentAt`,
  `endedSentOn`, `firstNoticeAt`; `Overlay.confirmationNumber`, `scheduleId`, `confirmedOn`; `CycleState.statementDate`,
  `closedAsOf`, `shownOwed`, `ownStated`, `credits`, `answered`, and `asOf` on its amounts. A new card kind,
  `balance_check`, and a new card action, `balance_is`.

**What S6 owes the engine**
- `reportedFailures`: exactly the set described at `EngineState.reportedFailures`. The engine can't check the sender.
- `observation.sentAt` and `sentOn` (the day in the account's home zone), for every email.
- After a change made in BillTap too: `closuresThatFall`, then `balanceQuestion`.
- The notes in `items/FEAT-001-S6.md`, "Notes from S3".

**What Phase 2 owes it** (host reads, beside H-01 to H-05; not built in BillTap)
- `HostOccurrence.originalDueDate`, the biller's due date, whenever `deferred` is set. Without it a deferred month goes by
  the date in force, and can take the next month's bill.
- `HostBill.cardTarget` for every card: the statement balance, unless the user picks the minimum. Without it a card's
  minimum stands for the bill.

**Known and not repaired:** the open entries of `context/release-blockers.json` and the limits named in the sources above.
The engine isn't to be called correct for release while a blocker is open.
