# Repair 4 correction: C10a without its payment floor, and C10d

**Built and green.** `npm run typecheck` clean, `npx jest` 1310 passed in 35 suites (baseline 1128 in 35), `npm run check` ok (136 files). No Git was run. Nothing is reviewed yet.

**Needs the coordinator:** two groups of scenario figures are disputed and left out of the tests (see "Disputed figures"), and one S-81 shape cannot run. No Oct 24 pin was contradicted.

## What changed (`/home/claude/s3/src/engine/`)

| File | Change |
| --- | --- |
| `relate.ts` | `correctionWatchEnd` reads no payment (the floor loop is gone). New `correctionEndFor(correction, later)`: the one choice of end, by kind, date meaning and `later`. |
| `owner.ts` | `OwnerInput.acts?`; `Candidate.acted` (matched by identity); `CandidateResolution.unrecorded?: true`, set on the base of the two placement returns. New private `actedOn` reads each event alone, then each claim without its siblings. `candidatesOf` takes an `OwnerInput`. `watchedAt` takes the correction claim. `namesReceived` gets the later end only when both claims are acted on. `resolveReceived`'s reported branch gets it when the correction is; `reportedFailuresOf` returns that flag (always true for `EngineState.reportedFailures`). `resolveCorrection` uses `correctionEndFor(claim, !cand.earlier)`. |
| `decide.ts` | New `actsOn(env)`, from `mailOf` and `trustOf`. Both `resolveEvent` calls pass it. `contextOf` keeps a related event whole. |
| `replay.ts` | Passes `acts: actsOn(env)`. |
| `types.ts` | The two comments the handoff names, reworded. No shape change. |
| `__tests__/reviewCycle18.test.ts` | The S-71 and S-77 changes and all new cases, including the seeded generator. |

`windowOpens`, `watchEnds`, `watchEndsFor`, `emailClaims` and `scheduledFacts` are unchanged.

## Case to test map (all in `reviewCycle18.test.ts`; titles carry these IDs)

| Case | Tests |
| --- | --- |
| S-77-C18 | `[S-77-C18] floor-open / floor-settled / floor-pair` (Nov 2 and Oct 25); `same-email-hypothetical` in 3 shapes. The old test's `reported` mode is kept as its own test |
| S-71-C18 | the one expectation (five modes); also, not asked for, the kept-events lists of cases B, C and I (`[C18-11h]`, and inside `[C18-11b/c]`) |
| 10u, 10v | `[C18-10u] u1, u2, u3, u-pair-25, u-pair-26`; `[C18-10v]` five rows; every listed form, both orders |
| 10u2 | `[C18-10u2]` six rows; all 24 or 6 orders, both index orders when shared |
| 10w | `[C18-10w] w1-paid, -sent, -cancel, -old, w2`, named as X42 present behavior |
| 10x | `[C18-10x]` six rows; forms H and E; six delivery and six index orders |
| 10y | `[C18-10y] y-st-*, y-un-*, y-rival-*, y-repeat-*, y-corr-*` |
| 10z | `[C18-10z] z-*` (17 rows, 5 readings), `z-before-05`, `z-six-25/26`, `z-3claims`, `z-3events`, `z-two-25/26` |
| 10z2 | `[C18-10z2]` eight rows and six variable-bill rows (figures pinned per reading, X38) |
| 10z3 (1) to (14) | `[C18-10z3 (n)] ...`, one or more per part. Part (5) is also checked in every read: encode, decode, replay to the same outcome, rule and facts |
| X43, X48 pins | `[S-81 @10-24] X43, present behavior: ...`; the X48 rows are the last block inside `[C18-10z3 (7)]` |
| 10aa | aa1-A, aa1-B, aa2-A, aa2-B, aa3-A, aa3-B, and generated (1) 160 states, (2) 60, (3) 300. Full-period LCG mod 2^32, about 3 s in all |

Generated parts 1 and 2 also check which payments end against the date rule worked in the test, not only that orders agree.

## Wrong repairs (one at a time, scratch copies)

Runner `/home/claude/s3/.work/r4/wrong.py`; output `wrong-01-17.txt` and `wrong-18-30.txt` beside it. Repairs 1 to 17 ran the whole engine suite; 18 to 30 ran `reviewCycle18` and `reviewCycle9` only. The copies are deleted.

