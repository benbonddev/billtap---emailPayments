# C18 repair Slice 2 amendment

The engine now distinguishes the amount that can change a payment from the amount a receipt card displays. It records enough of the original invocation to reconstruct the exact decision unit after a JSON or generic Decision codec round trip. This report supplements the historical C18-S2-REPORT.md, review and both adjudications.

## Authority and scope

The review-cleared DESIGN.md SHA-256 is 3846af334270726113fab6d0ff2883b359a278d411258105719a764ca2dab556. Both 08_HANDOFF.md and APPROVAL.yaml name this digest. The conditional implementation authority is AUTHORITY.md. The original run baseline is f91b06b. The retained defect-bearing amendment baseline is 401a74d, identical under src to 7fede55. Independent researchers settled S-69–71 at the scenario gate. The scenario-only supplement at 7e06dd9 governs the S-71 I primary schedule. Neither scenario figures nor the original forward scheduling were edited by the developer.

DF-01 (2026-12-07): The new emailPayments repository has not saved payment-decision records outside repository tests. This fact does not cover the earlier BillTap implementation, its users or data.

This work covers C3, preservation of C8, and C11. The previously closed repair Slice 1, Slice 3 group/card behavior, Slice 4 dated statement/correction rules, S6 persistence/version routing, and host integration retain their existing owners.

## Reconciliation and implementation

| Obligation | Pre-edit evidence | Built behavior and observation |
| --- | --- | --- |
| C18-3b–e, 3l, 3n–q | In owner.ts/decide.ts, financial readers used anyAmount after a missing financial meaning. A balance on a scheduled email could create an attempt. Neutral received facts also hard-coded paid. | S-69’s 31 rows check missing/qualified scheduled operands, credit matching to email/manual payments, receipt evidence versus card provenance, and correction amount cardinality, including zero and retained identifiers. Scheduled ID-only evidence keeps the old amount, date, allocation and hold. Ambiguous R4 displays 50000/loc-balance and records paid=false. A rejected or later paid interpretation cannot change the displayed reading’s paid flag. |
| C18-3a, 3f–k, 3m, 3r–t and 8a–c | The permutation helper omitted string memberships. applyChanges normalized after positional overlay reads; direct resolveOwner used supplied order. | Complete proposals and raw contexts agree when unordered arrays are reordered. Parent ties for binding domains, replaces, redaction lists and counted payments exercise the actual record choice. The direct owner test changes the bill that a raw first match would select. Direct put_overlay consistently inherits 8000. Forward events, changes, actions and evidence retain their order. Three related events exercise a genuine otherEvents permutation. C8 produces exact canonical diagnostics and refuses before evaluation, while direct ownership keeps its prior interface. |
| C18-11a–e, h | The v1 producer captured pre-unit state after owner selection and removed nonfocal records. Replay could choose another candidate with the same public triple or synthesize an empty occurrence. | One-event generic statement plus receipt reproduces Auto/in_range_on; splitting the same claims across two events records Ask/no_basis. Qualified controls match equal or below. Cases B/C and the four complete I inputs exercise actual main selection and delayed units. Both transports reproduce the selected subject, binding/owner, occurrence, candidate/card references, changes, effects and public triple. Twelve independent events preserve 66 earlier attempt and 66 allocation references across their snapshots. |
| C18-11f–h | The v1 shallow envelope and single-state bill filter could not preserve every join or encode the original key. | Both complete typed populations are retained as required; equality elides selection. D tests nonfocal-only changes, optional presence, preserved evidence, cross-bill references, historic host-absent rows and filtering other events across the two instants. E tests equal IDs/keys, overlay key and record-kind controls, pending exclusions, duplicate attempts and linked hypothetical correction. F distinguishes explicit, inferred and DD-34-excluded pairs. H checks version-first refusal, exact fields, domain validation, malformed-first handling, real nullable and nonnull :owner units, matching failures and unchanged generic {} transport. A spoiled valid facts/outer owner cannot select a different unit. |
| C18-11i | No application-side capacity or permanent-ID assumptions are supported by the repository. | Synthetic equal/divergent single- and multi-bill batches were instrumented in a disposable production copy. The finite selection-state census exercises each of its sixteen unordered array paths independently, in reverse/rotation and together. The two evidence paths keep their order. See resource measurements below. |

The work kept the existing kind ranks, rule table, financial arithmetic, Change vocabulary, public replay triple and generic record/store format. Generic replay tests construct complete synthetic Decision transport records with a supplied dummy digest. They do not substitute a digest computation for an unbuilt production producer.

## S-71 I primary correction

The original independent fixture answer and the forward schedule disagreed. The identical four-input case on the unmodified source showed 0:statement, 1:failed, 2:failed, then 1:returned. The provisional slot requests failed first. When actual resolution gains A’s returned claim, it runs in the tail. Therefore 1:failed ends AA on Oct 3 and reverses ALA once. The Oct 2 effective date belongs to the later-executed returned claim. Its exact AA/October unit remains evidence-only under R6.already_ended. A owes 10000, B owes 5000. The independent writer and reviewer reconciled this under the scenario gate. S-71-PRIMARY.md and REVIEW-C18-2-PRIMARY.md, incorporated by C18-ACCEPTED.md at 7e06dd9, govern this observation.

