# S1 code review (gate `code-review-S1`)

Method: implement-slices-fable's per-slice gate, a fresh blind Opus reviewer running
`agent-os/kit/skills/review-with-risk/SKILL.md`, dispatched with the minimal handoff
(`_shared/reviewer-handoff.md`: the skill line and one line per changed implementation file). Judge
independence: same-model (the implementer runs on Opus; `roles/claude.yaml`). S1 is treated as keystone
(the foundation every later slice and its guard depend on): the skill allows two cycles, and ruling D-004
(module-wide) raises every review-cycle ceiling by eight, so S1's ceiling is ten.

## Cycle 1: candidate `1767dfe`

Verdict: P0 0, P1 0, P2 2, P3 4. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S1, package, toolchain and core

**Change intent:** Commit `1767dfe` on `item/FEAT-001-S1` builds slice S1 of `items/FEAT-001/design/08_HANDOFF.md`. It adds the package and toolchain, the guard `scripts/check.mjs` (rules R1–R7), and `src/core/`: types, civil dates, instants, the `EmailDerived` box, SHA-256/HMAC/`stableStringify`, the banking calendar, the Intl zone calendar and the system clock.

**Files reviewed:** all 15 files in the dispatch, plus the five test files, read in full. For specification I read the handoff sections Conventions, C1 and S1, and `items/FEAT-001-S1/build/S1-REPORT.md`. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.

**Findings:** P0 0 · P1 0 · P2 2 · P3 4.

**Ship criterion (built):** on this checkout `npm run typecheck`, `npx jest` (177 tests in 5 suites) and `npm run check` all exit 0. I did not run `npm ci` on a clean checkout; that is still the coordinator's step.

**Independent checks (none of the expected figures came from the code under test):**
- **SHA-256 and HMAC-SHA-256:** match Node `crypto` on random inputs of 0–299 bytes, with keys of 0–149 bytes. No mismatches.
- **`utf8Bytes`:** matches `TextEncoder` on 2,000 random strings that include lone surrogates.
- **`isBankingDay`:** matches, day by day from 1990-01-01 to 2100-12-31, a separate Python implementation of the Federal Reserve holiday and observance rules I wrote. That Python version applies the same rule reading as the code, so it confirms the arithmetic, not the reading of the rules.
- **`instantAt`:** matches Python `zoneinfo` with `fold=0` for 10 zones over 2010–2030 at 10 minutes of each day. The zones include New York, Lord Howe (30-minute DST), Apia (which skipped the whole of 2011-12-30), Santiago, St John's and Casablanca.

---

### [P2] R6 public-API guard misses `ingestEvidence` exported under another name or by any route but a direct export
**Impact:** The design requires the evidence seam to stay module-internal (Conventions; DD-07, DD-16). `src/index.ts` can still export it without the guard failing. This becomes possible when S6 writes `src/index.ts`.
**Evidence:** `scripts/check.mjs:307` tests only the exported name (`ex.name === 'ingestEvidence'`). It works out the local name at `:202` but never uses it. Namespace exports (`:199`) are not checked against `src/app/ingest`, and `:309` catches `export *` only when it points straight at `src/app/ingest`. I ran fixtures, and each of these reports `check: ok`:
- `export { ingestEvidence as ingest } from './app/ingest'`
- `export * as app from './app/ingest'`
- `import { ingestEvidence } …; export const run = ingestEvidence`
- `export * from './app'`, where `src/app/index.ts` re-exports `./ingest`

The existing test at `scripts/__tests__/check.test.ts:169` covers only the opposite alias, `run as ingestEvidence`.
**Fix direction:** Also match on `ex.local`. Flag namespace exports of `src/app/ingest`. Consider failing on any `src/index.ts` export whose local binding is imported from `src/app/ingest`.
**Confidence:** high (reproduced)

---

### [P2] R4 ambient-time guard misses `Date()`, `crypto.randomUUID()`, `performance.now()` and `new Intl.DateTimeFormat().format()`
**Impact:** The handoff says "No ambient time or randomness in `src/` outside the `Clock` implementation; enforced by `npm run check`." The guard checks only the four forms the handoff lists. `crypto.randomUUID()` is the most likely way a later slice would mint an ID, and that would get past the `Random` port (DD-40). `Date()` without `new` reads the device clock just as `new Date()` does.
**Evidence:** `scripts/check.mjs:156-166` matches only `Date.now`, `Math.random`, `crypto.getRandomValues` and argument-less `new Date`. A fixture `src/engine/x.ts` containing `Date()`, `crypto.randomUUID()`, `performance.now()` and `new Intl.DateTimeFormat().format()` reports `check: ok`.
**Fix direction:** Add a call to the bare `Date` identifier, `crypto.randomUUID`, `performance.now` and argument-less `format()` / `formatToParts()` to R4, with tests.
**Confidence:** high that these are missed. Medium on severity: the forms the spec lists literally are covered, but the convention it states is not.

---

### [P3] R2 checks only `dependencies`; `optionalDependencies` and `peerDependencies` bring in runtime packages without a ruling
**Impact:** This contradicts "No runtime dependency in `package.json`" (Conventions/DD-02).
**Evidence:** `scripts/check.mjs:245-249`. A fixture with `optionalDependencies: {left-pad}` and `peerDependencies: {lodash}` reports `check: ok`. R3, the no-AI rule, does scan those sections (`:250`).
**Fix direction:** Run the same ruling check over `optionalDependencies`, `peerDependencies` and `bundleDependencies`.
**Confidence:** high

### [P3] `stableStringify` writes invalid JSON for sparse arrays, against its own documented contract
**Impact:** Its doc comment says `undefined` in an array throws "so no value is ever silently changed". An array hole is `undefined`, yet `stableStringify([1,,3])` returns `"[1,,3]"`, which is not valid JSON, and does not throw. That text could feed a digest or ID. In practice this is unlikely, because data from `JSON.parse` has no holes.
**Evidence:** `src/core/digest.ts:193-196`: `Array.prototype.map` skips holes, so the callback that throws never runs for them. Confirmed by running it.
**Fix direction:** Loop over indices with a `for` loop, or check `i in obj`.
**Confidence:** high

### [P3] R7 store-root guard misses aliased constructors
**Impact:** `import { MemoryEmailStore as M } …; new M()` outside `openStore.ts` passes the check, which weakens C14-2 ("one way to open the store").
**Evidence:** `scripts/check.mjs:173-186` matches the name used in the `new` expression. A fixture confirms it passes.
**Fix direction:** Resolve import aliases of the two class names, or fail on any import of them outside the allowed files.
**Confidence:** high (reproduced). Exploiting it takes deliberate aliasing.

### [P3] `isValidZone` accepts names that are not IANA names or not in their canonical spelling
**Impact:** `isValidZone` returns true for `'+05:00'`, `'america/new_york'` and `'EST'`, so they could be stored as an `IanaZone` (for example the `EmailAccount` home zone). Two spellings of the same zone would then compare unequal as strings.
**Evidence:** `src/core/zoneCalendar.ts:71-79` accepts anything the `Intl.DateTimeFormat` constructor takes. Confirmed on Node 22.23.
**Fix direction:** Accept a zone only when it equals `resolvedOptions().timeZone`, or canonicalize it before storing.
**Confidence:** low on impact, since it depends on how later slices store and compare zones.

## Test gaps
- `scripts/__tests__/check.test.ts`: no test for R6 with `ingestEvidence as X`, a namespace re-export, or a re-export through `src/app/index.ts` (P2 above).
- `scripts/__tests__/check.test.ts`: no R4 test for `Date()`, `crypto.randomUUID()` or `performance.now()` (P2 above).
- `src/core/__tests__/digest.test.ts`: no test for sparse arrays in `stableStringify`.

## Residual risk
**Overall: LOW.** The core arithmetic and digests are confirmed against independent references, and nothing found affects money or dates.
- Both P2s are holes in the guard, not runtime bugs. Nothing in the tree violates the rules today, so the risk falls on S2–S9, where the guard is the safety net.
- **R7 allow-list:** it names the guessed path `src/testing/storeSuite.ts` and gives test files no exemption. A test in S2 or S7 that builds `new MemoryEmailStore()` or `new SqliteEmailStore()` directly, instead of going through `openEmailStore`, will fail the check. That is a design choice recorded in S1-REPORT item 8, not a defect.
- **Not verified:** a clean `npm ci`, and whether Hermes supports `formatToParts` with `hourCycle` (host obligation H-10).

**Status of these claims:**
- **Specified:** the handoff's C1, Conventions and S1 sections.
- **Built:** everything above, read at commit `1767dfe`.
- **Available:** nothing has a consumer yet. There is no `src/index.ts`.

