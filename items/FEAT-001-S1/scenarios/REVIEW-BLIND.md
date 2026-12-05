# FEAT-001-S1 scenarios: blind review (first dispatch)

Reviewer role: scenario-reviewer, blind. Commit read: 70e2e0d, branch `item/FEAT-001-S1`.

Read: `CLAUDE.md`; `items/FEAT-001-S1/scenarios/S-01.inputs.md` to `S-21.inputs.md`; `INDEX.md` (only
for the list of IDs; its provenance paragraph was seen in passing); `items/FEAT-001/design/08_HANDOFF.md`
"Conventions", "C1. Core values and ports" and slice "S1"; spec passages 02 "Biller directory",
03 "The reminder-hold rule" and "Autopay", 03 "Home time zone", 04 "The no-AI commitment, enforced",
05 SYNC-04, 00-Overview "Design principles"; `decisions/IN-FORCE.md`.

Not read: any `S-nn.md` expected file, anything under `src/` or `scripts/`, and any BillTap
email-payments code or tests (D-003).

Independent calculators: Python 3 standard library only (`hashlib`, `hmac`, `datetime`,
`zoneinfo` with the system tzdb). The banking-calendar calculator was written for this review from
the C1 rules (11 fixed holiday rules; Sunday closes Monday; Saturday closes nothing; weekends never
banking; added closures close, removed closures re-open) and was cross-checked against the Federal
Reserve's published table. It is not the code under test.

## External sources consulted

| Source | What it gave |
| --- | --- |
| Federal Reserve Board, "Holidays Observed - K.8", federalreserve.gov/aboutthefed/k8.htm (fetched 2026-12-05) | The 2026-2030 table; the rule "Saturday holidays: Federal Reserve Banks and Branches remain open the preceding Friday, but the Board of Governors is closed"; "Sunday holidays: all Federal Reserve offices are closed the following Monday"; footnote \* (Saturday): Banks open, Board closed on Jul 3 2026, Jun 18 2027, Dec 24 2027, Dec 31 2027, Nov 10 2028; footnote \*\* (Sunday): closed Jul 5 2027 and Nov 12 2029. A dated note says the New Year's footnote was corrected from "December 31, 2028" to "December 31, 2027". |
| St. Louis Fed, past/legal holiday schedule page | Same two observance sentences, worded "For any holidays falling on a Saturday, Federal Reserve banks and branches will be open the preceding Friday ..." |
| RFC 4231 section 4 (rfc-editor.org/rfc/rfc4231.txt, fetched) | Keys, data and HMAC-SHA-256 outputs for test cases 1 to 7; case 5 "truncation of output to 128 bits". |
| NIST CSRC example values, `SHA256.pdf` (fetched) | One-block "abc" and two-block 448-bit digests. |
| NIST CSRC `SHA2_Additional.pdf` (fetched) | Lists 1,000,000 bytes of **zeros**, not of `a`; the million-`a` vector is not in the current NIST example files. |
| di-mgt.com.au "Test vectors for SHA-1, SHA-2 and SHA-3" (fetched) | `abc`, empty string, 448-bit and one million `a` digests (that page cites NIST; the million-`a` value is the FIPS 180-2 Appendix B.3 / RFC 6234 TEST3 vector). |
| IANA tzdb via Python `zoneinfo` | America/New_York and America/Los_Angeles offsets on each queried instant. US rule (tzdb `Rule US 2007 max`): DST starts Mar Sun>=8 at 2:00, ends Nov Sun>=1 at 2:00 wall time. |

The 2021-2023 closures in S-06 are not in the Fed page now online (it covers 2026-2030; the
St. Louis "past schedule" page also only shows 2026-2027). Those figures rest on the published rule
applied to the computed weekdays; I found no published Fed table for those years to compare against.

## Weekday anchors used throughout (Doomsday method, century 2000 anchor = Tuesday)

Doomsday(y) = Tue + (q + r + floor(r/4)) mod 7, with y-2000 = 12q + r.

| Year | q, r, r/4 | Sum mod 7 | Doomsday | Checks |
| --- | --- | --- | --- | --- |
| 2021 | 1, 9, 2 | 12 → 5 | Sunday | Dec 12 Sun → Dec 31 (+19) Fri |
| 2022 | 1, 10, 2 | 13 → 6 | Monday | Jan 3 Mon → Jan 1 Sat; Dec 12 Mon → Dec 25 Sun, Dec 26 Mon, Dec 27 Tue |
| 2023 | 1, 11, 2 | 14 → 0 | Tuesday | Jan 3 Tue → Jan 1 Sun, Jan 2 Mon; Jan 16 Mon |
| 2026 | 2, 2, 0 | 4 | Saturday | Jan 3 Sat → Jan 1 Thu; Feb 28 Sat → Mar 1 Sun; Jul 4 Sat; Oct 10 Sat → Oct 1 Thu; Nov 7 Sat → Nov 1 Sun; Dec 12 Sat → Dec 25 Fri |
| 2027 | 2, 3, 0 | 5 | Sunday | Jan 3 Sun → Jan 1 Fri; Jun 6 Sun → Jun 19 Sat; Jul 4 Sun; Dec 12 Sun → Dec 25 Sat |
| 2028 (leap) | 2, 4, 1 | 7 → 0 | Tuesday | Jan 4 Tue → Jan 1 Sat; Nov 7 Tue → Nov 11 Sat; Dec 12 Tue → Dec 25 Mon |

All weekday names below follow from these anchors and agree with Python `date.weekday()`.

---

## S-01 SHA-256 vectors

Rule: C1 `sha256Hex(data: Uint8Array | string)`, "UTF-8 for strings"; output 64 lowercase hex.

