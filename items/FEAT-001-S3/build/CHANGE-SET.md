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
