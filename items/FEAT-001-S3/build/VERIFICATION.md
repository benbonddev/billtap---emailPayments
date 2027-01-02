# FEAT-001-S3 verification

**Candidate:** `cfaa2e0a9d352af00633c8cc495f0af52ef49fa5` on `item/FEAT-001-S3`, with `main` in it (`main` has not moved).
The code under `src`, tests apart, is that of `8cc8727`, which gate `code-review-S3` cleared. Since then one test file changed
(`mailHistories.ts`: a named limit made true, as review 24 asked). `context/CONTRACTS.md` holds the engine as built.

**Environment:** a fresh clone at the candidate; Linux (cloud container), Node v22.24.0, npm 10.9.9; dependencies from
`package-lock.json` by `npm ci`. Run 2027-01-03 by the coordinator.

| Command | Result | Failures |
| --- | --- | --- |
| `npm ci` | exit 0 | none |
| `npm run typecheck` | exit 0 | none |
| `npm run check` | exit 0: `check: ok (174 source files)` | none |
| `npx jest` | exit 0: 46 suites, 4,715 tests passed, 18 min | none |
| `npm run release-gate -- FEAT-001-S3` | exit 0: none of 2 blockers open | none |
| `npm run release-gate` | not "module accepted for host integration": 15 of 19 blockers open | as meant: each waits for its own repair |

**The long searches** (`--deep`), on the same source, in the working checkout:

| Search | Result |
| --- | --- |
| Every short history, 51 tests in seven pieces | all pass |
| 60,000 drawn histories through `decide`, and 20,000 of a card | all pass: none reads too low without a named limit |
| S-86 in every reading order (`reviewCycle18x55`) | all pass: 203 tests, 16 min |

**Scenarios:** the settled rows of S3 (S-01 to S-91 with their supplements) run in the suites that cite them. Changed after they were
first settled, each by a recorded ruling: 87-32 (`cycle19/RULING-S-87.md`), 88-26 and 88-27 (`cycle20/RULING-S-88.md`), 89-12 and
90-06 (`cycle22/`).

**Known and not repaired:** the 15 open release blockers, X79 to X81 and the notes in `fix-C18/CHIPS.md`, and the stated limits. The
drawn histories read too low in the cases that those names cover; that is what the blockers are for.

**Claims:** *specified* by the handoff with its amendments. *Built* and exercised at the candidate. *Available* to no consumer yet
(S6), and to no BillTap user until the owner's Phase 2. It is not a release, and not "module accepted for host integration".
