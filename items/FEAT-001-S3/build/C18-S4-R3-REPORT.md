# Report: FEAT-001-S3 repair 4, C10d's lone pair and C10e

Status: built. One test of 1431 fails, and it failed before the first edit: the repository's own `check` test, over a worker's evidence file outside `src` (see Commands). No disputed figure.

## What changed

| File | Function | Change |
| --- | --- | --- |
| `src/engine/owner.ts` | `claimsAbout`, `saidBy`, `lonePair` (new) | The email's claims about a bill, event by event, by every reading any of its bindings gives; what a claim says, by C10d's fields only; exactly one receipt and one failure, return or cancellation |
| | `actedOn` (now exported, per bill) | Empty outside a lone pair, so both same-email readers use the ordinary end. A correction that `namesScheduled` a scheduled claim of the email for this bill is not acted on |
| | `candidatesOf`, `Candidate`, `OwnerInput` | `signatureFailed` added; `emailClaims` goes through `claimsAbout`, unchanged in what it gives |
| | `reportedFailuresOf` | The email's own corrections are set aside when its signature failed. Failures read earlier always keep the correction end |
| `src/engine/decide.ts` | `ownerInputOf` (new) | One place builds `OwnerInput` for both resolutions in `decide`, for `refineUnit` and for replay. `actsOn` is private again |
| | `refineUnit` | Rebuilds `acted`, and nothing else of the candidate, against the state the claim is decided in |
| | `askCard` | `failed_on_or_before`: a `receipt_after_return` card, reason `receipt_of_returned_payment` |
| `src/engine/rules.ts` | `R9.kept_as_evidence` | Excludes trust `mismatch` |
| `src/engine/replay.ts` | `replayProposal` | Uses `ownerInputOf` |
| `src/engine/relate.ts` | comments only | `correctionWatchEnd` (F4): the promise holds where the next cycle has a statement date; without one the end still follows payments (X42). `correctionEndFor`: names the lone pair |