| Wrong repair (handoff's list) | Caught by |
| --- | --- |
| Floor from counted payments | 10u u2, 10u2 u2-b/c, 10y, 10v, 10x, 10aa, S-77-C18 |
| Floor from payments read as paid | 10u2 u2-b/c, 10u, 10y ended, 10z2 |
| Floor as of the correction's date | 10u2 u2-b/c, 10u u2, 10z2 |
| Flat 35 days | 10v v-100-d26, v-50-d16 among 97 failures (the saved list stops at 60 names, so 10z's Oct 26 is not itemized) |
| C10a dropped | 10u u1, 10u2 u2-a/d, 10z z-25 |
| Only the stored-payment route extended | 10z z-25, z-oct1, z-dec-14, z-six-25; 10u2 |
| Later end on a claim not acted on | 10z3 (1), all six rows; (3); (7) |
| Later end in place of a real return's alert | 10z3 (2) five sender rows and 02-unaccepted; (8); (14) |
| A list of excluded senders | 10z3 01-suffix, 01-twobills, 02-suffix, 02-twobills, 02-otheracct |
| Counting an event's readings | 10z3 (4) 04-second only |
| One claim speaking for two payments | 10z3 (7), (8), (14) |
| The receipt's relation, not its route | 10z3 (14) email, entry, twoemail, twoentry, number |
| A claim tested with siblings in view | 10z z-3claims-25 only |
| A stored decision that cannot repeat the test | context stripped: 10z3 (5), S-71; replay without `acts`: 40 tests; focal event taken from the email list: 34 |
| Ordinary end moved | 10z z-sent-25, z-cancel-25, S-77; the opening's payment rule dropped: 10w, all five |

I tried 30 variants. 29 are caught. The other, giving an earlier sender's correction the later end, changes nothing: its pool is already cut to the ordinary end before that point. It is not on the handoff's list.

On the engine as it was before this edit, 79 of the test file's 566 tests fail, including u2-a to u2-d, u2-a-shared, and generated (1) and (2), as the handoff says.

## Disputed figures (left out, scenario files untouched)

**1. L's ordinary opening when October is still open and November has no statement.** S-79 and S-80 open L the day after October's latest counted payment. `windowOpens` does that only when those payments **settle** October. The handoff says `windowOpens` does not change, and its 10w reads "settled, so November opens Nov2".

Working, for $100 of Oct 10 and $50 of Nov 1 on an open October: L opens Nov 15 - 21 = Oct 25, so both ends are Oct 25. The scenario has Nov 2, which is what the removed floor gave.

| Row | Scenario | Built |
| --- | --- | --- |
| aa3-B, $100 returned Nov 2 (and its end) | ties, K 15000; end Nov 2 | untied, K 5000; end Oct 25 |
| y-st-N-entry/email-20000 @10-26, @11-02 | ties, K 15000 | untied, K 5000 |
| y-un-N-entry/email-15000 @10-26, @11-02 | receipt kept | alert on L; receipt asks. K 10000 either way |

The tests still assert that both ends are equal in these states, and every other date of the rows.

**2. y-un-N-entry/email-5000, return read first, @10-25 and @10-26.** The scenario says alert on L. By its own rules L opens Nov 2 here, so the home cycle is K, which is closed: `R6.failed.reconcile` on K. That is what the engine gives. The money and the receipt's decision agree and are asserted. The return's rule and cycle are not.

## Cannot run as written

**S-81 part 13, one interpretation holding both receipts.** Two `received` claims in one interpretation are refused as `repeated_key` (C8, C18-8a). The test asserts the refusal. The other shapes and orders are asserted in full.

## Deviations (design said / built / why)

- `unrecorded` "set only by the two placement returns" / set on the `base` object both are built from / same effect, one place.
- S-81 part 12, "hold ended" or "hold stays" / the test supplies `holdEndsAt` on K after the notice / S3 stores no hold instants (S4 does).

## New contracts for the ledger

- `correctionEndFor(claim, later)` is the only place a correction's end is chosen.
- `OwnerInput.acts` is optional. Without it two claims of one email meet by the ordinary end; a stored payment keeps the correction end.
- `Candidate.acted` and `unrecorded` are in memory only. `DecisionInputs` stays version 2.
- `context.otherEvents` holds related events whole, readings of other bills included.
- S6 owes `reportedFailures` exactly as `types.ts` now states it. The tests derive it that way. The reported route is built, but not available until S6 supplies the set.

## Not performed

- The blind per-slice review (`/review-with-risk`) and the terminal review (`/review-deep-inline`): the coordinator dispatches both.
- No scouts, investigator or consultant (no subagents allowed).
- `implementation/WORK-REPORT.md` (the handoff's exit artifact): outside my write limits; this report stands in.
- I did not open `context/specs/`, which the dispatch does not name. Dispute 1 may be settled there, in 03 "Check windows".

## After the rulings

This section replaces "Needs the coordinator", "Disputed figures" and "Cannot run as written" above. RULING-C18-R4-A and -B govern. Every ruled figure agrees with the run. Only `reviewCycle18.test.ts` changed; production code is as first reported.

**Checks:** typecheck clean; `npx jest` 1313 passed in 35 suites (three new aa3-B runs; the other additions are inside existing tests); `npm run check` ok (136 files). No Git was run.

| Ruled row | Now asserted in |
| --- | --- |
| aa3-B: $100 returned Oct 25, Oct 26, Nov 2, Nov 3; $50 returned Nov 15, Nov 16; both ends of both payments (Oct 25, Nov 15) | `[C18-10aa] aa3-B ...` (six runs) |
| y-st-N-entry/email-20000 at all four dates | `[C18-10y] y-st-N-entry`, `y-st-N-email`; every N state now pins both ends as dates (Oct 25, or Nov 2 when the $50 and $100 settle October) |
| y-un-N-entry/email-15000 at all four dates | `[C18-10y] y-un-N-entry`, `y-un-N-email` |
| y-un-N-entry/email-5000 @10-25, @10-26, return first: `R6.failed.reconcile` on K, nothing changes | the same two tests |
| S-81 part 13: the refusal on frozen input, and the replacement shape in both index orders | `[C18-10z3 (13)] 13-25`, `13-26` |

The wrong repairs were not run again. The two caught by a single case are unchanged, as you asked.

**For the record**
- RULING-B point 2 says the writer's `S-80.md` already gives `R6.failed.reconcile` for y-un-N-*-5000, in a table "XF return's home and rule". The `S-80.md` in `items/FEAT-001-S3/scenarios/` has no such table; its A2 text says "XF: return → L alert" (line 52). The ruled result is not affected, but the ruling may have read another copy.
- RULING-B also notes that y-repeat-50-N's second notice has the end Oct 25, not Nov 2. Its results are asserted, as before; that end date is not.
