# QUESTIONS: round p2 (gap G1)

For the designer. Round p2 covers `in/GAPS.md` only; `in/SOURCE.md` was read as context and produced no missions of
its own this round.

## The gap, sorted

- **Observed / asked.** G1: for every case row C18-1a to C18-10g of `DESIGN.md` (Contracts, "Cases"), what the engine
  at `f91b06bc17197723cd85dcfa5470a7666c38262e`, unchanged, returns for the row's input, field by field, for every
  field the row's observation names; every order or variant separately; and, where an input cannot be built (a
  function the plan adds, or an underspecified input), what is missing.
- **Requirement behind it.** None new: the rows restate R1 to R8 of the design under review, whose authority is the
  rulings and specs the rows cite (DD-09, 03:161, 03:153, 03:21, principles 3 and 7, NOTES A23/A29/A30, DD-23, C6,
  DD-47, MN-62, D-012, D-013, D-014). Their observations are the design's, not authoritative here.
- **Suspected explanation / proposed remedy.** The rows' Path column and parts of the observations describe the
  planned change (see "Claims under test"). They were kept out of the missions.
- **Must stay true.** The negative rows (1d, 1e, 2e, 3l, 4c, 4d, 5b, 6d, 7e, 8c, 9g, 9h, 10c, 10e, 10f) and the
  existing suites they name (S-12 A, S-14, S-42 E/F, S-55, S-62, S-64, `displace` tests, `reviewCycle13.test.ts:62-75`,
  `reviewCycle16.test.ts:69-72`): each is a mission case, and each named suite is run by its mission.

## How the comparison is split

G1 asks for each produced value **and whether it equals the row's stated observation**. The mission contract forbids
expected answers in missions, so the researchers receive each row's **input** only, never its observation, and report
a fixed, complete field set (the "standard fields" in `MISSIONS.md`) for every case, a superset of every field any row
names. The equality check against the observation column is left to the designer, reading the reports beside
`DESIGN.md`. Where the designer needs a field the standard set lacks, that is a follow-up gap.

## Coverage map: case → mission

| Case | Mission | Case | Mission | Case | Mission |
|---|---|---|---|---|---|
| C18-1a | M02 (M01) | C18-3h | M11 (M06) | C18-6a | M17 (M14) |
| C18-1b | M02 (M01) | C18-3i | M09 (M06) | C18-6b | M17 (M14) |
| C18-1c | M03 (M01) | C18-3j | M11 (M06) | C18-6c | M17 (M14) |
| C18-1d | M03 (M01) | C18-3k | M12 (M06) | C18-6d | M17 (M14) |
| C18-1e | M03 (M01) | C18-3l | M08 (M06) | C18-7a | M19 (M18) |
| C18-2a | M04 (M01) | C18-3m | M09 (M06) | C18-7b | M19 (M18) |
| C18-2b | M04 (M01) | C18-4a | M15 (M14) | C18-7c | M20 (M18) |
| C18-2c | M04 (M01) | C18-4b | M15 (M14) | C18-7d | M20 (M18) |
| C18-2d | M05 (M01) | C18-4c | M15 (M14) | C18-7e | M21 (M18) |
| C18-2e | M05 (M01) | C18-4d | M15 (M14) | C18-8a | M13 (M06) |
| C18-3a | M07 (M06) | C18-5a | M16 (M14) | C18-8b | M13 (M06) |
| C18-3b | M08 (M06) | C18-5b | M16 (M14) | C18-8c | M13 (M06) |
| C18-3c | M08 (M06) | C18-5c | M16 (M14) | C18-9a–9d | M23 (M22) |
| C18-3d | M08 (M06) | C18-5d | M16 (M14) | C18-9e–9h | M24 (M22) |
| C18-3e | M08 (M06) | C18-5e | M16 (M14) | C18-10a, 10b, 10g | M25 (M22) |
| C18-3f | M09 (M06) | | | C18-10c–10f | M26 (M22) |
| C18-3g | M10 (M06) | | | | |

In parentheses: the group's identifier-and-shape mission each case is built from. "Cannot be built" (a function the
plan adds, an underspecified input) is answered by M01, M06, M14, M18 and M22 for identifiers and by every case
mission's "when a case cannot be built" rule for inputs. The GAPS statement "Nothing outside the engine consumes them
at this revision" is a code claim: M06 (import search).

Groups and their researchers: Group 1 (M01–M05), Group 2 (M06–M13), Group 3 (M14–M17), Group 4 (M18–M21),
Group 5 (M22–M26).

## Claims under test (kept out of the missions)

Claims about today's code embedded in the rows; each is settled by the mission named, not assumed:
- C18-2b: "today, with S's `id` above L's, the row is on no cycle" → M04.
- C18-5d: "today the first reads kept as evidence" → M16.
- "As today" / "unchanged" in 1e, 2e, 4c, 4d, 5b, 6d, 9g, 9h, 10c, 10e → the mission of each row reports today's value.
- C18-3m: "the cross-event order stays as built (B2)" → M09.
- C18-10f: the statement-first order "reconciles (pinned, `reviewCycle16.test.ts:69-72`)" → M26.
- GAPS: `malformedEvidence` and `claimAmount` are functions the plan adds (absent today) → M06; likewise
  `lastHeldAllocation`, `amountFields`, `withSigner`, `statementAmount`, `unitsOf`, `compareUnits`, `askCard`,
  `paymentIds`, `repeated_key`, `repeated_event_index` → M01, M06, M18.
- GAPS: the final consumer is the engine's returned value; nothing outside the engine consumes it → M06.

Plan descriptions in the Path column and observations, recorded as the design's, not given to researchers: "the gate
now admits a key holding any allocation when a successor exists" (1b); "the moved ended row reaches the settle test"
(1b); the derivation from HANDOFF C4a (1b); "tie by meaning" (2c); "step 0 joins the possible matches" (4b); "entries
are not possible matches here (X8)" (4d); "steps 3/3b collect every fitting failure" (5a); "step 1 collects every ended
numbered attempt" (5c); "the relation reads every fitting failure's date" and the step 3 / 3b attribution (5d); "the
same failure counts once" (5e); "number names alone" (6c); `askCard` union rule (7c); C9 (a)–(d) and C10 labels
(R7, R8); "T-X16 decides" (10e, 10f); the "triage 3 probe G1" origin of 1b and "research v1 g5 M13" (1b, H-03).

## Strengths of guarantee the rows leave open

- **"Equal proposals across orders"** (3a, 3g, 5a): equal by deep equality of every field including generated ids
  and list order, or equal after normalising ids and sorting lists. M07 asks the researcher to report id-only and
  order-only differences separately so either reading can be judged.
- **"Byte-identical after the call"** (3k): equal under a serialised comparison, or also no transient mutation during
  the call (a frozen input catches both; a serialised copy catches only the first). M12 asks for both a frozen call
  and a serialised comparison.
- **"In both orders"** for sequences (10a, 10g, 3f): the same final state and combined view, or also the same
  intermediate proposals. M25 reports every step, so either reading can be judged.
- **"One rotation per array, deterministically"** (3a): one array permuted at a time, or all at once. M07 asks for
  both.
- **"Replays to its recorded outcome and rule"** (3h, 3j, 8a): outcome and rule only, or the whole rebuilt proposal.
  M11 and M13 report the whole replay result.

## Directions with no mission

None: every row has a mission. No product question arises in this round: G1 is a question of fact about the code.

## Product questions for the human

None.
