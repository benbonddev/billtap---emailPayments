# Source-change coverage for re-entry 1

GAPS.md supplies thirteen file paths and no diagnosis, requested remedy or required answer. The requirement for this round is to research the difference between historical f91b06b and active 7fede55 for those paths. The historical review observations and probes concern f91b06b. Their continued applicability at 7fede55 is open.

| Gap, verbatim | Missions |
|---|---|
| src/engine/__tests__/fixturesA.ts | M06 |
| src/engine/__tests__/permute.ts | M06 |
| src/engine/__tests__/reviewCycle18.test.ts | M06 |
| src/engine/allocation.ts | M01, M02 |
| src/engine/canonical.ts | M05 |
| src/engine/combine.ts | M01, M02 |
| src/engine/decide.ts | M02, M03, M04, M05 |
| src/engine/displace.ts | M01, M02 |
| src/engine/index.ts | M05 |
| src/engine/owner.ts | M03, M04 |
| src/engine/relate.ts | M02, M03 |
| src/engine/replay.ts | M05 |
| src/engine/state.ts | M01, M02 |

## Historical observations and claims to test against the delta

| Reported acceptance case or condition | Historical explanation and remedy offered as claims | Missions |
|---|---|---|
| F1. Oct 26 $100 receipt, Oct 28 $0 statement, Nov 2 return, then a move to a replacement occurrence; compare the original and replacement balances and payment rows. | The report attributes the difference to moving only live allocations and suggests moving last-held rows or following replaces. | M01, M02, M06 |
| F2. Nov 10 receipt with Nov 12 failure and Nov 8 return, supplied in both orders; compare rule and card. | The report attributes the difference to first-match selection and suggests asking or ordering the matches. | M03, M06 |
| F3. Undone Nov 1 payment, live Nov 4 payment named C123, equal amounts, verified receipt naming C123; compare matched attempt and outcome. | The report attributes the result to match precedence and proposes changing the amount or identifier step. | M03, M06 |
| F4. One eligible email payment on Oct and one user entry on Nov; inspect the correction card and proposal, including the review branch where applicable. | The report attributes incomplete identity coverage to several-link handling and suggests deriving occurrences, options and candidates from owner options. The downstream staleness effect was conjecture. | M03, M04, M06 |
| F5. Two received claims, $100 and $40, in one event; compare keys and replay with each original decision under the accepted input contract. | The report cites event index and kind as the key, and suggests a per-claim position or input rejection if C6 forbids the case. | M05, M06 |
| F6. Two reversed allocations supplied in opposite orders, plus the cited suspended-only and device-clock conditions; compare recorded occurrence, row placement and effects. | The report describes separate selection rules and proposes shared selection independent of the device clock. | M01, M02, M06 |

## Authority, retained requirements and open strength

The owner's instruction requires folding at the root with a regression asserting the spec, re-grounding a recurring class and retaining conditions and negative cases when a rule is extended. M01–M05 compare the affected mechanisms and branches; M06 inventories executable evidence. D-012 through D-014 govern the statement conditions connected to M01. D-008's review gate, D-004 and D-015's resource ceilings and D-003's independent-module boundary are procedural constraints. A source comparison does not decide a gate or authorize host changes.

Keep separate the guarantees about one fixture versus the entire reachable input class (M01–M06), producer-supplied card options versus downstream staleness or action (M04), and a reproducible decision key versus any deployed store's actual contents (M05). No additional acceptance case, product choice or deployment fact is supplied by the gap list. Historical product rulings retain their recorded status.
