# FEAT-001-S1 scenarios: review (second dispatch, authoritative)

Reviewer role: scenario-reviewer, second dispatch. Commit read: a4769c4, branch `item/FEAT-001-S1`.

Read: `CLAUDE.md`; every file in `items/FEAT-001-S1/scenarios/` (writer's `S-nn.inputs.md`, `S-nn.md`,
`INDEX.md`, blind `REVIEW-BLIND.md`); `items/FEAT-001/design/08_HANDOFF.md` "Conventions", "C1. Core
values and ports" and slice "S1" (plus a targeted search of the handoff for `addBankingDays`,
`endOfNthBankingDayAfter` and the calendar version, which found only C1, S1 and the `DecisionInputs`
line that stores "the banking-calendar version"); spec passages 02 "Biller directory", 03 "Autopay",
"Pending" and "Home time zone", 04 "The no-AI commitment, enforced", 05 SYNC-04, 00 "Design
principles"; `decisions/IN-FORCE.md`.

Not read: `src/`, `scripts/`, any BillTap email-payments code or tests (D-003).

Independent calculators: Python 3 standard library only (`hashlib`, `hmac`, `unicodedata`,
`datetime`, `zoneinfo`), and a banking calendar written for this review from the C1 rules (it computes
the year before and after each query so year-boundary observance is caught). It is not the code under
test.

## External sources checked (2026-12-05)

| Source | Result |
| --- | --- |
| NIST `SHA256.pdf` (FIPS 180-4 example file) | "abc" `BA7816BF ... F20015AD`; 448-bit message `248D6A61 ... 19DB06C1`. Both agree with S-01 A and C. |
| NIST `SHA2_Additional.pdf` | 13 SHA-256 messages; no one-million-`a` message (item 10 is 1,000,000 zero bytes, `d29751f2...24cc8025`). Confirms the blind reviewer's provenance finding on S-01 D. |
| RFC 4231 section 4 (rfc-editor.org) | Cases 1 to 4, 6, 7 outputs and the case-5 128-bit truncation agree verbatim with S-02. |
| Federal Reserve "Holidays Observed - K.8" (federalreserve.gov/aboutthefed/k8.htm) | 2026, 2027, 2028 columns agree with S-04, S-05, S-06. Footnote \*: Banks open, Board closed on Jul 3 2026, Jun 18 2027, Dec 24 2027, Dec 31 2027, Nov 10 2028. Footnote \*\*: closed Jul 5 2027. Dated note: the New Year footnote corrected from Dec 31 2028 to Dec 31 2027. |
| IANA tzdb via `zoneinfo` | Every S-12 to S-16 row agrees (US rule: second Sunday of March and first Sunday of November at 02:00 local). |

## Writer against blind: every figure agrees

Every expected figure and pass/fail outcome in the writer's `S-nn.md` files equals the blind
working, and both equal my independent recomputation, row by row: S-01 (6 digests), S-02 (7 HMACs),
S-03 (9 strings), S-04 (27 dates, count 251), S-05 (21 dates, count 252), S-06 (19 dates, 2028 count
251), S-07 (5 rows), S-08 (13 rows), S-09 (13 rows), S-10 (9 calendars plus control), S-12 to S-16 (all
rows), S-17 (I0-I7), S-18 (D0-D2, M1-M6), S-19 (T0-T8), S-20 (F1-F11), S-21 (C0-C4). **No expected
figure changes.** The differences between the two parties were in what is pinned and on what
authority, and in the shape of some test data. Those are settled below.

## Per-scenario status

### S-01 SHA-256: corrected (provenance and Unicode input), figures unchanged
- **Correction 1 (provenance).** The writer labelled A, C, D as "FIPS 180-4 example messages, quoted,
  not fetched". A and C are confirmed against NIST `SHA256.pdf`. D (one million `a`) is not in NIST's
  FIPS 180-4 example files; it is the FIPS 180-2 Appendix B.3 vector, also RFC 6234 TEST3. The blind
  reviewer is right; the figure is right. B is a widely published value, not a FIPS example-file
  message. E and F have reference-implementation authority only (three separate Python runs).
- **Correction 2 (test data).** The blind reviewer noted F's normalization form was unstated. I
  checked the bytes on disk: the inputs file holds precomposed U+00E9, U+00F6 and U+2713, which give
  the pinned digest. A decomposed form gives `ec3902a2...c372`, a different digest. The inputs now list
  the 13 code points and the 17 UTF-8 bytes and require `\u` escapes in test source. E also gets its
  escape.
