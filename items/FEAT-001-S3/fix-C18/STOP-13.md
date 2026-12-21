# C18 resource stop after Triage 13

**NOT READY.** Re-entry 3. The C11 approval and handoff have been withdrawn. C12-1 is a P1 in the proposed C10a rule.

## What failed

A synthetic $200 cycle has payments of $100 and $50. Both are returned. When the $100 return arrives first, the engine recognizes both returns and shows $200 due. When the $50 return arrives first, the engine misses the $100 return and shows only $100 due. The same payment, statement, schedule and return dates were supplied in each run. This violates product 03 line 21 and R2. The host-entry and recorded-email routes both reproduce. See ../build/C18-S4-REVIEW-1.md, C18-S4-DISPOSITION-1.md, C18-S4-INV-1.md and C18-S4-ADJ-2.md.

The reviewed commit was 5dd687807ab76071fce23888c1a244bf75f80a22. The production and test bytes at baa5d7c9a2d40520cb320217923307745d285579 still match. The clean unfiltered run passed all 1,128 tests in 35 suites, both TypeScript checks and the 91-file guard. This sequence was outside the suite. The reproduction and supporting records are saved at 6fe8505a44339f4cc0e367954c45eb6d6599fe7c. From the module root with locked dependencies installed, run `node items/FEAT-001-S3/evidence/C18-return-order.cjs . primary`. Compare the two final balances. Omit primary for all 20 synthetic histories, and append --advance for increasing decision times. Successful replay does not establish order independence.

## Resource position on 2026-12-21

| Counter | Used and limit |
| --- | --- |
| Deep assignments | 166/166 plus the sole stop assessment, 167 charged. No authority for 168. |
| Impact research | 10/10. Round c10 was for C7b. |
| Problem research | No round on C12-1. Limit 7 per question set. Preserve earlier consumption and incomplete historical records as described in BUDGET.md. |
| Additional approach gates | 3/6 |
| Deep review cycles and total returns | 12/22 and 12/40, including this external adjudication once |
| Individual repair code reviews | 1/14, 2/14, 3/14 and 1/14 respectively. The first three cleared individually. Repair 4 did not. |
| Integrated repair review | 0/15. Method allowance 3 with the D-004 and December 20 increases. |
| Outer S3 review | 18/31. No passing cycle yet. |

## Remaining work

Keep the approved scope, the existing lineage and all prior findings and preservation evidence. The superseded C11 contract is evidence only. After DC-7, record the exact answer in the item and SOURCE.md and verify the Git checkpoint before commissioning more work. Continue only within the new authorization. Reconcile the evidence from the tested candidate with the historical research basis before relying on older premises.

The next work concerns C12-1. Establish a stable correction rule with independent evidence about effective dates, same-day and future cases, ended transfers, multiple candidates, authority, links, overlays and application of a second decision. The reviewer’s proposed direction is unproved. Test any remedy against both orders while retaining the accepted one-return case. Do not accept dropping the older match in both orders or adding unconditional reversal authority. Keep replay and the original statement and balance cases in the comparison.

A revised mechanism needs the applicable impact and premise checks, a scoped approach review when required, an independent closer and a fresh freeze. Work and compare affected scenarios independently before changing expectations. Then implement, prove the regression, rerun full validation, resume repair 4 at review 2 and recheck affected earlier obligations. Integrated review, the outer S3 review beginning at cycle 19, final verification, the closing contract and queue work remain. There is no host integration or merge in this checkpoint.

## Settled without the owner

No open owner product decision. DIAGNOSIS.md §37 reports no earlier formal settled items. Section 42 records the C11 fold. Triage 13 adds no settled row. The single-return acceptance, scope and preservation work continue under their prior authorities. Product 03 line 21 and R2 already settle the delivery-order obligation. The specific remedy remains a technical question. The resource decision is separate.

## Options for DC-7

The design reached the agreed 166 assignments and all 10 impact rounds. Assignment 167 is the single required stop assessment and counts toward the total. No further design assignment is authorized. The existing rule can leave $100 owing on a synthetic $200 cycle after both payments were returned. See fix-C18/STOP-13.md for the assessment.

- **Recommended.** Raise the total design assignment ceiling from 166 to 191, including 167 already used, and impact rounds from 10 to 14. Up to 24 new assignments and four impact rounds allow targeted research on both payment sources, impact and premise checks, any required approach review and a fresh independent closer. Stop as soon as the work clears. This is a ceiling, not an estimate of mandatory usage.
- **Smaller extension.** Raise total assignments to 179 and impact rounds to 12. This permits 12 new assignments and two impact rounds with a higher chance of another stop before clearance.
- **Keep the current limits.** Leave repair 4 and S3 parked on the item branch. Keep the three individually cleared repairs and the reproduction as a narrower engineering handoff. It cannot clear S3 or authorize a release with this P1 open.

No other counter would change. No reset, change in product requirements, access to real data, edits to BillTap or merge to main is requested. The matching rule is a technical design responsibility.

## Stop assessment 167, returned verbatim

verdict: triaged

All 37 requested IDs are triaged in SCOPE.md. The required outcomes remain in the existing repair; C7b belongs with C7/F4, and the new C12-1 P1 requires revising C10a's correction-window design. The reviewed candidate follows the insufficient current-counted-payment formula. The same two verified returns can therefore leave 20000 versus 10000 cents owing solely by delivery order. The primary defect is owed under the existing effective-date/arrival-order contract, not a new owner product choice.

The consultation is complete; the repair is NOT READY and the freeze remains withdrawn. No algorithm, budget extension, design fold, implementation, gate, second triage or publication is authorized by this return. The owner decides any resource extension; the coordinator reports the actual counters from its live ledger, which was not part of this packet.

Further work after authorized resume: re-ground and revise C10a for C12-1 while preserving the accepted single-return match and all existing correction guards; derive and verify the primary two-return permutations and supplied limiting controls.
Further work after authorized resume: carry the changed contract through the existing impact/premise/gate/review route and resume the required build proof; do not treat this triage as clearance.
Further work at S3 close: record shipped module contracts and separately owed S6/host consumer obligations in context/CONTRACTS.md.

Files: out/SCOPE.md; out/RESULT.md; out/EVIDENCE.json.

## Direction

Keep the four-slice repair and every required outcome. Preserve the allocation/lineage and repeated-key guards already built in the historical source. Keep the C3/C4/C5/C6/C7/C9/C10/C11 amendments and C7a/C7b in their current owners. The new C12 P1 reopens C10a's correction-window contract: the reviewed implementation follows that contract, and the contract allows delivery order of two genuine returns to change the final money. The smallest coherent next work is to repair that timeline dependency inside C10a while preserving the accepted single-return behavior, C10b's evidence-only retention and the other established conditions. This triage does not choose the replacement algorithm.