`types.ts` needed no change. The stored-payment reader (`resolveCorrection`'s `endpoint`) did not change.

## Case to test map

All in `src/engine/__tests__/reviewCycle18.test.ts` unless said. Every email of every row runs with frozen inputs, and each decision is encoded, decoded and replayed (`read79`, 19-replay).

| Case | Test |
| --- | --- |
| S-80-C18 `z-two-25` | `[C18-10z] z-two-25`, now all six index orders |
| S-81-C18 (a) `13-25` | `[C18-10z3 (13)] 13-25`: six orders, both shared-event orders, two separate orders, the refusal (its form no longer asserted) |
| S-81-C18 (b) `04-locator`, `-template`, `-digest` | `[C18-10z3 (4), (5)]`, three new rows of the table |
| S-82 parts 1 to 12, 14, 15 | `[C18-10z4] <row>`, one table; `(10)` also checks the number stored |
| part 13 | four `[C18-10z4 (13)]` tests |
| part 16 | two `[C18-10z4 (16)]` tests: ten readings each, unanswered for all four rows, answered for `16-40` only |
| part 17 | `[C18-10z4 (17)]`, five layouts, every index order |
| part 18 | `[C18-10z4 (18)]`; `18-receipt` asks, per RULING-C18-R4-C |
| part 20 | `[C18-10z4 (20)]` |
| part 21 | three `[C18-10z4 (21)]` tests, one-interpretation shape included |
| part 22 | three `[C18-10z4 (22)]` tests: email and entry, with and without November's statement |
| part 23 | four `[C18-10z4 (23)]` tests |
| C10e in the outcome table | `outcomeTable.test.ts`, E2 excludes `mismatch` |

- Rows that pin X42's or X43's present behavior say so in their titles, except `21-stored-*`, titled "as built".
- Where the review settles no order between two receipts, only the unordered pair of answers is asserted.
- `05@10-24`, `09-f100`, `14-*` and `18-receipt` assert no more than the review and ruling allow.

**Nine rows are not from a scenario.** S-82 left two parts of C10d's count untested. I worked these by hand from C10d's text, and a comment in the file says so. They need an independent check.
- *Seven rows, one field each:* the earlier revision reads the Oct 25 return with only its kind, date meaning, cents, amount meaning, currency, identifiers or schedule ID different. That is two returns, so no lone pair; the receipt of Oct 10 ends Oct 24; the return alerts on November; the receipt is new for the whole 10000 and is recorded; October owes 0.
- *Two rows, `07 paused` and `07 ruled out`:* row 07 with the second receipt from a paused sender, or one its account number rules out. Both count, so the Oct 1 receipt ends Oct 15; the return alerts; that receipt asks (`partial`); October owes 20000.

## Wrong repairs

Each was applied alone in a scratch copy under `.work/r5/`, then the C18-10z to 10z4, S-81 and outcome-table tests were run. The letters are mine.

| Wrong repair (scratch copy) | Tests failing | Cases that fail (first ones) |
| --- | --- | --- |
| a flat 35 days | 31 | 10z z-26; 10z z-failed-26; 10z z-nostmt-26; 10z z-six-26; 10z z-two-26; 10z2 entry, returned=true … |
| b C10a dropped (ordinary end everywhere) | 82 | 10z z-25; 10z z-failed-25; 10z z-oct1; 10z z-dec-14; 10z z-six-25; 10z z-3claims-25 … |
| c only the stored-payment route extended | 53 | 10z z-25; 10z z-failed-25; 10z z-oct1; 10z z-dec-14; 10z z-six-25; 10z z-3claims-25 … |
| d claim tested with its siblings in view | 0 | **none**, see below |
| e1 ordinary end moved: sent-dated claims take the later end | 1 | 10z z-sent-25 |
| e2 ordinary end moved: cancellations take the later end | 1 | 10z z-cancel-25 |
| f a correction the engine would not act on stops the receipt | 15 | 10z3 01-earlier; 10z3 01-paused; 10z3 01-suffix; 10z3 01-probation; 10z3 01-unaccepted; 10z3 01-twobills … |
| g a receipt the engine would not act on drops the alert | 15 | 10z3 02-earlier; 10z3 02-paused; 10z3 02-suffix; 10z3 02-twobills; 10z3 02-otheracct; 10z3 02-unaccepted … |
| h1 list of excluded senders: earlier and probation only (no signature test) | 5 | 10z3 01-unaccepted; 10z3 02-spam; 10z3 02-unaccepted; 10z3 03-unsigned; 10z4 13u-one@10-25 |
| h2 list of excluded senders: several owners taken as the first | 4 | 10z3 01-twobills; 10z3 02-twobills |
| h3 list of excluded senders: probation forgotten | 1 | 10z3 01-probation |
| i event readings counted, not resolved | 4 | 10z3 04-second; 10z3 04-locator; 10z3 04-template; 10z3 04-digest |
| j one claim speaks for two payments (no fits-no-payment test) | 9 | 10z3 07-email; 10z3 07-entry; 10z3 08-email; 10z3 08-entry; 10z3 14-email; 10z3 14-entry … |
| k the receipt relation read, not its route | 5 | 10z3 14-email; 10z3 14-entry; 10z3 14-twoemail; 10z3 14-twoentry; 10z3 14-number |
| l1 stored decision keeps only the focal bills' readings | 6 | 10z3 01-twobills; 10z3 02-twobills; 10z3 02-otheracct |
| l2 replay does not repeat the test | 40 | 10z z-25; 10z z-failed-25; 10z z-oct1; 10z z-dec-14; 10z z-3events-25, statement at 0; 10z z-3events-25, receipt at 0 … |
| m no lone-pair rule | 34 | 10z z-two-25; 10z3 13-25; 10z4 01@10-20; 10z4 01@10-23; 10z4 01@10-25; 10z4 02@10-20 … |
| n1 count only receipts the correction reaches by the later end | 3 | 10z4 08; 10z4 08-higher; 10z4 08-demoted |
| n2 count only corrections without a number (one tied to a payment left out) | 3 | 10z4 09-f100; 10z4 09-f70; 10z4 18-number |
| n3 count only receipts | 9 | 10z z-two-25; 10z4 05@10-25; 10z4 09-f100; 10z4 09-f70; 10z4 12; 10z4 15 … |
| n4 count only corrections | 24 | 10z3 13-25; 10z4 01@10-20; 10z4 01@10-23; 10z4 01@10-25; 10z4 02@10-20; 10z4 02@10-23 … |
| o1 count leaves out a receipt by its amount (another amount) | 3 | 10z3 13-25; 10z4 14-num@10-25; 10z4 14-plain@10-25 |
| o2 count leaves out a receipt with no paid amount | 2 | 10z4 14-due@10-25; 10z4 14-none@10-25 |
| o3 count leaves out a receipt by its number | 3 | 10z4 10; 10z4 14-num@10-25; 10z4 (10) the one payment recorded carri |
| o4 count leaves out a receipt by its standing (earlier sender) | 11 | 10z4 07; 10z4 18-date; 10z4 18-amount; 10z4 18-number; 10z4 (18) two readings of one notice tha |
| o5 count leaves out a correction of another amount | 3 | 10z4 09-f70; 10z4 15; 10z4 18-amount |
| p1 one claim of a kind per event (differing readings missed) | 3 | 10z4 18-date; 10z4 18-amount; 10z4 18-number |
| p2 readings compared without the date | 1 | 10z4 18-date |
| p3 readings compared without the amounts | 3 | 10z4 (18) two readings of one notice tha |
| p4 readings compared without the number | 1 | 10z4 18-number |
| p5 readings compared by how they were read | 3 | 10z3 04-locator; 10z3 04-template; 10z3 04-digest |
| p6 every reading counted | 4 | 10z3 04-second; 10z3 04-locator; 10z3 04-template; 10z3 04-digest |
| q lone-pair rule applied to failures read earlier | 6 | 10z4 11; 10z4 16-40; 10z4 16-due; 10z4 16-none; 10z4 16-earlier; 10z4 16-40 answered |
| r acted-on set kept from before the email's statement | 3 | 10z4 17-one; 10z4 17-TR; 10z4 17-TX |
| s unverified email's return decides the receipt's card | 3 | 10z4 13-one@10-20; 10z4 13-one-paid@10-20; 10z4 13-one-twocycles@10-20 |
| t1 failed signature kept in silence | 9 | outcome table; 10z4 13-rep@10-20; 10z4 13-rep-200@10-20; 10z4 13-stored@10-20; 10z4 13-stored-200@10-20; 10z4 13-rep@10-25 … |
| t2 failed signature asks on an amount-based card | 8 | 10z4 13-rep@10-20; 10z4 13-rep-200@10-20; 10z4 13-stored@10-20; 10z4 13-stored-200@10-20; 10z4 13-rep@10-25; 10z4 13-rep-200@10-25 … |
| t3 every unverified receipt asks | 9 | 10z3 02-unaccepted; S-81 X43, present behavior; 10z3 an unsigned receipt and a verified return; 10z4 13u; 10z4 13u-one@10-20 |
| u1 a scheduled payment's failure hides another payment's receipt | 4 | 10z4 21-failed-id; 10z4 21-failed-noid; 10z4 21-returned-id; 10z4 21-returned-noid |
| u2 any scheduled notice breaks a lone pair | 1 | 10z4 21-control |
| u3 stored-payment reader takes the scheduled-payment condition too | 6 | 10z4 21-stored-failed-id; 10z4 21-stored-failed-noid; 10z4 21-stored-returned-id; 10z4 21-stored-returned-noid; 10z4 22-retry-noid; 10z4 22-retry-id |
| v1 a live scheduled payment picked over a paid one | 6 | 10z4 22-live-1025; 10z4 22-live-1023; 10z4 22-live-0922; 10z4 22-nov-live; 10z4 22-nov-cancel-second; 10z4 23-notice-first |
| v2 a scheduled payment, live or ended, picked over a paid one | 12 | 10z4 22-live-1025; 10z4 22-live-1023; 10z4 22-live-0922; 10z4 22-ended-1025; 10z4 22-ended-1023; 10z4 22-ended-0925 … |
| v3 an ended scheduled payment picked over a paid one | 6 | 10z4 22-ended-1025; 10z4 22-ended-1023; 10z4 22-ended-0925; 10z4 22-nov-failed; 10z4 22-nov-cancelled; 10z4 22-nov-cancel-first |
| v4 a scheduled payment of the claim's own date picked | 2 | 10z4 22-live-1025; 10z4 23-notice-first |
| v5 an ended scheduled payment left out of the pool | 7 | 10z4 22-ended-1025; 10z4 22-ended-1023; 10z4 22-ended-0925; 10z4 22-nov-failed; 10z4 22-nov-cancelled; 10z4 22-nov-cancel-first … |
| d2 siblings in view and the acted-on set kept from before the statement | 4 | 10z z-3claims-25; 10z4 17-one; 10z4 17-TR; 10z4 17-TX |
| d3 siblings in view, the rest of the email too | 0 | **none**, see below |
| p7 readings compared without the kind | 1 | 10z4 (18) two readings of one notice tha |
| p8 readings compared without the date meaning | 1 | 10z4 (18) two readings of one notice tha |
| p9 readings compared without the schedule ID | 1 | 10z4 (18) two readings of one notice tha |
| p10 readings compared without the identifiers | 1 | 10z4 (18) two readings of one notice tha |
| p11 amounts compared by cents alone | 2 | 10z4 (18) two readings of one notice tha |
| o6 count leaves out a paused sender | 1 | 10z4 07 paused |
| o7 count leaves out a reading its account number rules out | 1 | 10z4 07 ruled out |

**One listed wrong repair is caught by no case: `d`, testing a claim with its siblings in view.** I believe it can no longer change any result.
- A sibling changes the test only when it already ties the claim by number, by the ordinary end, or as a scheduled payment. The first two tie in both readers without the later end, and the third is C10d's own condition.
- It used to matter because the set was kept while a statement in the same email moved the ordinary end. The set is now worked for each later claim, so the test and the decision read one state.
- Evidence: with the kept set put back beside it (`d2`), four cases fail, `z-3claims-25` among them. In 40,000 generated emails (receipt, correction, optional statement and notice, stored payments), `d` and the built engine gave identical decisions; 18,519 of them held an `R6.same_email`.
- No test was added, because none could fail. The code still tests each claim alone, as C10d says.

## Commands and results

| Command | Before | After |
| --- | --- | --- |
| `npx jest` | 1312 pass, 1 fails, 35 suites | 1430 pass, 1 fails, 35 suites |
| `npm run typecheck` | not run | clean |
| `npm run check` | fails inside the jest run | 1 violation, the same one |
| `node scripts/check.mjs --root <copy of src, scripts and config>` | not run | `check: ok (78 source files)` |

**The one failure is not from this slice.** `scripts/__tests__/check.test.ts` ("this repository passes its own check") reports `items/FEAT-001-S3/fix-C18/dispatch/201-plan2-v14/out/evidence/lib.ts:4 R5 test-kit`, a file dated 04:35 today that imports a test fixture. I may not write there. So the dispatch's 1313 baseline and "all green" do not hold in this checkout until that file is moved or removed.

Run against the pre-edit engine, 60 of the C18-10z and outcome-table tests fail (measured before `07 paused` and `07 ruled out` were added).

## Deviations

| Design said | Built | Why |
| --- | --- | --- |
| Both `resolveEvent` calls in `decide` and the one in `replayProposal` pass `acts` and the failed-signature boolean | All go through one builder, `ownerInputOf` | The same values, in one place, so replay cannot drift |
| `acted` is the set of the email's claims that pass | It is also empty outside a lone pair | One set carries both conditions to both readers |
| Expected figures come from the scenarios | Nine rows are worked from C10d (above) | They close gaps in the count no scenario row reaches |

## Disputed figures

None. Every asserted S-82, S-80-C18 and S-81-C18 figure passed as the governing files give it.

**Loose text in the handoff, for the coordinator.** Slice 4's Acceptance lists "the failure of a scheduled payment ... ending a stored one" as a wrong repair caught by 10z4 (21). Row 10z4 (21), C10d and `21-stored-*` require exactly that result ("end it, as built"). I followed the row; the opposite change (`u3`) is the one the tests catch.

**C10e's user-entry form has no scenario row.** The handoff says the card names the user's failed entry. A one-off probe gave the card with `payments: [h0]`, but no test asserts it.

## New contracts for the ledger

- `OwnerInput.signatureFailed?: boolean`: trust is `mismatch`. Absent means false. A direct caller of `resolveOwner` must pass it, with `acts`, for its answer to match a stored decision's owner.
- `Candidate.acted`: the receipt and correction the later end may rest on; empty unless the email is a lone pair for the bill; rebuilt for each later claim.
- `Candidate.signatureFailed`: the email's own corrections are not reported failures for its receipt.
- `actedOn(input, billId)` and `ownerInputOf(event, state, env)` are engine-internal exports, not in the barrel.
- Card reason `receipt_of_returned_payment` on `receipt_after_return`: the wording is S7's.
- Outcome rule: `R9.kept_as_evidence` never applies to trust `mismatch`.

No stored shape, version or decoder changed.

## Not performed

- The blind per-slice review (`review-with-risk`) and the terminal review (`review-deep-inline`): the coordinator dispatches them.
- An independent check of the nine hand-worked rows.
- Scouts, investigator and consultant: no subagent was allowed.
- Git: none run.
- `implementation/WORK-REPORT.md`, which the handoff's exit artifact asks for: outside this dispatch's write limits.

Scratch left in `.work/r5/`: `base/` (pre-edit `src`), `mutate.py`, `mut.json` (every failing title per wrong repair) and the edit scripts. The generated-email comparison was deleted after its run.

## Coordinator's note

- The one failing check was an uncommitted worker file under `fix-C18/dispatch/201-plan2-v14/out/evidence/`. It is moved to `.work/`. On this tree: 1431 tests in 35 suites pass, both type checks pass, `check: ok (160 source files)`.
- Compared with the designer's throwaway build (`evidence/v12/candidate-lone-pair.patch`): 36,000 generated emails and all eleven fixed row scripts, no difference in any decision.
- The nine rows worked by the developer, and C10e's row for the user's entry, go to an independent blind working.

## After review 3

Test-only, per `DISPATCH-2.md`. Only `src/engine/__tests__/reviewCycle18.test.ts` changed. No existing expected value changed.

| Item | Done |
| --- | --- |
| 1. Row 10 | New test `[C18-10z4 (13)] S-82-EXTRA row 10`. It asserts the kind, actions, priority, `verified: false`, reason, `payments: [h0]`, no attempts, nothing recorded, the overlay unchanged, October owing 10000 and November 8000. It fails under wrong repairs `t1` and `t2` |
| 2. Comments | The nine rows are cited as S-82-EXTRA rows 1 to 9. Rows 8 and 9 already asserted the alert and the `partial` question; the comment now says why the money alone is not enough |
| 3. Refusal | `toThrow('repeated_key')` is back, with a comment that the reason code is the engine's own |
| 4. Labels | `21-failed-id`, `-failed-noid`, `-returned-id` and `-returned-noid` name X43. X43 titles, and the X42 titles for which it is true, now say "present behavior as before this repair" |

**Departure on item 4.** Seven pinned rows are labelled "X42, present behavior, changed by this repair" instead: `11`, `(20)`, `21-reported`, `23-never`, `23-later-23`, `23-later-25` and `23-same`. "As before this repair" would be false for them:
- The handoff's Residual Risks lists these forms as worse than before this repair.
- They fail when the later end is taken out (wrong repair `b`); the rows labelled "as before" do not.

**Results.** `npm run typecheck` clean. `npx jest`: 1432 pass, 35 suites, none failing. `npm run check`: ok, 160 source files.

**This supersedes, above:**
- The one failing `check` test: the evidence file that caused it is no longer in the checkout.
- The nine rows needing an independent check, and the missing test for C10e's user entry: both settled by S-82-EXTRA.
