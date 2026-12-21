# Coordinator validation of C18 repair 3

The entry was 80584e8. Subsequent supplemental scenario commits through edd3b07 changed no source. Developer manifest and proof hashes passed before the coordinator added the three-line reviewer handoff to the work report. The implementation-only patch SHA-256 is 40e611c9cec01190d28e4a0f36242de57e1880e6c09f631da94700b6389919c8. The execution report distinguishes the fixture adjustments, defect results and preservation checks.

On Linux, Node 24.24.0, npm 11.21.3, TypeScript 5.8.3 and Jest 29.7.0, a fresh npm ci --offline --no-audit --no-fund with identical manifests, native C and C++ flags -O0 and the Node compile cache installed 394 locked versions. The optional macOS package fsevents was skipped. A SQLite create, insert and select passed.

| Check | Result |
| --- | --- |
| npm run typecheck | Production and test configurations passed. |
| npm run check | Passed, 91 source files. |
| npm test -- --runInBand src/engine | 615 tests across 27 suites passed, including all 198 C18 cases. |
| npm test -- --runInBand --testPathIgnorePatterns='/src/engine/' | 327 tests across the remaining 8 suites passed. |

The two disjoint ordinary runs total 942 tests and 35 suites. The environment interrupted the first ordinary engine test run after both compiler checks and the guard had passed. The entire engine group ran again from scratch after confirming the same input manifest. The separate instrumented proposal scan is not counted as an additional suite. It is described in C18-S3-REPORT.md. The implementation includes the 73 synthetic checks of S-72 to S-74, including the revised timing and placement controls in REVIEW-C18-3-SUPPLEMENT.md.

The SHA-256 manifests matched before and after the completed commands and again before staging. As in C18-S2-VALIDATION.md, the complete manifest was d241b640441de20a1c436312a4a02668aa74867b0524dfb6b4d4e65baebf0ff5 and production-only manifest for the non-engine run was 5a0d32ea6190aeb955ca60d89b73b15d0a84b4c9e8d7c462c62699d88caa2f13. The review candidate excludes disposable instrumentation, dependencies and output logs. No prohibited material was found.

## C11 re-entry for C7a and C7b

Compared with 9e0aeab49ee54a339d53410a9fa2a755efa986c4, the changes in this candidate implement the independently accepted S-78 controls. The developer ran the same 49 focused cases against the previous engine at f3eb17e and the repair. They exposed 28 coverage failures on entry and all passed on the candidate. The disposable independent observer checked 9,967 proposal returns in 794 passing tests across 27 engine suites and found no mismatched occurrence sets. It saw 4,796 cards including 2,445 questions with named transfers or user payments. Verified the two candidate source/test hashes, supporting build files and unchanged challenge record against the developer manifest. The eight-file diff before coordinator records matched the preserved patch, SHA-256 b3a0e691ff05701e8d716463be9bceb6bcca9d6aed58ac81bed10da67585a469.

- Environment: Linux, Node 24.24.0, npm 11.21.3, TypeScript 5.8.3 and Jest 29.7.0, with unmodified manifests. Fresh npm ci --offline --no-audit --no-fund in a separate clean validator directory, native C/C++ -O0. Checked 394 versions at lock, Linux omitted optional fsevents, SQLite smoke passed.
- npm run typecheck: both configurations passed. npm run check: 91 source files passed.
- npm test -- --runInBand --testPathIgnorePatterns='/scripts/__tests__/': 1053 tests across 34 suites passed.
- The remaining suite was partitioned with --runInBand --runTestsByPath scripts/__tests__/check.test.ts. The negative lookahead for 'this repository passes its own check' selected all 67 tests on temporary fixtures, and the positive filter selected the one live repository case. Both passed. The independent fixture run used the same scripts and locked dependencies while the engine work proceeded. Its script/configuration manifest remained identical, digest c9b4d0c0b812511c0de3c9fd40373e70780d7117398dede4cbc38c22ea96a11e. The actual repository case ran against the finished candidate.
- In all 1121 distinct tests across 35 suites passed. No missing tests across the complementary filters. The complete manifest digest was 590236774e1cfdbefc83510392069ebd029ee88bd1014ebd885572dbd1663536 before and after the final candidate runs and was rechecked for this record. The historical three-change S-14 failure is recorded in C18-REVIEWS.md. Its corrected four-change test is included in these results. The application-level S6 answer path is outside this proof.