- Ambiguity classification: normalization is **(a) settled** once the code points are stated, because
  C1 says "UTF-8 for strings" and does not normalize.

### S-02 HMAC-SHA-256: agrees
Cases 1-4, 6, 7 and the case-5 prefix were re-read from the RFC. Case 7's data text is 152 bytes, and
its HMAC equals the published value, which confirms the text. The full case-5 value is kept as a pin
but labelled a reference-implementation figure; the RFC prefix is the standard check. Key and data
shapes match the RFC: cases 3 and 4 are `Uint8Array` only, because their bytes are not valid UTF-8
text. The writer's other cases use the string-and-bytes pair.

### S-03 stableStringify: reading stated
The outputs agree. Two points are **(b) readings stated as design choices**, both taken by both
parties: array order is kept, and whitespace inside a string value is kept. They are now written into
`S-03.md` as readings, together with the unpinned cases (array `undefined`, `NaN`, `-0`, non-ASCII key
order).

### S-04, S-05, S-06 Federal Reserve closures: agree
All match the Fed table and footnotes. The Saturday-holiday Fridays (Jul 3 2026, Jun 18 2027,
Dec 24 2027, Dec 31 2027, Nov 10 2028) are banking days. The Board-only closures are not bank
closures. **(a) settled** by C1 ("closes nothing extra (the Friday before stays a banking day)") and
the Fed footnote \*.

The S-06 rows for 2021-2023 rest on C1's "any year" rule, **(a)**. The Fed page now online covers
2026-2030, so those rows have no fetched table behind them. They match the historical closures of
Dec 26 2022 and Jan 2 2023, and the open Dec 31 2021, as I know them. I did not fetch a source for
that history.

### S-07 Autopay example: reading stated
Rows 1-3 and 5 are **(a)**, settled by 03 "Autopay" and its worked example. Row 4 (`addBankingDays`)
is a **(b) reading**. C1 lists both functions with one meaning available, "the n-th US banking day
after". This slice takes `addBankingDays(d, n) === endOfNthBankingDayAfter(d, n)` for whole n >= 1.
`S-07.md` item 4 now says so; n <= 0 is not pinned. The coordinator may wish to record this as a
design decision, because S4 will consume it.

### S-08 banking-day additions: reading stated
The figures agree. The `addBankingDays` repeat now points to the S-07 reading. That counting starts
strictly after a weekend start (rows c, d) is **(a)**: "after the scheduled date".

### S-09 year boundaries: agrees
All 13 rows agree.

### S-10 directory closures: agrees
- That `closuresRemoved` re-opens a computed closure, including an observed Monday (row 4), is
  **(a)**: 02 "only adds or corrects closures" and C1 "added and corrected closures".
- Row 5 (a Saturday removed stays closed) is **(a)**: C1 "applied on top; weekends are never banking
  days" puts the weekend rule after the lists, without exception.
- Row 9 proves removal alongside additions, not additions alone. The blind reviewer's note is right,
  and rows 2, 3 and 7 carry the additions.

### S-11 calendar version: pin removed
- **Pin removed: V5 against V1.** The writer pinned V1 to V6 as "pairwise different" and its
  invariant said "any change to either list changes the version". The blind reviewer flagged V5 against
  V1 as unsettled, and I agree.
  - V5 removes a date that is not a closure, so it behaves exactly like V1.
  - C1's "a digest of the closures" can mean the supplied lists or the effective closures. Both
    satisfy "the version changes when the closures change", and both are replay-safe.
  - Nothing in the handoff or the specs chooses between them, so this is **(c)**: removed.
  - Every other inequality holds under both readings and stays pinned. The sensitivity invariant now
    reads "any change to the effective closures".
  - The blind reviewer's preferred reading (lists, so V5 differs from V1) is defensible. If the
    coordinator rules for it, the pin can return as a stated reading.
- **Reading stated:** `version` is a string (C1 gives no type). This is **(b)**.

### S-12, S-13 civilDate around DST: agree
Every row agrees with `zoneinfo`.

### S-14 instantAt spring-forward: corrected (wording only)
The writer's check said rows 3 and 4 are "one minute apart in wall-clock terms". They are 61
wall-clock minutes apart (minuteOfDay 119 to 180) and one real minute apart. The figures are
unchanged. Comparing results as instants rather than as text is **(b)**, already stated in the inputs:
C1 does not fix milliseconds.

### S-15 instantAt fall-back: agrees
The ambiguous minutes 60-119 are rightly unpinned.

