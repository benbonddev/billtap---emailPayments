# FEAT-001-S1 verification

**Candidate:** `acd62c9fbb0e3c593abc6cd101db467a6b4c0182` on `item/FEAT-001-S1`: the reviewed code (`fb327b1`,
gate `code-review-S1`) plus `context/CONTRACTS.md` and `main` merged in (shared records only: the board).
No source, test or toolchain file differs from the reviewed commit.

**Environment:** a fresh clone of the repository checked out at the candidate; Linux (cloud container),
Node v22.23.5, npm 10.9.9; dependencies installed from `package-lock.json` by `npm ci`. Run 2026-12-05 by
the coordinator.

| Command | Result | Failures |
| --- | --- | --- |
| `npm ci` | exit 0 | none |
| `npm run typecheck` (`tsconfig.json`, then `tsconfig.test.json`) | exit 0 | none |
| `npm test` | exit 0: 5 suites, 193 tests passed | none |
| `npm run check` | exit 0: `check: ok (17 source files)` | none |

**Scenarios:** every settled scenario of this item, S-01 to S-21 (`items/FEAT-001-S1/scenarios/`, gate
`scenarios` passed at `a8d1c3d`), is exercised by tests that cite its ID in their titles, and all pass in the
run above (Jest verbose output, counted by ID: S-01 6, S-02 8, S-03 9, S-04 1, S-05 1, S-06 1, S-07 1,
S-08 13, S-09 14, S-10 1, S-11 1, S-12 8, S-13 8, S-14 8, S-15 6, S-16 16, S-17 8, S-18 9, S-19 9, S-20 11,
S-21 6). No expected figure was changed after the scenarios gate. Preservation scenarios: none (no earlier
code exists).

**Ship criterion** (handoff S1): `npm ci && npm run typecheck && npm test && npm run check` exits 0 on a clean
checkout: met.

**Known failures already there:** none.

**Claims:** specified by the handoff (C1, Conventions, S1) and the scenarios; built and exercised at the
candidate; available to no BillTap user (nothing is integrated until the owner's Phase 2).
