# S1 work report: package, toolchain and core

Builds `items/FEAT-001/design/08_HANDOFF.md` slice S1 (DESIGN.md revision 17, sha256 `773f5c87…`),
authorized under the standing mandate (`authorized_by: AUTHORITY.md` on FEAT-001's design gate; not the
owner's review of the design). Implementer: the build session (implement-slices-fable, run as the main
agent on Opus, the `developer` model; its Opus reviewer shares that model, so judge independence is
same-model, as `roles/claude.yaml` records).

## Changed or created

- `package.json` — the module package: no `dependencies`; dev dependencies pinned exactly (TS 5.8.3, Jest 29.7.0, babel-jest, Babel 7 presets, better-sqlite3 11.10.0, Jest and Node types); the three validation commands.
- `package-lock.json` — the resolved dev toolchain.
- `tsconfig.json` — strict-plus compiler settings of DD-02 over production `src/` (test kit and tests excluded; no ambient types).
- `tsconfig.test.json` — the same settings over the test kit, every test and the guard's tests, with Jest and Node types.
- `babel.config.js` — TypeScript transform for Jest (Node target).
- `jest.config.js` — test files are `*.test.ts` under `src/` and `scripts/`.
- `scripts/check.mjs` — the guard behind `npm run check`: rules R1 to R7 (imports, runtime dependencies, no-AI, ambient time and randomness, test-kit fence, public API, store composition root), parsed with the TypeScript compiler.
- `src/core/types.ts` — C1 value types and ports (`Clock`, `ZoneCalendar`, `SecretStore`, `AnchoredInstant`).
- `src/core/civilDate.ts` — pure civil-date arithmetic (day numbers, weekdays, validation) without `Date`.
- `src/core/time.ts` — instant parsing and the canonical instant form, without `Date`.
- `src/core/emailDerived.ts` — the frozen, tagged `EmailDerived<T>` box (DD-20).
- `src/core/digest.ts` — in-module SHA-256, HMAC-SHA-256, UTF-8 encoding and `stableStringify` (DD-19).
- `src/core/bankingCalendar.ts` — Federal Reserve holidays and observance, directory closures, banking-day arithmetic and the calendar version (DD-05).
- `src/core/zoneCalendar.ts` — the default `ZoneCalendar` on `Intl.DateTimeFormat` (P-6).
- `src/core/systemClock.ts` — the `Clock` implementation, the one file allowed to read device time.
- `src/core/index.ts` — the core component's exports.
- Tests: `src/core/__tests__/{digest,bankingCalendar,zoneCalendar,core}.test.ts`, `scripts/__tests__/check.test.ts` (every settled scenario S-01 to S-21 cited by ID in its title).

## Ship criterion

`npm ci && npm run typecheck && npm test && npm run check` exits 0 on the commit this report is committed
with: 177 tests at the first review's candidate (`1767dfe`), 183 after the cycle-1 fixes, 187 after cycle 2,
189 after cycle 3, 191 after cycle 5, 193 after cycle 6. The coordinator
re-runs it on a clean checkout before each review.

## Design choices settled in this slice (the handoff left them open; none changes a goal)

1. **Instants:** accepted as ISO 8601 UTC with `Z` and up to three fraction digits; written in one canonical
   form, `YYYY-MM-DDTHH:MM:SS.sssZ` (what `toISOString` writes), so module-written instants compare
   lexically (Conventions). Helpers in `src/core/time.ts`.
2. **`addBankingDays(d, n)` equals `endOfNthBankingDayAfter(d, n)`** for whole n ≥ 1 (scenario reading
   S-07); other n throw `RangeError` (a programming error).
3. **Calendar `version`:** `fed-holidays-1+<sha256 of stableStringify({added, removed})>` over the sorted,
   de-duplicated directory lists; a date both added and removed throws `RangeError` (the directory loader,
   FEAT-002, validates first).
4. **Holiday rules** are applied to every year as they stand today; the module never judges a date before it
   was installed, so when each holiday began is not modelled.
