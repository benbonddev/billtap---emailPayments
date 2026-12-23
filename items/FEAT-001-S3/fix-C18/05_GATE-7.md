---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 1   # first round on this delta as far as the artifact shows; caller to correct if it counts otherwise
map_source: inline-unreviewed
date: 2026-12-23
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, re-entry amendment (C10c, C10d)

## Proposal (verbatim summary)
C10a gives a payment-dated failure or return from the current sender a later "correction end". Its floor reads only payments that still count, so ending one payment shortens another's reach.
- **C10c** makes that floor read payments "as they were paid", including ones that later failed or were cancelled.
- **C10d** makes the three readers that tie a failure to a payment by amount choose the same end.

The ordinary end stays unchanged and its order defect is ticketed as X42. One accepted S-77 expectation is replaced.

## Inline Map
**Inline — unreviewed.** Source read at baa5d7c.
- **Ordinary end:** `watchEndsFor` → `windowOpens` (`relate.ts:80-118`). It uses the next cycle's statement date if there is one. Otherwise it uses the due-derived opening, raised by counted payments only when the previous cycle is settled.
- **Correction end:** `correctionWatchEnd` (`relate.ts:135-146`) is the later of the ordinary end and a due-derived end. The due-derived end is raised by counted payments, settled or not.
- **Readers by amount:** stored payment or user entry, `resolveCorrection` (`owner.ts:642-674`); receipt in the same email, `namesReceived` → `watchedAt` (`owner.ts:293-301`, `329-332`); receipt read after the failure, `resolveReceived` (`owner.ts:474-479`).
- **Payments with no paid date on the cycle:** a receipt read after its own failure, or in the same email, is kept as evidence. No attempt or allocation is created, so `cycleFacts` (`combine.ts:282-331`) has no row for it.

## Assumption Ledger
| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The floor reads only payments that still count, so ending one shortens another's reach | verified | `relate.ts:140`; `combine.ts:125-134`. Reproduced: $200 owed in one order, $100 in the other |
| 2 | C10a reaches stored payments only, so one receipt and its return disagree by order | verified | `owner.ts:331` against `:642`. Next statement Oct 20, return Oct 25: $100, $0, $0 |
| 3 | C10d makes those three readings agree | verified (prototype) | $100, $100, $100 |
| 4 | C10c makes "both orders of two returns" agree once both receipts are stored | verified (prototype) | $200 in both |
| 5 | "Whether the cycle is settled" does not move the end | verified by reading | The settled raise in `windowOpens` never exceeds the as-paid floor, and the later of the two is used |
| 6 | "The end reads … the paid dates on the cycle", and neither another payment's end nor "whether the receipt is stored" moves it | **wrong** | Same $100 mark of Oct 10, $50 paid Nov 1 and returned Nov 3. End is **Nov 2** if the $50 was stored first, **Oct 25** if it was kept as evidence |
| 7 | The remaining order defects are "older than this repair" (X42) or ticketed as X38–X41 | **wrong for the floor** | See Missing Element 1. The swept cases agreed in every order before C10a |
| 8 | An earlier sender's untied correction "says nothing about another sender's receipt" | **wrong in the same email** | `emailClaims` drops the binding revision (`owner.ts:93-97`) and is read at `:311`. See Missing Element 2 |
| 9 | One function can choose the end by the correction's sender in all three readers | **wrong as the inputs stand** | The third reader receives a bare `ClaimView` (`types.ts:39-42`) with no sender, from `emailClaims` as well as `reportedFailures` |
| 10 | Only the `same-email` mode at `reviewCycle18.test.ts:2530` changes among pinned tests | verified (prototype) | It was the only added failure in 1,128 tests. One `check.mjs` repository self-check fails in my copy with and without the change |
| 11 | S-77 excludes same-email receipts and reported failures from the later end | verified | `S-77.md:98`, `:107`; `S-77.inputs.md:16` |
| 12 | S6 will supply untied failures, and none from an earlier sender | unverified | Stated at `types.ts:61-67`. S6 is unbuilt; correctly recorded as an obligation |
| 13 | Later decisions carry later instants (B3) | unverified | S6 obligation, as the document says |

