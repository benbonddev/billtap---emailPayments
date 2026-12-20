# Recovery r1 coverage map

The subject of this round is G1–G4 in the pinned independent module at `7fede5571de0c24d696acc5c96f7fd839d2dc526`. The cycle-18 report describes observations at `f91b06b`. Its observations, explanations and remedies below are testimony. The recovery gaps ask where that testimony and the governing requirements apply in the current code.

## Requirements, conditions to preserve and gap coverage

| Assignment or authority | What the investigation must distinguish | Missions |
|---|---|---|
| G1, D-011 as amended by D-012, D-013 and D-014 | For one occurrence and earlier cycles, “which statement dates/amounts and payment facts it reads.” Distinguish the balance basis and the closure decision, and the occurrence before and after displacement. Cover open, payment-settled, statement-closed, user-skipped, canceled, redacted and displaced. | M01–M03 |
| D-012, a proposed rule for S3 close | When the prior balance already rests on a statement figure, the later verified statement’s amount supplies the later basis. “Payments that took effect on or before its date are already in it” and a failure after the date adds back, while later counted payments reduce it. A plain second statement with no earlier figure is outside this ruling. | M01–M03 |
| D-013, amending the same-date case in D-012 | “The same figure read again … changes nothing.” Distinguish an amount due dated the same day as a prior “nothing due” closure from other same-date conflicts, which retain current engine behavior pending T-X15. | M01–M03 |
| D-014, a proposed rule for S3 close | Qualified zero amount and zero past due, for the cycle and earlier cycles respectively, close only as specified by as-of-date remaining amount. Otherwise record the dated zero amount on the cycle and close nothing. “A flagged payment alone does not stop a closure.” Compare statement then correction and correction then statement for host entries, accepted email attempts and linked pairs, including boundary and negative cases. | M01–M03 |
| G2 | Failed, returned and cancelled claims, identifiers and amount/dates, both revision classes, and watch, opening and counted-payment bounds. How do selection and pair deduplication vary with current facts? Which bounds have written authority? | M04–M06 |
| G3 | “Membership, a placement anchor, named payments, dates, owner and cards” for receipts and credits, all tiers and candidate states including missing host occurrences. Cover first unplaceable/later placeable, alternative ordering, ambiguity and fallback. | M07–M08 |
| G4 | Identity and selection from provisional resolution to original main-loop output and replay, across normal/leftover/owner units, repeated kinds, multiple interpretations, paired candidates and changes by an earlier unit. Cover each cache, export, durable writer/reader and equality/shape check. | M09–M11 |
| Owner’s review fold mandate | “When a fold extends a rule to another path, carry over every condition the original path holds and test the extension's negative cases.” Identify source-backed branches and negative controls for each family. Reproduction, coverage and contract evidence support later regression design. | M01–M11 |
| Independent module mandate, D-003 and DF-01 | Actual module producers and consumers, written host seams and unsupported histories are distinct evidence classes. DF-01 establishes only that the new repository “has not saved payment-decision records outside repository tests.” It supplies no BillTap deployment facts and does not answer what a new producer emits. | M01, M03–M04, M08–M11 |

D-008’s “nothing above P3” gate, D-004/D-015 and the owner's later resource and publication directions govern the coordinator. They supply no additional recovery code question. The governing review request also requires regression tests at the eventual fold and re-grounding for a recurring defect class.

## Reported observations and probe coverage

The source lists no acceptance cases beyond the findings’ probes. The following are the six historical cases, mapped to the overlapping recovery questions. A current-path trace must establish its own reach.

| Finding | Reported observation and conditions | Recovery coverage |
|---|---|---|
| F1 | $100 receipt Oct 26, $0.00 statement Oct 28, return Nov 2. Remaining 10000 before moving to a successor, then “settled: true, remaining: 0” with empty emailPayments. Reminder suppression was an inferred consequence. | M01–M03, including placement across the move and terminal consumer reach |
| F2 | Nov 10 receipt and reported failures Nov 12/Nov 8 produced R9.kept_as_evidence in one order and R9.ask with receipt_after_return in the other. | M07–M08, membership/order, named identities and final card |
| F3 | Withdrawn $100 Nov 1 without confirmation, live $100 Nov 4 with C123, verified receipt naming C123. Reported R9.ask with another_payment_email naming att-w. | M07–M08, identifier/amount tiers, alternatives and placement |
| F4 | An email payment on Oct and a host entry on Nov both fit. Reported R6.several with which_payment_failed naming Oct alone, no options, empty proposal candidates and an owner listing both. Later staleness was conjectured. | M04–M06, including review and reconcile shapes, candidate pair identity and consumer reach |
| F5 | Two received claims ($100 and $40) in one interpretation. Both reportedly keyed 0:received, with original rules R9.auto and R9.ask and second replay R9.same_payment. C6 admission and downstream overwrite were open in the review. | M09–M11 |
| F6 | Two reversed allocations for one ended attempt. Array order reportedly changed the recorded occurrence but left R6.already_ended and the combined row unchanged. Clock reversal and a suspended-only attempt were extrapolations. | M01, M03–M04, M06, M08–M11, only insofar as these selectors, views and retained identities participate in G1–G4 |

## Suspected explanations and proposed remedies under test

| Source | Explanation the review proposed | Remedy the review proposed | Evidence |
|---|---|---|---|
| F1 | The move carries a balanceAssertion and live allocations while the combined row and add-back use an ended attempt’s last holder. | Carry the row-placing allocations or follow replaces. | M01–M03 |
| F2 | A first match over reportedFailuresOf makes the dates supplied by one array member decisive. | Ask on several or fix the order. | M07–M08 |
| F3 | The withdrawn amount/date check precedes a live confirmation match. | Constrain that amount match or move the number check. | M07–M08 |
| F4 | The owner’s several options and the reconcile/review proposals and cards project different occurrence sets. | Populate occurrences, options and candidates from owner options. | M04–M06 |
| F5 | Event index/kind keys and the replay selector do not distinguish same-kind units. | Record unit position or reject repeated kinds if C6 excludes them. | M09–M11 |
| F6 | relate.ts uses array order where combine.ts uses reversedAt/mergedAt and id. The reported extrapolation concerns device-clock order. | Share a rule, preferably independent of device-clock order. | M01, M03–M04, M06, M08–M11 |

## Strength of guarantee and human questions

- **Statement and correction order.** D-014 specifies what is owed in both orders. Equality of all intermediate mutations, proposals, cards, reminder deliveries and historical records is a stronger claim. M01–M03 distinguish terminal engine amounts, effects actually emitted, and any later consumer.
- **Matching and ambiguity.** Determinism of a selected rule across permutations, preservation of each eligible identity, successful placement of a member, and complete options/revisions on a final card are distinct claims. M04–M08 identify the authorities, producer cases and consumer checks for each. The G2 date question first needs the written contract and exact implementation.
- **Replay.** Matching the original rule alone, selecting the same unit/owner/payment facts, reconstructing the whole proposal, and downstream storage uniqueness are distinct claims. M09–M11 identify which values pass each boundary and which consumers verify them. DF-01 settles the historical population of this repository only.
- **Product questions.** No new owner decision is established by these gaps. The source reserves the proposed statement rules for S3 close and leaves T-X15 awaiting that ruling. Missing code facts, interpreted date bounds and unbuilt consumers remain research or integration questions unless evidence identifies a genuine product choice.
