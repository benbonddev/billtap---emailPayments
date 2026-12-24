# C18 implementation review accounting

Continue the review allowances reconciled in fix-C18/BUDGET.md. The design review and implementation counters are separate. The kit review is dispatched through the coordinator under the build fallback.

- Repair 1 closed, 1/14 at 37088fa.
- Repair 2 round 1 at d9f8ca0 led to adjudication and amendment. Review 2/14 is assigned on this candidate, with an independent reviewer and no comparison materials. The review and disposition are due.
- Repairs 3 and 4 have used zero of 14 each.
- Integrated repair review pending. Outer S3 remains pending after 18 of 31 cycles.

- S2 review 2 returned on 1e2e58c5121b3f3ef80e67114d3b14fa1adac86a. See C18-S2-REVIEW-2.md. Developer disposition and gate decision pending.

- Repair 2 cleared at 1e2e58c5121b3f3ef80e67114d3b14fa1adac86a. Review 2/14 and the developer's disposition are in C18-S2-REVIEW-2.md and C18-S2-DISPOSITION-2.md. The reviewed source and tests are unchanged at closure.

- Repair 3 review 1/14 assigned to the candidate containing this line. Reviewer sees the three changed implementation files through the rendered minimal handoff. Repair 4 has no review yet.

- S3 review 1 returned on b8f1d77cb6c28b68f07880a65f42e2fbe97c5d81. See C18-S3-REVIEW-1.md. Developer disposition and gate decision pending.

- Repair 3 cleared at b8f1d77cb6c28b68f07880a65f42e2fbe97c5d81. Review 1/14 and the developer's disposition are in C18-S3-REVIEW-1.md and C18-S3-DISPOSITION-1.md. The reviewed source and tests are unchanged at closure.

The fresh split investigation distinguishes permitted generic construction from semantic production. Exported applyChanges can append two partial live allocations and a store with the requisite cycles can retain them. No current decide/displace writer was found to originate that split. The numbered refund matches by attempt, anchors on the C7 last-held key and emits no financial changes. Combined balances count each live portion. The amount-only route can depend on the next cycle's window. The developer separately proved this last distinction. See C18-S3-DISPOSITION-1.md. This is not a general assertion that split states are unreachable or that action safety has passed.

## C11 build re-entry, 2026-12-21

Repair 3 review 1 remains historical. C10-1 and gate 159 reopened the split and linked target projection. The separate S6 stale-answer exercise remains required. C11 cleared the amended design on 0d39ef2 and the handoff was frozen at 92065ac. The independent supplements clarify the additional keys in S-78 and replace just the S-14 no-write preservation claim in C18-10t. Repair 3 next review 2/14, repair 4 next 1/14. Outer S3 next 19/31.

Before any new edits, the tracked src, scripts and configuration match the implementation at 2c14f48. Locked offline install in a separate validator directory with Linux native compile flags -O0, Node 24.24.0. The type checks, check on 91 source files and 329 reviewCycle18 tests passed. Full npm test -- --runInBand on that source completed with 1072 passed and 1 failed in 35 suites, no skips. The sole mismatch in decideStatements.test.ts S-14 is the additional set_balance_assertion. All guard cases ran. The sorted SHA-256 input manifest digest before and after both runs was c8093717d16a0ee1cbf1a5fbdff150105514f9295c15c06f9f0e69cd20844300. This is a failed historical comparison. The amended case must pass without a waiver.

C11 S-14 focused reconciliation on the unchanged implementation at 2c14f48. The pre-edit case failed on the additional zero assertion. The updated case follows C18-10t and REVIEW-C18-S-14-C18.md. The seven-file developer manifest was verified. On a fresh offline npm ci (validator 6 with the identical manifests, Linux -O0, 394 locked versions, fsevents omitted and SQLite smoke passed), npm run typecheck and npm run check passed. An independent npm test -- --runInBand --runTestsByPath of decideStatements, combined, reviewCycle13, reviewCycle16 and reviewCycle18 passed all 462 tests in 5 suites. The before and after input manifest matched: e79fd4f712e4efdb49a119416c842915d45fc4f389eefe8e60b99385774caf97. The original S-14 files are unmodified. No design or review counter changes. The full validation repeat and repair 4 independent review remain due after the separate repair 3 assignment.

C11 pre-edit challenge at f3eb17e. Reopen the S-78 trusted correction comparison before any implementation edits. Fresh independent design adjudication and new independent hand derivation. Neither is a code review round or a change to design. The prior C11 approval remains the subject of adjudication. No disposition inferred from the probe.