The common concern is treating a present projection as the complete fact needed later. One placement is not all affected occurrences; one last-held allocation is not every allocation reversed by a correction; a current counted-payment set is not necessarily the qualifying set for an earlier effective correction; a later evaluation snapshot is not the earlier selection snapshot. State each rule at its actual consumer: non-picker coverage at C7, selection reconstruction at C11, and delivery-independent effective-date correction behavior at C10a. Real placement pickers keep their offered-key contract.

The item remains **NOT READY**. This is the sole charged post-exhaustion assessment, not permission for another dispatch, research round, fold, gate, build or publication. TRIAGE.md names exhausted dispatch and impact counters; SOURCE.md's DC-6 changes only the prior total-dispatch ceiling to 166 and retains the other limits. The live consumed-counter ledger is not supplied here, so the coordinator must report its actual values rather than infer or reset them. More budget or dropping an explicit required outcome remains the owner's decision. No listed technical item requires a new product-policy decision on this evidence. C12 cannot be parked as an unrelated ticket or excluded on DF-01 without narrowing an owed financial result.

### Evidence basis

Unqualified application citations in the table mean the historical active source at `7fede5571de0c24d696acc5c96f7fd839d2dc526`, not the later build. C12 citations explicitly mean immutable blobs at reviewed candidate `5dd687807ab76071fce23888c1a244bf75f80a22`, read only through `git show` in the current workspace. Packet citations are `in/` copies and are **working-tree, uncommitted** evidence; their content digests follow. Older research retains its own stated revision, execution method and reach. A researcher reporting a probe is not a probe rerun by this consult.

The packet includes all report families, the original source/findings and raises, prior scope history, the current change/approach/design, both later gates, V1–V9 and the original C12 review/investigation/disposition/reproduction material. It was inventoried and its factual answers, relevant branches, counterexamples and reported reach examined for the listed obligations. Direct checking concentrated on the authority boundary, allocation/lineage, nested normalization, group/anchor, correction/link/overlay, cached-selection/replay and new C12 endpoint paths. No application tests or synthetic reproductions were executed here, no dependencies installed, and no deployed data, forbidden BillTap source, other dispatch, diagnosis, register answers or changelog was read. The supplied reproduction remains reported execution evidence; its mechanism and the primary dates were checked statically.

The current project promises deterministic, explainable on-device decisions, verified authority for money changes, and questions when rules cannot decide (`in/project/context/MODULE.md`, `in/project/AUTHORITY.md`, spec 00 principles 3–7 and 03). The foundation stage and later S6/host boundary remain explicit. Neither an absent application implementation nor the dated no-external-decision fact proves an existing protection. The only historical external remediation exclusion carried below is P2 nonunique old contexts: **exposure: none held (DF-01, 2026-12-07)**, limited to this new repository and conditional on the built fresh guards; it covers no earlier BillTap population and no supported new producer defect.