### S-16 other zones and isValidZone: agrees
`UTC`, an IANA link name, is true; empty, `New York` and `Not/AZone` are false, without throwing. That
is **(a)**: C1 together with "Results, not throws". Case variants and `US/Eastern` are rightly
unpinned.

### S-17 import rule: agrees
The fixture shapes match the Conventions. The base `devDependencies` versions match the Toolchain
bullet (TS 5.8, Jest 29, better-sqlite3 11.10.0).

### S-18 dependencies and ML names: pin removed and readings stated
- **Pin removed: D3** (`peerDependencies` → pass). The check's rule names `dependencies` entries,
  but the Toolchain bullet says "No runtime dependency in `package.json`", and a peer dependency is a
  run-time requirement placed on the consumer. Pinning "pass" would forbid the stricter check that
  convention arguably wants, and nothing settles it. That makes it **(c)**: the fixture and its
  outcome are removed, and the ID is kept as a tombstone.
- D2 (`"dependencies": {}` → pass) is **(a)**, settled by the word "entry".
- M1-M4 are **(a)** by category. 04 names the TensorFlow family, and 00 principle 2 rules out
  language-model clients "in the cloud". The handoff gives no list, so the basis is now written out.
- **Reading stated:** "anywhere" means every manifest dependency section and every import or
  `require` specifier in source files anywhere in the repository. A literal text search would flag the
  check's own deny-list and these fixtures, and would fail the S1 ship criterion. This is **(b)**.
- **Test-data finding: M5 is confounded.** `openai` imported in `src/testing/` without a
  dev-dependency entry also breaks the likely reading of the S-17 import rule. M5's failure therefore
  does not prove the source scan exists. The outcome (fail) is right, and I did not add a fixture. My
  recommendation is in the last section.

### S-19 ambient time and randomness: agrees
T8 (inside a function) is **(a)**: the rule has no top-level qualifier. T7 (`Date.parse`) is not a
listed form, so it passes, which is **(a)**. The exempt Clock path is unnamed and correctly unused.

### S-20 test-kit fence, index exports, store construction: corrected (test data)
- **Correction (fixture shape).** F3 was `src/engine/__tests__/x.test.ts`, which matches both
  test-file patterns. A check that knew only `*.test.ts` would still pass both F3 and F4, so the
  `**/__tests__/**` pattern was never isolated. F3 is now `src/engine/__tests__/x.ts`, which matches
  only `**/__tests__/**`. The outcome stays pass, by the handoff's definition "test files are
  `**/__tests__/**` and `*.test.ts`". Its relative path `../../testing/fake` still resolves to
  `src/testing/fake`. Neither the writer nor the blind reviewer raised this.
- F7 is a confounded fail (export rule plus fence). The writer's note says so, and it is acceptable
  because F6 isolates the export rule by name.

### S-21 clean trees, combinations, scope: corrected (working) and pin removed
- **Pin removed: "both violations are expected to be reported" (C2).** This was a soft pin that
  contradicted the file's own "exit status only". Reporting every violation is a design choice, not a
  contract, so it is **(c)**: removed.
- **Correction (C4 working, and "What it pins" in the inputs).** "Every rule in the handoff is scoped
  to `src/`" is wrong. The ML rule reaches "anywhere", and the testing fence reaches "any non-test
  file outside it", which includes `scripts/`. C4 passes because its file holds neither an ML name nor
  a `src/testing/` import. The outcome is unchanged.

## Consolidated table: expected results that changed

No expected figure (digest, date, instant, count) changed. These pinned outcomes changed:

| Scenario | Item | Before (writer) | After (authoritative) |
| --- | --- | --- | --- |
| S-11 | V5 vs V1 (and V1b) | different | not pinned |
| S-11 | sensitivity invariant | any change to either list changes the version | any change to the effective closures changes the version |
| S-18 | D3 (`peerDependencies`) | pass | removed, not pinned |
| S-20 | F3 fixture path | `src/engine/__tests__/x.test.ts` → pass | `src/engine/__tests__/x.ts` → pass |
| S-21 | C2 reporting | both violations "expected to be reported" | exit status only; reporting not pinned |

All other pinned results are those in the writer's `S-nn.md` files as now edited.

## Edits made to the writer's files