## Dismissed
- **Day-after-Thanksgiving and Saturday-holiday Fridays as banking days:** correct under the Federal Reserve rule, and the reference comparison confirms the code applies it.
- **Fall-back and spring-forward handling in `instantAt`:** matches `zoneinfo` `fold=0` (Temporal "compatible") across every zone tested, including whole skipped days.
- **`systemClock.monotonicMs` fallback is not monotonic:** it is used only when the global `performance` is missing, and React Native and Node both provide it.
- **`addBankingDays` throws for n < 1:** a design choice recorded in S1-REPORT item 2, consistent with C1.
- **SHA-256 bit length for inputs over 2^32 bits:** the high word is written correctly (`digest.ts:69-70`).
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 R6 misses `ingestEvidence` under another name or other routes | confirmed | Fixed at the root: R6 now checks exported and local names, namespace exports, `export *` and namespace imports through re-export chains, any runtime import of `src/app/ingest` and any imported `ingestEvidence`; tests for each route the reviewer reproduced, plus a passing case (a module that uses the seam internally). |
| P2 R4 misses `Date()`, `crypto.randomUUID()`, `performance.now()`, `format()` without a date | confirmed | Fixed: all four forms refused outside the Clock implementation; tests added, and a `format(d)` with a date passes. |
| P3 R2 checks only `dependencies` | confirmed | Fixed: `optionalDependencies`, `peerDependencies` and array-form bundled dependencies need a ruling too (`bundleDependencies: true` adds no new package); tests added. Scenario S-18 D3 was left unpinned at the scenarios gate, so no expected figure changes. |
| P3 `stableStringify` writes `[1,,3]` for a sparse array | confirmed | Fixed: an index loop refuses holes as `undefined`; test added. |
| P3 R7 misses aliased constructors | confirmed | Fixed: import aliases of the two store classes are tracked; test added. |
| P3 `isValidZone` accepts offsets and case variants | confirmed (low impact) | Fixed: a name must have an IANA shape and, if the runtime resolves it to a name that differs only in case, it is refused; links (`Asia/Kolkata`, `US/Eastern`) are accepted as written. Recorded as design choice 9 in `S1-REPORT.md`. |
| Residual: R7 allow-list names `src/testing/storeSuite.ts`, no test-file exemption | design choice | Kept (S1-REPORT item 8); S2 adjusts the allow-list if its suite lives elsewhere, as a recorded change. |

## Cycle 2: candidate `6098d25`

Verdict: P0 0, P1 0, P2 1, P3 3. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S1 cycle 2 (package, toolchain and core, candidate `6098d25`)

**Change Intent**: Slice S1 of `items/FEAT-001/design/08_HANDOFF.md`: the package, toolchain, guard script `scripts/check.mjs` (rules R1 to R7) and `src/core/` (types, civil dates, instants, the `EmailDerived` box, SHA-256/HMAC/`stableStringify`, the banking calendar, the Intl zone calendar, the system clock). This candidate also contains the cycle-1 fixes.
**Files Reviewed**: all 15 dispatched files, read in full, plus the five test files. For the specification I read the handoff sections Conventions, C1, C6, C9 and S1, plus `items/FEAT-001-S1/build/S1-REPORT.md` and `S1-REVIEW.md`. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.
**Findings**: P0 0 · P1 0 · P2 1 · P3 3

**Ship criterion (built):** I cloned `item/FEAT-001-S1` at `6098d25` into a fresh directory and ran `npm ci && npm run typecheck && npx jest && npm run check`. All exit 0: 183 tests in 5 suites pass and the check reports `ok (17 source files)`.

**Independent checks (no expected figure came from the code under test):**
- `sha256Hex` and `hmacSha256Hex` match Node `crypto` on random inputs of 0 to 299 bytes, with keys of 0 to 139 bytes.
- `utf8Bytes` matches `TextEncoder`, lone surrogates included.
- `stableStringify` now throws on `[1,,3]`. It handles an own `__proto__` key and a shared, non-cyclic reference correctly.
- `isValidZone` accepts every one of the 598 zone and link names in tzdata plus `Intl.supportedValuesOf`, except `Factory`.
- Fed observance spot checks are right: 2027-06-18, 2027-12-24 and 2027-12-31 are banking days, 2028-01-17 is not, and `endOfNthBankingDayAfter('2026-11-25', 3)` is `2026-12-01`.

---

### [P2] R6 still lets `ingestEvidence` through `src/index.ts` when an intermediate module renames it or re-exports a local binding
**Impact**: C6 and DD-07/DD-16 say the evidence seam stays module-internal, and `npm run check` is the stated way to enforce that. A natural barrel layout makes the seam public with the guard still reporting `check: ok`. A host could then inject evidence without going through the verified-signature pipeline (principle 4). This becomes reachable when S6 writes `src/index.ts`. `S1-REPORT.md` item 8 and the cycle-1 disposition say R6 "follows aliases, namespace exports, imports and re-export chains". That claim is broader than what is built.
**Evidence**: `scripts/check.mjs:281-294`. `reexportsIngest` follows only `export … from '<relative>'` declarations, and only when `src/index.ts` uses `export *` or a namespace export (`:309`) or a namespace import (`:328`). Named exports and imports are matched only on the literal name `ingestEvidence` (`:307`, `:326`). Each of these fixtures reports `check: ok`, and each is valid TypeScript:
- `src/app/index.ts`: `export { ingestEvidence as ingest } from './ingest'`; `src/index.ts`: `export { ingest } from './app'`
- `src/app/index.ts`: `import { ingestEvidence } from './ingest'; export { ingestEvidence };`; `src/index.ts`: `export * from './app'`
- `src/app/index.ts`: `export { ingestEvidence as ingest } from './ingest'`; `src/index.ts`: `import { ingest } from './app'; export const run = ingest;`
- `src/index.ts`: `export * from './app/index.js'`. `moduleFile` (`:271-278`) appends suffixes but never swaps `.js` for `.ts`, so it cannot find the file.

R7 has the same per-file limit: `src/store/index.ts` doing `export { MemoryEmailStore as Mem } from './memory'`, followed by `new Mem()` in `src/app/x.ts`, passes (`:194-218`).
**Fix direction**: Resolve exported bindings across modules: follow named re-exports and local `import`-then-`export` bindings back to where they are declared, and map `.js` specifiers to the TypeScript source. The alternative is to fail whenever `src/index.ts` reaches, by any import or re-export path, a module that imports `src/app/ingest` at run time.
**Confidence**: high (reproduced)

---

### [P3] The guard skips any `build`, `dist`, `coverage` or dot-named path inside `src/`
**Impact**: Every file under `src/**/build/`, `src/**/dist/` or `src/**/coverage/`, and every dot-named file or folder, escapes R1, R4, R5 and R7. `tsc` (which includes `src`) still compiles those files and Metro would still bundle them, so they can carry ambient time, package imports or test-kit imports into the release with `check: ok`.
**Evidence**: `scripts/check.mjs:69` and `:95-104`. `SKIP_DIRS` and the `startsWith('.')` test apply at every depth, not only at the repository root. A fixture `src/build/x.ts` containing `Date.now()` and `import _ from 'lodash'` reports `check: ok (0 source files)`, and `src/engine/.hidden.ts` does the same.
**Fix direction**: Apply the skip list only at the repository root, or never apply it under `src/`.
**Confidence**: high on the behaviour; low on likelihood, since no planned directory has these names.

### [P3] `isValidZone` still accepts case variants of link names
**Impact**: Cycle 1's fix was meant to stop "one zone stored under two spellings" (`zoneCalendar.ts:442-447`; S1-REPORT item 9). It works only when the runtime returns the input name itself as canonical. Case variants of links still pass: `us/eastern`, `etc/utc`, `gmt`, `est`, `uct` and `zulu` all return true next to `US/Eastern`, `Etc/UTC` and so on. The result also depends on the runtime's ICU canonicalization. On Node 22, `US/Eastern` resolves to `America/New_York` but `Asia/Calcutta` stays `Asia/Calcutta`, so `asia/calcutta` is refused while `us/eastern` is accepted. Hermes (H-10) may answer differently, so a stored zone could be valid on one runtime and invalid on another.
**Evidence**: `src/core/zoneCalendar.ts:456`: `resolved === zone || resolved.toLowerCase() !== zone.toLowerCase()`. Checked on Node 22.23.5 with the same expression. The test at `src/core/__tests__/zoneCalendar.test.ts:116-124` covers only `america/new_york` and `utc`.
**Fix direction**: Choose one rule and make it independent of the runtime. Either canonicalize zones before storing and comparing them, or accept a name only when it exactly matches a known IANA spelling.
**Confidence**: high on the behaviour; low on impact (it depends on how S2 and later slices store and compare zones).

### [P3] R4 misses ambient sources reached through a binding rather than a member access
**Impact**: The test kit is meant to be deterministic (C9: a fixed clock and a seeded `Random`). R1 deliberately lets `src/testing/` import Node built-ins. Once it does, `import { randomUUID, randomBytes } from 'node:crypto'` followed by `randomUUID()` passes R4, so a fake could produce non-reproducible IDs and the scenario tests would become non-deterministic. The same gap exists anywhere in `src/` through `const { now } = Date`, `const D = Date; D.now()`, `globalThis.Date()` and `format(undefined)`, though those take deliberate effort.
**Evidence**: `scripts/check.mjs:161-192` matches only `Owner.member` forms and the bare `Date` identifier. A fixture `src/testing/k.ts` using named `randomUUID` and `randomBytes` imports from `node:crypto` reports `check: ok`.
**Fix direction**: In R4, refuse imports of `randomUUID`, `randomBytes`, `randomInt`, `getRandomValues` and `webcrypto` from `crypto`/`node:crypto`, and of `performance` from `perf_hooks`. Optionally refuse aliasing or destructuring of `Date`, `Math`, `crypto` and `performance`.
**Confidence**: high (reproduced); severity low.

