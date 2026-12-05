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
