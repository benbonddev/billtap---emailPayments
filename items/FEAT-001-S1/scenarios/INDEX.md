# FEAT-001-S1 scenarios (expected figures, written before and apart from any code)

Slice pinned: S1 (handoff 08_HANDOFF.md, "S1. Package, toolchain and core"; contract C1). Every scenario has `S-nn.inputs.md` (inputs, governing text, units; no expected figures) and `S-nn.md` (hand working, expected figures and outcomes, invariants).

Provenance in short: the Federal Reserve holiday dates were read from federalreserve.gov/aboutthefed/k8.htm; the RFC 4231 outputs through the web-fetch tool; the SHA-256 digests were quoted by the writer and later confirmed by the scenario reviewer against NIST `SHA256.pdf` and `SHA2_Additional.pdf` (see REVIEW.md); the full case-5 HMAC and the non-standard SHA cases E and F are from that Python reference only.

| ID | Pins |
| --- | --- |
| S-01 | SHA-256 on the FIPS 180-4 example messages (abc, 448-bit), the FIPS 180-2 B.3 million-`a` vector, the empty message, string vs bytes and UTF-8 |
| S-02 | HMAC-SHA-256 on RFC 4231 test cases 1 to 7 |
| S-03 | `stableStringify`: sorted keys, no whitespace, `undefined` omitted |
| S-04 | Federal Reserve holidays and observed closures, 2026 (Saturday Jul 4, Friday Jul 3 stays open); 251 banking days |
| S-05 | The same for 2027 (Sunday Jul 4 closes Monday Jul 5; Saturday Jun 19 and Dec 25); 252 banking days |
| S-06 | Observance at year boundaries: Saturday Jan 1 2028 and 2022, Sunday Jan 1 2023 and Dec 25 2022, Saturday Veterans Day 2028; 251 banking days in 2028 |
| S-07 | The 03 Autopay example: `endOfNthBankingDayAfter('2026-11-25', 3) === '2026-12-01'` with steps n = 1, 2 |
| S-08 | Banking-day additions across weekends, a Monday holiday, Veterans Day, a Saturday holiday and a Sunday holiday |
| S-09 | Banking-day additions across the 2026-2027 and 2027-2028 year boundaries |
| S-10 | Directory-added and directory-removed closures change results; weekend closures change nothing; calendars independent |
| S-11 | The calendar `version` changes when the closures change and is stable otherwise (outcome only) |
| S-12 | `civilDate` in America/New_York around the 2026-03-08 spring-forward |
| S-13 | `civilDate` in America/New_York around the 2026-11-01 fall-back |
| S-14 | `instantAt` (noon = 720 and other minutes) around the 2026-03-08 spring-forward |
| S-15 | `instantAt` around the 2026-11-01 fall-back |
| S-16 | Zone conversions away from DST edges, two zones for one instant, `isValidZone` |
| S-17 | Guard script: non-relative imports refused, relative accepted, Node built-ins and dev dependencies allowed only in `src/testing/` |
| S-18 | Guard script: runtime `dependencies` entry refused; ML or language-model package names refused in every manifest dependency section and every source import (D3 removed, see REVIEW.md) |
| S-19 | Guard script: `Date.now`, `new Date()`, `Math.random`, `crypto.getRandomValues` refused; `new Date(arg)` accepted |
| S-20 | Guard script: `src/testing/` import refused from production files and accepted from test files; banned exports from `src/index.ts`; store construction outside `openStore.ts` |
| S-21 | Guard script: clean tree passes, combinations fail, rules applied with their stated scopes (see REVIEW.md) |