---

## Test Gaps
- `scripts/__tests__/check.test.ts`: no R6 case for a barrel that renames the seam (`export { ingestEvidence as x } from './ingest'`, then imported or re-exported from `src/index.ts`), for import-then-`export { }` in an intermediate module, or for a `.js` specifier on a directory index (P2 above).
- `scripts/__tests__/check.test.ts`: no case for a file under a `build`/`dist` folder or a dot-named file inside `src/`.
- `src/core/__tests__/zoneCalendar.test.ts`: no case for a lowercase link name such as `us/eastern`.

## Residual Risk

**Overall**: LOW

The core arithmetic, digests and calendars agree with independent references, and nothing found affects money or dates at run time. Every finding is a gap in the guard or in zone spelling, so the risk falls on S2 to S9, where the guard is the safety net. One open assumption could raise the P2: whether S6 lays out `src/app/` with a barrel that re-exports `ingestEvidence`. Not verified here:
- Hermes behaviour for `formatToParts` with `hourCycle` and for `resolvedOptions().timeZone` (H-10).
- R7 still gives test files no exemption, so an S2 test such as `describeEmailStore('memory', () => new MemoryEmailStore())` in `src/store/__tests__/` fails the check (reproduced). Cycle 1 recorded this as design choice S1-REPORT item 8.

**Status of these claims:**
- **Specified:** the handoff's Conventions, C1, C6 and S1.
- **Built:** everything above, read at `6098d25`.
- **Available:** nothing has a consumer yet; there is no `src/index.ts`.

## Dismissed
- **R6 evasion via `require()` or `import x = require()` in `src/index.ts`:** the guard does miss these, but `npm run typecheck` rejects both under `module: ESNext` with only Jest types, so they cannot ship.
- **R5 via a wrong-case path (`../Testing/fake`):** this only resolves on a case-insensitive file system, and `forceConsistentCasingInFileNames` fails the typecheck there.
- **R6 false positive on a non-type `export { SomeInterface } from './ingest'` in a barrel:** the guard errs toward refusing, which is safe.
- **`stableStringify` drops symbol-keyed properties silently:** symbols are not data, and nothing digests objects that carry them.
- **`instantAt` across Apia's skipped day and other gaps:** traced by hand; it gives the Temporal "compatible" answer, consistent with cycle 1's `zoneinfo` comparison.
- **Banking calendar, Sunday holiday closing across a year end:** handled by looking up the previous year's closures (`bankingCalendar.ts:347`).
````

### Dispositions (implementer)

The P2 repeats cycle 1's defect class (R6 and R7 matched names file by file). Per the skill ("a repeated
defect class across cycles means re-ground, not re-patch"), R6 and R7 were re-grounded rather than patched:
they now build a type-checked program over `src/` and resolve every export and every `new` target with the
TypeScript checker, which follows aliases, barrels, `export *`, namespaces, local import-then-export and
`.js` specifiers exactly as the compiler does.

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 R6 misses renaming barrels, local re-exports, `.js` specifiers; R7 the same | confirmed | Re-grounded on the type checker (above). R6 follows each export of `src/index.ts` to its declarations, including namespace members and variables initialised from a forbidden binding (also inside object and array literals); R7 resolves the class of every `new`. Tests for every fixture the reviewer reproduced, plus a test-kit symbol renamed through a barrel. The cycle-1 claim in S1-REPORT item 8 now matches what is built. |
| P3 skip list applied inside `src/` | confirmed | Fixed: dot-named entries and `build`/`dist`/`coverage` are skipped at the repository root only; `node_modules` everywhere. Tests for `src/build/`, a nested `dist/` and a dot-named file. |
| P3 `isValidZone` accepts lower-case link variants | confirmed | Fixed with one runtime-independent rule: every segment must start with a capital letter (as every IANA zone and link name does), and a name the runtime resolves to one differing only in case is refused. Tests for every variant named. Links are accepted as written; comparing a link with its target is left to the caller (recorded in S1-REPORT item 9). |
| P3 R4 misses ambient sources through bindings | confirmed | Fixed: aliases and destructuring of `Date`, `Math`, `crypto`, `performance`; `globalThis.Date()`; `format(undefined)`; named randomness imports from `crypto`/`node:crypto` (`random*`, `getRandomValues`, `webcrypto`), whole-module imports of them, and `performance` from `perf_hooks`. `createHash` stays importable in `src/testing/`; `x instanceof Date` passes. Tests for each. |
| Residual: R7 gives test files no exemption | design choice | Kept (S1-REPORT item 8); S2 records any change to the allow-list. |

## Cycle 3: candidate `670d303`

Verdict: P0 0, P1 0, P2 2, P3 2. Overall residual risk LOW to MEDIUM. Returned verbatim below; dispositions
after it.

````text
# Risk Review: FEAT-001-S1 cycle 3 (package, toolchain and core, candidate `670d303`)

**Change Intent**: This is slice S1 of `items/FEAT-001/design/08_HANDOFF.md`. It delivers the package and toolchain, the guard `scripts/check.mjs` (rules R1 to R7) and `src/core/`: types, civil dates, instants, the `EmailDerived` box, SHA-256, HMAC and `stableStringify`, the banking calendar, the Intl zone calendar and the system clock. This candidate also contains the cycle-2 fixes: R6 and R7 now resolve names with the TypeScript checker, the skip list applies at the repository root only, R4 catches aliases of the time and randomness globals, and `isValidZone` checks capitalisation.

**Files Reviewed**: all 15 dispatched files, read in full, plus the five test files. For the specification I read the handoff sections Conventions, C1, C6, C9, S1 and S7, plus `S1-REPORT.md` and `S1-REVIEW.md`. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.

**Findings**: P0 0 · P1 0 · P2 2 · P3 2

**Ship criterion (built)**: on this checkout, Node 22.23.5:
- `npm run typecheck` exits 0.
- `npx jest` exits 0: 187 tests in 5 suites pass.
- `npm run check` exits 0 and reports `ok (17 source files)`.

`package.json`, `package-lock.json` and `tsconfig.json` have not changed since `1767dfe`, and cycle 2 ran a clean `npm ci` on them. I did not run `npm ci` again.

**Independent spot checks**: I compiled `src/core` to CommonJS in the scratchpad and checked outputs against expected values I worked out by hand from the Federal Reserve rule, not from the code:
- **Sunday holidays** close the Monday after: 2022-06-20 and 2027-07-05 are not banking days.
- **Saturday holidays** leave the Friday before open: 2026-07-03, 2027-12-24, 2027-12-31, 2028-11-10 and 2032-12-31 are banking days.
- **Business-day arithmetic**:
  - `endOfNthBankingDayAfter('2026-11-25', 3)` is `2026-12-01`.
  - `addBankingDays('2026-12-31', 1)` is `2027-01-04`.
- **New York spring-forward gap**: 02:30 on 2026-03-08 gives `07:30Z`.
- **New York fall-back overlap**: 01:30 on 2026-11-01 gives `05:30Z`, the earlier of the two instants.
- **Lord Howe** (30-minute DST): 02:30 on 2026-10-04 gives `15:30Z` on the day before.
- **`stableStringify`**: writes `-0` as `0`, omits `undefined` properties and sorts keys by UTF-16 code units.

All of these match. I wrote and ran every guard fixture below myself; the scratchpad copies are at `/tmp/claude-0/-home-claude/6323970c-3468-5bb3-b4bd-a660c9cbf42b/scratchpad/fx/`.

---

### [P2] `src/testing/` cannot type-check the Node built-ins or dev dependencies that the Conventions and R1 allow it; S7's `betterSqliteDriver.ts` will fail `npm run typecheck`

**Impact**:
- **Specified:** the Conventions say Node built-ins and dev dependencies are allowed in `src/testing/`, and `better-sqlite3` 11.10.0 is the dev dependency. S7 plans `src/testing/betterSqliteDriver.ts` on `better-sqlite3`.
- **Built:** the S1 toolchain refuses both at type-check time, while `npm run check` passes the same file. S7 will hit a typecheck failure. S7's file list does not include `package.json` or `tsconfig.json`, so fixing it there means a deviation. Any test-kit use of `node:crypto` or another built-in in S2, S5, S6 or S8 fails the same way.

**Evidence**:
- `tsconfig.json:17` sets `"types": ["jest"]` and includes all of `src`. `S1-REPORT.md` item 10 confirms this is deliberate ("without giving `src/` Node's types").
- `package.json:14-24` has no `@types/better-sqlite3`, and `better-sqlite3` ships no declarations.
- **Reproduced (built):**
  - `src/testing/zzprobe.ts` with `import { createHash } from 'node:crypto'` fails `tsc -p tsconfig.json` with TS2307 (cannot find module).
  - The same file with `import Database from 'better-sqlite3'` fails with TS7016 (no declaration file). For that file, `node scripts/check.mjs` reports `check: ok`.
- I removed both probe files; `git status` is clean.

