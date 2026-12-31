# Slice 6: a late receipt for a returned payment does not confirm the scheduled retry (C13, X28)

## What changed

`src/engine/owner.ts`, `resolveReceived`, and nothing else in production:
- The reported failures that fit are worked out before the number stage. The test is the same, moved.
- `entriesThatFit`: the user's entries that fit by amount and date, in one local function. Stage 4 reads it as before.
- `namesFailure`: a number that a reported failure carries, and no stored attempt does, skips the amount stage. The failure stage then decides as built.
- One live tie by amount that is scheduled or assumed gives way to the question where a failed attempt, a reported failure or a failed entry fits: `failed_after`, on the scheduled payment's cycle, naming the scheduled payment, then every failed attempt. Failed entries are in `paymentIds`.

No rule, relation, card kind or stored shape is new. No file of Slice 5's review was touched.

## Scenario to test

`reviewCycle18.test.ts`, the describe "synthetic S-84", 37 tests. Every decision is stored, decoded and replayed.

| Cases | Test |
| --- | --- |
| 84-1a to 1e, 2, 3a, 3d, 4a, 5a, 5b, 8a, 8b | "asks, and nothing moves": rule, relation, card, the names in order, `paymentIds`, what is owed, the scheduled payment, the hold |
| 84-1f, 1g, 3b, 3e, 4b, 4c, 4d | "the receipt is the later payment's": confirmed or already accepted, $0 owed, the hold ended |
| 84-3c | kept as evidence |
| 84-7a, 7b | a number that only a reported return carries |
| 84-6a, 6b | all six orders each |
| 84-1d, 5b again | every order the records can be supplied in |
| Beside the scenario | an entry that stands is no failed payment |

Every expected figure is from S-84 and review A; none disagreed with the code. In 84-6a, order N, R, X, the end is not asserted, as review A says; the two steps before it are. No built expectation changed.

## Wrong repairs

Each alone, in a copy under `.work/s6/`.

| Wrong repair | Cases that fail |
| --- | --- |
| Evidence kept without a word | 1a, 1b, 5a, 5b, 6a (X, N, R and N, X, R) |
| Only a stored failure read: no reported one | 6a (X, N, R and N, X, R) |
| Only a stored failure read: no entry | 5a, 5b |
| A receipt with the retry's own number asked about | 3e |
| An accepted payment's receipt asked about | 4d |
| A shared number still ranked below an amount | 7a, 7b, 6b (X, N, R and N, X, R) |
| Mine: the failed payment not named | 1a to 1e, 2, 3a, 4a, 8a, 8b |
| Mine: the failed payment named first | the same ten |
| Mine: the failed entries not named | 5a, 5b |
| Mine: an entry that stands taken for a failed one | the added test. Nothing caught it before I added that test |
| The engine as it was before the slice | 1a to 1e, 2, 3a, 4a, 5a, 5b, 7a, 7b, 8a, 8b, and 6a and 6b (X, N, R and N, X, R) |

## Deviations and disputed figures

None.

## To know

In 84-6 I set the hold on October by hand after the notice, because setting it is the application layer's work (S4), not the engine's.

## Commands

- `npx jest`: 41 suites, 3,745 tests, all pass: the 3,708 of before and 37 new. 15 min 19 s, with the machine shared.
- `npm run typecheck`: clean. `npm run check`: ok, 374 files.
- No Git command was run, and nothing is left behind in `src/`.
