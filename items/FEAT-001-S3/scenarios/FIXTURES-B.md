# FIXTURES-B: shared literals and standing assumptions (group B, S-40 to S-69)

Written by hand from the specs (07 "The combined view" and "Acceptance", 03, 05) and handoff C4/C4a/C5/C7; no figure comes from code.
Money is whole US cents; the dollar figure beside a cent figure is for the reader. Dates are 2026 civil dates (YYYY-MM-DD). Instants are `YYYY-MM-DDTHH:MM:SS.sssZ`.

## Shared literals

| Literal | Value |
| --- | --- |
| Bill | `bill-A`, monthly (`cycleDays` 30), host status `active`, debt kind none, amount kind `fixed` $100.00 unless a scenario says otherwise |
| Occurrence key | written `bill-A@<dueDate>`; the literal encoding of `OccurrenceKey` is the implementer's and is not asserted |
| Standard cycle "O1" | `bill-A@2026-10-15`, due 2026-10-15, `owedCents` 10000, state `open`, `reconciled` false, `uncertain` false |
| Previous cycle | `bill-A@2026-09-15`, settled by a BillTap payment on 2026-09-10 (so O1's window opens 2026-09-24 = max(09-11, 10-15 minus 21)) |
| Binding | `bnd-A` revision 1, current, status `active`, senderDomain `billing.waterco.example`, signingDomains [`waterco.example`], accountSuffix absent, amountLocator `amt-paid`, probation false, statementSeen false, autoLevel `auto` (a payment recorded), demotedCyclesLeft 0, assumeAutopay false, rangeIsWholeBill as the scenario says |
| Standard verified email | verdict class `verified`, verifiedSigners [{domain `waterco.example`, selector `s1`}], location `inbox`, no copy, claim `plainTextAgrees` true, amount `source: locator`, no identifiers, one candidate bill |
| Decide clock | `now.device` = `now.anchored` = 2026-10-21T12:00:00.000Z; homeZone `America/New_York`; calendar closures none; freshness {sequence 7, fresh true} |
| IDs | email attempts `att-N`, BillTap payments `pay-N`, allocations `al-N`, overlays `ov-N`, decisions `d-N`; ties on equal dates break by ID ascending |
| Attempt defaults | `source: reported`, lifecycle `accepted`, `bindingRevision` 1, no confirmation number, one live allocation of the whole amount on the scenario's occurrence |
| BillTap payment | `{paymentId, amountCents, paidOn, intent}` on `HostOccurrence.payments` |
| Overlay | `{billId, paymentId, amountCents?, effectiveDate?, status?: confirmed or failed, failedOn?}` |

## Notation in the scenario files

- `H(owed, rem, reconciled, payments)` is the `HostOccurrence` the scenario gives. `rem` there is BillTap's own `remainingCents`; the combined view reads it only when `reconciled` is true (notes section 5 item 13), but every scenario states it so the input is complete and plausible.
- Results are written `owed / rem / settled / counted / flagged / notYet / totals / basis` for `owedCents / remainingCents / settled / countedPayments / flaggedPayments / notYetScheduledCents / totalsCents / basis`. `counted` lists payment refs (with the amount when an overlay changed it). Field spelling of `EmailCycleView` rows is descriptive; a test asserts the values, not these property names.
- `settled` is true iff `rem` is 0 and nothing is flagged.

## Standing assumptions (each used by name in the scenarios)

- **SA-1, default intent is `settled`.** A BillTap payment "with its default intent" has `intent: 'settled'` (DD-38: BillTap settles an occurrence on any dated payment not classed partial). Where a scenario needs `partial` it says so. The handoff and 07 never state the default in words; this is the reading that makes the handoff's $60/$40/$60 example leave $60 due, so it is recorded as an inference. (Review B: the stated reason does not hold. With `partial` the $40 gives 10000 - 4000 = $60 too, so the example leaves $60 under either intent; `settled` is the intent under which the example exercises the settle table's row 5. C5's `remainingCents`, "0 after any dated payment not classed partial", supports `settled` as BillTap's default; notes A7 makes each payment's intent the host's, named by the scenario, which every group B input does.)
- **SA-2, owed reported.** `owedCents` is the expected amount when there is one (a settled amount first), else BillTap's `owedCents`, and 0 when closed (notes item 14). A balance assertion alone does not change `owedCents`.
- **SA-3, balance branch.** With a balance assertion {B, S}: `rem = B + sum(payments dated on or before S that ended after S) - sum(counted payments dated after S)`, floored at 0 (07 step 5; "ended after" means `endedOn` > S; a payment dated exactly S is in the balance).
- **SA-4, no-expected branch.** `rem = BillTap's side - counted email payments BillTap does not hold`, floored at 0. BillTap's side is `reconciled ? min(owed, remainingCents + amounts of BillTap payments that no longer count or were reduced) : (some intent-settled payment P still settles ? 0 : owed - counted BillTap payments at their overlaid amounts)` (C4a, notes item 13).
- **SA-5, same-payment pair.** An unlinked BillTap payment with no overlay and an accepted email payment of equal amount and effective dates within 5 calendar days (inclusive) count once, as the BillTap one; paired greedily by date then ID; never a pair DD-34 excludes (`manualPayments[].notLinkableTo`). (Review B: "inclusive" is this file's assumption, not a passage or a stated design choice, so S-58 E no longer asserts the 5-day edge; the pairing order is notes A7's.)
- **SA-6, flagged.** A BillTap payment in `openRedacted.paymentsToCheck` counts nothing and is `flagged`.
- **SA-7, totals** are the sum of counted payments at their counted amounts; failed, cancelled, withdrawn, flagged, linked (merged) email rows and rows in `needsPlacing` add nothing.
- **SA-8, notYet** is `max(0, rem - scheduled)`, where `scheduled` is the sum of verified scheduled attempts allocated to this occurrence only.
- **SA-9, who returned what.** A return resolved to the email side of a pair marks the email attempt failed with `endedOn` and writes a failed overlay on the user's entry with the same date (DD-30).