**Fix direction**: Give `src/testing/` and the tests their own type-check project with Node types, so production `src/` stays free of them. Add `@types/better-sqlite3`, pinned, as a dev dependency.

**Confidence**: high that the conflict exists (reproduced). Medium on timing: it bites when S7, or an earlier test-kit file, first imports a built-in or `better-sqlite3`.

---

### [P2] R7 still misses construction through a class held in a variable, a conditional, a lookup object or a subclass

**Impact**:
- **Specified:** C14-2 says the store is opened one way only, and C9 says the testbed's store goes through `openEmailStore`, the store's composition root, with its finalizer.
- **Built:** the natural way to write S7's `createTestbed({ store: 'sqlite' })` gets past the guard. If `src/testing/testbed.ts` picks the class with `const Store = kind === 'memory' ? MemoryEmailStore : SqliteEmailStore; new Store()`, the store is built outside `openEmailStore`. That bypasses card stamping and the `planRevision` finalizer, so scenario tests would run against a store wired differently from production while the guard reports ok.
- This is the third cycle with an R7 alias gap. The cycle-2 disposition and `S1-REPORT.md` item 8 say R7 "resolve[s] the class of every `new`", which is broader than what is built.

**Evidence**:
- `scripts/check.mjs:376-390` takes `checker.getSymbolAtLocation(node.expression)` and follows import aliases only. A local `const`, a conditional, an element access or a subclass resolves either to a different name or to nothing.
- Each of these fixtures reports `check: ok`:
  - `const S = MemoryEmailStore; new S()` in `src/app/x.ts`.
  - `class Mine extends MemoryEmailStore {}; new Mine()`.
  - `new (kind === 'memory' ? MemoryEmailStore : SqliteEmailStore)()` in `src/testing/testbed.ts`, written as a `const Store = …` first.
  - `new ({ memory: MemoryEmailStore, sqlite: SqliteEmailStore }[k])()`.
- The tests at `scripts/__tests__/check.test.ts:189-237` cover only the literal class name, a barrel rename and an import alias.

**Fix direction**: Decide by what the `new` expression constructs, not by the name of the callee. Use `checker.getTypeAtLocation(newExpr)`, or the resolved signature's return type, and walk its symbol and base types for the two store classes.

**Confidence**: high (reproduced).

---

### [P3] `isValidZone` still accepts case variants whose link the runtime renames (`US/EASTERN`, `Canada/EASTERN`)

**Impact**:
- **Specified:** `S1-REPORT.md` item 9 says one zone is not stored under two spellings, and that the rule does not depend on the runtime.
- **Built:**
  - On Node 22.23.5, `US/Eastern` and `US/EASTERN` are both accepted.
  - The result depends on the runtime. `Asia/CALCUTTA` is refused because ICU returns `Asia/Calcutta`, a name that differs only in case. `US/EASTERN` is accepted because ICU returns `America/New_York`.
  - A runtime that returns links unchanged would refuse `US/EASTERN`.
- This is the third cycle on the same defect class.

**Evidence**:
- `src/core/zoneCalendar.ts:16` checks only that each segment starts with a capital letter.
- `src/core/zoneCalendar.ts:89` refuses only when the resolved name differs from the input in case alone.
- On Node 22.23.5 the same expressions accept `US/EASTERN` (resolves to `America/New_York`) and `Canada/EASTERN` (resolves to `America/Toronto`). They refuse `AMERICA/NEW_YORK`, `Asia/CALCUTTA` and `Europe/KIEV`.

**Fix direction**: Stop judging spelling by heuristic. Either store and compare `resolvedOptions().timeZone`, or accept a name only when it exactly matches a known IANA spelling. A third rule tweak would not settle it.

**Confidence**: high on the behaviour. Low on impact, which depends on how S2 and later slices store and compare zones.

---

### [P3] R5 does not catch a production file reaching the test kit through a file under `__tests__/`

**Impact**:
- **Specified:** DD-16 fences the test kit from release.
- **Built:** a non-test file can import a helper under `__tests__/`, and the helper can import `src/testing/`. The test kit is then in the release graph, and Metro would bundle it, with `check: ok`. Production importing a file under `__tests__/` is not refused either.

**Evidence**:
- `scripts/check.mjs:460-463` checks only whether a file's own relative specifier points into `src/testing/`. Files matching `TEST_FILE` (`:72`) may import the kit, but nothing stops a production file from importing them.
- Two fixtures pass:
  - `src/app/__tests__/fixtures.ts` imports `../../testing/fake`, and `src/app/x.ts` imports `./__tests__/fixtures`.
  - The same layout with a re-export (`export { fake } from '../../testing/fake'`).

**Fix direction**: Also refuse a runtime import of a test file from a non-test file. Or resolve R5 transitively with the program R6 and R7 already build.

**Confidence**: high on the behaviour. Low on likelihood.

---

## Test Gaps
- **No test that `src/testing/` type-checks a Node built-in or `better-sqlite3` import** (first P2 above). The guard tests check what `check.mjs` allows, not what `tsc` accepts.
- **`scripts/__tests__/check.test.ts`, R7:** no case for a variable-held, conditional, lookup-object or subclassed store class.
- **`scripts/__tests__/check.test.ts`, R5:** no case for a production import of a file under `__tests__/`.
- **`src/core/__tests__/zoneCalendar.test.ts`:** no case for an upper-case variant of a link (`US/EASTERN`).

## Residual Risk

**Overall**: LOW to MEDIUM. The core arithmetic, digests and calendars are right on every point I checked, and nothing found affects money or dates at run time. Both P2s land in later slices. The toolchain gap blocks S7 at type-check. The R7 gap lets the testbed bypass `openEmailStore` without the guard noticing.

Open assumptions and limits:
- **R6 cannot catch a wrapper.** `export const go = (…) => ingestEvidence(…)` or `ingestEvidence.bind(null)` in an intermediate module, reached through `export * from './app'`, passes. I reproduced this. The guard cannot tell such a wrapper from a legitimate internal caller without analysing calls, so I treat it as a limit of the guard. Code review in S6 is the backstop.
- **R4 import gaps, latent for now.** R4 bans only `random*`, `getRandomValues` and `webcrypto` from `crypto`. `generateKeySync` and other key- or prime-generation calls pass (reproduced). Today that cannot reach a type-checked file because of the first P2; it can once that is fixed.
- **Hermes is unverified.** Its behaviour for `formatToParts` with `hourCycle` and for `resolvedOptions().timeZone` is host obligation H-10.

**Status of these claims:**
- **Specified:** the handoff's Conventions, C1, C6, C9, S1 and S7.
- **Built:** everything above, read at `670d303`.
- **Available:** nothing has a consumer yet; there is no `src/index.ts`.

## Dismissed
- **Banking calendar past year 9999 and very large `n`:** `addBankingDays` throws a `RangeError` past 9999-12-31 and loops for a huge `n`. Both are programming-error inputs, and the year limit matches the documented range.
- **`stableStringify` ignores extra properties on an array (`a.extra`):** `JSON.stringify` does the same, and no data from `JSON.parse` carries them.
- **R6 through a default export in a barrel:** caught. `export { default as go } from './app'` is refused (reproduced).
- **R4 for `randomInt as ri` from `node:crypto`:** caught (reproduced).
- **Inconsistent comparator in the violation sort (`check.mjs:480`):** it affects only output order for equal entries, not the result.
- **`systemClock` calls `performance.now()` through a captured reference:** the call keeps `performance` as `this`, so it works.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 `src/testing/` cannot type-check Node built-ins or `better-sqlite3` | confirmed | Fixed in the toolchain: `tsconfig.json` now type-checks production `src/` only (test kit and tests excluded, no ambient types at all), and `tsconfig.test.json` type-checks the test kit, every test and the guard's tests with Jest and Node types; `npm run typecheck` runs both. `@types/better-sqlite3` 7.6.13 added, pinned. Probed: a `src/testing/` file importing `node:crypto` and `better-sqlite3` type-checks; a production file importing `node:crypto` fails TS2307. `scripts/tsconfig.json` is removed (folded into `tsconfig.test.json`). |
| P2 R7 misses classes held in variables, conditionals, lookups, subclasses | confirmed | Fixed by the reviewer's direction: R7 now judges each `new` by the type it constructs (union members and base classes walked), besides the resolved callee name. Tests for all four fixtures, and the composition root still passes. |
| P3 `isValidZone` accepts upper-case link variants | confirmed; residual accepted | Not patched a third time. `isValidZone` answers whether the runtime knows a zone and refuses offsets and lower-case variants; it is not a spelling canonicalizer. The zone the module stores is the device's own zone, which BillTap reads from `Intl.DateTimeFormat().resolvedOptions().timeZone` (P-6; H-10), so it arrives in the runtime's own spelling. Comparing two spellings of one zone is not done anywhere in the module; if S2 or a later slice needs it, it canonicalizes through the runtime at that point. Recorded as residual risk in `S1-REPORT.md`. |
| P3 R5: production reaching the kit through a test file | confirmed | Fixed: a runtime import of a test file (`**/__tests__/**`, `*.test.ts`) from a non-test file outside `src/testing/` fails R5, which closes the route because production files cannot import the kit directly either. Tests for both fixtures. |
| Residual: R4 `crypto` import gaps (`generateKeyPairSync`) | confirmed | Fixed: R4 now allows only deterministic `crypto` functions by name (`createHash`, `createHmac`, `timingSafeEqual`, `hash`, `getHashes`, `constants`); anything else imported from `crypto` fails. Test added. |
| Residual: R6 cannot see a wrapper function around `ingestEvidence` | accepted limit | A wrapper is indistinguishable from a legitimate internal caller without call analysis; S6's code review is the backstop, as the reviewer says. Recorded in `S1-REPORT.md`. |