### Dispositions

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C1 | fix-now | F1/R1 requires lineage to preserve the ended-payment row used for add-back. The pinned lineage branch already rekeys every allocation and moves a key whose only state is an allocation (src/engine/displace.ts:63–77); combine still locates rows through allocation occurrences (combine.ts:282–327). Leaving this guarantee out can restore false settled. | Preserve Slice 1. Demonstrate ended-only and mixed-mark lineage with unchanged marks and independently worked successor money; retain the no-successor control. Do not absorb T-X2's separate field-merge policy. | architect-recommendation |
| C2 | fix-now | F6's shared state/last-holder rule also supports C1 and C7. allocation.ts:14–60 already distinguishes live, suspended and ended and ranks a live allocation ahead of a suspended one. This is one representative selector, not a complete occurrence projection. | Preserve Slice 1's state/rank matrix and withdrawn live-plus-suspended regression. Keep the established S6 strictly-later end-instant obligation separately; do not substitute id ordering for chronology. | architect-recommendation |
| C3 | fix-now | R2 and the owner's recurring-class fold cover direct entry points, nested recorded membership and semantic operands. The current canonicalizer leaves nested membership in parent ties/context (canonical.ts:70–106), and applyChanges begins with raw arrays (state.ts:50–55). e1 A/C, c7 A/B and V5 P24/P26 establish that equal canonical output can still carry the wrong financial meaning. | Slice 2 owns normalization before positional reads and parent ties, purpose-specific operands, raw/context/codec observations and purity. Preserve duplicates, absence, evidence sequence, operation order, index-before-date order and independent identifier matching. Equal-meaning ambiguity remains T-X7. | architect-recommendation |
| C4 | fix-now | F3/R3 still fails if withdrawn amount matching masks a named live payment or the first unplaceable group member masks later anchors (owner.ts:423–456; V5 P06; recovery G3 M07/M08). Triage 10 already places the complete winning tier before anchor selection. | Keep Slice 3's full number/amount membership and first placeable existing anchor, including absent-host retained keys; all-unplaceable receipt groups remain terminal. Preserve sole scheduled placement and all original date/conflict conditions. | architect-recommendation |
| C5 | fix-now | F2's harm is a likely retry silently kept because one fitting failure date wins. Current numbered-ended, amount-ended and reported routes each reduce too early (owner.ts:418–477; V5 P07; recovery G3). Sorting alone does not resolve straddling dates. | Compare against every fitting date in the selected tier, including unplaceable members. Missing end dates cannot prove all-on-or-before. Keep report number matching, same-email behavior and existing cross-tier priority; reports acquire no invented payment identity. | architect-recommendation |
| C6 | fix-now | The credit path is the same several-possible-payments class already repaired for host entries. owner.ts:706–714 still picks one accepted attempt and can miss a later usable anchor. The existing Ask can therefore name the wrong payment/cycle (03:29,44,114; V5 P08; Triage 10). | Slice 3 keeps number precedence, whole winning group, all IDs and first allocated anchor. Preserve terminal host/home fallback for an all-unallocated group, lifecycle/watch guards and T-X8/T-X18 boundaries. | architect-recommendation |
| C7 | fix-now | F4/R4 is an occurrence-coverage obligation at the pure producer. Payment selection, placement anchor, offered options and coverage are separate. The old singleton builders remain visible at historical source decide.ts:668–685; C7a/C7b and the new c9/c10 evidence complete the coverage meaning without moving action implementation into S3. | Slice 3 owns the non-picker projection, C7a allocation keys and C7b associated host keys. Preserve anchor, actual candidates/options, IDs, amounts, changes and effects. Future S6 owns transport, secondary-key revision propagation, stamping, stale/redecision and chosen-action proof; these are unbuilt, not present protection. | architect-recommendation |
| C7a | fix-now | C10-1's split witness remains inside F4. One lastHeldAllocation cannot describe all allocations that a whole-attempt correction reverses (historical allocation.ts:59–60; decide.ts:374–391). The contract permits splits (03:16), and exported applyChanges admits allocations independently. New IMPACT-c9-g3 confirms per-unit prefix/state and the absent application boundary; it replaces Triage 12's missing-report note, not the obligation. | Keep unit, retained last-held and every same-attempt allocation key without reversedAt, using the evaluation prefix; retain suspended/merged and missing-host keys. Prove split Review/Reconcile, ID/order variants, duplicate-key collapse and unchanged money/options. A supported input is not unreachable because its high-level producer or deployment was not observed. | architect-recommendation |
| C7b | fix-now | New since Triage 12. A named attempt can reach linkedPaymentId outside every allocation occurrence; failed overlay projection follows payment ID across supplied host occurrences (historical decide.ts:365–391; combine.ts:333–343). Existing implicit pairing can expose additional partners on allocation keys. IMPACT-c10-g1/g2, V9/P33 and 05_GATE.md independently support the narrower coverage-only amendment. Without it, a financially affected host occurrence can remain outside R4's coverage. | Keep the current C7b contract at DESIGN.md:396–430: explicit-link precedence even when absent, otherwise actual full pairing-map results on relevant allocated host keys, then every host occurrence listing those IDs. Preserve competitor/manual/overlay rules, evaluation-prefix identity, absent-match semantics and picker exceptions. C18-7k/7l must discriminate remote linked keys, implicit secondary partners, repeated IDs and unchanged financial/choice fields. No new matching, pair writer, identity validator or application action is authorized. | architect-recommendation |
| C8 | fix-now | The current-producer guard remains F5/R5 and DD-47's authorized boundary, already built before deciding (decide.ts:128–169). Triage 10 excluded only historical external-record remediation, not this guard or valid current-producer replay. c8 G4 confirms generic JSON storage, the dedicated decoder and direct replay are different boundaries. | Preserve distinct repeated-kind/index diagnostics and valid same-kind-across-events/interpretations controls. Keep historical remediation excluded at P2 with exposure: none held (DF-01, 2026-12-07), contingent on current guards no longer producing that malformed layout. Earlier BillTap is outside DF-01. S6's recoverable seam answer remains owed. | architect-recommendation |
| C9 | fix-now | D-011/D-012/D-013 explicitly put newer statement figures and same-figure handling in this repair. Current apply_statement can leave an older assertion in place (state.ts:143–157), and combine gives that assertion precedence (combine.ts:150–169). C2-1 also shows balance idempotence must not suppress independent expected/minimum metadata. | Slice 4 preserves D-013's exact scope and C18-9a–9h, including newer positive figures and same-date zero-closure lifting. Keep other equal-date conflicts and plain second-statement admission in their existing tickets. | architect-recommendation |
| C10 | fix-now | D-014 still requires both statement/return orders and correct add-back; zero retention and closure permission remain distinct (SOURCE.md:180–188; DESIGN.md:804–845; X32). New C12 evidence additionally shows that the current C10a formula is insufficient for two verified returns: a later-effective correction removes another correction's qualifying floor. Its literal implementation does not satisfy R2 (candidate 5dd6878 relate.ts:135–144; combine.ts:125–134). | Slice 4 keeps C9/C10b and their existing negatives/S-14 supplement. Reopen only the insufficient C10a correction-matching contract and its affected proof, with C12-1 as one obligation; the designer chooses the mechanism under the existing mandate. Preserve ordinary watches, 35-day cap, trust/revision/date/lifecycle/identifier guards, rival pooling and no extra settlement authority. Neither past gate clearance nor a deterministic wrong rejection closes C12. | architect-recommendation |
| C11 | fix-now | R5 requires reconstructing the original selected unit, not only storing unique keys. Historical decide caches first-main resolution while evaluation state advances (decide.ts:178–201); replay freshly selects and can manufacture an empty placeholder (replay.ts:46–64). Recovery G4, c7f G, c8 and V6/V7 distinguish the snapshots and cross-bill reads. New V8/V9/c9/c10 reinforce the evaluation-prefix/association boundary without establishing external uniqueness. | Keep Slice 2's complete already-supplied selection/evaluation states, exact key plus nullable kind and ordinary refinement, with equal-state elision. Preserve canonical absence, duplicates, ordered evidence, provisional IDs and normal/tail paths. Compare public tuple plus selected/card identities after raw/codec replay; measure bytes/work. This per-decision replay repair does not make two live correction histories converge and cannot substitute for C12's C10a repair. No new capacity or refusal policy follows. | architect-recommendation |
| F1 | fix-now | The original P1 is the lineage/add-back obligation, now implemented by C1/C2 at the pinned source (SOURCE findings; displace.ts:63–77; combine.ts:290–327). No deployment fact excludes a supported lineage operation. | Preserve and prove C18-1a/1b and the ended-only gate control. Built source is not a reopened approval gate. | architect-recommendation |
| F2 | fix-now | The original P2 is still a required several-failure and determinism fold; current owner.ts:459–477 still chooses one fitting failure. No planned S6 supplier ordering can establish the correct relation. | C3/C5 own the root, with independently correct Ask/evidence-only outcomes before permutation equality. | architect-recommendation |
| F3 | fix-now | A live number-named payment must survive the unrelated withdrawn amount route. The current step order still exposes the reviewed case (owner.ts:423–441; V5 P06). Undo being an unbuilt higher-level writer does not narrow the owner's explicit F3 assignment. | C4 owns live/ended/withdrawn membership and original negative conditions; C7 owns resulting occurrence coverage. | architect-recommendation |
| F4 | fix-now | The original cross-cycle correction names plural payment identities on a singleton card anchor (SOURCE.md F4; historical owner.ts:679–687 and decide.ts:668–685). DD-23's question stamps and current accepted allocation/link inputs make the missing keys material. C7a/C7b address the complete producer footprint. Absence of act/S6 is an availability limit, not an already-enforced cheaper protection. | One required pure-engine repair with C7/C7a/C7b. Preserve actual placement-picker exclusions and independently specified candidate/option meanings. Record the later S6 bridge, association transport, secondary-key stamping and stale-action acceptance checks in context/CONTRACTS.md at close; do not claim them built from producer tests. | architect-recommendation |
| F5 | fix-now | The repeated-kind producer is now refused under C8; valid current inputs still expose separate C11 replay loss. Historical absence does not excuse either supported-producer obligation (V5 P10/P27; recovery G4; c8 G3/G4). | Preserve C8 and complete C11. Only historical malformed-context remediation keeps Triage 10's dated exclusion; do not broaden it to every old-looking or current replay defect. | architect-recommendation |
| F6 | fix-now | The shared-rule half is built by C2 (allocation.ts:14–60; combine.ts:298–325; relate.ts:100). The independent device-clock half remains the previously assigned S6 injection obligation, not a new reason to redesign engine clocks. | Preserve Slice 1's ranking proofs. Carry the strictly-later end-mark requirement and backward-clock/tie check to S6/CONTRACTS at close, as existing Triage 1/3 require; its unbuilt status remains visible. | architect-recommendation |
| C1-1 | fix-now | The raise identifies an unauthorized cross-event reordering, not a need for a new product policy. Current DESIGN C18-3m keeps event index ahead of dates across events, while equal-rank failed/returned within one event has its own order (DESIGN:284–296,496; V5 P23). | Preserve C3's numeric index-before-date comparator and reverse-date two-event control. This is the designer's existing technical repair under the mandate, not a fresh owner question. | architect-recommendation |
| C1-2 | fix-now | Reported failures have dates/claims and no attempt or host-payment identity to name. Inventing names would change the contract. Current C18-5a/5c/5e define observable relation, owner/anchor and actual attempt references (DESIGN:524–528; V5 P18). | C5 tests Ask versus kept evidence, real IDs only, full fitting dates and one attempt when the same failure also appears as a same-email report. Preserve no invented report ID or schema expansion. | architect-recommendation |
| C1-3 | fix-now | The displaced-payment picker has offered destinations distinct from the suspended source key (displace.ts:83–99). DD-23 uses the attempt revision for pickers; current C18-7e expressly preserves offered-key membership. The proposed global union must not erase this exception. | Preserve the actual picker exception and producer inventory, with S-62/C18-7e. C7a applies to non-picker questions; do not add the displaced source as an offered choice. | architect-recommendation |
| C1-4 | fix-now | R1 needs a discriminator that fails when the ended row is lost; a partial host entry can conceal that failure. C18-1b explicitly pins settled intent and the successor host-entry assumption, giving 6000 rather than the unfixed 0 (DESIGN C18-1b; SOURCE F1; original raise). | Preserve the independently worked money observation and its host-read fixture provenance. A move-count assertion alone does not prove the add-back/settle behavior. | architect-recommendation |
| C1-9 | fix-now | An older nothing_due closure can dominate a newer zero assertion, so D-014's owed result requires handling that closure too. Current C18-10g expressly covers the old-closure/two-arrival-orders case (DESIGN:585; combine.ts:140). | Keep with C10/Slice 4. Demonstrate clear_closure plus zero@newDate and the later returned payment's add-back; do not merely assert that a new balance record was written. | architect-recommendation |
| C1-12 | fix-now | This repeats C1-1's cross-event ordering exposure. Current C18-3m and V5 P23 address exactly the otherwise invisible change. No additional policy or independent scope expansion follows. | One obligation with C1-1/C3; preserve the explicit reverse-date event-index control, rather than add a second repair. | architect-recommendation |
| C2-1 | fix-now | D-013's same-figure idempotence governs the stored balance figure. It does not authorize dropping a statement's expected/minimum metadata. Current C18-9h separates those observations (DESIGN:573; SOURCE D-013; original C2.closer observation). | Keep the balance unchanged while writing independently qualified metadata. Include the minimum/card-result control and an idempotence case that would fail without C9(c). Do not manufacture provenance for a seeded cross-email equal-date fixture. | architect-recommendation |
| C3-1 | fix-now | A withdrawn attempt with live and suspended allocations distinguishes state rank; an accepted attempt or array permutations alone need not exercise last-held mapping. allocation.ts already ranks live over suspended, and combine.ts:306–310 uses the selector for withdrawn rows. | Preserve C18-2b with withdrawn lifecycle, both ID orders and the row on the live allocation's cycle; no new helper or financial rule is needed. | architect-recommendation |
| C4-1 | fix-now | The F3 root includes ended number matches and competing withdrawn/failed amount matches. Current C4/C5 membership contracts and C18-4e/4f cover those cases (DESIGN:705–742,522–523); leaving only live-number precedence would repeat the same shortcut. | Preserve exact-number tier before unrelated amount matches, the complete chosen group, existing date/conflict limits and its stated Ask relation. Cross-tier reported-failure priority remains T-X28. | architect-recommendation |
| C4-2 | fix-now | A scheduled receipt placement's two_cycles card offers current destination keys, while its ended source allocation can be on a closed key. It is an actual cycle picker, covered by DD-23 attempt revision, not an ordinary several-payment question (owner.ts:390–400; decide.ts:835–841; C18-7f). | Keep occurrences equal to offered option keys and exclude the old closed key in C18-7f. A correction with several possible payments is not thereby a cycle picker. | architect-recommendation |
| C5-1 | fix-now | The report-number route exists independently of amount/date; when both have matching numbers, the amount route is intentionally closed. Dropping it can turn a known returned transfer into a new payment (owner.ts:468–477; original reviewCycle7 references). Current C18-5f states the route and competing-attempt control. | Keep that route in C5's winning failure tier, with its failure-date relation and no invented report identity. Preserve existing cross-tier precedence and the C2-number negative. No new report-over-attempt policy is chosen. | architect-recommendation |
| C7-1 | fix-now | The external review establishes that alphabetic amount order made a wrong money fallback deterministic. Current credit and scheduled readers still admit anyAmount fallbacks (owner.ts:705; in/REPORT-e1-gA/B; V5 P24). This remains R2/R3, not a user-selected fallback menu. | C3 uses semantic financial operands and independent display provenance. Prove missing scheduled/credit meanings cannot create matching money/holds, while valid identifier-only behavior survives. A qualified extractor fallback must bring scheduled meaning/provenance; the actual producer remains FEAT-002/S6 work. | architect-recommendation |
| C7-2 | fix-now | Nested membership order still survives in canonical context and equal-parent ties (canonical.ts:74–106; e1 C; c7 A; V6 P30). The report grouped evidenceIds with membership, but evidence is an ordered recorded sequence, so that list cannot be sorted indiscriminately. | C3 normalizes every enumerated unordered nested list before parent ties and captures it consistently. Compare raw/codec context bytes as well as replay. Preserve evidence prefixes, append-once behavior, duplicates, absence and operation order. | architect-recommendation |
| X31-recovery | fix-now | The supplied recovery excerpt gives a valid generic-statement/receipt cache history whose candidate statementSeen differs from evaluation state; the qualifying-amount control removes the divergence. The source cache/context/replay branches support that distinction (decide.ts:184–192,550–588,962,1026–1063; replay.ts:46–64). Triage 10 already placed it in C11. | Keep one C11 obligation. Demonstrate the discriminating history and control after transport, including selected identity. The excerpt is source-derived; this consult ran no probe and does not relabel it executed. c7f G's separately reported executions retain their own provenance. | architect-recommendation |
| X32-recovery | fix-now | A payment-settled earlier cycle currently loses the zero cutoff because !isOpen skips it, even when correction matching succeeds. With host 15000 and payment 10000, fallback arithmetic and zero@T add-back are observably different (decide.ts:978; combine.ts:150–169; recovery G1; Triage 10). | C10b/Slice 4 retains qualified zero separately from closure permission. Prove 10000 remaining on the zero basis in both orders, including the Oct23 ordinary-watch control, host/email/paired forms and all new-path exclusions. | architect-recommendation |
| C9-1 | fix-now | The raise's unresolved-preservation premise is stale against the supplied current DESIGN: B7 now names the S-14 exception, C18-10t requires the August evidence-only write, and Slice 4 names the exact test/supplement (DESIGN:253,932,1138). The pinned S-14 inputs have a counted August payment and no August CycleState (decideStatements.test.ts:72–100); state.ts:33–46 can create one from the host. The metadata write serves the already-owed C10b cutoff without changing immediate spending/remaining or adding closure. | Preserve original scenario/input history and independently derive/review the named supplement before the narrow test amendment. Replace only August untouched/the exact three-change count; assert the exact four changes, zero target/date and applied results plus unchanged September/October outcomes. No invented age/existing-state gate, relaxed multiset or new retention policy. The raise's 2c14f48 test execution was not independently checked at this pinned source. | architect-recommendation |
| C10-1 | fix-now | New split coverage evidence in Triage 12 remains valid. This is not T-X23's picker amount or T-X22's scheduled visibility. Last-held returns one representative; correctionChanges reverses all unreversed allocations (historical allocation.ts:59–60; decide.ts:374–385; c9 G1/G2). New c9 G3 is supplied and reaches the source/consumer boundary rather than an implemented act handler. | Keep one obligation with C7a/F4. Prove complete non-picker coverage on the same prefix, including local refs, mixed marks and absent-host keys, while preserving attempt amount, anchor, financial writes and real options. The earlier missing c9 report is no longer a decisive gap; an unbuilt S6 consumer remains a separately owned obligation. | architect-recommendation |
| C12-1 | fix-now | The primary P1 is owed under spec 03:21, the owner's root-class fold and R2. RAISE-C12-1.md adjudicates the defect as design-wrong; C18-S4-INV-1.md and C18-S4-DISPOSITION-1.md report independent executions. Direct candidate-blob inspection confirms C10a's current-counted floor and its removal by a failure. With fixed payments A $100 Oct10/B $50 Nov1 on a $200 cycle, next due Nov15/statement Oct20, A return Nov2 then B return Nov3 leaves $200; reversing delivery leaves $100. These are supported decide/applyChanges histories, so DF-01 does not exclude them. | C10a/Slice 4 must preserve the already accepted primary single-return match while producing the same correct final financial result for both primary delivery orders: both payments ended, counted 0, remaining 20000. Re-ground the timeline dependency before selecting a mechanism. The review's as-of reconstruction is counsel, not a demonstrated complete algorithm; the supplied same-day, earlier-ending and future-floor controls must receive independently derived results. Prove host/email and existing paired representations, rival/identifier/finality controls, statement-order cases and codec replay. No arbitrary external-change promise or new correction-membership rule follows. | architect-recommendation |