## Discriminating proof

An identical six-probe synthetic Jest file (SHA-256 78df39fc9199c94d4d591e2d3b6ca7da61f6187bac104561cf1bb7b5f68d9e07) was run in three isolated trees. Each run consumed the same four independent S-71 I input literals. No probe depends on the new internal replay seam or on an unavailable import. All six execute on every tree.

| Public observation | 7fede55 source at 401a74d | Intermediate amendment before neutral paid fix | Corrected production |
| --- | --- | --- | --- |
| S-69 missing scheduled meaning | Pending, creation/allocation/hold | Notice, no writes | Notice, no writes |
| S-71 I pastdue replay of the selected A/September unit | R6.no_owner instead of R6.open.alert | R6.open.alert | R6.open.alert |
| Opposite closure-list orders in raw recorded context | Different bytes | Equal bytes | Equal bytes |
| Direct overlay inheritance with reversed predecessors | 3000 instead of 8000 in one supplied order | 8000 both ways | 8000 both ways |
| Ambiguous due/balance receipt | Incorrect paid flag and missing locator | Correct display/locator, incorrect paid=true | 50000/loc-balance, paid=false |
| S-71 I primary actual-forward four-unit trace | Preserved | Preserved | Preserved |
| Result | 5 failed, 1 passed | 1 failed, 5 passed | 6 passed |

The initial amended S-69 target independently exposed R4 (30 passed, 1 failed). The correction reads the amount on the card's already-selected receipt for the ambiguous paid flag. Separate accepted and excluded competing-interpretation controls exercise that boundary.

Temporary data are under .work/c18-amend. The original and before trees are from read-only git archive; pre-R4 retains the faulty intermediate neutral-facts code; after contains the corrected production bytes. The comparison runner is prove-pair.sh, the unchanged public probes are src/engine/__tests__/amendProbe.test.ts in each copy, and results are proof/pair-before.log, pair-pre-R4.log and pair-after.log. The current source, state deltas, and new path inventory are recorded in CHANGE-SET.md and CONTRACT-LEDGER.md.

## Capture and transport cost

One instrumented run on Node 24.24.0. Byte counts are UTF-8 lengths of the canonical states and the raw JSON context for each unit summed across the batch, counting repeated records at each unit. A selection reference identical to evaluation needs no text comparison or extra payload. Distinct references use canonical-text equality. The additional-state count is the number of nonnull selections.

| Synthetic batch | Units | Value comparisons | Additional states | Evaluation bytes | Selection bytes | Total state bytes | Total context bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| One bill, generic statement and receipt in separate events | 2 | 0 | 0 | 2216 | 0 | 2216 | 4372 |
| One bill, same claims in one event | 2 | 1 | 1 | 2216 | 1094 | 3310 | 5282 |
| Twelve independent bills | 12 | 0 | 0 | 177933 | 0 | 177933 | 187721 |
| Two bills, S-71 I primary | 4 | 1 | 1 | 11590 | 2874 | 14464 | 21166 |

| Batch in same order | Whole forward decide, ms | Capture excluding comparison, ms | Comparison, ms | JSON stringify/parse, ms | Generic encode/decode, ms | Generic passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Single / separate | 4.319 | 0.292 | 0 | 0.206 | 3.564 | 4 |
| Single / joined | 2.306 | 0.148 | 0.302 | 0.149 | 1.954 | 4 |
| Twelve independent | 88.395 | 21.998 | 0 | 25.473 | 52.317 | 24 |
| Two / primary | 8.641 | 0.432 | 3.078 | 0.456 | 11.110 | 8 |

The comparison is timed inside context capture; its time is removed from the capture-only column. Each codec column measures separate post-decision work, one pass in each direction per unit. Synthetic record construction is outside its timer. Instrumentation, per-unit byte triples and raw nanoseconds are in .work/c18-amend/cost and proof/cost.log. These isolated measurements establish the number and size of payloads, without a native device latency or capacity claim.

## Validation and gates

Before this amendment the coordinator verified 793 tests in 35 suites, both typecheck configurations and the guard. On the amendment, the developer ran the C18 target, both TypeScript configurations and the guard. The C18 target passed 124 tests together in 83.079 seconds, followed by the independently traversed optional-state census as the 125th test on the final file in 28.992 seconds. The source guard passed (91 source files). The coordinator reruns the complete final candidate before dispatch. A full all-suites result is not inferred from a filtered command.

## Not performed

The coordinator owns the independent kit review, fresh design adjudication if required, checkpointing and integration. Repair Slice 2 awaits review 2 of 14; outer S3 remains at cycle 18 of 31. The developer did not perform a code review, dispatch scouts/reviewers, access another repository, or run a live payment or host service. No new backlog item was opened.