## Cycle 4: candidate `9147c51`

Verdict: P0 0, P1 0, P2 0, P3 2. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S1, package, toolchain and core (`item/FEAT-001-S1` at 9147c51, after review cycle 3)

**Change Intent**: This slice adds the emailPayments package. It has no runtime dependencies and a pinned dev toolchain. It adds a guard script (R1 to R7) and the core component: value types and ports, civil-date and instant arithmetic, in-module SHA-256, HMAC-SHA-256 and canonical JSON, the Federal Reserve banking calendar, the Intl zone calendar, the system clock and the EmailDerived residency box.

**Files Reviewed**: all 15 named files, read in full, plus their tests (`src/core/__tests__/*.test.ts`, `scripts/__tests__/check.test.ts`). No `.claude/REVIEW.md` or `context/REVIEW.md` exists. I did not open the specs or the item design docs because the dispatch did not name them.

**Validation run**: `npm run typecheck` is clean. `jest` passes: 5 suites, 189 tests. `node scripts/check.mjs` reports ok on 17 source files. Installed versions match the pins in `package.json` (lockfile v3).

**Findings**: P0 0, P1 0, P2 0, P3 2

I included the P3s because there are no higher-severity findings.

---

### [P3] R4 misses crypto and perf_hooks imports in `src/testing/` written as require, import-equals, dynamic import or re-export

**Impact**: A test-kit file can reach platform randomness without failing `npm run check`, even though R4's header bans "platform randomness or clocks imported from `crypto` … or `perf_hooks`" in `src/`. Outside `src/testing/`, R1 already rejects every non-relative import, so production code is not exposed. The exposure is nondeterministic fakes or fixtures in the test kit.

**Evidence**: The R4 import check at `scripts/check.mjs:217-235` only looks at `ts.isImportDeclaration`. `moduleReferences` (`:124-152`) already recognises the other forms: `require`, `import x = require()`, dynamic `import()` and `export … from`. So R1 treats them as imports but R4 does not. Four fixtures, each with a single `src/testing/k.ts`, all returned `check: ok`, exit 0:
- `const c = require('node:crypto'); export const b = c.randomBytes(8);`
- `import c = require('node:crypto'); export const b = c.randomBytes(8);`
- `export { randomBytes } from 'node:crypto';`
- `export const f = async () => (await import('node:crypto')).randomInt(10);`

The existing tests (`check.test.ts:320-325`) only cover `import { … }`, `import * as` and the default-import forms.

**Fix direction**: Run the crypto and perf_hooks allow-list over every module-reference form. For forms that bind the whole module (require, import-equals, dynamic import), treat them as whole-module imports, the same way `import * as` is treated now.

**Confidence**: high. All four bypasses were reproduced.

---

### [P3] `new` with a parenthesised or asserted `Date` gets past R4's no-argument `new Date()` ban

**Impact**: `new (Date)()` or `new (globalThis.Date as DateConstructor)()` reads device time in any `src/` file without a violation. This needs unusual syntax, so accidental use is unlikely.

**Evidence**: The call branch strips parentheses and assertions with `bare()` (`scripts/check.mjs:201`), but the `NewExpression` branch at `:196` calls `tailName(node.expression)` on the raw expression. For a `ParenthesizedExpression`, `tailName` returns `undefined`. A fixture with `src/core/x.ts` = `export const d = new (Date)();` returned `check: ok`.

**Fix direction**: Apply `bare()` to `node.expression` in the `NewExpression` branch, as the call branch already does.

**Confidence**: high. The bypass was reproduced.

---

## Test Gaps

- `scripts/check.mjs` R4: no fixture for `require`, import-equals, dynamic `import()` or re-export of `node:crypto` in `src/testing/` (relates to the first finding).
- `scripts/check.mjs` R4: no fixture for a parenthesised or asserted `new Date` (relates to the second finding).

No material gaps in core. The banking calendar (S-04 to S-11), the zone calendar (S-12 to S-16) and digests (NIST and RFC 4231 vectors, padding edges) are covered with independently sourced figures. Several things I probed by hand are not in the suite but behave correctly: London and Lord Howe (30-minute) DST gaps and overlaps, and observance across year boundaries.

## Residual Risk

**Overall**: LOW

I found no material defect in the core logic. I checked the Federal Reserve dates by hand against the published rules for 2026 to 2028. Gap and overlap handling in `instantAt` matched Temporal's "compatible" behaviour for New York, London, Lord Howe and Apia (2011). SHA-256 and HMAC arithmetic, including signed-int handling before `>>> 0`, is correct. I did not verify:
- conformance to the specs and DD-xx design rulings, because those documents were not in the dispatch;
- Intl behaviour on Hermes, which is deferred to host obligation H-10.

Specified, built and available, as the workspace rules ask:
- **Built**: everything listed above, exercised by tests.
- **Available**: nothing yet. No `src/index.ts` exists, so the core is reachable only through the internal barrel `src/core/index.ts`.

## Dismissed

- **`addDays` can return a string that is not a CivilDate.** Reproduced: `addDays('9999-12-31', 1)` returns `'10000-01-01'` and `addDays('0001-01-01', -1)` returns `'0000-12-31'` (`civilDate.ts:106-108`). `instantFromMs` range-checks its output (`time.ts:57`) but this does not. Below the threshold because bill dates cannot get there.
- **`civilDate` gives the wrong result before year 1.** `zc.civilDate('0001-01-01T00:00:00Z', 'America/New_York')` returns `'0001-12-31'`, because en-US Intl drops the era. Unreachable, since the module never judges dates before it was installed.
- **The EmailDerived constructor is exported from the core barrel, and R6 does not block it from a future `src/index.ts`.** A forged box only over-labels data, which makes a writer refuse it. Unboxing (`readEmailDerived`) is public by design. No residency leak.
- **`stableStringify` silently drops symbol keys and non-index array properties.** Callers pass plain data, so this is contrived.
- **R4 does not catch `process.hrtime`, `node:process` or `Temporal.Now`.** These are outside the rule's documented list, and `process` and `Temporal` do not exist on React Native or Hermes.
- **A Monday closure for a Dec 31 Sunday holiday crossing into the next year.** No such holiday exists, and the previous year's closures are consulted anyway (`bankingCalendar.ts:130`).
- **Hour "24" at midnight from Intl.** Mapped to 0 on the correct day (`zoneCalendar.ts:61`).
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P3 R4 misses `crypto`/`perf_hooks` through `require`, import-equals, `import()`, re-export | confirmed | Fixed: re-exports go through the same allow-list (`export *` always fails); `require`, `import x = require()` and `import()` of either module bind the whole module and fail. Tests for all four forms plus `export *` from `perf_hooks`; re-exporting `createHash` passes. |
| P3 `new (Date)()` and asserted forms | confirmed | Fixed: the `new` branch strips parentheses and assertions as the call branch does. Tests for both forms. |
| Dismissed: `addDays` can leave years 0001..9999 | taken up anyway | `civilDateOfDay` now throws `RangeError` outside 0001..9999, so no function returns a string that is not a `CivilDate`; test added. |

Gate decision: cycle 4 found nothing above P3. Because the fixes changed reviewed code and a gate names the
commit it cleared, one more cycle runs on the final code; if it finds only P3, they are recorded as residuals
without changing the code, and the gate passes on that cycle's commit.

## Cycle 5: candidate `07cb774`

Verdict: P0 0, P1 0, P2 1, P3 0 (observations listed under residual risk). Returned verbatim below;
dispositions after it.

````text
# Risk Review: FEAT-001-S1, package, toolchain and core (`item/FEAT-001-S1` at `07cb774`, review cycle 5)

**Change Intent**: This slice adds the emailPayments package. It has no runtime dependencies and a pinned dev toolchain. It adds the guard `scripts/check.mjs` (rules R1 to R7) and `src/core/`: value types and ports, civil-date and instant arithmetic, the EmailDerived box, in-module SHA-256, HMAC-SHA-256 and canonical JSON, the Federal Reserve banking calendar, the Intl zone calendar and the system clock. Since cycle 4, `07cb774` changes R4 so that it strips parentheses and assertions from `new`, and so that it checks re-exports, `require`, import-equals and dynamic `import()` of `crypto` and `perf_hooks`. `civilDateOfDay` now throws outside years 0001 to 9999.

**Files Reviewed**: all 15 dispatched files, read in full. I also read the five test files, handoff sections Conventions, C1, C7 (the `createEmailPayments` dependencies), C9 and S1, `S1-REPORT.md`, the scenario index, and the cycle 1 to 4 record in `build/S1-REVIEW.md` so I would not repeat settled points. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.