| Case | Bytes | Expected digest | Source of the figure |
| --- | --- | --- | --- |
| A, A' | 61 62 63 (3 bytes) | `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad` | NIST SHA256.pdf "One Block Message Sample": BA7816BF 8F01CFEA 414140DE 5DAE2223 B00361A3 96177A9C B410FF61 F20015AD (lowercased); hashlib agrees |
| B, B' | none (0 bytes) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | di-mgt test-vector page; hashlib agrees. Not a FIPS 180-4 / NIST example message (see note) |
| C | the 56-character string (counted: 56 bytes, 448 bits) | `248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1` | NIST SHA256.pdf "Two Block Message Sample"; hashlib agrees |
| D (string and Uint8Array) | 1,000,000 × 0x61 | `cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0` | FIPS 180-2 Appendix B.3 vector as quoted by di-mgt; hashlib agrees |
| E, E' | C3 A9 | `4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c` | hashlib only (no published standard value) |
| F | `68 c3a9 6c 6c 6f 20 77 c3b6 72 6c 64 20 e29c93` (13 code points, 17 bytes) | `c2a59c71097b678dc5af2eb1f98ddc575b63948b0fa6740071a945673aaada4d` | hashlib only |

Outcomes: A = A', B = B', D(string) = D(bytes), E = E' (string `é` encodes to exactly C3 A9).

Notes:
- Byte count for F: h(1) é(2) l(1) l(1) o(1) space(1) w(1) ö(2) r(1) l(1) d(1) space(1) ✓(3) = 17.
- **Ambiguity (F, also E):** the inputs give `é` for E as U+00E9 explicitly, but F does not say which
  Unicode normalization form its `é` and `ö` take. I took precomposed (NFC: U+00E9, U+00F6) and ✓ as
  U+2713. A decomposed source file (e + U+0301) would give different bytes and a different digest; the
  test source should state the code points, e.g. with `é`, `ö`, `✓` escapes.
- **Provenance label:** the INDEX calls the million-`a` message a "FIPS 180-4 example". The current NIST
  example files (SHA256.pdf, SHA2_Additional.pdf) do not contain it; SHA2_Additional has one million
  **zero** bytes (`d29751f2...24cc8025`). The million-`a` value is the FIPS 180-2 Appendix B.3 vector,
  also in RFC 6234's test suite. The figure is right; the citation should say where it is published.
  The empty-message digest is likewise not a FIPS example; it is a widely published value.
- Non-standard cases E and F have no external source; their only authority is an independent
  reference implementation (here, hashlib). That is acceptable for a UTF-8 encoding check, but should be
  labelled as such.

## S-02 HMAC-SHA-256, RFC 4231 cases 1-7

Byte lengths checked: key 1 = 20, data 1 = 8; key 2 = 4, data 2 = 28; key 3 = 20, data 3 = 50; key 4 =
25, data 4 = 50; key 5 = 20, data 5 = 20; key 6 = 131, data 6 = 54; key 7 = 131, data 7 = 152. All
agree with the RFC's hex.

| Case | RFC 4231 HMAC-SHA-256 (verbatim, fetched) | hashlib/hmac |
| --- | --- | --- |
| 1 | `b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7` | same |
| 2 | `5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843` | same |
| 3 | `773ea91e36800e46854db8ebd09181a72959098b3ef8c122d9635514ced565fe` | same |
| 4 | `82558a389a443c0ea4cc819899f2083a85f0faa3e578f8077a2e3ff46729665b` | same |
| 5 | `a3b6167473100ee06e0c796c2955552b` (128-bit truncation, as published) | full: `a3b6167473100ee06e0c796c2955552bfa6f7c0a6a8aef8b93f860aab0cd20c5`; first 32 hex chars equal the RFC value |
| 6 | `60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54` | same |
| 7 | `9b09ffa71b942fcb27635fbcd5b0e944bfdc63644f0713938a7f51535c3a35e2` | same |

String and `Uint8Array` forms of cases 1, 2, 5, 6, 7 must give identical results (all-ASCII data, UTF-8
= ASCII). Case 5's full 64-hex value has no published source; only its 32-character prefix does. The
test should treat the prefix as the standard check and the full value as reference-implementation
only. Nothing ambiguous.

## S-03 stableStringify

Rule: C1 "sorted keys, no whitespace, `undefined` omitted"; otherwise JSON.

| # | Expected string |
| --- | --- |
| 1 | `{"a":2,"b":1}` |
| 2 | `{"a":1,"b":{"c":3,"d":4}}` (sorting applies at every depth) |
| 3 | `{"a":"x","z":[3,1,2]}` |
| 4 | `{"a":1,"c":3}` |
| 5 | `{}` |
| 6 | `{}` |
| 7 | both `{"a":2,"b":1}`; equal |
| 8 | `{"f":false,"n":0,"s":"a b","t":true,"z":null}` (sorted f < n < s < t < z) |
| 9 | `{"a":{"x":{"p":2,"q":1},"y":1}}` |

