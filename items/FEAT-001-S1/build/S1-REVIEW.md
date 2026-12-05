# S1 code review (gate `code-review-S1`)

Method: implement-slices-fable's per-slice gate, a fresh blind Opus reviewer running
`agent-os/kit/skills/review-with-risk/SKILL.md`, dispatched with the minimal handoff
(`_shared/reviewer-handoff.md`: the skill line and one line per changed implementation file). Judge
independence: same-model (the implementer runs on Opus; `roles/claude.yaml`). S1 is treated as keystone
(the foundation every later slice and its guard depend on), so the skill allows two cycles.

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