5. **`stableStringify`** refuses what it cannot write faithfully (non-finite numbers, `undefined` at top level
   or in arrays, array holes, arrays with extra properties, symbol keys, bigint, functions, symbols,
   non-plain objects, cycles) with `TypeError`; keys sort by UTF-16 code units.
   `ZoneCalendar.civilDate` refuses a wall date outside years 0001..9999.
6. **`ZoneCalendar.instantAt`** resolves a skipped wall minute forward by the gap and a repeated one to the
   earlier instant (Temporal's "compatible" disambiguation); minutes outside 0..1439 throw.
7. **The Clock implementation** is `src/core/systemClock.ts` (the module supplies it; the handoff names no
   host obligation for `Clock`). It is not in the core barrel: only the public entry point (`src/index.ts`,
   S6) may import it, and R4 enforces that, so device time reaches every component only as the injected
   `Clock` (C7).
8. **Guard scope:** R1 binds test files in `src/` too (they use relative imports and Jest globals); inside
   `src/testing/`, only Node built-ins and devDependencies; R3 checks every dependency section of
   `package.json`, every package in `package-lock.json` and every import specifier in the repository (not a
   text search, so the guard's own deny-list passes); R7 allows `src/app/openStore.ts` and
   `src/testing/storeSuite.ts` (import aliases included); a runtime dependency (in `dependencies`,
   `optionalDependencies`, `peerDependencies` or bundled) is allowed only through `RULED_DEPENDENCIES` naming
   its ruling; R4 also refuses `Date()`, `crypto.randomUUID`, `performance.now` and `format()` /
   `formatToParts()` without a date, aliases of those globals and named randomness imports from `crypto` or
   `perf_hooks` (from `crypto`, only its deterministic functions may be imported); R5 also refuses a
   production import of a test file; R6 resolves bindings with the TypeScript type checker over `src/`
   (aliases, barrels, namespaces, `.js` specifiers); R7 judges each `new` by the type it constructs
   (variables, conditionals, lookups and subclasses included); dot-named and build folders are skipped at the
   repository root only.
9. **Zone names (review cycles 1 and 2):** `isValidZone` accepts a zone the runtime knows whose every
   segment starts with a capital letter, as IANA names do, and refuses a name the runtime resolves to one
   differing only in case; offsets and lower-case variants are refused on every runtime; links are accepted
   as written.
10. **`npm run typecheck`** runs `tsc --noEmit -p tsconfig.json` (DD-03: production `src/`, no Node or Jest
   types, so production code cannot reach a Node API even by type) and then `tsc --noEmit -p
   tsconfig.test.json` (the test kit and all tests, with Jest and Node types, so `src/testing/` can use the
   built-ins and dev dependencies the Conventions give it).

## Residual risks accepted

- **Zone spelling:** `isValidZone` refuses offsets and lower-case variants but accepts an upper-case variant
  of a link the runtime resolves to another zone (`US/EASTERN`). The module stores the device's own zone in
  the runtime's spelling (P-6, H-10) and never compares two spellings; a slice that needs to compare zones
  canonicalizes through the runtime then.
- **R6 and wrappers:** a function or call wrapping `ingestEvidence` (`Object.freeze({ ingestEvidence })`),
  exported through `src/index.ts`, is not detectable without call analysis; S6's code review is the backstop.
- **R4 is a deny-list of syntactic forms:** deliberate evasions (`Reflect.construct(Date, [])`, spread
  arguments, parameter defaults holding `Date`) pass; code review in each slice is the backstop.

## Deviations from the design

None that changes a contract. The four extra dev dependencies (`@babel/core`, `@types/jest`,
`@types/node`, `@types/better-sqlite3`) are what DD-02's toolchain needs to run; `@babel/preset-env` and `@babel/preset-typescript`
are pinned to Babel 7, which babel-jest 29 requires.

## Not performed

Nothing in this slice was skipped.