### Decision records and strongest counterexamples

Keep C12-1 within C10a/Slice 4 and reopen its insufficient technical contract · spec 03:21 already makes effective money independent of delivery; the candidate follows DESIGN.md:767–802 and loses the Nov1 floor after B fails, so a literal implementation is not a defense of the owed outcome · reject treating the two engine-applied returns as arbitrary external host/schedule mutation, historical-only exposure, an S6-only concern, or satisfaction by returning to uniform rejection of the accepted S-77 match · decided-by: architect-recommendation · premises: [P29, P32, P33, S13-P1, S13-P2].

Keep C7b within C7/F4 producer coverage · existing explicit links, actual implicit pairing and payment-ID overlay projection reach host keys outside allocation placement, while the current card schema already carries the wider set · reject inventing host-ID uniqueness or adding every plausible equal-amount entry; reject treating a coverage key as an extra payment choice or money authority · decided-by: architect-recommendation · premises: [P09, P18, P19, P20, P32, P33, S13-P3].

Keep C11's two complete already-supplied states and exact unit reconstruction in its existing scope · cached selection and subsequent evaluation are observably distinct, and global input joins make bill-only deletion unsafe without unproved invariants · reject treating replay of each stored proposal as proof that two different live correction histories converge; reject a new capacity/refusal policy unsupported by a measured breach or authorization · decided-by: architect-recommendation · premises: [P29, P30, P31, S13-P2].

