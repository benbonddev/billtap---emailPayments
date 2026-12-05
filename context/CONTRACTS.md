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