| File | Edit |
| --- | --- |
| `S-01.inputs.md` | "What it pins": provenance of A/C (NIST `SHA256.pdf`), D (FIPS 180-2 B.3 / RFC 6234 TEST3, not a FIPS 180-4 example file) and B. Rows E and F: exact code points, `\u` escapes, F's 17 bytes. |
| `S-01.md` | "Source and provenance" rewritten as above; NFC dependency of F stated. |
| `S-02.md` | Review note appended to Provenance (re-read against the RFC; case-5 full value labelled reference-implementation). |
| `S-03.md` | New section "Readings stated" (array order, whitespace in strings, unpinned cases). |
| `S-07.md` | Item 4: `addBankingDays` reading stated as this slice's design choice. |
| `S-08.md` | `addBankingDays` line points to the S-07 reading. |
| `S-11.md` | Pairwise-difference outcome narrowed (V5 vs V1 removed, with reason); `version` type reading; "Not pinned" extended; sensitivity invariant corrected. |
| `S-14.md` | Rows 3/4 check wording: 61 wall-clock minutes, 1 real minute. |
| `S-18.inputs.md` | D3 row replaced by a removal tombstone. |
| `S-18.md` | D3 row marked not pinned; new section "Basis of each outcome" (D2, M1-M4 category basis, "anywhere" reading, M5 confound). |
| `S-20.inputs.md` | F3 path changed to `src/engine/__tests__/x.ts`. |
| `S-20.md` | F3 row and the test-file-pattern invariant updated. |
| `S-21.inputs.md` | "What it pins": scope wording corrected. |
| `S-21.md` | C2 reporting pin removed; C4 working corrected. |

`INDEX.md` is outside this dispatch's write scope. For the coordinator:
- the S-01 row reads "FIPS 180-4 example messages (abc, 448-bit, million a)", but million-a is FIPS
  180-2 B.3 / RFC 6234;
- the provenance paragraph's "quoted, not fetched (NIST was unreachable)" is superseded, since A and C
  are now fetched and confirmed;
- the S-21 row's "rules scoped to `src/`" is inaccurate, as corrected above;
- the S-18 row should note D3 removed.

## Notes for the coordinator (not scenario changes)

1. **Recommended extra fixture (S-18), not added.** `scripts/tool.mjs` = `import OpenAI from 'openai';`
   should give **fail**. It isolates the "anywhere" source scan, because the import rule does not reach
   `scripts/`. This is governed by "anywhere" (a), but it would be a new pin, so it is left for the
   coordinator to add.
2. **Optional strengthening (S-01), not added.** The handoff asks for "FIPS 180-4 example messages".
   NIST `SHA2_Additional.pdf` supplies more, including padding-boundary cases, all confirmed with
   `hashlib`:
   - 55 zero bytes `02779466cdec163811d078815c633f21901413081449002f24aa3e80f0b88ef7`;
   - 56 zero bytes `d4817aa5497628e7c77e6b606107042bbba3130888c5f47a375e6179be789fbb`;
   - 64 zero bytes `f5a5fd42d16a20302798ef6ed309979b43003d2320d9f0e8ea9831a92759fb4b`;
   - 1,000,000 zero bytes `d29751f2649b32ff572b5e0a9f541ea660a50f94ff0beedfb0b692b924cc8025`.

   A 4-byte UTF-8 case (a surrogate pair in a JS string, e.g. U+1F600, bytes `f09f9880`) would catch
   a CESU-8 encoding bug that E and F cannot.
3. **Build consequence of the import rule, not a scenario issue.** The rule has no test-file
   exemption. S1's own tests under `src/core/__tests__/` may therefore use only relative imports;
   Jest globals stay ambient.
4. **Fixture trees and Jest.** S-20 F3/F4 and S-21 C0 contain `__tests__/` and `*.test.ts` paths. If
   fixture trees sit on disk under `scripts/__tests__/`, Jest's default `testMatch` will collect them as
   suites. Build them in a temporary directory at test time, or exclude them from `testMatch`. S-21 C1's
   empty directory must also be created at test time, because git does not keep empty directories.
5. **tzdb dependency.** S-12 to S-16 rest on the US DST rule in the runtime's tz data. A future change
   to US DST law would change them; that is acceptable for 2026 instants.
6. Before a later slice compares stored instants as text, it should rule on the instant text form
   (milliseconds or not). C1's "instants are ISO 8601 UTC strings with `Z`" does not fix it.

## Questions only the product owner could settle

None. The two open readings, the calendar-version digest basis (S-11 V5) and `addBankingDays`
semantics, are design gaps the coordinator can rule on under the mandate. Until then, the scenarios
leave V5 against V1 unpinned and state the `addBankingDays` reading.
