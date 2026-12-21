# S-72–74 stimulus supplement — independent inputs

All identifiers, bills, mail and money are synthetic. Prepared against the supplied acceptance excerpt `../scenario-in/C18-S3.md` for C18-3 at 80584e8. This file contains inputs and governing contracts only. It does not replace or edit S-72.inputs.md, S-73.inputs.md, S-74.inputs.md or S-62.inputs.md. Their complete common inputs, independent rows, array permutations, ID permutations, role ordering, replay, semantic controls and no-user-answer conditions remain required by exact reference. Run each original as a separate documented scenario; the realizable controls below are additional scenarios, not silent substitutions.

## Sources and governing rules supplied to the blind reader

Behavior comes from `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md` (“How emails relate”, “Who owns a claim”, “Check windows and cycle assignment”, “Credits and refunds”, “Watch period and corrections”), 01 “Refund matching a payment”, 05's replay/one-owner/allocation checks, and the sanitized C18 excerpt. The excerpt's C3, C4/C5/C6, C7 and acceptance C18-4a–g, 5a–g, 6a–i, 7a–f are retained in full by reference. D-003 prohibits prior BillTap implementation/test inspection. D-005 records that host fields are proposed host obligations. Nothing here asserts a built or deployed producer for a constructed input.

The additionally supplied pre-repair contractual prose is `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, §4 and its subsequent applicable A amendments. The following is its governing content, transcribed as contractual rules rather than executable behavior:

- §4 Candidates: each bound interpretation is judged for its bill; an active binding without its own interpretation is not a candidate. Candidate ordering is `(billId,bindingId)`; discovery is provenance. §4 One owner per event: one remaining candidate uses that owner, several use one several-owner decision. A candidate's group is not restricted to attempts bearing that candidate binding's ID merely by adding a second current binding on the same bill. §4 Corrections expressly adds a binding-revision/watch restriction for an earlier revision.
- §4 Windows: a verified statement date opens a window; otherwise the later of the previous occurrence's latest counted paid date plus one day and D−21 for monthly bills, or D−round(0.7×cycleDays). A date is in a window when it is on/after the opening. §4 generic home is the latest occurrence whose window opened by the claim date, or the earliest occurrence when none has. §4 Corrections with no linked payment use home.
- A13(5)'s receipt-window limitation and A14's equal/within-five-days user-entry exception were superseded for untied receipt placement by A16(1). A16(1), `assignReceipt`: oldest open cycle whose window has opened; with several, each could own it. With none, a paid cycle whose window still holds the date (opened and not past D+5); otherwise oldest open as early. With no open cycle, latest cycle whose window opened. On the assigned cycle an existing user's entry gives `user_payment_differs`, an accepted email payment `other_accepted`, otherwise `new`. This replaces §4 receipt Relations 4–5 and New payments for receipts, not the generic home definition for credit/correction fallback.
- A29(4): an amount/date receipt match to a counted payment can ask when its own date falls in a later open cycle's window; this is distinct from exact-number group membership. A30(2), A31(2–3): receipt ties retain all matching user entries; date/ID order is stable; a credit matching several host entries names all. A19(5) includes host entries as credit matches within 35 days after an entry.
- C18 T3b: standalone reported failure resolves by its date with owner of kind `owner` on the receipt's cycle, `assignReceipt`, else home, naming no attempt. C18-5a explicitly calls for owner of kind `owner` on the receipt's cycle. C5 preserves standalone `assignReceipt` then home. These statements must be read together with A16; an opened-cycle candidate set for a new receipt is not itself a definition of a standalone failure's single anchor. Do not add an unstated anchor-selection rule.
- C18 group anchor: in `(effectiveDate,id)` order, first member's last-held key, else its established home fallback, when available. Preserve every collected member and date. A retained allocation key is usable without a host row. With no anchor, retain the selected tier's null/no-owner result and do not reach a lower tier. Credit instead picks the first group member with a last-held allocation key; no-key group proceeds only to host-entry/home terminal handling, never another email amount group.
- Credit financial matching uses credit-meaning USD cents only. Exact-confirmation group precedes amount/watch group. One anchored member uses `existing_attempt`; several use ordinary owner with `matchesPayment=true` and all IDs. Two nonnull binding interpretations, even for one bill or with one home-only, remain several-owner credit Ignore. Credit Ask/Ignore have empty Change/Effect arrays. The watch end is min(M+35,max(nextWindowOpen,M+14)).
- C7 non-pickers use sorted unique union of unit key, last-held keys of named attempts and all host keys listing named host payments. Pickers use exactly their sorted unique option keys. Displacement stamps use attempt revision plus offered host fingerprints, not cycle revisions. A6: `now` supplies suspendedAt/displacedAt; first picker carries occurrence end_hold/set_displaced; already-displaced occurrence is not displaced again; absent bill is not displaced. S-62's supplied DD-09 obligation is original displacement of an absent occurrence due on/after today within the watch read window, without replaces, from live allocations. Its original S-62 inputs and boundary remain required.

Amounts are integer USD cents; no rounding is used. IDs and keys are set memberships, not additive amounts. No source, tests, candidate, reviews, expected answers, DNS lookup or external service is an input. Replay captures the full input, stored verdict, clocks and calendar, not a changed wall clock.

## Fixture convention and preservation

“Home absent”, “home O”, “assignReceipt N” and similar prose in the originals describe a proposed derived placement; they are not additional independently writable host occurrences. Below, an `R` case keeps the original supplied host/cycle/attempt/claim records and derives placement from them. It removes only the conflicting placement shorthand. An `NH` or `O` case is a separately named corrected setup control with actual host-array deltas. Do not report a corrected setup as the original case. Cases not named below retain their original inputs and obligations exactly.

Every added case inherits all fields from the named original row and its complete common input except the explicit deltas. Host-array replacement removes the omitted row and its payments/fingerprint from that call, while retained stored cycle and allocation records remain unless explicitly removed. No host occurrence is invented from a stored CycleState. All remaining open host rows keep their given fingerprints, owed/remaining/ceiling 10000, empty payments, open state, flags false and the original window opening dates. Whenever arrays are permuted, dates/IDs/state and extraction identity stay fixed.

For the corrected S-73 fixtures with reports already stored after the default receipt processing clock, use actual late observation: A/B current receipt observedAt and both clocks 2026-11-13T15:00:00.000Z; F1/F4/H/H2 use 2026-10-15T15:00:00.000Z; G3 uses 2026-10-10T15:00:00.000Z. Keep each receipt's effective date and sentAt from its original. Each stored report retains its original effective date, sentAt and observedAt and is already stored before the new current clock. This is an explicit chronology control, not an edited original. In the added A/B/G variants below this chronology control is mandatory. No temporal correction supplies an endedOn or changes a receipt/failure date comparison.

## Receipt group placement controls

| Added case | Exact source and complete deltas |
| --- | --- |
| 72-H1-R | S-72 H1, host [O,N], stored [O,N], first member allocation-free and att-b allocated on N; delete “no home” shorthand only. Both attempt orders. |
| 72-H1-NH | 72-H1-R, replace host occurrences with []; retain stored O/N and att-b's allocation N. |
| 72-H1-F | 72-H1-R, move only att-b's entire live allocation from N to O; both host rows stay open. This is constructed input, independent of both preceding cases. |
| 72-H3-R | S-72 H3, host [N], stored O/N, att-a's reversed allocation O and att-b's live allocation N retained; delete “No home” shorthand. |
| 72-H3-NH | 72-H3-R with host occurrences []; both stored cycles and both retained keys stay. |

These are supported constructed/retained inputs, not ordinary producer histories. Run both attempt orders and every allocation order. Preserve S-72 H2's original genuinely empty host/cycle/allocation case and its unrelated lower-tier attempt; no new host fallback is supplied to H2. All original A–I requirements remain.

## Failure group placement and standalone reported-failure controls

| Added case | Exact source and complete deltas |
| --- | --- |
| 73-G1-R | S-73 G1, host [O,N], stored O/N; delete “home absent” shorthand. No allocation for att-a, reversed N for att-b. Receipt Oct 5. |
| 73-G1-NH | 73-G1-R, host occurrences []; stored O/N and att-b N retained. |
| 73-G2-R | 73-G1-R with att-a endedOn absent, as original G2. |
| 73-G2-NH | 73-G2-R, host occurrences []; stored O/N and att-b N retained. |
| 73-G4-R | S-73 G4, host [N], stored O/N, att-a reversed O and att-b reversed N; delete “home absent” shorthand. |
| 73-G4-NH | 73-G4-R, host occurrences []; stored O/N and both reversed keys retained. |
| 73-A-R | Original S-73 A with chronology control above. Host [O,N] remains open with Sep 16/Oct 17 windows. Remove the proposed “home and assignReceipt N” shorthand; derive each separately. |
| 73-B-R | Original S-73 B with the same chronology control and actual host [O,N]; derive home and assignReceipt separately. |
| 73-A-N | 73-A-R, host occurrences [N] only; retain stored O/N. |
| 73-B-N | 73-B-R, host occurrences [N] only; retain stored O/N. |
| 73-A-O | 73-A-R, host occurrences [O] only; retain stored O/N. |
| 73-B-O | 73-B-R, host occurrences [O] only; retain stored O/N. |

All G variants keep both attempt orders; all A/B variants keep both report orders and reverse host order when both rows remain. G3 remains the separate original all-unplaceable exact-number group with its stored report; its chronology-corrected replay is also required. H/H2 retain both semantic amount controls. No report becomes a PaymentAttempt. Missing endedOn remains absent.

## Credit home and interpretation controls

| Added case | Exact source and complete deltas |
| --- | --- |
| 74-D2-R | S-74 D2, host [O,N], no attempts/payments; delete proposed “home O” shorthand. |
| 74-F-R | S-74 F, host [O,N], a1/a2 exact-number allocation-free, a3 different-number allocated N; delete “home O” shorthand. |
| 74-K-R | S-74 K, host [O,N], original A attempts on O/N, sole due-meaning amount; delete “home O” shorthand. |
| 74-L-R | S-74 L, host [O,N], claim Nov 6, sole Oct 20 a1 O, nextWindowOpen Nov 1; delete “home O” shorthand. |
| 74-D2-O / 74-F-O / 74-K-O / 74-L-O | Corresponding R row, replace host occurrences with [O] only. Retain every stored cycle and email allocation, including F's allocated a3 N and K's a2 N. No host payment is added. |
| 74-J-identical | Original S-74 J with two actual interpretations of the same sole credit claim (10000, credit-label, Oct 27, no number) under bnd-A:1 and bnd-B:1. Both bindings have the fully identical stated current settings, including credit-label and accepted signer, and neither suffix distinguishes them. Keep the sole a1 accepted Oct 20, 10000, on O, associated with bnd-A:1. Host [O,N]. Remove the assertion that bnd-B has no matching attempt solely because it did not create a1. Both bindings actually interpret the observation, whichever search discovers it. |
| 74-J-home-companion | Separate constructed input from J-identical. Keep a1 O and both host rows. bnd-A amountLocator credit-label; its interpretation is credit Oct 27, sole 10000 credit amount from credit-label. bnd-B amountLocator alternate-credit-label; its interpretation is credit Oct 27, sole 7500 credit amount from alternate-credit-label. Both are accepted, plainTextAgrees true, no confirmation, no suffix or other identifier, same eventIndex 0. No 7500 attempt or host payment exists. Bindings otherwise retain identical eligibility/signers/current status. Current observation provenance is discovered via A for one run, B for the other. No underlying mail body is stored or supplied. |

The two J rows are different inputs. A claim's attempt universe is the bill's; binding association alone is not an exclusion predicate for current credit interpretations. The companion uses explicitly different extraction operands to exercise a home-only interpretation; it does not purport to make two identical readings resolve differently. Run both binding/interpretation orders and discovery orders, plus attempt/allocation permutations. Preserve original S-74 A–I, H1/H2 host-entry fallbacks and P1–P7 projections, including all memberships/replay controls. J and the companion do not create a credit picker.

## Displacement timing controls

P8 is a `displace` call, not a credit claim or `decide` call. Bill-A remains present, active and readable. Use watchRead host [O,N] from S-74, no replaces, window {from 2026-09-01, through 2026-11-27}, today 2026-10-28, now 2026-10-28T15:00:00.000Z. O/N are open and have fp-O/fp-N, as the common input. No prior user answer, lineage rewrite or host payment. These explicit arguments complete the original P8 call without altering its suspended history.

| Added case | Complete displacement state/delta |
| --- | --- |
| 74-P8-later | Original P8 verbatim state: a-d accepted revision 4, effective Oct 20, 10000, al-d on K=bill-A@2026-09-07, suspendedAt Oct 25 12:00Z, no reversedAt/mergedAt. Stored K displacedAt Oct 25 12:00Z, due Sep 7, cycleRevision 9, planRevision 1, no hold. This is later reevaluation of an already-displaced history. |
| 74-P8-origin | Independent original-displacement setup: replace K with Kf=bill-A@2026-10-30 everywhere (stored due Oct 30, no host Kf). Keep a-d revision 4 accepted effective Oct 20 and full al-d on Kf; al-d is live, with suspendedAt/reversedAt/mergedAt absent. Stored Kf cycleRevision 9, planRevision 1, closedRedacted false, no displacedAt, hold, backup, closure, statement or other financial assertions. Host [O,N] as above, Kf absent; use the same watch window/today/now. |
| 74-P8-origin-today | P8-origin except Kf=bill-A@2026-10-28 and due Oct 28 everywhere; all other fields unchanged. |
| 74-P8-origin-past | P8-origin except Kf=bill-A@2026-10-27 and due Oct 27 everywhere; all other fields unchanged, still initially live/unmarked. |
| 74-P8-later-future | P8-origin except allocation already suspended at Oct 25 12:00Z and stored Kf already displacedAt Oct 25 12:00Z. Thus its due date is still future at this call. |

Origin setups are supported synthetic live-allocation histories. Later setups are retained suspension histories, distinct from first displacement. Apply only the first origin proposal set once to obtain its next state, using generated IDs as opaque references; then repeat the same host read with that recorded displaced state in a separate reevaluation. Replay the original call separately from reevaluation. Repeat with host/attempt/allocation/cycle array order reversed, without changing timestamps or revisions. Preserve S-62 original and equal-today boundary independently. No answer to any picker is supplied.
