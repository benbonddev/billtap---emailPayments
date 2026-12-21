# C18 Slice 2 amendment change set

Relative to 401a74d, with the scenario-only supplement 7e06dd9 applied by the coordinator. No files were deleted or renamed.

| Production path under src/engine | Change |
| --- | --- |
| canonical.ts | Order nested string memberships before their containing records, normalize the calendar, verdict and both context states, and preserve evidence sequences. |
| claimOrder.ts (new) | Hold the unchanged claim-kind ranks as a leaf shared by normalization and ownership. |
| decide.ts | Separate display from financial evidence, cache original event selection, and capture complete lookup states with exact unit identity. |
| owner.ts | Normalize direct ownership requests and limit scheduled/credit matching to their own financial meanings. |
| relate.ts | Separate financial amount selection from the receipt-only display fallback. |
| replay.ts | Decode v2 and reconstruct the exact cached unit against the selection and evaluation states. |
| state.ts | Normalize the supplied state before positional reads while retaining ordered change semantics. |
| types.ts | Describe the v2 engine envelope, original event key and nullable selection state. |

| Test path under src/engine/__tests__ | Change |
| --- | --- |
| permute.ts | Exercise nested memberships, verdict reasons, closure lists and both complete states, leaving evidence sequences ordered. |
| reviewCycle18.test.ts | Add synthetic S-69–71 semantic, entry-point, capture, identity, transport and ordering regressions. Preserve prior C18 cases. |
| syntheticS71.json (new) | Copy the four complete input-only synthetic I invocations from S-71.inputs.md into the standalone test suite. |

New execution records under items/FEAT-001-S3/build are EXECUTION-MAP.md, CONTRACT-LEDGER.md, DEVIATIONS.md, CHANGE-SET.md, C18-S2-AMENDMENT.md and implementation/WORK-REPORT.md. The historical reviews, reports, adjudications and scenario records remain separate evidence. Temporary baselines, proof runners and traces are confined to .work/c18-amend.

## Repair Slice 3 change set

| File relative to repository root | Scope |
| --- | --- |
| src/engine/owner.ts | Select complete receipt/failure/credit groups before placement and deduplicate exposed host payment IDs. |
| src/engine/decide.ts | Recognize grouped matched credit, project all cycles of named payments or only picker choices, and propagate correction candidate options. |
| src/engine/displace.ts | Build the displaced picker's sorted, unique offer keys from the existing open-host filter. |
| src/engine/__tests__/reviewCycle18.test.ts | Add S-72–74 synthetic receipt, credit, correction, card and displacement controls with exact reconstruction and financial checks. |
| items/FEAT-001-S3/build/C18-S3-REPORT.md | Slice 3 acceptance, discriminating before/after outcomes, census and outstanding review. |
| items/FEAT-001-S3/build/EXECUTION-MAP.md, CONTRACT-LEDGER.md, DEVIATIONS.md, CHANGE-SET.md, implementation/WORK-REPORT.md | Extend the running execution records, retaining earlier entries. |

The local snapshots of all ten paths at f91b06b and 80584e8, including explicit absence, are under .work/c18-s3/original and entry. The baseline runner uses a separate entry-source tree. Disposable instrumentation resides under .work/c18-s3/scan.

## Repair Slice 4 change set

| File relative to repository root | Purpose |
| --- | --- |
| src/engine/decide.ts | Replace retained statement figures and test dated-zero closures against remaining, with separate earlier payment-settled evidence permission. |
| src/engine/relate.ts | Calculate the correction-only end from ordinary and provisional openings, the counted-payment floor and the 14/35 day bounds. |
| src/engine/owner.ts | Select that endpoint for current, payment-dated failed/returned amount matching on actual transfers. |
| src/engine/__tests__/reviewCycle18.test.ts | Exercise S-75–77 and the S-76 supplemental states, dates, money, cards, ordered changes and exact replay. |
| items/FEAT-001-S3/build/C18-S4-REPORT.md | Record grounding, scenario reconciliation, discriminating proof and review status. |
| items/FEAT-001-S3/build/EXECUTION-MAP.md, CONTRACT-LEDGER.md, DEVIATIONS.md, CHANGE-SET.md, implementation/WORK-REPORT.md | Extend the running repair records. |

The original and entry files, explicit absences, candidate patch and checksums are retained under .work/c18-s4.

### C11 S-14 reconciliation

Modified `src/engine/__tests__/decideStatements.test.ts` to check C18-10t on the original S-14 inputs. Added exact per-target checks, applied record and combined-view assertions, and the consumer opening dates. This dispatch also updated this change set, C18-S4-REPORT.md, EXECUTION-MAP.md, CONTRACT-LEDGER.md, DEVIATIONS.md and implementation/WORK-REPORT.md. There are seven tracked modifications, with no production, dependency or scenario changes, additions, deletions or renames. The dispatch snapshots, exact patch, proof logs and preserved-file hashes are under `.work/c18-c11-s14/`.
