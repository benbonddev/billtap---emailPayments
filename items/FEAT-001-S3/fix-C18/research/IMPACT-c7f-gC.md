# F-C-01 research report

## Read boundary and revision

Application root: `/workspace/scratch/628c0886f810/emailpayments-resume-src`, pinned revision `7fede5571de0c24d696acc5c96f7fd839d2dc526` from this dispatch's context. Only its `src/` and `context/` were searched/read. The fixed registered design references `08_HANDOFF.md`, `04_DECISIONS.md`, `S3-DESIGN-NOTES.md`, and `D-014-governing-excerpt.md` were searched for the named identifier. No other dispatch, candidate, review, Git history, external repository, deployed store, or prior implementation was read. Isolation is procedural. No application code was run or changed.

## F-C-01 · B/A · named case attribution

**Answer: unresolved; trail cold.** The registered sources searched do not expose the literal case `C18-5f`, its receipt/report input identities, or its amount/date/number values. Consequently this report cannot assign a concrete `CardSpec` or `DecisionProposal` to that name. It would be a guess to rename another test or choose literal inputs for it. This is an absence within the searched registered text, not a claim that the case does not exist in withheld records or elsewhere.

### Searches and attribution boundary

Three different searches were used before stopping named-case attribution:

1. **Literal and spelling search:** `rg -n -i 'c18[-_ ]?5f|c18|5f' src context`, and the same expression against the four fixed design references. The full named identifier had no hit. Broad `5f` hits in digest test vectors were unrelated hexadecimal text; broad C18 hits were other case labels.
2. **File/case registration search:** `rg --files src context -g '*C18*' -g '*5f*' -g '*receipt*' -g '*report*'` had no matching path. All case-label matches in `src/engine/__tests__/reviewCycle18.test.ts` were inspected through the C18 search. Its introductory comment says that case IDs come from the fix's Contracts, “Cases”; that is a reference to an unregistered record, not the literal case or its input (`src/engine/__tests__/reviewCycle18.test.ts:1`). The inspected file contains C18-1, C18-2, C18-3 and C18-8 labels; for example its final registered group is C18-8a/b/c (`src/engine/__tests__/reviewCycle18.test.ts:725`, `src/engine/__tests__/reviewCycle18.test.ts:729`, `src/engine/__tests__/reviewCycle18.test.ts:741`, `src/engine/__tests__/reviewCycle18.test.ts:750`).
3. **Behavior/representation search:** `reportedFailures|ReportedFailure|paymentNumber|receiptNumber|report.*number|number.*report` across `src context`, followed by `confirmationNumber`, `receipt_after_return`, `failed_after`, and decision/card consumers. This located the receipt/report predicate below, and real tests for it, but no alias or registration tying any of those inputs to `C18-5f` (`src/engine/owner.ts:468`, `src/engine/__tests__/reviewCycle7.test.ts:28`, `src/engine/__tests__/reviewCycle9.test.ts:85`).

The observation that would settle attribution is a registered source or literal fixture containing `C18-5f` and its complete `DecideInput` (or a source mapping that name to a specific existing fixture). The path and fixture must include the surrounding host/binding/verdict/state inputs, because the number predicate alone does not determine the final first-match rule (`src/engine/decide.ts:566`, `src/engine/rules.ts:216`).

### Located contract and producer/consumer path, independently of the missing name

The following is **observed** source behavior and **derived** boolean behavior of the located predicate. It does not identify C18-5f.

- `ClaimView` retains a stored claim's kind, amounts, effective date and date meaning, identifiers, optional confirmation number and schedule ID, and text agreement (`src/engine/types.ts:38`). The stored Claim schema defines `confirmationNumber` and `scheduleId` as optional strings (`src/records/records.ts:100`, `src/records/records.ts:110`).
- `EngineState.reportedFailures` is optional; the type comment specifies verified earlier failed/returned/cancelled claims with no known payment, while `ReportedFailure` itself carries `billId`, `claim`, and `observationId` (`src/engine/types.ts:61`, `src/engine/types.ts:71`). This comment describes the expected input contract; the located collector explicitly filters kind and bill rather than inspecting each report's verification (`src/engine/owner.ts:307`).
- The collector combines failure/return/cancellation claims from the candidate and email with earlier reports for the same bill (`src/engine/owner.ts:307`). Receipt resolution checks withdrawn/known/same/failed stored attempts before this report branch, so a report match is not guaranteed to be the branch reached (`src/engine/owner.ts:423`, `src/engine/owner.ts:434`, `src/engine/owner.ts:444`, `src/engine/owner.ts:458`).
- At the report branch, a receipt with a defined confirmation number matches a report with the same confirmation number directly. Otherwise the fallback requires a defined matching amount, disallows the case where both numbers are defined, and requires either a watched failure date or a receipt strictly after the failure and no later than five days after it (`src/engine/owner.ts:468`). For a failure/return/cancellation, `claimAmount` prefers paid, then scheduled, then any usable amount (`src/engine/relate.ts:189`).

For the report predicate specifically, the exact optional-number partition is:

| Receipt confirmation number | Report confirmation number | Number effect at this branch |
|---|---|---|
| defined | same defined string | Direct match; this disjunct does not require equal amounts or the fallback date tests. |
| defined | different defined string | Direct match false; amount/date fallback blocked. |
| defined | absent | Direct match false; amount/date fallback permitted. |
| absent | defined | Direct match false; amount/date fallback permitted. |
| absent | absent | Direct match false; amount/date fallback permitted. |

Every row is derived from `src/engine/owner.ts:469` through `src/engine/owner.ts:473`. “Absent” here means `undefined`, the explicit test in the code; this table does not invent a normalization rule for empty strings. The report branch differs structurally from the separate stored-attempt conflict helper, which returns true only when both numbers are defined and different (`src/engine/relate.ts:122`).

If a report matches, resolution assigns the receipt to an occurrence and returns an owner plus `attemptIds: []`; its relation is `failed_on_or_before` when the receipt date is on/before the report date, otherwise `failed_after` (`src/engine/owner.ts:474`, `src/engine/owner.ts:418`). This changes the returned resolution, not an existing payment store.

`receivedFacts` copies that relation into receipt facts (`src/engine/decide.ts:313`). `decideUnit` computes facts, takes the first matching outcome rule, builds its result, and returns a proposal containing outcome, rule, result, reasons, owner, changes, effects, cards, and version-1 replay inputs (`src/engine/decide.ts:566`, `src/engine/decide.ts:575`). Earlier mail/binding/trust gates can decide before receipt rules (`src/engine/rules.ts:51`). Subject to those earlier rules, `failed_on_or_before` reaches `R9.kept_as_evidence`, outcome `ignore` (`src/engine/rules.ts:180`); `failed_after` cannot meet the `relation === 'new'` Auto rule, and reaches Ask when its owner is one/early/several (`src/engine/rules.ts:190`, `src/engine/rules.ts:198`).

For a single-owner Ask with `failed_after`, `askCard` constructs `receipt_after_return`, actions `record` and `reject`, wording reason `receipt_after_return`, the receipt amount/date, owner bill/occurrence, verification flag, medium priority, and mapped attempt references (`src/engine/decide.ts:822`, `src/engine/decide.ts:857`). In the report match branch that reference list is empty because resolution returned no attempts (`src/engine/owner.ts:477`). An Ignore proposal starts with empty changes/effects/cards and returns them for `R9.kept_as_evidence`; its only evidence-attachment exceptions name other rule IDs (`src/engine/decide.ts:634`, `src/engine/decide.ts:647`).

The observable boundary established here is the returned `DecisionProposal[]`: `decide` appends proposals, applies their declared changes to its local working state for later units, and returns proposals (`src/engine/decide.ts:166`, `src/engine/decide.ts:189`, `src/engine/decide.ts:203`). The public engine entry exports that function and the CardSpec/DecisionProposal types (`src/engine/index.ts:4`, `src/engine/index.ts:20`). No literal C18-5f proposal was observed, and no UI or persistence result for that case was inferred.

### Disconfirming cases checked

The actual C7 tests use a receipt of 10000 cents dated 2026-10-10 and a return of 10000 cents dated 2026-10-14, both confirmation `C1`; the later-read return input uses observation `obs-0` and asserts no `create_attempt` (`src/engine/__tests__/reviewCycle7.test.ts:29`, `src/engine/__tests__/reviewCycle7.test.ts:48`). These literal values are available, but their source names them cycle 7 cases, not C18-5f (`src/engine/__tests__/reviewCycle7.test.ts:1`, `src/engine/__tests__/reviewCycle7.test.ts:28`).

The C9 countercase supplies a 10000-cent receipt dated 2026-10-03 and an earlier report of a 10000-cent return dated 2026-11-04 with `obs-0`, and asserts `create_attempt` (`src/engine/__tests__/reviewCycle9.test.ts:85`). This demonstrates why matching amounts alone is insufficient to attribute a report/receipt outcome: the date/watch context is part of the located predicate (`src/engine/owner.ts:472`). It is not a mapping to C18-5f.

**What surprised me:** the C18 test header explicitly points outside the allowed source tree to the fix's Contracts/Cases, but the visible source does not contain the requested case label (`src/engine/__tests__/reviewCycle18.test.ts:1`). Also, equal defined confirmation numbers bypass the amount/date fallback checks at this particular report branch (`src/engine/owner.ts:469`). Neither observation supplies the missing literal input.

**Coverage line:** Enumerated `rg --files src context`; searched all text under `src/` and `context/` with the literal/case, filename, and semantic strategies above; searched the four fixed design references for C18/5f. Read relevant sections of `src/engine/{owner,relate,decide,rules,types,index}.ts`, `src/records/records.ts`, `src/engine/__tests__/{reviewCycle18,reviewCycle7,reviewCycle9}.test.ts`; searched consumers in `src/{app,ports,store,testing,records,core}`. No history or execution. Label-to-literal-input attribution remains unresolved; predicate/returned-proposal mechanics are observed/derived only.

## Cross-mission discoveries

Only one mission was dispatched. No additional out-of-group question was found. The unresolved question is the named-case source registration itself.

## Partial / trail-cold missions

F-C-01 remains partial because the named input is not present in the registered text searched. The exact settling observation and the three search methods are recorded above. No preferred solution is proposed.