## Open points found while writing group B (none asserted)

- **OP-1.** The handoff and 07 give CYC-41's return variants against different base states: 07 applies them after the $10 on Nov 3 (leaving $10 or $60); 05 and exercise 29 after the second $10 (leaving $0 or $50). Both are worked in S-41; the figures differ only because the base differs.
- **OP-2.** Exercises 34 and 37 do not state the intent of the user's payments. S-44, S-46 assume the first $50 is `partial` and the second `settled`, and the $100 is `settled`; with other intents the stated figures would not follow (S-44 works the consequence).
- **OP-3.** Whether the user's usual range (HostBill amount range) is inclusive at its ends is not stated (only the 15% bounds are); S-61 asserts nothing at those ends.
- **OP-4.** Whether an Update that raises a BillTap payment above its amount counts as "reduced" for the settle table is not stated; not asserted (S-55).
- **OP-5.** The instant written as `displacedAt` and `suspendedAt` by `displace`: its signature carries a civil `today` only (notes item 19 vs C4a); not asserted (S-62).
- **OP-6.** Whether a lineage move (`replaces`) also carries holds (`holdEndsAt`, `backupReminderAt`) to the new key is not stated; not asserted (S-63).
- **OP-7.** Precedence when `closedBy` and `closedRedacted` are both set (S-66), and the basis label shown for a settled amount whose basis is `assumed_from_range` (S-66): not stated.
- **OP-8.** Whether a replayed displacement of an already-displaced occurrence rewrites `displacedAt` (S-64): not stated.

Review B: notes section 11, amended before this gate, now states OP-3 (A7: the user's range is inclusive), OP-5 (A6: `displace` takes `now`), OP-7 (A7: `closedRedacted` wins; an `assumed_from_range` settled amount keeps that basis) and OP-8 (A6: an occurrence already displaced is not displaced again). OP-1 is handled by working both bases; OP-2 is an input choice; OP-4 and OP-6 remain open and unasserted; see `REVIEW-B.md`.