**Validation run**: on a fresh clone of `07cb774`, `npm ci && npm run typecheck && npm test && npm run check` exits 0. That covers 394 packages, 5 suites with 189 tests, and `check: ok (17 source files)`. The working checkout gives the same result.

**Findings**: P0 0 · P1 0 · P2 1 · P3 0 raised. The P3-level observations are listed under Residual Risk, as the skill asks when a higher finding exists.

---

### [P2] The ambient-time guard can be bypassed by importing the Clock implementation: any `src/` file, including the pure engine, can call `systemClock().now()` and `npm run check` still passes

**Impact**: The handoff's Conventions say there is "no ambient time or randomness in `src/` outside the `Clock` implementation; enforced by `npm run check`". C4 says `src/engine/` is pure. C7 says the clock reaches the module as an injected dependency (`createEmailPayments(deps: { …; clock: Clock; … })`). R4 exempts one file, `src/core/systemClock.ts`, and the core barrel re-exports that file's factory to every component. So an engine, records or store file can read device time with one ordinary import, and the guard reports ok. Decisions would then depend on the device clock, not on the anchored time and injected clock, so they could not be reproduced on replay. That breaks spec principle 3 ("The same email, rules and stored verdict always give the same result"), and the gate that is supposed to catch it stays green. This is the most natural mistake for S3 or S4 (engine time) to make, because `systemClock` sits in the same `../core` barrel those slices import everything else from. It needs no unusual syntax, unlike the R4 bypasses found in cycles 1 to 4.

**Evidence**:
- `src/core/index.ts:40` has `export { systemClock } from './systemClock';`.
- `src/core/systemClock.ts:15-16` reads `Date.now()` and `performance.now()`.
- The R4 exemption is by file only. `scripts/check.mjs:48` has `CLOCK_FILES = new Set(['src/core/systemClock.ts'])`, and `:508` has `if (inSrc && !CLOCK_FILES.has(rel))`. Nothing in R1 to R7 looks at who imports that file.
- I reproduced it on a copy of `src/core/` plus `src/engine/due.ts` = `import { systemClock } from '../core'; export function isOverdue(dueAt: string) { return systemClock().now() > dueAt; }` and `src/records/stamp.ts` = `import { systemClock } from '../core/systemClock'; …`. `node scripts/check.mjs --root <fixture>` prints `check: ok (11 source files)` and exits 0.
- Today nothing in `src/` imports `systemClock` except the barrel (grep). Per C7, the only legitimate consumer is BillTap, through the public entry point, which passes it in as `deps.clock`.