S13-P1 — **verified source and supported arithmetic; reported execution separately attributed.** At candidate 5dd6878, `correctionWatchEnd` iterates only current `combinedOf(K).countedPayments` (relate.ts:135–144). Failed host rows are excluded (combine.ts:108–134). The current-revision payment-dated failed/returned amount route calls that helper (owner.ts:640–675). For A mark Oct10, W=Oct24; provisional next opening is Oct25; counted B paid Nov1 raises it to Nov2, inside A's Nov14 cap. Removing B leaves Oct25. A's Nov2 return therefore changes eligibility with B's delivery. `RAISE-C12-1.md:1–24`, `C18-S4-INV-1.md:18–45` and `C18-S4-DISPOSITION-1.md:12–45` supply the independent execution/controls. This consult did not execute them.

S13-P2 — **verified authority; supported inference about the needed repair boundary.** Product 03:14–21 retains final failure/effective dates and forbids arrival order deciding money. The current design's R2 repeats that behavior (DESIGN.md:197–205); its C10a paragraph expressly labels the endpoint a technical proposal, not an owner-selected algorithm (DESIGN.md:799–802). SOURCE's standing mandate leaves ordinary design gaps to the designer. C12's fixed external inputs and engine-created correction prefix do not fit an exception for arbitrary external schedule/host mutation. Per-decision saved-input replay can faithfully preserve either wrong-history result; it does not remove the inter-history defect. The observed earlier/same-day contributor-ending and future-paid-floor controls mean simply retaining every paid mark, or consulting only known end dates at one evaluation, is **unverified** as a complete solution. This triage approves neither.