Adjudication C18-S3-ADJ-1: the design holds. The disagreement is with the S-78 comparisons. Keep the preserved open-cycle rule and transfer matching. Scenario working must distinguish a single observation with ordered events from two messages in separate calls. Preserve the original prefix for a no-change control and supply a valid changing-prefix case. Additionally, a pre-edit probe by the developer reported J-no-attempt on 2026-10-27 selecting the November 7 cycle instead of the October 7 cycle. Derive that home window independently as part of S-78-T. These are assertion questions. No design reopening, code review credit or permission to edit the decisions table.

C18-S3-CHALLENGE-2 resolved through 115ada5 and the independent S-78-T comparison. Recheck G-T, K, J and L and exercise the additional P and KX controls. The test extension preserves the actual correction predicates and is confined to the same coverage scope. 1/14 reviews used for repair 3, 0/14 for repair 4.

Repair 3 review 2/14 assigned to this candidate. Earlier rounds preserved. Only the blind, three-file code handoff goes to the fresh reviewer. No clearance until disposition and a candidate comparison.

- S3 review 2 returned on f4aef300b0bf35a34f745e987e4ddb710334be52. See C18-S3-REVIEW-2.md. F1 investigation and developer disposition pending. The isolated repeat in a clean dependency install uses the f4aef30 archive, with hashes matching the working tree. It does not attest to any later source change.

### Repair 3 review 2, F1 confirmed and owed

The reviewer later collected the focused command in the original session. Three suites passed, 414 tests. The reviewer’s synthetic two-row probe exposed behavior the tests did not assert. See C18-S3-DISPOSITION-2.md. The source has not changed since f4aef30.

A fresh investigator (C18-3-2-F1) independently reproduced two copies of one payment and no financial changes on a failed-payment question. The investigator identified the same identity projection on the receipt path. The developer also exercised both questions after two schedule replacements onto one successor. The financial rows represent two real parts of the synthetic transfer, and both must survive. The selectable references denote one payment.

Coordinator ruling under the original assignment in 08_HANDOFF.md lines 132–135, C7 and product documents 01, 03 and 07. This is a P2, in scope for the current repair. The explicit host list and option uniqueness clause does not itself mention attempts. The rule follows from selecting a payment, the named question builders, and the requirement to fix the same class at its root. Keep all distinct actual identities and their first order, including same-value different payments. No consolidation of financial rows, no change to resolver inputs or coverage, no conversion from a rendered reference to a new identity. Test both producers and distinguish repeated references from distinct choices. This is a bounded projection refinement. No design decision, permission or authority changes. Review 2 does not clear the repair. Review 3/14 follows code and proof.

Repair 3 review 3/14 assigned to this candidate. The P2 and prior disposition remain in round 2. Only the blind, three-file code handoff goes to the fresh reviewer. No clearance until disposition and a candidate comparison.

- S3 review 3 returned on baa5d7c9a2d40520cb320217923307745d285579. See C18-S3-REVIEW-3.md. Developer disposition and gate decision pending.

Repair 3 review 3/14 cleared on baa5d7c9a2d40520cb320217923307745d285579. C18-S3-REVIEW-3.md and C18-S3-DISPOSITION-3.md. Verified no candidate changes. All original and C11 controls retained. The duplicate choice in review 2 has a separate regression. Repair 4 verification and review remain pending.

The original reviewer collected the already-running Jest process after returning the review. It exited 0. All 421 tests in 3 suites passed, with no snapshots. The coordinator rechecked the complete validation manifest against the live repository and compared source and tests against the exact reviewed commit. The fresh integrated run on the isolated archive of baa5d7c remains separate from that focused result.

## Repair 4 review 1/14

Full review assigned for the first time on the commit containing this record. The validation attached to baa5d7c9a2d40520cb320217923307745d285579 covers this exact candidate. The current source, test, script and configuration hashes still match both manifests (2d5a453b5c6aa815e467676e75b570ca57a367ed54fc3dd2296890d36dba34b5). All repair 4 statement and return suites, S-42, the C18 cases, review cycles 13 and 16, and the independently updated four-write S-14 are included. See C18-S3-VALIDATION.md for environment and commands. Only the three-file handoff goes to the independent reviewer. No clearance until disposition.

The ITEM index now also points at the inherited repair 1 review (37088fa). Its disposition at eee4930 added tests with no implementation change. C18-S1-ADJ-1.md records the separate T-X2 obligation. This index entry does not consume or claim a new review.