**Fix direction**: Make R4 also refuse a runtime import of the Clock implementation (directly or through a barrel; R6's checker-based resolution already does this kind of tracing) from any `src/` file except the public entry point. Also consider dropping it from the internal core barrel so only `src/index.ts` exports it. Add a fixture showing that an engine import fails and an `src/index.ts` export passes.

**Confidence**: high. The bypass is reproduced. Whether a later slice would actually write it is an inference.

---

## Test Gaps

- `scripts/__tests__/check.test.ts` has no fixture where a non-root `src/` file imports `systemClock`, directly or through `src/core/index.ts`. This relates to the P2 above.
- No other gaps raise risk. Scenarios S-01 to S-21 are each cited by ID in tests, and their figures come from the scenarios gate, not from the code.

## Residual Risk

**Overall**: LOW to MEDIUM. It is MEDIUM only until the P2 is closed, because R4 is the enforcement the Conventions name for engine determinism. Every later slice relies on it.

I found no defect in core logic. I re-traced SHA-256 padding and bit length, the HMAC key handling (including subarray keys), `utf8Bytes`, `stableStringify`'s refusals, the Federal Reserve rules and Saturday/Sunday observance, the year-boundary lookup, the closure precedence and version digest, and `instantAt`'s bracket, gap and overlap logic. All are consistent with the earlier cycles' independent comparisons. I also checked `isValidZone`: it accepts all 418 zones `Intl.supportedValuesOf('timeZone')` lists on Node 22, plus legacy links such as `Asia/Calcutta`, `Europe/Kiev` and `US/Eastern`. It refuses `Factory` and unknown names.

Observations at P3 level or below, not raised as findings. All are reproduced with fixtures:
- **R5 directory import of `__tests__`.** `import { fake } from './__tests__'` from a production file passes when `src/core/__tests__/index.ts` re-exports `../../testing/fake`. `TEST_FILE` (`check.mjs:74`) needs a `/` after `__tests__`, and `:502` only tries appending `.ts`. With a trailing slash the import is caught. This route is narrow.
- **R6 through a call wrapper.** `export const internals = Object.freeze({ ingestEvidence })` in `src/app/index.ts`, reached by `export * from './app'` in `src/index.ts`, passes. `forbiddenValue` (`:344-366`) looks into object literals but not into call arguments, and `Object.freeze(...)` is this module's usual way of returning objects. This is a narrower case of the wrapper limit already accepted in cycle 3. S6's code review is the backstop.
- **R4 remains a deny-list of syntactic forms.** All of these pass: `new Date(...[])`, `Reflect.construct(Date, [])`, `const { performance: p } = globalThis; p.now()`, a parameter default `(D = Date) => new D()`, `[Date].map(D => new D())`, the assignment `D = Date; new D()`, and `fmt.format(undefined as unknown as number)`. Each needs deliberate code. I list them only so the record shows the rule is not complete.
- **Not verified**: Intl behaviour on Hermes (`formatToParts` with `hourCycle`, `resolvedOptions().timeZone`), which is host obligation H-10. The `ZoneCalendar` has no tzdata version, so a zone-rule update can change `civilDate` for the same instant. That is a design-level matter for replay in later slices, not an S1 defect.

Specified, built and available:
- **Specified**: the handoff's Conventions, C1, C4 (engine purity), C7 (`clock` injected) and S1.
- **Built**: everything above, read and exercised at `07cb774`.
- **Available**: nothing has a consumer yet. There is no `src/index.ts`, so the core is reachable only through the internal barrel `src/core/index.ts`, which is exactly what makes the P2 reachable from every component.

## Dismissed

- **Cycle-4 fixes.** Verified. `new (Date)()` and `new (globalThis.Date as DateConstructor)()` fail. `require`, `import x = require()`, `import()`, `export {…} from`, `export *` and `export * as` of `crypto` or `perf_hooks` fail. `export { createHash } from 'node:crypto'` passes. `addDays` past 9999-12-31 or before 0001-01-01 throws. No caller depends on years outside that range: `bankingCalendar` calls `civilDateOfDay` only on in-range days, and on the contradiction message.
- **R7 through `Reflect.construct(MemoryEmailStore, [])`.** It passes, but it is deliberate evasion. A static factory on the class, which S2 would decide, is a design matter for that slice.
- **R6 through `export default ingestEvidence`.** Caught, both the import and the default export (reproduced).
- **R5 through `.js` specifiers, directory `../testing`, and `import { type F }` from the kit.** All caught. The last one is refused conservatively, which is safe.
- **`isValidZone` and the device zone.** Every runtime-listed zone is accepted. How the module reacts to a device zone outside IANA names (an Android custom `GMT+05:30`) is a later slice's behaviour, not S1's.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 any `src/` file can import the Clock implementation and read device time | confirmed | Fixed both ways the reviewer suggested: `systemClock` is no longer re-exported from `src/core/index.ts`, and R4 refuses a runtime import of `src/core/systemClock` (any form: import, re-export, `require`, `import()`, `.js` specifier) from every non-test `src/` file except `src/index.ts`. A barrel re-exporting it is itself such an import, so no route through barrels remains. Tests: an engine import, a core barrel re-export and a dynamic `.js` import fail; `src/index.ts` exporting it, a test importing it and a type-only import pass. |
| Observation: R5 directory import of `__tests__` | confirmed | Fixed: a specifier naming a `__tests__` directory counts as a test file. Test added. |
| Observation: R6 through `Object.freeze({ ingestEvidence })` and other call wrappers | accepted limit | The wrapper limit accepted in cycle 3; S6's code review is the backstop. |
| Observation: R4 is a deny-list of syntactic forms (spread `new Date(...[])`, `Reflect.construct`, parameter defaults, assignments) | accepted limit | Each needs deliberate code; recorded so the rule is not claimed complete. Code review in each slice is the backstop. |
| Observation: no tzdata version on `ZoneCalendar` | noted for later slices | Replay stores computed deadlines and civil dates with each decision (C1 "Banking calendar"; DD-05), so a later zone-rule update does not recompute a stored date; FEAT-002 and S3/S4 keep that rule. |

## Cycle 6: candidate `5c81115`

Verdict: P0 0, P1 0, P2 1, P3 4. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk review: FEAT-001-S1 build (package, toolchain, guard script, core)

**What the change does**: It adds the emailPayments module's toolchain (a package with no runtime dependencies, two strict type-check projects, Babel and Jest), a guard script (`scripts/check.mjs`, rules R1 to R7) and the core component: value types and ports, civil-date and instant arithmetic, the email-derived box, SHA-256, HMAC-SHA-256 and canonical JSON in-module, the Federal Reserve banking calendar, an Intl-based zone calendar and the device clock.

**Commit read**: `5c81115` on `item/FEAT-001-S1`. The working tree is clean.

**Files reviewed**: the 15 files in the dispatch. For test evaluation, as the skill requires, I also read `scripts/__tests__/check.test.ts` and `src/core/__tests__/zoneCalendar.test.ts` and listed the cases in the other core tests.
- There is no `.claude/REVIEW.md` or `context/REVIEW.md`. The only REVIEW.md found was `items/FEAT-001-S1/scenarios/REVIEW.md`, a scenario review. I used it only to know which readings are settled (S-07 `addBankingDays`, S-11 V5, S-18 D3).
- I did not open `S1-REVIEW.md`, so this pass is blind to earlier review cycles.

**Findings**: P0 0, P1 0, P2 1, P3 4.

**Validation run**:
- `npm run typecheck` passes.
- `npm run check` passes: 17 source files.
- `jest`: 5 suites, 191 tests, all pass.

**My own differential fuzz**: I ran it in the scratchpad and then deleted it. It compared the module against Node references and agreed in every case:
- `sha256` and `hmacSha256` against `node:crypto`, 400 random inputs, keys up to 150 bytes.
- `utf8Bytes` against `TextEncoder`, including lone surrogates.
- `instantFromMs` and `parseInstant` against `Date.toISOString` and `Date.parse`, 2,000 random instants across years 0001 to 9999.
- `addDays` and `weekday` against `Date.UTC`.
- `instantAt` against a brute-force wall-clock search: 10 zones (including Lord Howe, Chatham, Kathmandu, St John's, Casablanca, Santiago and Dublin), every day of 2024 to 2026, 12 minutes per day around the transition hours. 0 mismatches.

---

### [P2] The guard script exits 0 silently when it is run through a symlinked absolute path

**Impact**: `check.mjs` decides whether to run `main()` by comparing `path.resolve(process.argv[1])` with `fileURLToPath(import.meta.url)`.
- Node's ES module loader resolves the entry file to its real path. `argv[1]` keeps the symlinked spelling.
- When the script is invoked as `node /some/symlinked/path/scripts/check.mjs`, `main()` never runs. The process exits 0 and prints nothing.
- Every rule (no-AI, ambient time, test-kit fence, dependency ruling) then passes vacuously.
- This can happen to a CI job or agent tooling that calls the script by an absolute path through a symlinked workspace (for example macOS `/tmp` or `/var`, or a symlinked checkout).
- It fails open with no signal, because the caller sees only exit 0.

**Evidence**: `scripts/check.mjs:557-559`. I reproduced it on a fixture with `Date.now()` in `src/core/x.ts`:
- `node scripts/check.mjs --root <fx>` from the repo: exit 1, R4 reported.
- `node <symlink-to-repo>/scripts/check.mjs --root <fx>`: exit 0, no output.
- `npm run check` is not affected in practice, because npm runs the script with a relative path from a physical working directory.

**Fix direction**: Compare real paths (`realpathSync` on both sides). Or split the CLI entry from the exported `check()` so the script always runs `main`.

**Confidence**: high for the behaviour. Medium for how likely that invocation is.

---

### [P3] `--root` pointing at a missing directory reports "check: ok"

**Impact**: A mistyped or missing `--root` gives `check: ok (0 source files)` and exit 0. This fails open for any tooling that passes `--root`.

**Evidence**: `scripts/check.mjs:440`, `:466` and `:476`. An absent root skips the manifest, the lock file and the source walk without raising an error. Reproduced: `node scripts/check.mjs --root /nonexistent/typo` gives exit 0.

**Fix direction**: Treat a root that does not exist or is not a directory as a usage error (exit 2).

**Confidence**: high.

---

### [P3] `civilDate` returns a wrong or invalid date at the edges of the instant range

**Impact**: `parseInstant` and `instantFromMs` accept years 0001 to 9999. Converted to a western zone, an instant on 0001-01-01 falls in year 0 (1 BC). The `en-US` formatter writes that year as "1" with no era, so `civilDate` returns `0001-12-31`, a valid-looking date almost a year too late. Converting 9999-12-31 late UTC to an eastern zone yields `10000-01-01`, which is not a `CivilDate`. Neither case throws. Practical exposure is negligible today, because instants come from Google dates and the device clock.

**Evidence**: `src/core/zoneCalendar.ts:92-95` formats the Intl year without a range or era check. Observed: `civilDate('0001-01-01T00:00:00Z', 'America/New_York')` gives `'0001-12-31'`. The year-10000 case is inferred from `formatCivilDate` padding to a minimum width of 4, and was not run.

**Fix direction**: Refuse results outside 0001 to 9999 with a RangeError, as `civilDateOfDay` does.

**Confidence**: high (year 1); medium (year 10000).

---

### [P3] `isValidZone` accepts upper-case spellings of link names, contrary to its own contract

**Impact**: The doc comment says case variants are refused "on every runtime" and that "one zone is not stored under two such spellings". On Node 22 these are accepted:
- `US/EASTERN`, which resolves to `America/New_York`;
- `Asia/KOLKATA`, which resolves to `Asia/Calcutta`.

Both pass, alongside `US/Eastern` and `Asia/Kolkata`. The case-only test (`resolved.toLowerCase() !== zone.toLowerCase()`) treats any link canonicalization as "not a case variant". As a result, one zone can be stored under two spellings, and comparing zones by text would see a change where there is none. The 2026 calendar results are unaffected. This may be the "zone-spelling residual" that commit `9147c51` says was accepted. If so, the doc comment overstates what is guaranteed.

**Evidence**: `src/core/zoneCalendar.ts:73-90`. Probe results:
- `Asia/KOLKATA` valid=true and `US/EASTERN` valid=true;
- `America/NEW_YORK` valid=false and `Asia/CALCUTTA` valid=false.

The tests at `zoneCalendar.test.ts:116-128` cover only lower-case variants and non-link upper-case variants.

**Fix direction**: Either correct the comment to the guarantee that actually holds, or add a check such as resolving `zone` and checking that the input matches a case-sensitive canonical or link spelling.

**Confidence**: high.

---

### [P3] `stableStringify` silently drops non-index array properties and symbol keys

**Impact**: The doc comment promises "no value is ever silently changed before it is digested". Two cases contradict it:
- An array with extra own properties (for example a RegExp match array, or `arr.extra = 3`) serializes as `[1,2]`.
- An object with symbol keys loses them.

Two different inputs can therefore share a digest without an error. These are unlikely inputs for the module's plain data.

**Evidence**: `src/core/digest.ts:192-213`, which iterates indices only and uses `Object.keys`. Observed: `stableStringify(Object.assign([1,2], {extra: 3}))` gives `[1,2]`.

**Fix direction**: Refuse arrays whose own keys are not exactly the indices, and objects with own symbol keys. Otherwise, narrow the doc comment.

**Confidence**: high.

---

## Test gaps

- `scripts/check.mjs` CLI entry: no test runs the script through a symlinked path or with a missing `--root`. Every fixture test uses `--root` with a real path (P2 and P3 above).
- `src/core/zoneCalendar.ts` `isValidZone`: no upper-case link-name case (P3 above).
- `src/core/zoneCalendar.ts` `civilDate`: no test at the 0001 or 9999 range edges.

## Residual risk

**Overall**: LOW.
- I found no defect in the money or date logic. The banking calendar matches the Federal Reserve observance rules as written, and the digests, instants, civil dates and zone conversions agreed with independent references across the fuzz above.
- The one material item is the guard script failing open when invoked by a symlinked absolute path. Its severity depends on how CI and agent tooling invoke it.
- Not verified:
  - Hermes behaviour of `Intl.DateTimeFormat` (`hourCycle: 'h23'`, `formatToParts`, `timeZone`). This is host obligation H-10. On a non-conforming runtime, `wall()` would turn a `dayPeriod` part into NaN unnoticed.
  - The R6 and R7 resolvers on real files: `src/index.ts` and the store classes do not exist yet.
  - Behaviour against the design handoff text, which I did not read; the dispatch did not name it.

## Dismissed

- **Jest 5 s timeout on the slow guard tests (up to 5.8 s)**: refuted. The tests are synchronous (`spawnSync`), and jest-circus does not fail a synchronous test that overruns the timeout. They pass.
- **Core barrel exports the `emailDerived` constructor**: no risk. `isEmailDerived` checks only the tag, so a constructible box gives no capability a caller lacks, and the harm direction (wrongly marking a value as email-derived) only makes writers stricter.
- **`instantAt` bracketing with ±1 day offsets**: refuted. The real instant lies within ±16 h of the local wall time read as if it were UTC (offsets have never exceeded about ±15:56). The fuzz included the Pacific/Apia 2011 skipped day (result `2011-12-30T22:00:00.000Z`, the "compatible" answer).
- **Previous-year closure lookup in `isBankingDayNumber`**: correct, and harmless for year 0001 (it computes year 0 numerically).
- **R4 evasions through object literals, assignment, spread `new Date(...[])` or `(globalThis as any).Temporal`**: deliberate evasion, not accidental use. The production type check (`lib: ES2022`, `types: []`) already rejects undeclared globals.
- **`systemClock().monotonicMs` falls back to a non-monotonic `Date.now` difference when `performance` is absent**: React Native provides `performance`, so this is not material.
````

### Dispositions (implementer)

| Finding | Verdict | Action |
| --- | --- | --- |
| P2 guard exits 0 silently through a symlinked path | confirmed | Fixed: the entry check compares real paths on both sides. Test runs the script through a symlinked checkout and sees exit 1 with the violation. |
| P3 missing `--root` reports ok | confirmed | Fixed: a root that is not a directory exits 2 with a message. Test added. |
| P3 `civilDate` at the 0001/9999 edges | confirmed | Fixed at the root: the wall date is chosen among the UTC date and a day either side by Intl's month and day (offsets are under a day), so Intl's era-less year is never used, and `civilDateOfDay` refuses a result outside 0001..9999. Tests at both edges. |
| P3 `isValidZone` doc overstates the guarantee for upper-case link variants | confirmed | The doc comment now states the guarantee that holds (offsets and lower-case variants refused; links and upper-case variants of renamed links accepted; not a canonicalizer), matching the residual accepted in cycle 3; a test pins the documented limit. |
| P3 `stableStringify` drops non-index array properties and symbol keys | confirmed | Fixed: an array with properties besides its elements and an object with symbol keys throw `TypeError`; doc and tests updated. |

## Cycle 7: candidate `fb327b1` (code identical to `aa10480`)

Verdict: P0 0, P1 0, P2 0, P3 1. Overall residual risk LOW. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S1 module scaffold and core component (C1)

**Change Intent**: Sets up the emailPayments module workspace (pinned dev toolchain with no runtime dependencies, strict TypeScript, Jest through Babel, and a guard script for rules R1 to R7). Adds the pure core component: value types and ports, civil-date and instant arithmetic, the EmailDerived residency box, SHA-256, HMAC and canonical JSON written in TypeScript, a Federal Reserve banking calendar, a zone calendar built on Intl, and the device clock.
**Files Reviewed**: package.json, tsconfig.json, tsconfig.test.json, babel.config.js, jest.config.js, scripts/check.mjs, src/core/{types,civilDate,time,emailDerived,digest,bankingCalendar,zoneCalendar,systemClock,index}.ts. I also read the related tests in src/core/__tests__/ and scripts/__tests__/check.test.ts. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.
**Findings**: P0 0, P1 0, P2 0, P3 1

**Validation (branch `item/FEAT-001-S1`, head fb327b1, in /home/claude/billtap---emailpayments):** `npm run typecheck` is clean, all 5 Jest suites pass (193 tests), and `npm run check` passes on 17 source files.

**Independent checks I ran**: I compiled `src/core` to a scratch folder. That copy and a temporary probe file are deleted, and nothing in the repo was changed.
- **Zone calendar**: `instantAt` and the `civilDate` round-trip agree with a minute-by-minute scan of `Intl` wall-clock times in 12 hard zones. These include Pacific/Apia's skipped day 2011-12-30, Lord_Howe's 30-minute daylight saving, Chatham at +12:45, Kathmandu at +5:45, Casablanca, Troll and Santiago. That came to about 1,560 cases, with 0 mismatches.
- **Digests**: `utf8Bytes`, `sha256Hex` and `hmacSha256Hex` agree with `TextEncoder` and Node's `crypto` on about 3,000 random strings (lone and paired surrogates included), on block-boundary lengths 0 to 200, and on keys shorter and longer than 64 bytes. 0 mismatches.
- **Banking days per year**: 2024 has 251 and 2025 has 250. I worked both by hand from the Federal Reserve schedule (weekdays minus 11 weekday holidays), and the calendar's counts match. The expected figures in the tests are hand-worked or from published vectors, not taken from the code under test.

---

### [P3] A large banking-day count walks to year 9999 before failing and freezes the JS thread

**Impact**: `addBankingDays` and `endOfNthBankingDayAfter` accept any safe integer `n ≥ 1`. When `n` is very large, the loop steps one day at a time, building and checking a date string on each step, until `civilDateOfDay` throws at year 10000. That is about 2.9 million steps. I measured about 960 ms on Node 22 for `addBankingDays('2026-12-01', 1e12)`. On Hermes it is likely several times slower, and it runs on the JS thread, so the app would freeze before the RangeError arrives.
**Evidence**: `src/core/bankingCalendar.ts:134-143`: the guard only checks `Number.isSafeInteger(n) && n >= 1`, and the `while (counted < n)` loop has no other bound. The only exit for a huge `n` is the throw in `src/core/civilDate.ts:94`, reached through `isBankingDayNumber` (`bankingCalendar.ts:127`). `n` comes from directory or spec data (03 "Autopay"). Whether the FEAT-002 loader caps it is not established in this slice.
**Fix direction**: Bound `n` to a documented maximum and fail fast, or have the directory loader's validation set that bound as a stated contract.
**Confidence**: medium. The cost is measured; whether real data can reach it depends on validation that is not built yet.

---

## Test Gaps

- `src/core/systemClock.ts:16`: the fallback used when `performance` is missing (`Date.now() - start`) is untested and is not monotonic. On React Native 0.80 a global `performance.now()` is expected, so this path should not run on the target.
- No test covers `addBankingDays` with a very large `n` (relates to the P3 above).

## Residual Risk

**Overall**: LOW

I found no material defects in the core logic. The date, instant, digest and calendar code is correct on every case I checked independently. These are the open assumptions:
- **Device time zone**: R4 bans ambient clocks and randomness, but it does not ban dependence on the device's time zone. Examples are `Date` local getters such as `getHours` or `getTimezoneOffset`, `toLocale*`, `Intl.DateTimeFormat` without a `timeZone`, or `resolvedOptions().timeZone`. A future `src/` file could make results differ from device to device, which works against principle 3, and the check would still pass. None of the current files does this. That kind of ban is not in R4's stated rule list, so I treat it as a gap rather than a defect.
- **`emailDerived` claim not enforced**: the comment at `src/core/emailDerived.ts:11` says `src/index.ts` never exports the box constructor. R6 only blocks `ingestEvidence` and test-kit symbols, and `src/core/index.ts:20` exports `emailDerived`. So a later `export * from './core'` in `src/index.ts` would publish it without any check failing. The impact is low: structural typing already lets anyone build a box, and writers refuse boxes.
- **Device zone acceptance (H-10)**: whether the device's own zone always passes `isValidZone` on Hermes (iOS and Android) is not verified here. Android custom zones like `GMT+05:30` and ICU's `Etc/Unknown` would be refused.

## Dismissed

- **Saturday and Sunday holiday observance, and year boundaries**: refuted. This follows the Federal Reserve rule: a Sunday holiday closes Monday, a Saturday holiday closes nothing. Previous-year closures are also checked (`bankingCalendar.ts:76-87, 130`), and tests S-04 to S-06 and S-09 cover it.
- **BC years in `offsetAt` near 0001-01-01** (Intl drops the era): refuted for real use. The offset from the day after still gives a valid candidate, and `civilDate` refuses out-of-range wall dates on purpose (`zoneCalendar.ts:97-105`, with a test).
- **Hour 24 from Intl mapped to 0 without moving the date**: correct for the h24 convention. With `hourCycle: 'h23'` it should not occur.
- **`stableStringify` holes, extra array properties, prototypes and `-0`**: all refused or written in canonical form, as documented and tested.
- **Guard sort comparator never returns 0** (`check.mjs:537`): duplicates with the same file, line and rule only lose order stability. No correctness impact.
- **`better-sqlite3` is pinned but unused in this slice**: it is only referenced by guard fixtures. I take it as intended for later store slices, so it is not a defect.
````

### Dispositions (implementer)

Nothing above P3, so the gate clears on this cycle's commit and no code changes after it. Each item is
recorded with its reason; those that later slices must honor are carried into `context/CONTRACTS.md`.

| Item | Verdict | Disposition |
| --- | --- | --- |
| P3 a huge banking-day count walks to year 9999 | confirmed; residual accepted | The counts the specs use are small (03: 1 to 3 banking days). The bound belongs where the count is chosen: FEAT-002's directory loader validates any count it reads, and S3/S4 pass only the spec's constants. Recorded as a consumer obligation in `context/CONTRACTS.md` (C1, banking calendar). |
| Gap: `systemClock` fallback untested | accepted | React Native provides `performance.now()`; the fallback is defensive only. |
| Residual: R4 does not ban device-time-zone dependence (`getHours`, `toLocale*`, `Intl` without `timeZone`) | accepted; carried forward | Not among the handoff's guard rules; recorded in `context/CONTRACTS.md` as a rule every slice keeps (zones only through `ZoneCalendar` with an explicit zone), with code review as the backstop. |
| Residual: `emailDerived` constructor reachable by `export * from './core'` | accepted; carried forward | Low impact (a forged box only makes writers stricter). `context/CONTRACTS.md` records that `src/index.ts` (S6) exports core names explicitly and never `emailDerived`. |
| Residual: device zones outside IANA spelling on Hermes (H-10) | carried forward | Host obligation H-10; the module's handling of a refused device zone is a later slice's behaviour. |

## Gate result

`code-review-S1` **passed** on `fb327b1` (code identical to `aa10480`): seven blind cycles, none with a P0 or
P1; every P2 fixed and re-reviewed; the final cycle found one P3, accepted with its reason above.