S13-P3 — **verified historical source; new research and gate independently corroborate it.** `pairOf` trusts an explicit link before any host presence/placement test (decide.ts:365–372); corrections emit its failed overlay (374–391); `cycleFacts` selects overlays by payment ID membership without a bill filter (combine.ts:333–343). Last-held/unreversed allocation sets therefore do not bound linked host effects. `IMPACT-c10-g1.md` M01–M03, `IMPACT-c10-g2.md` M04–M06, its follow-up, V9/P33 and `05_GATE.md` establish the current boundary. Their absent mapper/act and issued-population observations remain partial/excluded at those boundaries. They do not refute the engine producer obligation or establish deployed collisions.

The strongest contrary cases are preserved: exact identifiers already bypass C12's amount/date window; later/no next statement can keep the ordinary endpoint long enough; a return outside both endpoints must not be admitted just to force equality; actual cycle pickers exclude unoffered source keys; an explicit link absent from host adds no fabricated key and activates no implicit fallback; all-unplaceable membership keeps its current terminal contract; full replay capture has size/work costs to measure. These limits restrict the implementation and proof, not the already-owed primary financial result.

### Continuity and remaining authority

No decisive source or deployment fact is missing for these scope dispositions. The scope consult is complete, while C12's replacement mechanism and its proof remain open technical work. This report neither folds the external raise nor clears its design gate, closer, code review or build. The supplied C7b gate is fits-as-is, and c9 group 3 is now present; neither grants more resource budget or clears the later C12 defect.

The caller owns the existing artifacts: append this whole return as Triage 13 in `fix-C18/SCOPE.md`; keep C12-1 with its original P1 and design-wrong adjudication in the existing raise/register trail; identify C10a's exact changed contract/proof in DESIGN.md, CHANGE.md and APPROACH.md after an authorized resume, preserving C10b and its narrow S-14 supplement. Preserve the C7a/C7b producer/consumer separation and C11 capture/version obligations. At S3 close, `context/CONTRACTS.md` must distinguish what shipped from the separately owed S6 clock, identity, version-dispatch, host-key propagation, mapper, stamps and action proofs. No parallel product canon or new ticket is created here.