Readings taken (C1 does not settle these):
- **Arrays keep their order** (#3). "Sorted keys" sorts object keys only; sorting array elements would
  change meaning. I took JSON array semantics.
- **"No whitespace" means no structural whitespace**; the space inside the string value `"a b"` (#8)
  stays. A literal reading that strips all whitespace would be wrong for data.
- `undefined` as an **array element** (JSON writes `null`), `NaN`, `-0`, non-ASCII keys and key ordering
  by UTF-16 code unit vs code point are not stated by C1 and are not queried here. Fine to leave
  unpinned, but they matter for digests later.

## S-04 Federal Reserve closures 2026

Holiday rules for 2026 (weekdays from the anchors):
New Year Jan 1 Thu; MLK = 3rd Monday Jan (Jan 5, 12, **19**); Washington = 3rd Monday Feb (Feb 1 is Sun →
Feb 2, 9, **16**); Memorial = last Monday May (May 31 is Sun → **May 25**); Juneteenth Jun 19 Fri;
Independence Jul 4 **Sat**; Labor = 1st Monday Sep (**Sep 7**); Columbus = 2nd Monday Oct (Oct 1 Thu →
Oct 5, **12**); Veterans Nov 11 Wed; Thanksgiving = 4th Thursday Nov (Nov 1 Sun → 5, 12, 19, **26**);
Christmas Dec 25 Fri. All eleven agree with the Fed's 2026 column. Jul 4 carries the Fed's \*
footnote: Banks open Friday Jul 3 2026.

Closures (weekday holidays, plus Monday after a Sunday holiday): 10 dates, all of the above except Jul 4
(Saturday, nothing extra). No 2025 Sunday holiday spills into 2026 (Dec 25 2025 is Thu).

| Query | Weekday | isBankingDay | Why |
| --- | --- | --- | --- |
| 2026-01-01 | Thu | false | New Year |
| 2026-01-19 | Mon | false | MLK |
| 2026-02-16 | Mon | false | Washington |
| 2026-05-25 | Mon | false | Memorial |
| 2026-06-19 | Fri | false | Juneteenth |
| 2026-07-04 | Sat | false | weekend (holiday on Saturday) |
| 2026-09-07 | Mon | false | Labor |
| 2026-10-12 | Mon | false | Columbus |
| 2026-11-11 | Wed | false | Veterans |
| 2026-11-26 | Thu | false | Thanksgiving |
| 2026-12-25 | Fri | false | Christmas |
| 2025-12-31 | Wed | true | |
| 2026-01-02 | Fri | true | |
| 2026-01-16 | Fri | true | |
| 2026-01-20 | Tue | true | |
| 2026-07-03 | Fri | **true** | Saturday holiday closes nothing extra (Fed footnote: Banks open Jul 3 2026) |
| 2026-07-06 | Mon | true | no Monday shift for a Saturday holiday |
| 2026-11-10 | Tue | true | |
| 2026-11-12 | Thu | true | |
| 2026-11-27 | Fri | true | day after Thanksgiving is not a Fed holiday |
| 2026-12-24 | Thu | true | |
| 2026-12-28 | Mon | true | Christmas is Friday, no shift |
| 2026-06-20, 06-21, 07-05, 11-28, 11-29 | Sat, Sun, Sun, Sat, Sun | false | weekends |

Count: 2026 starts Thursday, 365 days = 52 weeks + 1 day (Thu, a weekday) → 52×5 + 1 = 261 weekdays;
minus 10 weekday closures = **251** banking days. Calculator agrees.

Trap worth naming in the test: the US federal government (OPM) observes Friday Jul 3 2026 as the
holiday; the Federal Reserve Banks do not. C1 and the Fed table both say Jul 3 is a banking day.

## S-05 Federal Reserve closures 2027

Rules: New Year Jan 1 Fri; MLK Jan 18 Mon (Jan 4, 11, 18); Washington Feb 15 Mon (Feb 1 Mon → 1, 8, 15);
Memorial May 31 Mon (May 31 is Mon); Juneteenth Jun 19 **Sat**; Independence Jul 4 **Sun**; Labor Sep 6
Mon; Columbus Oct 11 Mon (Oct 1 Fri → 4, 11); Veterans Nov 11 Thu; Thanksgiving Nov 25 Thu (Nov 1 Mon →
Thursdays 4, 11, 18, 25); Christmas Dec 25 **Sat**. All agree with the Fed's 2027 column, footnotes
\* on Jun 19 and Dec 25 (Banks open Jun 18 and Dec 24) and \*\* on Jul 4 (closed Jul 5).

Closures: Jan 1, Jan 18, Feb 15, May 31, **Jul 5** (Monday after Sunday Jul 4), Sep 6, Oct 11, Nov 11,
Nov 25 = 9.

| Query | Weekday | isBankingDay |
| --- | --- | --- |
| 2027-01-01 | Fri | false |
| 2027-01-18 | Mon | false |
| 2027-02-15 | Mon | false |
| 2027-05-31 | Mon | false |
| 2027-06-19 | Sat | false (weekend) |
| 2027-07-04 | Sun | false (weekend) |
| 2027-09-06 | Mon | false |
| 2027-10-11 | Mon | false |
| 2027-11-11 | Thu | false |
| 2027-11-25 | Thu | false |
| 2027-12-25 | Sat | false (weekend) |
| 2027-06-18 | Fri | **true** (Saturday Juneteenth; Fed footnote) |
| 2027-06-21 | Mon | true (no shift for Saturday) |
| 2027-07-02 | Fri | true |
| 2027-07-03 | Sat | false (weekend) |
| 2027-07-05 | Mon | **false** (observed: Sunday holiday closes Monday) |
| 2027-07-06 | Tue | true |
| 2027-12-24 | Fri | **true** (Saturday Christmas; Fed footnote) |
| 2027-12-27 | Mon | true |
| 2027-11-26 | Fri | true |
| 2027-05-28 | Fri | true |

Count: 2027 starts Friday, 365 days → 52×5 + 1 (Fri) = 261 weekdays; minus 9 = **252**. No Sunday
holiday at end of 2026 spills into 2027 (Dec 25 2026 is Fri); 2028's Jan 1 (Sat) shifts nothing into
2027.

## S-06 Observance at year boundaries; 2028 count

| Query | Weekday | isBankingDay | Working |
| --- | --- | --- | --- |
| 2021-12-31 | Fri | true | Jan 1 2022 is Saturday; Saturday holiday closes nothing extra, so the Friday before (in the previous year) stays open |
| 2022-01-01 | Sat | false | weekend |
| 2022-12-25 | Sun | false | weekend |
| 2022-12-26 | Mon | false | Christmas on Sunday closes the following Monday |
| 2022-12-27 | Tue | true | |
| 2023-01-01 | Sun | false | weekend |
| 2023-01-02 | Mon | false | New Year on Sunday closes Monday |
| 2023-01-03 | Tue | true | |
| 2023-01-16 | Mon | false | MLK = 3rd Monday Jan 2023 (Jan 2, 9, 16) |
| 2027-12-30 | Thu | true | |
| 2027-12-31 | Fri | **true** | Jan 1 2028 is Saturday; Fed footnote names Dec 31 2027 as Banks open (with the page's own dated correction from "2028" to "2027") |
| 2028-01-01 | Sat | false | weekend |
| 2028-01-02 | Sun | false | weekend (input correctly says Sunday) |
| 2028-01-03 | Mon | true | Saturday holiday shifts nothing to Monday |
| 2028-01-17 | Mon | false | MLK (Jan 3, 10, 17); matches Fed 2028 column |
| 2028-11-10 | Fri | **true** | Veterans Day Sat Nov 11 2028; Fed footnote: Banks open Nov 10 2028 |
| 2028-11-11 | Sat | false | weekend |
| 2028-11-13 | Mon | true | |
| 2028-12-25 | Mon | false | Christmas |

2028 holidays (agree with the Fed 2028 column): Jan 1 Sat, Jan 17, Feb 21 (Feb 1 Tue → Mondays 7, 14,
21), May 29 (May 31 Wed → last Monday 29), Jun 19 Mon, Jul 4 Tue, Sep 4, Oct 9, Nov 11 Sat, Nov 23
(Nov 1 Wed → Thursdays 2, 9, 16, 23), Dec 25 Mon. Weekday closures: Jan 17, Feb 21, May 29, Jun 19,
Jul 4, Sep 4, Oct 9, Nov 23, Dec 25 = 9. Leap year from Saturday: 366 = 52 weeks + 2 days (Sat, Sun) →
260 weekdays; 260 - 9 = **251**. No Dec 2027 Sunday holiday spills into 2028; Jan 1 2029 is a Monday
(stays in 2029).

Note: the 2021-2023 rows rest on the rule only; the Fed page online now covers 2026-2030 (see sources).
Note also Juneteenth was first a Fed holiday from 2021; the "any year" rule applied before 2021 would
diverge from history, but no pre-2021 date is queried.

## S-07 The 03 Autopay example

Reading: `endOfNthBankingDayAfter(d, n)` = the n-th banking day strictly after d (the inputs say so;
03 "the third US banking day after the scheduled date S"); "end of" a civil day is that date.

Start Wed 2026-11-25. Thu Nov 26 Thanksgiving, closed. Fri Nov 27 = #1. Sat 28, Sun 29 skipped. Mon Nov
30 = #2. Tue Dec 1 = #3.

| # | Call | Expected |
| --- | --- | --- |
| 1 | endOfNth('2026-11-25', 3) | `2026-12-01` (matches 03's example and the handoff) |
| 2 | endOfNth('2026-11-25', 1) | `2026-11-27` |
| 3 | endOfNth('2026-11-25', 2) | `2026-11-30` |
| 4 | addBankingDays('2026-11-25', 3) | `2026-12-01` (reading below) |
| 5 | isBankingDay 11-26 / 12-01 / 12-02 | false / true / true |

**Ambiguity:** C1 lists `addBankingDays(d, n)` and `endOfNthBankingDayAfter(d, n): CivilDate` without
saying how they differ (C1 gives no return type for `addBankingDays`). I took them as equal for n >= 1
on civil dates. If the implementer gives `addBankingDays` different semantics (e.g. counting the start
day when it is a banking day), rows 4 here and the S-08 repeat would change; the expected file should
state the reading it pins.

## S-08 Banking-day additions (2026, 2027)

| # | start (weekday) | n | Walk | Expected |
| --- | --- | --- | --- | --- |
| a | 2026-10-30 Fri | 1 | Sat 31, Sun Nov 1 skip; Mon Nov 2 #1 | `2026-11-02` |
| b | 2026-10-30 Fri | 2 | ... Tue Nov 3 #2 (Election Day is not a Fed holiday) | `2026-11-03` |
| c | 2026-10-31 Sat | 1 | Sun skip; Mon Nov 2 #1 | `2026-11-02` |
| d | 2026-11-01 Sun | 1 | Mon Nov 2 #1 | `2026-11-02` |
| e | 2026-10-09 Fri | 1 | Sat 10, Sun 11; Mon 12 Columbus closed; Tue 13 #1 | `2026-10-13` |
| f | 2026-11-10 Tue | 1 | Wed 11 Veterans closed; Thu 12 #1 | `2026-11-12` |
| g | 2026-11-10 Tue | 2 | Fri 13 #2 | `2026-11-13` |
| h | 2026-07-02 Thu | 1 | Fri Jul 3 open (Saturday holiday) #1 | `2026-07-03` |
| i | 2026-07-02 Thu | 2 | Sat 4, Sun 5; Mon Jul 6 #2 | `2026-07-06` |
| j | 2027-07-02 Fri | 1 | Sat 3, Sun 4; Mon 5 observed closed; Tue 6 #1 | `2027-07-06` |
| k | 2027-07-02 Fri | 2 | Wed 7 #2 | `2027-07-07` |
| l | 2027-06-17 Thu | 1 | Fri Jun 18 open (Saturday Juneteenth) #1 | `2027-06-18` |
| m | 2027-06-17 Thu | 2 | Sat 19, Sun 20; Mon 21 #2 | `2027-06-21` |

`addBankingDays` with the same inputs: the same dates, under the S-07 reading. Starting from a weekend
(c, d) counts from the following days; the start date's own status never counts. n = 0 and negative n
are unpinned (correctly flagged in the inputs).

## S-09 Across year boundaries

| # | start | n | Walk | Expected |
| --- | --- | --- | --- | --- |
| a | 2026-12-23 Wed | 1 | Thu Dec 24 #1 (Christmas Eve is not a Fed holiday) | `2026-12-24` |
| b | 2026-12-23 | 2 | Fri 25 closed; Sat 26, Sun 27; Mon 28 #2 | `2026-12-28` |
| c | 2026-12-23 | 3 | Tue 29 #3 | `2026-12-29` |
| d | 2026-12-23 | 5 | Wed 30 #4, Thu 31 #5 | `2026-12-31` |
| e | 2026-12-23 | 7 | Fri Jan 1 2027 closed; Sat 2, Sun 3; Mon 4 #6; Tue 5 #7 | `2027-01-05` |
| f | 2026-12-31 Thu | 1 | Jan 1 closed; weekend; Mon Jan 4 #1 | `2027-01-04` |
| g | 2026-12-31 | 2 | Tue Jan 5 #2 | `2027-01-05` |
| h | 2027-12-23 Thu | 1 | Fri Dec 24 open (Saturday Christmas) #1 | `2027-12-24` |
| i | 2027-12-23 | 2 | Sat 25, Sun 26; Mon 27 #2 (no Monday shift) | `2027-12-27` |
| j | 2027-12-29 Wed | 1 | Thu 30 #1 | `2027-12-30` |
| k | 2027-12-29 | 2 | Fri 31 open (Saturday New Year 2028) #2 | `2027-12-31` |
| l | 2027-12-29 | 3 | Sat Jan 1 2028, Sun 2; Mon Jan 3 #3 | `2028-01-03` |
| m | 2027-12-31 Fri | 1 | Sat 1, Sun 2; Mon Jan 3 #1 | `2028-01-03` |

Implementation hazard the fixture catches: computing only the start year's holidays misses Jan 1 2027
in rows e, f, g.

## S-10 Directory added and removed closures

Reading taken: `closuresAdded` closes a date; `closuresRemoved` re-opens a computed closure ("the
directory file only adds or corrects closures", 02); weekends are never banking days whatever the lists
say (C1). Each calendar is built from its own input only.

| # | Lists | Walk | Expected |
| --- | --- | --- | --- |
| 1 | removed 11-26 | 11-26 Thu now open #1, 11-27 #2, 11-30 #3 | endOfNth = `2026-11-30`; isBankingDay(11-26) = true |
| 2 | added 12-01 | 11-27 #1, 11-30 #2, 12-01 closed, 12-02 #3 | `2026-12-02`; isBankingDay(12-01) = false |
| 3 | added 11-27 | 11-26, 11-27 closed; 11-30 #1, 12-01 #2, 12-02 #3 | `2026-12-02`; isBankingDay(11-27) = false |
| 4 | removed 2027-07-05 | Sat 3, Sun 4; Mon 5 now open #1 | `2027-07-05`; isBankingDay(07-05) = true |
| 5 | removed 11-28 (Sat) | weekend rule wins | isBankingDay(11-28) = false; endOfNth(11-25, 3) = `2026-12-01` (unchanged) |
| 6 | added 11-28 (Sat) | already closed | isBankingDay(11-28) = false; `2026-12-01` (unchanged) |
| 7 | added 12-24 | 12-24 closed, 12-25 closed, weekend, Mon 12-28 #1 | `2026-12-28`; isBankingDay(12-24) = false; isBankingDay(12-23) = true |
| 8 | removed 12-25 | 12-24 #1, 12-25 now open #2 | `2026-12-25`; isBankingDay(12-25) = true |
| 9 | added 12-01, 12-02; removed 11-26 | 11-26 #1, 11-27 #2, 11-30 #3 (the added dates lie after the answer) | `2026-11-30` |
| base, after 1-9 | none | unchanged | endOfNth = `2026-12-01`; isBankingDay(11-26) = false |

Notes:
- Row 5 is the one outcome that depends on precedence: "weekends are never banking days" (C1) is the
  sentence that settles it; I took it as absolute. Row 6 is unaffected either way.
- Row 9: the result is the same whether or not 12-01/12-02 are added; the row proves only that removal
  works alongside additions, not that additions apply. Fine as a combination row; it is not evidence for
  "added" by itself (rows 2, 3 and 7 are).
- A removed date that was never a closure (e.g. a plain weekday) is not queried; it should be a no-op.

## S-11 Calendar version (outcome only)

C1: `version` = "the rule code's version plus a digest of the closures".

Settled under any reasonable reading:
- V1 = V1b (same code, same inputs; deterministic).
- V2 = V2b (equal content, fresh arrays: the digest is over values, not identity).
- V1 ≠ V2, V2 ≠ V3, V1 ≠ V3, V1 ≠ V4, V1 ≠ V6, V2 ≠ V5, V4 ≠ V5, V4 ≠ V6, V2 ≠ V6, V3 ≠ V6 (each pair has a
  different effective closure set and different input lists).

**Not settled: V5 vs V1.** V5 removes `2026-12-24`, which is not a computed closure, so its effective
closure set equals V1's while its input lists differ. "A digest of the closures" can mean the digest of
the directory's supplied lists (then V5 ≠ V1) or of the resulting closure set (then V5 = V1). Both meet
the handoff's test "the calendar version changes when the closures change", and both are replay-safe.
The expected file should either not assert V5 vs V1 or state the reading it chose and why. My reading:
the version digests the directory's supplied lists (C1 places the digest beside "the directory's added
and corrected closures", and the stored version should identify the directory input that produced a
deadline), so V5 ≠ V1, but this is a reading, not a specified contract.

Also unpinned: whether list order or duplicates change the version (e.g. `['2026-12-31','2026-12-24']`
vs the reverse). Not queried; fine.

## S-12 civilDate around spring-forward (America/New_York)

DST start 2026: second Sunday of March. Mar 1 2026 is Sunday, so Mar 8. 02:00 EST = 07:00Z.
EST = UTC-5 before, EDT = UTC-4 from 07:00Z.

| # | at | Offset | Local wall time | civilDate |
| --- | --- | --- | --- | --- |
| 1 | 2026-03-08T04:59:59Z | -5 | Mar 7 23:59:59 EST | `2026-03-07` |
| 2 | 2026-03-08T05:00:00Z | -5 | Mar 8 00:00:00 EST | `2026-03-08` |
| 3 | 2026-03-08T06:59:59Z | -5 | Mar 8 01:59:59 EST | `2026-03-08` |
| 4 | 2026-03-08T07:00:00Z | -4 | Mar 8 03:00:00 EDT | `2026-03-08` |
| 5 | 2026-03-08T12:00:00Z | -4 | Mar 8 08:00:00 EDT | `2026-03-08` |
| 6 | 2026-03-09T03:59:59Z | -4 | Mar 8 23:59:59 EDT | `2026-03-08` |
| 7 | 2026-03-09T04:00:00Z | -4 | Mar 9 00:00:00 EDT | `2026-03-09` |
| 8 | 2026-03-07T12:00:00Z | -5 | Mar 7 07:00:00 EST | `2026-03-07` |

Mar 8 local is 23 hours long: 05:00Z to 04:00Z next day. zoneinfo agrees on every row.

## S-13 civilDate around fall-back

DST end 2026: first Sunday of November = Nov 1 (Nov 1 2026 is Sunday). 02:00 EDT = 06:00Z.

| # | at | Offset | Local | civilDate |
| --- | --- | --- | --- | --- |
| 1 | 2026-11-01T03:59:59Z | -4 | Oct 31 23:59:59 EDT | `2026-10-31` |
| 2 | 2026-11-01T04:00:00Z | -4 | Nov 1 00:00:00 EDT | `2026-11-01` |
| 3 | 2026-11-01T05:59:59Z | -4 | Nov 1 01:59:59 EDT | `2026-11-01` |
| 4 | 2026-11-01T06:00:00Z | -5 | Nov 1 01:00:00 EST | `2026-11-01` |
| 5 | 2026-11-01T12:00:00Z | -5 | Nov 1 07:00:00 EST | `2026-11-01` |
| 6 | 2026-11-02T04:59:59Z | -5 | Nov 1 23:59:59 EST | `2026-11-01` |
| 7 | 2026-11-02T05:00:00Z | -5 | Nov 2 00:00:00 EST | `2026-11-02` |
| 8 | 2026-10-31T16:00:00Z | -4 | Oct 31 12:00:00 EDT | `2026-10-31` |

Nov 1 local is 25 hours: 04:00Z to 05:00Z next day. zoneinfo agrees.

## S-14 instantAt around spring-forward

instant = local wall time − offset (i.e. + 5 h for EST, + 4 h for EDT).

| # | date, minute | Local | Offset | Expected instant |
| --- | --- | --- | --- | --- |
| 1 | 03-07, 720 | 12:00 EST | -5 | `2026-03-07T17:00:00Z` |
| 2 | 03-08, 0 | 00:00 EST | -5 | `2026-03-08T05:00:00Z` |
| 3 | 03-08, 119 | 01:59 EST | -5 | `2026-03-08T06:59:00Z` |
| 4 | 03-08, 180 | 03:00 EDT | -4 | `2026-03-08T07:00:00Z` |
| 5 | 03-08, 720 | 12:00 EDT | -4 | `2026-03-08T16:00:00Z` |
| 6 | 03-08, 1439 | 23:59 EDT | -4 | `2026-03-09T03:59:00Z` |
| 7 | 03-09, 0 | 00:00 EDT | -4 | `2026-03-09T04:00:00Z` |
| 8 | 03-09, 720 | 12:00 EDT | -4 | `2026-03-09T16:00:00Z` |

Rows 3 and 4 are 61 wall-clock minutes but 1 real minute apart, a useful invariant. Minutes 120-179
correctly excluded (nonexistent). Textual form (`.000` milliseconds or not) is unspecified in C1; the
inputs say compare as instants, which I agree with. (C1's convention "instants are ISO 8601 UTC strings
with `Z`" plus "civil dates compared lexically" means a stored-string comparison would care; worth a
ruling before S2 stores instants.)

## S-15 instantAt around fall-back

| # | date, minute | Local | Offset | Expected instant |
| --- | --- | --- | --- | --- |
| 1 | 10-31, 720 | 12:00 EDT | -4 | `2026-10-31T16:00:00Z` |
| 2 | 11-01, 0 | 00:00 EDT | -4 | `2026-11-01T04:00:00Z` |
| 3 | 11-01, 720 | 12:00 EST | -5 | `2026-11-01T17:00:00Z` |
| 4 | 11-01, 1439 | 23:59 EST | -5 | `2026-11-02T04:59:00Z` |
| 5 | 11-02, 0 | 00:00 EST | -5 | `2026-11-02T05:00:00Z` |
| 6 | 11-02, 720 | 12:00 EST | -5 | `2026-11-02T17:00:00Z` |

Noon on fall-back day is 17:00Z, not 16:00Z (the offset changed at 06:00Z, before noon). Minutes 60-119
(ambiguous) correctly excluded; C1 does not say which occurrence `instantAt` returns, so leaving them
unpinned is right.

## S-16 Away from DST edges, two zones, isValidZone

| # | Call | Working | Expected |
| --- | --- | --- | --- |
| 1 | civilDate 2026-01-15T04:59:59Z, NY | EST -5 → Jan 14 23:59:59 | `2026-01-14` |
| 2 | civilDate 2026-01-15T05:00:00Z, NY | Jan 15 00:00 | `2026-01-15` |
| 3 | civilDate 2026-07-15T03:59:59Z, NY | EDT -4 → Jul 14 23:59:59 | `2026-07-14` |
| 4 | civilDate 2026-07-15T04:00:00Z, NY | Jul 15 00:00 | `2026-07-15` |
| 5 | civilDate 2026-10-05T04:30:00Z, NY | EDT -4 → Oct 5 00:30 | `2026-10-05` |
| 6 | civilDate same instant, LA | PDT -7 → Oct 4 21:30 | `2026-10-04` |
| 7 | civilDate 2026-03-08T23:59:59Z, UTC | offset 0 | `2026-03-08` |
| 8 | instantAt 2026-01-15, 720, NY | 12:00 EST + 5 h | `2026-01-15T17:00:00Z` |
| 9 | instantAt 2026-07-15, 720, NY | 12:00 EDT + 4 h | `2026-07-15T16:00:00Z` |
| 10 | instantAt 2026-10-05, 30, NY | 00:30 EDT + 4 h | `2026-10-05T04:30:00Z` |
| 11 | instantAt 2026-10-05, 30, LA | 00:30 PDT + 7 h | `2026-10-05T07:30:00Z` |
| 12 | instantAt 2026-03-08, 720, UTC | | `2026-03-08T12:00:00Z` |
| 13-15 | isValidZone NY, LA, UTC | tzdb names (UTC is a tzdb backward link to Etc/UTC, accepted by Intl) | true, true, true |
| 16-18 | isValidZone `Not/AZone`, `''`, `New York` | not tzdb names | false, false, false |

Rows 5 and 6 reproduce 05 SYNC-04 (12:30 am Eastern = 9:30 pm Pacific the day before). Rows 10 and 5 are
inverses. Oct 5 is well before the Nov 1 change in both zones (both US rule). Unpinned and worth a
note: case variants (`america/new_york`, which `Intl.DateTimeFormat` accepts) and links such as
`US/Eastern`; C1 does not say whether `isValidZone` accepts them.

## S-17 Guard: imports

Rule (Conventions): fail on "a non-relative import in `src/` outside `src/testing/` (Node built-ins and
dev dependencies are allowed in `src/testing/` only)". Relative = specifier beginning `./` or `../`.
Base fixture (package.json with devDependencies only, `src/core/b.ts` with no imports) passes.

| ID | File | Import | Rule met or broken | Outcome |
| --- | --- | --- | --- | --- |
| I0 | src/core/a.ts | `./b` | relative | pass (exit 0) |
| I1 | src/core/a.ts | `lodash` | non-relative outside testing (and not even a dev dependency) | fail |
| I2 | src/core/a.ts | `node:fs` | built-in, but outside testing | fail |
| I3 | src/engine/a.ts | `fs` | bare built-in name, outside testing | fail |
| I4 | src/engine/a.ts | `../core/b` | relative | pass |
| I5 | src/testing/k.ts | `node:fs` | built-in inside testing | pass |
| I6 | src/testing/k.ts | `better-sqlite3` | dev dependency inside testing | pass |
| I7 | src/store/a.ts | line 1 relative, line 2 `node:path` | one non-relative line suffices | fail |

Ambiguity: a non-relative import in `src/testing/` that is neither a built-in nor a dev dependency
(e.g. `lodash` there) is not covered by the sentence's literal scope ("outside `src/testing/`"), but
"allowed in `src/testing/` only" implies only those two kinds are allowed there. Not queried; I would
read it as fail. Also unqueried: `import type`, `export ... from 'x'`, `require('x')` and dynamic
`import('x')` as import forms.

## S-18 Guard: runtime dependencies and ML packages

| ID | Change | Rule | Outcome |
| --- | --- | --- | --- |
| D0 | none | none broken | pass |
| D1 | `dependencies: { left-pad }` | a `dependencies` entry, no ruling | fail |
| D2 | `dependencies: {}` | the key exists but holds no entry | pass (reading below) |
| D3 | `peerDependencies: { typescript }` | not a `dependencies` entry | pass (reading below) |
| M1 | devDependency `openai` | language-model client package | fail |
| M2 | devDependency `@tensorflow/tfjs` | ML framework (04 names TensorFlow Lite) | fail |
| M3 | devDependency `@anthropic-ai/sdk` | language-model client package | fail |
| M4 | devDependency `onnxruntime-node` | ML inference runtime | fail |
| M5 | `src/testing/k.ts` imports `openai` | ML name "anywhere", including the test kit; also not a dev dependency in this fixture | fail |
| M6 | `dependencies: { openai }` | both rules | fail |

Ambiguities:
- **D2:** "any `dependencies` entry" counts entries; an empty object has none. I took pass. A check
  keyed on the presence of the `dependencies` key would fail it; the expected file should say which.
- **D3:** the rule names `dependencies` only. A peer dependency is something a consumer must install
  at run time, which is arguably a "runtime dependency" under the Conventions' first bullet ("No runtime
  dependency in `package.json`"). Literal reading: pass. `optionalDependencies` and
  `bundledDependencies` are not addressed either. Worth a sentence in the expected file or a ruling.
- **"Without a ruling":** the mechanism by which a ruling exempts an entry is not specified; no fixture
  has one, so every entry fails. Fine for these fixtures.
- **M1, M3, M4 rest on the implementer's name list.** The handoff gives no list; 04 names Foundation
  Models, Core ML, ML Kit GenAI and TensorFlow Lite (M2 is the directly grounded case). openai and
  `@anthropic-ai/sdk` fall under 00 principle 2 ("No language models run, on-device or in the cloud");
  onnxruntime is an ML inference framework. I agree all should fail, but the expected file should say
  the outcome depends on the deny-list the design adopts, not on a stated list.
- **"Anywhere" cannot be literal text search:** the check script's own deny-list contains these names,
  and `package-lock.json` lists transitive packages, so a literal "anywhere" would fail a clean checkout
  (contradicting the S1 ship criterion). I read "anywhere" as any manifest dependency section and any
  import specifier in the repository's sources (inside or outside `src/`, including `src/testing/`).

## S-19 Guard: ambient time and randomness

Rule: fail on `Date.now`, `new Date()` without an argument, `Math.random` or `crypto.getRandomValues` in
`src/` outside the `Clock` implementation. None of these fixture paths is a Clock implementation.

| ID | Content | Outcome |
| --- | --- | --- |
| T0 | pure arithmetic | pass |
| T1 | `Date.now()` | fail |
| T2 | `new Date()` | fail |
| T3 | `Math.random()` | fail |
| T4 | `crypto.getRandomValues(...)` | fail |
| T5 | `new Date('2026-01-01T00:00:00Z')` | pass (has an argument) |
| T6 | `new Date(ms)` | pass (has an argument; the `: Date` annotation is a type, not a call) |
| T7 | `Date.parse('...')` | pass (not a listed form; deterministic) |
| T8 | `Date.now()` inside a function body | fail (the rule has no top-level qualifier) |

Notes: the Clock implementation's path is not named in the handoff (C1 defines `Clock` as a port; the
Random port is supplied by BillTap). The exemption must be one named file, not a directory; an
exemption of, say, all of `src/core/` would wrongly pass T3 and T4. Unqueried forms: `new Date` with no
parentheses, `globalThis.crypto.getRandomValues`, `Date['now']`, `crypto.randomUUID`, `performance.now`.
The last two are not in the rule's list.

## S-20 Guard: test-kit fence, public entry, store construction

Base adds `src/testing/fake.ts` and `src/testing/a.ts` (no imports; passes).

| ID | File(s) | Rule | Outcome |
| --- | --- | --- | --- |
| F1 | src/engine/x.ts imports `../testing/fake` | non-test file outside testing imports testing | fail |
| F2 | src/app/x.ts imports `../testing/fake` | same | fail |
| F3 | src/engine/\_\_tests\_\_/x.test.ts | test file (`**/__tests__/**`) | pass |
| F4 | src/engine/x.test.ts | test file (`*.test.ts`) | pass |
| F5 | src/testing/b.ts imports `./a` | inside testing | pass |
| F6 | src/index.ts re-exports `ingestEvidence` | banned export from index | fail |
| F7 | src/index.ts re-exports `fake` from `./testing/fake` | testing symbol exported from index (and index is a non-test file importing testing) | fail |
| F8 | src/index.ts re-exports `createEmailPayments` | allowed export | pass |
| F9 | `new MemoryEmailStore()` in src/app/other.ts | outside openStore.ts | fail |
| F10 | `new SqliteEmailStore()` in src/engine/other.ts | outside openStore.ts | fail |
| F11 | `new MemoryEmailStore()` in src/app/openStore.ts | the permitted file | pass |

Notes: F3 and F4 must not be failed by the S-17 rule either (their imports are relative). The "store
suites" exemption path is unnamed in the handoff; correctly not used. F6 tests a re-export by name; an
`export * from './app/ingest'` would also expose it and is not queried.

## S-21 Guard: clean trees, combinations, scope

| ID | Contents | Outcome |
| --- | --- | --- |
| C0 | relative import in src/core/a.ts; test file in `__tests__` importing `../a` | pass |
| C1 | only `src/core/b.ts` and an empty `src/engine/` | pass |
| C2 | C0 + `Date.now()` in src/engine + `lodash` in src/core | fail (non-zero exit) |
| C3 | C0 + runtime `dependencies` entry + `Date.now()` | fail |
| C4 | C0 + `scripts/tool.mjs` with `node:fs`, `Date.now()`, `Math.random()` | pass: the import and ambient-time rules are scoped to `src/`; the file holds no ML package name, the one rule that reaches "anywhere" |

Exit status alone is pinned; whether the script reports every violation (C2, C3) is not specified and
not pinned. Pinning "reports both" would be a design choice, not a contract.

---

## Summary of findings

All 21 scenarios worked. Every figure that has a published source agrees with it (NIST SHA256.pdf,
RFC 4231, Federal Reserve K.8 table and footnotes). Banking-day counts: 2026 = 251, 2027 = 252,
2028 = 251.

Ambiguous or unsettled inputs (the reading I took is given in each section):
1. **S-11 V5 vs V1**: not settled by C1 ("digest of the closures": input lists vs resulting set). Do not
   pin, or state the reading. Mine: lists, so V5 ≠ V1.
2. **S-07 row 4 and S-08 `addBankingDays`**: C1 does not define how `addBankingDays` differs from
   `endOfNthBankingDayAfter`; I took them as equal for n >= 1.
3. **S-18 D2** (`"dependencies": {}`) and **D3** (`peerDependencies`): literal reading passes both; the
   spirit of "no runtime dependency" could fail D3.
4. **S-18 M1, M3, M4**: outcome depends on a deny-list the handoff does not state; only TensorFlow (M2)
   is named in 04. "Anywhere" cannot mean literal text, or the check fails itself.
5. **S-01 F**: Unicode normalization of `é`/`ö` not stated; NFC assumed. Pin code points in the test.
6. **S-01 provenance**: the million-`a` digest is FIPS 180-2 App. B.3 / RFC 6234, not a current FIPS
   180-4 example file; the empty-string digest is not a FIPS example. E, F and the full case-5 HMAC
   have only reference-implementation authority.
7. **S-03**: array order and whitespace inside strings are readings (JSON semantics), not stated in C1.
8. **S-10 row 5**: relies on "weekends are never banking days" winning over a removal; I took it as
   absolute.
9. **S-06 2021-2023**: rule-derived; no published Fed table for those years was reachable.
10. **S-17**: non-built-in, non-dev-dependency imports inside `src/testing/` are not covered; unqueried.
