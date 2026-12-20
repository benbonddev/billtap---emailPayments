# Seventh-round coverage map

The entries below are proposals in CHANGE.md. Each cell identifies the missions that establish the underlying code facts for that direction. The two C3 rows and the two C10 rows separate independent evidence within their respective entries.

| Entry and outcome | Relies on | Depends on it | Competes with | Through time | Newly possible |
|---|---|---|---|---|---|
| C3 nested membership, direct entry normalization, tie and rank behavior | M01 | M03, M23 | M03 | M02 | M03 |
| C3 semantic amounts, receipt display and provenance | M04 | M05 | M05 | M06 | M05 |
| C4 receipt number/amount membership and placement | M07 | M08 | M08 | M10 | M08 |
| C5 failure-date relation and report/attempt placement | M07 | M08, M09 | M08 | M09, M10 | M09 |
| C6 credit number/amount groups, anchor, ownership and facts | M11 | M12 | M12 | M13 | M12 |
| C10 correction endpoint and match pool | M14 | M15 | M15 | M16 | M15 |
| C10 earlier-cycle zero evidence and closure | M17 | M18 | M18 | M19 | M18 |
| C11 cached selection/evaluation state, exact context and replay | M20, M21 | M22, M23 | M22 | M20, M21 | M22, M23 |

## Distinctions the evidence needs to settle

- **C3 ordering.** M01–M03 cover each specified membership, preserved duplicates/absence, evidence sequence, operation order, primary and full tie keys, purity, KIND_RANK dependencies, and no extra refusal. M23 reaches serialized context using both snapshots.
- **C3 amount.** M04–M06 distinguish received/paid, scheduled/scheduled, credit/credit, past_due/past_due, statement priority and correction paid → scheduled → sole usable USD → absent. They separate zero from missing, identifier matches from amount matches, and receipt-only display/provenance from financial operands. Qualified scheduled extraction and equal-meaning inputs are controls; X7 is carried separately.
- **C4.** M07–M10 separate exact live-number membership from ended/withdrawn membership and unrelated lower tiers. The comparisons cover sole live and scheduled, several live, withdrawn with/without live, T0/T2/T3 date/conflict predicates, full member IDs versus (effectiveDate,id) placement order, last-held/receipt-home alternatives, absent host and terminal null. M08 follows C7 only as a consumer.
- **C5.** M07–M10 cover all fitting attempts and reports, including evidence without a placeable identity; receipt-relative comparison across all dates, absent dates, same-email and report-number routes, the two relation values, report-only assignReceipt/home, tier precedence and kept-as-evidence effects.
- **C6.** M11–M13 cover lifecycle, exact number and amount/watch group membership, ordered/absent allocation anchors, retained missing-host keys, all attempt IDs, matchesPayment and existing_attempt, terminal host-entry/home, and competing host/email routes.
- **C10 endpoint.** The proposal is max(W, min(mark+35, max(mark+14, provisional opening))). M14–M16 establish how W and the immediate due/key-ordered next occurrence are computed; how due minus 21 days monthly or round(0.7×cycleDays) otherwise and the day after the latest counted payment relate to settlement; what missing bill/key/next means; how mark/claim/end inclusivity, revision/dateMeaning and lifecycle affect matching. They cover the one-pool and identifier/linked-pair interactions, unchanged ordinary watch consumers, finality and add-back in both D-014 orders.
- **C10 retention.** M17–M19 distinguish qualified later-statement dated template zero past_due, undated or statement_balance controls, newer/equal/conflicting evidence, open-cycle hypothetical-zero closure, and earlier settled counted-payment-bearing cycles with cancellation/closure/redaction controls. They track evidence-only retention independently from settlement permission, effects/cards/clear/hold, and C9 own-cycle metadata.
- **C11.** M20–M23 distinguish provisional, first main and pre-unit evaluation state, normal/leftover paths, candidate/primary/refinement semantics, projected union and event filters, null versus full selectionState, and canonical-byte equality. They cover the v2 14-key context, original nullable claimKind and exact eventKey including :owner, selectionState or state for selection, evaluation-state refinement, unique/missing/ambiguous matches, v1 decoder null and direct version rejection before context use, shallow checks and checkFacts, generic {} storage, public outcome/rule/facts versus internal replayProposal subject/selection, and outer owner/facts as competing sources.

C1/C2/C7/C8/C9 and the carried statement guard have no independently changed entry in this round. References to them above locate dependencies or controls.
