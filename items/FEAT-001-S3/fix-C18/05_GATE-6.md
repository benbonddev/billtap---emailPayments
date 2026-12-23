---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: [caller to set]
map_source: inline-unreviewed
date: 2026-12-23
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, re-entry amendment (C10c / C10d)

## Proposal (verbatim summary)
A correction's reach is computed from payments that still count, so ending one payment shortens another's reach. C10c computes reach from an as-paid reading of the state, in three reads of `resolveCorrection`. C10d gives a receipt that meets a known failure the same end date a stored payment gets, with the receipt itself added to the as-paid state on its currently assigned cycle. Nothing is stored. One S-77 expectation is replaced through a new scenario supplement.

## Inline Map (inline, unreviewed)
Source: `/home/claude/ep-src` at baa5d7c9, clean tree.
- **Reach.** `watchEndsFor` (relate.ts:114) and `correctionWatchEnd` (relate.ts:135) use the next cycle's opening. `windowOpens` (relate.ts:80) raises it to the day after the previous cycle's latest counted payment, only if that cycle is settled.
- **Stored payments.** `resolveCorrection` (owner.ts:624) has two amount routes. Money that went out uses the watch end. A scheduled payment uses a flat 35 days (owner.ts:649-656).
- **Receipts.** `watchedAt` (owner.ts:329) serves `namesReceived` (owner.ts:300) and the reported-failure filter (owner.ts:478). It takes `assignReceipt(...).occurrence`, which is only the oldest cycle when several could own the receipt (owner.ts:551).
- **Settlement.** On a variable bill, Auto also writes a settled amount (`variableSettlement`, called from `autoChanges` in decide.ts). That can settle a cycle the payment amount alone would not.

## Assumption Ledger
| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | Ending one payment shortens another's reach | verified | relate.ts:87-93, 140; combine.ts:125-134. Run at baseline: $200 owed in one order, $100 in the other |
| 2 | C10c makes two returns order-independent | verified for the cases run | Prototype: $200 in both orders. Earlier sender: both payments end in both orders; at baseline one stays accepted |
| 3 | C10d gives one result in three readings on a plain fixed bill | verified for the cases run | Prototype sweep of payment-dated, sent-dated and cancelled corrections from 3 receipt dates, 0-36 days later (capped at Nov 30): no money differences. Also none with another payment ended (12 cases) |
| 4 | The receipt added as an accepted payment reproduces what a stored receipt does to the cycle | **wrong** | Omits the settled amount Auto writes on a variable bill. See M1 |
| 5 | A receipt always has one assigned cycle in the current state | **wrong** | owner.ts:551 can return several. See M2 |
| 6 | A receipt and its own correction give the same money "for every kind and date meaning, also when another payment has ended" | **wrong** | M1, M2, M3 |
| 7 | Exactly one existing expectation changes | verified | Prototype engine suite: 800 of 801 pass. The one failure is reviewCycle18.test.ts:2530, mode `same-email` |
| 8 | `ReportedFailure` names no sender revision | verified | types.ts:71-75 |
| 9 | An earlier sender's untied correction has no owner | verified | owner.ts:697 |
| 10 | S6 will never put an earlier sender's correction in `reportedFailures` | unverified | S6 is unbuilt; correctly recorded as an obligation |
| 11 | Later decisions carry later instants (B3) | unverified | External producer premise; correctly recorded as an obligation |
| 12 | Changing the date functions themselves would move receipt placement and credits | verified | `windowOpens` is read by owner.ts:219, 257, 266, 412, 549, 555; `watchEnds`/`watchEndsFor` by resolveCredit, owner.ts:717, 733 |

## Verdict & Reasoning
**(d) incomplete.** The direction fits. A derived reading inside the owner resolver is the smallest change that addresses both stated problems. It stores nothing, leaves the shared date functions alone, and the prototype confirms both headline fixes.

It cannot clear because C10d's central guarantee is false as written in three supported cases. In the first, the change creates an order difference the baseline does not have, and that difference leaves a returned payment counted as paid (R1, R2).

The runs used my own throwaway prototype of the text, now deleted. They show what the stated rule produces, not what a later build must produce.

## Missing Elements
**M1. The settlement a receipt brings with it (new regression).** C10d adds the receipt "as an accepted payment on the cycle". On a variable bill, Auto also writes a settled amount.
- Setup: variable bill, range $80-$200, whole-bill setting on, cycle due Oct 15 with $160 owed. A $50 payment of Nov 1 was returned Nov 2. A $100 receipt is dated Oct 10. Its return is sent-dated Oct 27.

| Reading | Baseline: this cycle owes | Prototype: this cycle owes |
|---|---|---|
| Receipt, then return | $0 | $100 |
| Return, then receipt | $0 | **$0, receipt recorded as paid by Auto** |
| Same email | $0 | **$0, receipt recorded as paid by Auto** |

- The same split occurs on Oct 31 and Nov 2, and for a cancellation.
- Adding the settled amount to the hypothetical reading made the return tie in all three readings, which confirms the cause.
- Needed: state that the comparison includes every cycle effect recording the receipt would have, or define the exact boundary. Add a variable-bill case to the proof.
- Also state the expected balance. Once tied, stored-first owes $100 because the settled amount survives the return, while return-first owes the full $160. Payment-dated returns show this too, and the baseline already has it on Oct 25. "Same money" needs a ruling or an exclusion here.

**M2. A receipt that several open cycles could own.** An ended payment can reopen an older cycle, so this arises in the "another payment has ended" case the proof names. C10d does not say which cycle's end applies; the code takes the oldest.
- Setup: $100 due each on Oct 15 and Nov 15. The October payment ended Oct 12. A $100 receipt is dated Nov 1 and returned Nov 16. The receipt asks which cycle, and the user picks November (simulated, since the application action is unbuilt).
- Receipt first: the return ties and November owes $100. Return first, or same email: the card carries no known failure, and November shows $0 owed. Baseline behaves the same.
- Needed: a rule for the several-cycle case, or an explicit exclusion with an owner for the stale-answer risk.

**M3. A known scheduled payment.** Its 35-day route ends differently from the accepted route, and C10d's single end-date rule does not mention it.
- Setup: $100 scheduled for Oct 10, receipt dated Oct 10, return effective Oct 27.
- Receipt first: $0 owed. Return first, or same email: $100 owed. This also occurs for failed, cancelled and sent-dated corrections, on every date tried after Oct 25. Baseline behaves the same.
- It falls within the required behavior quoted from NOTES A23 (3) and within the blast summary's "every kind and date meaning".
- Needed: bring this route under the rule, or declare it as a limit with its authority and narrow the claim.

## Notes (not blocking)
- The third-payment limit ("orders may differ") is an exception to 03:21, and the approach cites no ruling for it. A text search of `decisions/IN-FORCE.md` did not find one. Record its authority.
- The supplement should also supersede S-77.md:107 and the matching sentence at S-77.inputs.md:16. Both rule out a reported-failure extension in general terms, beyond the row at S-77.md:98.
- The proof cases C18-10u to C18-10aa are cited to DESIGN.md. I did not open it, so their adequacy is not judged here.

## Resolution Record
[EMPTY]