## Verdict & Reasoning
**(d) incomplete.**

**What fits.** Both changes stay inside the existing resolver. They add no stored field, leave the ordinary end alone, and follow NOTES A23 (3): one watch rule whichever is read first. C10d fully repairs the single receipt and return. The S-77 exception is accurate and properly narrow. I found no reason to change direction.

**What does not hold.** The document requires R2: arrival order never decides what happened to the money. C10c corrects the floor only for payments that were stored and later ended. The floor still depends on whether the other payment had been stored when the correction, or its receipt, was decided.

I ran the document's own example in all 24 orders: $100 paid Oct 10 and $50 paid Nov 1 on a $200 cycle, returned Nov 2 and Nov 3.

| | $200 owed | $100 owed |
|---|---|---|
| Built (C10a) | 2 orders | 22 orders |
| Proposed (C10c and C10d) | 10 orders | 14 orders |

In those 14 orders the returned $100 still counts as paid. That is the false-paid direction R1 and principle 7 guard against.

## Missing Elements

### 1. The floor's dependence on which payments are stored (blocking)
The 14 orders are two different cases:
- **The other payment was already read, but only as evidence (5 orders).** Example: $100 receipt, $50 return, $50 receipt, $100 return. It also happens when the $50 receipt and its return share one email. The document does not disclose this case, and its guarantee contradicts it.
- **The other payment was not yet read (9 orders).** The only mention is "C10a already declines a payment not yet known". That sentence gives no order effect, ticket or exception to 03:21.

**This is not an older defect.** I swept 120 synthetic histories of two receipts with one or two returns, in every order:

| End rule | Order-dependent histories | With different amounts |
|---|---|---|
| Ordinary end only (before C10a) | 21 | 0 |
| Built C10a | 29 | 8 |
| Proposed C10c and C10d | 27 | 8 |
| Due-derived end with no payment floor, in all readers | 21 | 0 |

- All 8 different-amount histories agreed in every order before C10a. All 8 still disagree under the proposal.
- The simplest needs one return: $100 paid Oct 10, $50 paid Nov 1, $100 returned Nov 2. It leaves $50 or $150 owed depending on order; before C10a it left $50 in every order.
- The 21 common to every row all have equal amounts and predate this repair.

**The approach must supply:**
- A decision on the floor, with reasons. Either the end stops depending on which other payments are stored, or the remaining dependence is declared as a limit introduced by this repair, with its own ticket and authority against 03:21.
- An evaluation of the missing alternative: a due-derived end with no payment floor. It removed the added order dependence in my sweep. It has real costs: it conflicts with the accepted S-77 floor rows, and it misses the Nov 2 return in every order. I am not recommending it, only noting that it was not weighed.
- A guarantee restated to match the chosen behavior.
- Proof cases for a second payment kept as evidence (separate emails and same email) and for one read after the correction. "Both orders of two returns, every order of three" does not clearly cover them.

### 2. The sender of a failure in the same email (needs a rule)
The document handles missing sender identity for `reportedFailures` only. `emailClaims` has the same gap.
- **Test:** one email held a return under revision 1 (not current, Oct 25) and a receipt under revision 2 (current, Oct 10), with the next statement dated Oct 20.
- **Result:** today the receipt asks. With C10d applied and no sender available, it is silently kept as evidence, on the word of a sender that has no authority over it.
- **Needed:** state how the third reader learns the sender, or show that this email cannot occur. I did not establish how likely it is in production; the engine's input type allows it.

## Notes (not blocking)
- "An untied return on an open cycle leaves no record" should be reconciled with `EngineState.reportedFailures`, which exists to retain untied failures and which C10d relies on.
- The next cycle's statement date is an input to the end, so a statement read before or after a return can still move it. `S-77.md` already says invariance there is not promised; the "Outside it" paragraph should say so too.

## Resolution Record
[EMPTY until the mounting core or the user records a decision.]

---

**Limits of the evidence**
- The prototype was my own reading of C10c and C10d, not the designer's code.
- The simulation assumed the user taps Record on each receipt that asks, and that S6 supplies untied failures as `types.ts:61-67` describes.
- Its figures are observations, not expected values for tests.