- S4 review 1 returned on 5dd687807ab76071fce23888c1a244bf75f80a22. See C18-S4-REVIEW-1.md. P1 concerns the correction window across two payment returns. Independent investigation, developer reproduction and design adjudication due before any further changes.

## Repair 4, first review and P1

C18-S4-REVIEW-1.md raised an order-dependent financial result. C18-S4-INV-1.md, C18-S4-DISPOSITION-1.md and C18-S4-ADJ-2.md confirm it. The independent verdict is that the design is wrong. The code implements the prescribed current-counted rule, which conflicts with 03 line 21 and R2. No repair 4 clearance. The next repair 4 review is 2/14. Repairs 1/14, 2/14 and 3/14 retain their individual dispositions. Reassess any affected obligation on revision. No integrated review has run (0/15 under D-004 and OWNER-2026-12-20.md). Outer S3 still 18/31.

### Validation on the unchanged candidate

- Candidate baa5d7c9a2d40520cb320217923307745d285579. Reviewed at 5dd687807ab76071fce23888c1a244bf75f80a22 with identical source, tests and configuration. Fresh isolated installation with npm ci --offline --no-audit --no-fund, Linux, Node 24.24.0, npm 11.21.3, C and C++ -O0. All 394 installed versions matched the lockfile. Optional macOS fsevents omitted. The native SQLite in-memory create/write/read check passed.
- Unfiltered repeat 2026-12-21T08:46:42-0500 to 2026-12-21T09:07:04-0500. npm run typecheck passed production and tests. npm run check passed 91 files. npm test -- --runInBand passed 1,128 tests across all 35 suites. Manifest SHA-256 2d5a453b5c6aa815e467676e75b570ca57a367ed54fc3dd2296890d36dba34b5 before and after, also matching the working files. The existing suite does not check this pair of returns. The P1 holds the gate despite the clean suite.
- Synthetic reproduction kept in ../evidence/C18-return-order.cjs. Run node items/FEAT-001-S3/evidence/C18-return-order.cjs . primary from the module root. For all controls omit primary. Append --advance for increasing decision instants. No actual email, account, payment or host record is used. The disposition's .work reference names the original private run. This retained script adds a switch for the increasing clock and usable checkout-relative instructions. The original clock reproduced the developer's entire output byte for byte. Final snapshots for all 20 runs matched with the advancing clock, including the host and recorded-email discrepancies of 20000 versus 10000 cents. Both exact-number controls leave 20000. Replay reproduced each proposal. Successful script exit alone is not a correct balance.
- Keep all earlier S-75 to S-77 and S-14 controls. The same-day, earlier-return and future-payment probes are observations. An oracle for each needs independent grounding before changes. No implementation, expectation or remediation choice was made after this finding.

### Repair 4 as amended, 2026-12-24

Built by a fresh developer subagent from the frozen handoff, without sight of the designer's trial build. Coordinator validation: typecheck, 1310 tests in 35 suites and the check script pass. The coordinator then compared the build with the trial build: identical decisions on 60,000 random emails and 40,000 random alert cases, and on every fixed probe in evidence/v12. Two scenario points are disputed. Review 2/14 follows their ruling.

Dispute ruled, the held-back rows added, 1313 tests in 35 suites. Repair 4 review 2/14 assigned to the src of this commit. The reviewer sees a fresh two-commit export (base baa5d7c, candidate) with src, the specs, SCOPE and CONTRACTS, and the rendered minimal handoff. No item records.

### Repair 4's last two changes, 2026-12-24

Built by a fresh developer subagent from the handoff frozen at C26, without sight of the designer's trial build (C18-S4-R3-REPORT.md). Coordinator validation: typecheck, 1431 tests in 35 suites and the check script pass. Compared with the trial build: no decision differs in 36,000 random emails or in the fixed probes. Repair 4 review 3/14 assigned to the src of this commit: a fresh two-commit export (base 2c2174b, the src review 2 read; candidate) with src, the specs, SCOPE and CONTRACTS, and the rendered minimal handoff. No item records.

Repair 4 review 3/14 returned F1 and F2; adjudication 4 rules that the design holds on both; cleared by C18-S4-DISPOSITION-3.md. Validation at 9a63d7d: typecheck, 1432 tests in 35 suites, check ok.

### Integrated review 1/15, 2026-12-24

The whole C18 repair, base f91b06b, candidate 9a63d7d, on a two-commit export with src, the specs, SCOPE, CONTRACTS and scripts. `review-deep-inline`, the rendered minimal handoff. No item records.
