# C18 repair 4, review 1 disposition

**F1/P1 confirmed and owed. Repair 4 remains open.** Reviewed candidate 5dd687807ab76071fce23888c1a244bf75f80a22, independent return recorded at 3a71096642bdb850086ebf2d7e0ab2d42225b488. I reproduced the reported 20000 versus 10000 cents remaining through the public engine. The only changed input between the two histories is the order in which two verified returns are processed. This fails product 03’s arrival-order requirement. The reviewed code implements the frozen C10a formula literally. Its correction-window contract is insufficient for this history, which requires design adjudication before a fix. One of fourteen repair 4 reviews has been used. Repair 3 remains closed on baa5d7c. Outer S3 remains at 18 of 31.

## Input and expected money

This is the accepted S-77 floor-open setup with a second return. One current, active binding on bill-A accepts the verified signer and captured paid-amount label. The fixed monthly host bill supplies two occurrences. K, due Oct 15, owes 20000 cents. A is a 10000-cent partial payment on K paid Oct 10. B is a 5000-cent partial payment on K paid Nov 1. The host therefore supplies K open with 5000 remaining. L, due Nov 15, is open with a stored Oct 20 statement and an 8000-cent expected amount. K initially has no closure, balance assertion, overlay or hold. The host remains fixed throughout.

Two independent inbox observations return A effective Nov 2 and B effective Nov 3. Both are verified, payment-dated, on the current revision and carry the corresponding paid amount. Neither carries an identifier. Each retains its own fixed send time on the effective date. Both queues are read at the same fixed Nov 5 clock and stored verification time. The probe applies each decision’s changes before processing the second observation and gives newly created overlays distinct synthetic record IDs. It uses no host integration or action handler.

In S-77 floor-open, B’s Nov 1 payment gives A an inclusive Nov 2 correction endpoint. The exact amount identifies A alone on that day. When B’s Nov 3 return is processed, its own ordinary watch still admits B. Under product 03 lines 21 and 155–157, both effective returns must have the same financial result in either delivery order. For these inputs both payments end, giving zero counted and 20000 remaining. Rejecting A in both orders would discard the accepted single-return S-77 result.

## Observed transitions

K starts with 15000 counted and 5000 remaining. Each alert below has high-priority payment_failed monitoring and no card. The target and writes distinguish the alerts.

| Delivered | Return | Link, target and write | K counted / remaining after the decision |
| --- | --- | --- | --- |
| A then B | A, Nov 2 | R6.open.alert, one on K. Failed overlay on A dated Nov 2. | 5000 / 15000 |
| A then B | B, Nov 3 | R6.open.alert, one on K. Failed overlay on B dated Nov 3. | 0 / 20000 |
| B then A | B, Nov 3 | R6.open.alert, one on K. Failed overlay on B dated Nov 3. | 10000 / 10000 |
| B then A | A, Nov 2 | R6.open.alert, none. Ordinary placement moves the alert to L. No overlay, payment change or card. | 10000 / 10000 |

For A, C10a gives ordinary W = Oct 24 from the Oct 10 mark, 14-day floor and Oct 20 opening of L. Nov 15 less the monthly 21-day lead is Oct 25. The latest counted payment on K is initially B on Nov 1, so the provisional opening rises to Nov 2 within A’s 35-day cap. The inclusive union is Nov 2. B’s Nov 3 overlay removes B from the current combined counted payments. When A is evaluated afterward, the latest counted date on K is Oct 10. The provisional end falls to Oct 25. The unchanged Nov 2 return then falls outside A’s match. B’s own ordinary endpoint is Nov 15 in both histories.

The lookup is in owner.ts resolveCorrection’s current-binding, payment-dated failed/returned amount route. relate.ts correctionWatchEnd takes combinedOf(K, evaluationState).countedPayments and derives the floor from those current rows. combine.ts excludes failed host entries and ended email allocations from the current total. A stored failedOn or endedOn later than A’s effective date does not keep B in that lookup. state.ts faithfully applies the selected overlay or attempt changes. Replaying each individual decision from its saved v2 inputs and verdict reconstructs its proposal exactly, including A’s unmatched result. Per-decision replay preserves the erroneous outcome across the two different histories.

## Controls and boundaries

| Variation from the primary fixture | Observed K remaining, A then B / B then A |
| --- | --- |
| Two accepted email attempts with live allocations; amounts alone | 20000 / 10000. The matched decisions fail the attempt and reverse its allocation. The second delivery order leaves A accepted. |
| Give A’s email return its exact confirmation number | 20000 / 20000. Exact identity reaches A after B ends. |
| L’s statement is Nov 2, or no next occurrence is supplied | 20000 / 20000 for each. The ordinary endpoint or the 35-day fallback sustains the match. |
| Move A’s return to the shrunken Oct 25 endpoint, or to Nov 3 past the initial Nov 2 endpoint | 20000 / 20000 at Oct 25. 10000 / 10000 at Nov 3. The disputed interval is above the shorter inclusive end and at or below the longer one. |
| B’s return effective on A’s day, Nov 2, or one day earlier, Nov 1 | 20000 / 10000 in each variant. The original strictly later B end does not define the answer for an equal-day end. In the earlier-end variant, A can be acted on before the engine learns that B had already ended. Simply consulting the known end dates on A’s one evaluation leaves that direction unresolved. |
| A’s return effective Oct 26, before the Nov 1 payment that supplies the floor | 20000 / 10000. The current lookup can use a payment later than the very return being matched. Remembering every previously seen paid mark could preserve that separate mismatch. |

The last two rows are observations for adjudication. They introduce no proposed tie-break, eligibility rule or new accepted figure. On the primary input, B was counted when A’s return took effect, and B ended strictly later. No changed schedule, external edit, ambiguous amount, provisional identity collision or stale token is needed. The pre-repair production at a59f85b rejected A in both permutations of this input, leaving 10000 counted and 10000 remaining. C10a introduced the accepted one-return match and the alternating outcome. The existing S-77 floor-open, floor-settled and floor-pair cases examine a single return with a current counted floor. The existing X27 preservation examples vary statement/return order. Neither comparison settles two genuine returns when one ends the contributor used to match the other.

## Scope and disposition

The product requires effective dates and financial results independent of delivery. Frozen C10a expressly uses the current combined counted rows, adds no persisted deadline and excludes a general guarantee under arbitrary changes to schedule, host or payments. Its specific mechanism therefore explains the observed behavior. In the primary counterexample the external host, statement and two payment facts are fixed; the engine’s own verified return changed the counted set. Treating that return as an unrelated external change would leave a confirmed financial error. The reviewer’s suggested effective-date reconstruction is a candidate direction. Its sufficiency for other effective-date orders, retained evidence, distinct competitors and paired records has not been established. No authorization to broaden correction membership, override finality, change ordinary watches, or reinterpret earlier-revision and scheduled claims follows from this finding.

The synthetic probe is .work/c18-r4-review1/reproduce.cjs. Run `node .work/c18-r4-review1/reproduce.cjs . primary` from the module checkout for the two reported permutations. Omit `primary` for all controls. candidate.jsonl, previous.jsonl and the proof manifest retain the input transitions, proposal effects, counted money and checksums. The developer performed no source or scenario edit, full suite, gate recording or publication. The independent design disposition and a fresh independent review after any authorized repair remain outstanding.