No new `settled` rows are returned. The coordinator still carries any earlier effective settled-without-owner decisions in the stop report, with their cited sources; this consult does not recast a resource stop or its own earlier recommendation as settled. The owner's budget decision is separate from all per-item fix-now recommendations. If no additional budget is granted, retain the withdrawn-freeze/NOT READY state and park at the saved stop; do not silently accept the known P1 or hand the superseded design to an implementer.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: actual-runtime-identifier-not-exposed
requested_model: gpt-6.1-sol
requested_effort: xhigh
model_note: dispatch pin recorded; exact runtime model and independence cannot be authenticated from tool output
tree:
  - repository: /workspace/scratch/23f000ce3682/ep
    head: "6fe8505a44339f4cc0e367954c45eb6d6599fe7c"
    uncommitted_paths_read:
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10-g2.md
        sha256: 59dedecd5853fd675d4dd92031ffec7236dfabe3dca8fb9b44d1bb5aaef3ca1c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gE.md
        sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C9-1.md
        sha256: b581ec2aafabc1909e8f048901395d74d734292f19ca7785a1dfd40bc8cdab96
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g4.md
        sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gG.md
        sha256: f672f225d8e2ee90ad9a0baf19800cf626aa06ae968aff65708fc137cc4d5b82
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/SOURCE.md
        sha256: 5eb304058a9596cd0028f98fd6ab608dfc6d129570cba7349520570ad3034b46
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g2.md
        sha256: 9b3192ffcf8d53ec4c80048cae88487c7b34dec4a1f2c2d0af034dcf17d313b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C2.closer.md
        sha256: 41d0ccaa127ecf6d282b7a6e9d9d145803806cb90c05e1a4fe2b5d1ad30aa2dd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g2.md
        sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C7-1.md
        sha256: 9bd2c66307a9b945e032b0b1af87e250cb80d20c35b1f9b5338d519c462b71f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g4.md
        sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g5.md
        sha256: 81b841724d690c9e76ec65248628a4ba1f688d2b8165718d36a822e922bd7cbe
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g1.md
        sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-DISPOSITION-1.md
        sha256: c2fe0f9f416c4067ffb3fdbebad9ce98baee873911ab3fefaa4e359da1c678b7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/TRIAGE.md
        sha256: ebec4a174154fd757617a22822f886f6b3fbccf258a8bde275b566b0b07171c1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g3.md
        sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g3.md
        sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gC.md
        sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gB.md
        sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g1.md
        sha256: 25365b6f3b58ed0df52c249cdd7382c3aa425b8a5019f7b3744a57cd47213a11
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g1.md
        sha256: 120eaf2591dd2078d127c44e579239b753c01593d430afce9c2f768605f39bcf
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-INV-1.md
        sha256: 09ebb10be45b7b8d52aa922ea936b79c58627fe31d365a066128059424d43485
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-9.md
        sha256: 5f0ed3038065f7b3f59afeeab8115ac417bbbf15a189f3cb6866d15cb4a7979c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C4-2.md
        sha256: ac97a790153fecb83f64e5415ffd29e3a89669d1004c4e0b2a65334fcbc58bbd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g5.md
        sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gA.md
        sha256: ef281bc5739549a93bed3b304da7e619391090c659cf2217dc2865bd9756b39d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C3-1.md
        sha256: 15ab563694a9b34a06087ff2340b09157defde385b062d2badd007e3272830cb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gC.md
        sha256: 9fdcd923b309241de443a209a81fe4a5db22619d4a683b8895b389ef0b79e191
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g3.md
        sha256: 77ab98d500fb79a2879e2514f07d721e427f1cb64dde64730ddc13abe276bb74
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gB.md
        sha256: f6acc798f3ab5ccdf64b4e4bac50d1a6faced416aa22e1fc1cb0f611c8bb5659
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/05_GATE-3.md
        sha256: 3668062f489f1628b62a81b2811df8a34e63df8bce33be0939c702803591aa57
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gB.md
        sha256: a2249d3bb26685a2f22fff2de8650888b7f433aae59aa2190288b088cb64aa08
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g4.md
        sha256: cfc8f8fe5da2c7a3568fd27da1bf26d0295cd938183c322c0e1f2cb8841aed28
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10f-g2.md
        sha256: 9ea33caaef17972d0826ef94f8e595b593a69f2502f5831831f2b6b4a2b0c76a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-9.md
        sha256: c97d09af52822c24316a439d6c02fd4354cbcee5b55cde859b5bdbf42fb1c551
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gD.md
        sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gE.md
        sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g1.md
        sha256: 8c96ded20feb288bfa69075334010acd4297e851fc079c73b21e828c80eb4b18
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g2.md
        sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C4-1.md
        sha256: 30d555534677be8a6408a32a9138fb5a327ecaaeb8a3a17e777deef389830462
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g2.md
        sha256: 38bedfad915d3d84b57ce7006d26ec02f05c335f3221011c82296119356f711c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g4.md
        sha256: ee34c23d2324940a76e0e4d8f1073fd181299d99a8b1b2c9ab330375895873c6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g4.md
        sha256: f7fe166a9de00c4f85e043bcaad9a01bce1d82f071fba8958c19a3a06213aea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-e1-gA.md
        sha256: baf69d0afb25508040af4db151e13608f0e6bb20c5c8851f51e1ccdb0026d432
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9f-g2.md
        sha256: c19991093aeaebf6adeca0ab280c033cc4b113d9fa54c2a4c158940e82b8cfb2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g5.md
        sha256: 530d80cb2c51d4f8b4f75069029d1fde3c5027fffa7730aba0798d9695764840
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gB.md
        sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g5.md
        sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C7-2.md
        sha256: 7d2673d1e70a681a8940d0d6c068304743d18e2b64ab13a32de840c5ba59d6b2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gC.md
        sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/SCOPE.md
        sha256: f4cb3946d51505c961b0effdb68ff308e5976f282ed95b3fb1aa70a878754b2c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g1.md
        sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g2.md
        sha256: 0fd082c14fc2fac186ae9514cb19922e097ef3256f7043c2ced620ab12fad91b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/CHANGE.md
        sha256: 99bfce5b8b2daa60e2ce9877cc5668b7b4492070d5c6a4b200cbe3b332325da1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-1.md
        sha256: d9220825e88a7e5b7f9cc1303bad73d316673858245f4a60c1afdf98a655d096
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g2.md
        sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g6.md
        sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-4.md
        sha256: 64756b1b2d7d7306016bb5f811dae3e1093659771436ba42490987049b1d44fc
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-3.md
        sha256: 4a0e53cccc0f67fc09be925066ba91954fecae485de65edc1f635988609d6d88
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g6.md
        sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g3.md
        sha256: 9ef382ef7ee9312a6bab5f89f1cb3226e0cf99c34f2db030d1b5eed6e7504536
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-1.md
        sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g1.md
        sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-7.md
        sha256: 2ab9c71e6b87bcfc798699d2fb76bb81d26191d788657daa5bee0362bc45c1da
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gA.md
        sha256: 26163d9196b6555df001320933d7749a35995514d2da2f8c81f6c24f9369a652
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gG.md
        sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c10-g1.md
        sha256: 0b409055417d17481a501d3c96d0b877a35680d93e619b0cda0d7c7f9ce6185a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gG.md
        sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/05_GATE.md
        sha256: 007e848eef030866ddf31be72bb5b51c3d68b10dd77f2935735f5fe02c6ee14a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g1.md
        sha256: 4682369a5d30c4339b8beb31bef32afb669cb1b4e3ceac36bd1602896a068444
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/APPROACH.md
        sha256: 6c2935105506946c7f533323d29dd3f5f57c3e7509196749aef2567918467c8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gF.md
        sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g6.md
        sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g3.md
        sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-5.md
        sha256: b2a2d942d3addadbfbfec5662844ffa8e26cb2a1ec4bac33ad79341a75be085a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g3.md
        sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-X31-recovery.md
        sha256: 55209a39fd9d667f22fbe34f6d60653068d65c5e6e71d4bfeb131e50e06e3e05
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g4.md
        sha256: 77c710f0dbf50fd12a2229c95317b0c3da3400fc1f91f8eb8562f7cdb1fee321
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g3.md
        sha256: 2710d3cf1f4c4fdc409b11ef760b27650319137b5a19657e5536e3d6639024f4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c4-g4.md
        sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-6.md
        sha256: e3a2c81bddafa279c96eb11e449633bb11ee5e1a0c6abbfec9da8948b3b80cbb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g1.md
        sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-S4-REVIEW-1.md
        sha256: 6e5990807d03394012ffcb576e1c69e7a218efaa53a0c32068bd1fe6d4d149d8
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g2.md
        sha256: b525c7766cc4ccfadf79a41cf1fd3cc8f8a6ebcd395b367d4084a62ecdab62d5
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-8.md
        sha256: 0a1c08062e7f360fd2024b5af7c774be693ac974284543b9b4e38a09aa71b7e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C12-1.md
        sha256: e5d98335aee3517c34a3861fb7aa5a8468278541fd43ee7c4c6c2612b0529048
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-2.md
        sha256: 8627a4888a8aa579da49087af7036fb9c0f4f34e4a354f4a325d6156c252c7a4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gG.md
        sha256: a6ec9ba70cba9b5db514b4895510c4cfd15447976ca847ad39ccafbc25682e09
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/C18-return-order.cjs
        sha256: 4d36ddfbc8ea5d3bad3ca7854509f8553cb85fccb8939ab95c7129aa74d8e8d3
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g7.md
        sha256: fbad33c880e016b37421970e4c55cf0a9f33f3849e9da3bf2b3ac7ea5e45352f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g1.md
        sha256: 90f6e8f32d9034a7d4eee96d85c353e22e52f9e7b2026868be9d47c44b0fbead
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g3.md
        sha256: 0c8cb453cce3a7068478bf0a5517a333abc777926cb88e2692102a7651f2e384
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1-g2.md
        sha256: 1b977115c74dbbffeb52ec536bc1db7d3648d80aca427f9044d2ef959352d83c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g1.md
        sha256: 61566e92ae486c8b3f2c8c99e2dd7a722d397db8ae112ce382e736f5836edea2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c8-g3.md
        sha256: 28f3e9856c602e2e341cd469e4006f22634646803806a1262e50c27c7c9bc6e9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c9-g2.md
        sha256: cf0c33ac9208c95be8a9cf2b55ea65a2e7427f3f5d537b258060caa7d9cc4f78
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C10-1.md
        sha256: f994844eb926bf17eef196226869c91f35a20820a859254fede8dbdeedb9c598
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g6.md
        sha256: 77eda5afc3b63cac95ca4c7aaa0c7cbbd453bf76d96d0aae64e2358abc0cdf3f
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-source-change-1f-g3.md
        sha256: 4a129c591e41d5ae79edd53d33f4d696a0f15cd6177e688b3a3d0fdc54f627b9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gC.md
        sha256: 2804a9fd24ba1a2f31cf72edb76a8cbd6d0f3ef0d1d412320e0b70959d827f36
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gD.md
        sha256: 8f77035fd7936ebeab4929c41e30ed1152926f234e3702dfc439f834e80833f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g1.md
        sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gD.md
        sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-4.md
        sha256: 3513647c5270a4f1068ea390d2cbc7b68f68326a85549825521d3e9d50a6190e
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c2-g4.md
        sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-X32-recovery.md
        sha256: 93b71ce377648c63fbd37043351c87aba94a91f49b041d6f27532066bc410ae2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/VERIFICATION-2.md
        sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/DESIGN.md
        sha256: d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g5.md
        sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-recovery-r1-g2.md
        sha256: 76790a9eddcc275e3066e6491b48ad1ac5ab1e7e40e0c5b8967078496e480a6a
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g3.md
        sha256: bcc1beeed13feaab6dbc0f35664a1b4bbc24a3858eadd59fff9a840565d99380
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g4.md
        sha256: d4c1aa695ec1c56d69fbd1ec658c77df2b1cdec369603770b9588364fe3f6d8c
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p2-g5.md
        sha256: aa3446cf9b28aa3b2c6fb8054be432edb2d9e6e0c4ac03467c3a4e1df3a801bb
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c3-g2.md
        sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1-gA.md
        sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c5-g6.md
        sha256: 22b71c6c363727d6c5543ba9a6f9064f667a95e7fd9310caa61e0926527d82b3
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C5-1.md
        sha256: 04332ddae09ae05fd6984d75597805909979f2aeda2d89909628620f63a90260
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c1f-gA.md
        sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g1.md
        sha256: 56321da1637696fa0cb0cdbe2b8aabe3298562da7c7c56b1626d2086a006bd9b
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g3.md
        sha256: a8bb4e60bc220c7ae31d3fe68d86d7fd495f4b0aca7af8a0531b7baa8b79cac9
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-3.md
        sha256: f74c38ca837a8aa0e5552b0f5be27a0d7b53196dc314dc4bcd56f1719cdc4885
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g3.md
        sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g4.md
        sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gC.md
        sha256: c347aa62985f8df4447805f51d7350cd94cf6aaa9c9b339dcb13ee8d8c90a234
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/RAISE-C1-12.md
        sha256: 7206e9ee64a3b2c53749d0850fdc2e9a7655839b374833e584d9d88766e8caf6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7f-gB.md
        sha256: f4c24f2aae1b913df81179bd74021fde60126607609bffb732b177d625bc036d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gF.md
        sha256: 46fd884e0e13cc6ca3847a1aa024a1c762d784a90e82c18f1a58cbd5573cfe62
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/CONTEXT.md
        sha256: cbbf5290630906a6df6327dad930c42a81199ed945f12c2625c48189f2ffbce1
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-v1-g7.md
        sha256: ea93f514e6de8ce650a0a336cc3e0429ea0e983aa88eab04a8fcbcd3f07bde80
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1f-g2.md
        sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/REPORT-p1-g5.md
        sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/IMPACT-c7-gE.md
        sha256: fa8522248cb6e9370f1cf2753b5fda87e2b15c89c7b296f26c002348b903c522
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/STANDING.md
        sha256: e334f2273b1bb03837ebdbbfba1110656c33c106fb992e683ed2848f245bb105
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/AUTHORITY.md
        sha256: 66d0d8b1b0d0bfd41607fabf846e78c21e2bff019a574147aff3791de9688d57
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/WORKSPACE.yaml
        sha256: af0c21912f78492fa52b2efc5d73df5f1444f35beb0a2d3130675cfa7ed96599
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/decisions/DECISIONS.md
        sha256: 5b076c50eeda1e7bef82dd16151eaba4bb03a5075031a2ad94b42d320fac3f49
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/roles/chatgpt.yaml
        sha256: e118ddc6302f857b37f3feb05b31077dd483e4288218f4069fd64e5dcca16bb6
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/MODULE.md
        sha256: 66767d7fdda07f25d6a0beeda973906b072aea03f8d5f80065df16700da7d73d
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/SCOPE.md
        sha256: 28526ec250f47cf18f744a3c366905828581a7d0ae6eb6308c676ced05d996f2
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/HOST-REFERENCE.md
        sha256: afb84db29c046ea7f1a1f10f3cd47bcb70319876e51bafed731f3a36b9801830
      - path: items/FEAT-001-S3/fix-C18/dispatch/167-architect-stop-13/in/project/context/CONTRACTS.md
        sha256: d01ca7c5d6b46c0e5625c34ab08c7126fd587b804184bc4f86b67d0c29dec01d
  - repository: /workspace/scratch/628c0886f810/emailpayments-resume-src
    head: "7fede5571de0c24d696acc5c96f7fd839d2dc526"
    uncommitted_paths_read: []
candidate_blob_evidence:
  repository: /workspace/scratch/23f000ce3682/ep
  revision: "5dd687807ab76071fce23888c1a244bf75f80a22"
  access: immutable git-show blobs, never the later working tree
digest_manifest: EVIDENCE.json
```

The fixed historical design exports are not a separate checked-out application repository; their registered source revision and byte digests are retained in EVIDENCE.json. This report makes no claim about their directory having a Git HEAD. All initially hashed packet/source/fixed-reference/method files and both repository HEADs are rechecked before return. See the manifest’s final stability result; only this dispatch’s out/ files are written.

Final stability check: both HEADs unchanged; all 172 captured file digests and 6 immutable candidate-blob digests unchanged. Historical source evidence is clean (`uncommitted_paths_read: []`); this does not assert that the whole working workspace is clean.

Reproduction reach: `in/C18-return-order.cjs` preserves the host input, applies each proposal before the next observation, assigns distinct synthetic saved overlay IDs, and asserts per-decision replay equality. Its successful exit intentionally does not assert delivery-order independence. The reported financial defect and controls are observations to adjudicate, not a passing independence test. This consult read the script and did not run it.
