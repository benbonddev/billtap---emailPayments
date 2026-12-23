---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-23
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, "Delta for this gate: C12-1, re-entry 3"

Source read: `/home/claude/ep-src` at baa5d7c9a2d40520cb320217923307745d285579. Scope: the delta section only; the rest
of APPROACH.md was read as background. `gate_round: 2` means "a re-gate"; the template has no higher value.

## Proposal (verbatim summary)

C10a loses its payment floor, so the correction end becomes the later of the ordinary end and an end worked from the
payment's date and the next due date. C10d gives the three amount readers (a stored payment, a receipt in the same email,
a receipt read after the failure) one function for that end. In one email the later end applies only when both claims pass
the tests of rules R1 to R5 and `candidatesOf`, "each event read alone"; `decide` and `replay` supply the verdict and
folder. The blast summary says decision contexts and replay do not move.

## Inline Map

Inline, unreviewed. Mounted blind, so confidence is not lowered for the withheld map.

- **Ends.** `watchEndsFor` is the ordinary end (`relate.ts:114-118`). `correctionWatchEnd` adds the due-derived end and the
  floor (`relate.ts:135-146`). Only `resolveCorrection` uses it (`owner.ts:642-645`).
- **Receipt readers.** `namesReceived` and `resolveReceived` both go through `watchedAt`, which first picks the receipt's
  cycle with `assignReceipt` (`owner.ts:293-332`, `:474-480`).
- **What one email's events see of each other.** `candidatesOf` flattens other events' claims for the same bill into
  `emailClaims`; the event, binding and revision are dropped there (`owner.ts:77-104`).
- **Trust.** R1 to R5 run on facts, after owner resolution (`decide.ts:212-300`, `rules.ts`).
- **Replay.** A decision stores the focal event whole, and the email's other events **with only the interpretations of the
  focal event's bills** (`contextOf`, `decide.ts:1127-1155`, the `otherEvents` filter). `replayProposal` rebuilds the email
  from that (`replay.ts:35-60`). This is safe today because `candidatesOf` reads other events only for the focal bill.

Method: the approach was built in a disposable copy under `/tmp` and run beside an unchanged copy. That prototype is my
reading of the text, not the designer's build. These are observations, not proof. The registered source was not touched.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The floor is the last step of `correctionWatchEnd` and reads the cycle's counted payments | verified | `relate.ts:135-146` |
| 2 | The example leaves $200 in 2 orders and $100 in 22; before C10a, $100 in all 24 | verified | Run with each asked receipt recorded: 2/22 as built; 24 at $100 with C10a's end switched off |
| 3 | Without the floor the example leaves $100 in all 24 orders | verified | Prototype: 24 of 24, with and without November's statement |
| 4 | With no stored statement for the next cycle, the correction end equals the ordinary end | verified | `windowOpens` starts at `provisionalOpening` and only raises it (`relate.ts:80-96`) |
| 5 | With one stored, a **given payment on a given cycle** has an end no other payment moves | verified | Both terms then read only the mark, that date, the cadence and the next due date |
| 6 | "The three readers use the same end, and no other payment moves it" | **wrong as stated** | A receipt's cycle comes from `assignReceipt`, which reads which cycles are open (`owner.ts:329-332`). See Missing Elements, 2 |
| 7 | One receipt and its return agree in all three readings once C10d is in | verified | Prototype, return on Oct 24, 25 and 26, with and without another payment. As built, Oct 25 differs |
| 8 | Dropping the floor keeps D-014's named case | verified | Both orders leave $100 owed; the suite's S-76 rows pass |
| 9 | Exactly four accepted S-77 rows change | verified | Prototype engine suite: 797 pass, 4 fail, and they are the three floor rows and `same-email`. The approach's line references match |
| 10 | Three `resolveEvent` calls pass `acts` | verified | `decide.ts:177`, `decide.ts:192`, `replay.ts:55` |
| 11 | The verdict and folder are all that `replay` needs to repeat the "acted" test | **wrong** | The stored other events are filtered to the focal bills. See Missing Elements, 1 |
| 12 | "Unmoved: ... decision contexts ... replay" | **wrong** | Follows from 11 |
| 13 | A late return on a cycle a later payment settled ties without November's statement and not with it | verified | Prototype: $100 owed without it, $0 owed plus an alert with it. Stated as a limit and as shown to the owner |
| 14 | S6 will supply only failures the engine acted on and tied to no payment | unverified, accepted | S6 is unbuilt; the approach states it as an obligation. `types.ts:61-67` says "verified", which is narrower |
| 15 | Seventeen sender combinations leave the same money | unverified | The evidence file is withheld from this gate. It is cited for money, not for replay |
| 16 | The owner decided DC-8 as described | unverified | The record is withheld. Taken as given; it does not affect this verdict |
| 17 | `S-77.md:107` excludes a same-email receipt | unverified | The file is withheld. The matching test row is at `reviewCycle18.test.ts:2530` |

## Verdict & Reasoning

**(d) incomplete.**

The direction fits. Dropping the floor removes the order dependence it caused, keeps D-014, and is the smallest change
that does so. Sharing one end among the three readers is what NOTES A23 (3) requires. Reusing the engine's own tests is
better aligned than a list of exclusions. None of the rejected alternatives needs reopening.

It cannot be cleared because the new "each event read alone" test needs a fact that the stored decision does not hold. The
approach says that seam does not move, but with it unmoved some decisions replay to a different outcome and rule. That
breaks the historical-replay promise (`04-Data-privacy-and-compliance.md:206`) and principle 3. The unchanged source
replays the same inputs correctly, so this would be a new defect. A second, smaller gap is a guarantee stated more
widely than it holds.

## Missing Elements

### 1. How replay learns that another event was not acted on (blocking)

`candidatesOf` calls an event ambiguous by looking at **all** its interpretations, including those for other bills, and
takes the account suffix from all of them (`owner.ts:80-88`). `contextOf` drops the interpretations of any bill the focal
event does not name. On replay, an event that named two bills therefore looks like an event that named one.

Input: October owes $200 and November's statement is dated Oct 20. One verified email has two events. "Returned" is dated
Oct 25 and read only by bill A's binding. "Received" is dated Oct 10 and read by the bindings of bills A and B. Oct 25 is
after the ordinary end (Oct 24) and on the correction end.

| Case | Decided | Replayed | Same case, unchanged source |
|---|---|---|---|
| The return, beside a receipt naming two bills | `alert`, `R6.open.alert` | `ignore`, `R6.same_email` | `alert` both times |
| The return, beside a receipt whose other reading carries a conflicting account suffix | `alert`, `R6.open.alert` | `ignore`, `R6.same_email` | `alert` both times |
| The receipt, beside a return naming two bills | `ask`, `R9.ask` | `ignore`, `R9.kept_as_evidence` | `ask` both times |

Boundary: if the focal event is itself read by both bindings, both bills are kept and replay agrees, even when a suffix
rules one out. How often a real extractor produces the failing shape is unknown, because it is unbuilt. The shape is
within the engine's input contract, and "an event naming two bills" is a case the approach says it handles.

The approach must state:
- which stored fact lets `replay` reach the same "acted" answer as `decide`, or a rule that needs only facts already
  stored;
- the resulting change to the decision context, including its version and decoder if its shape changes, in place of
  "unmoved";
- a proof case that replays each sender combination from the encoded decision, in both focal directions, including a
  two-bill event and a conflicting suffix beside a one-bill focal event.

### 2. The guarantee's dependence on the receipt's cycle (correct the statement)

The end also depends on the cycle, and for a receipt another payment can change the cycle. November's statement is stored,
dated Oct 20. For a receipt dated Oct 21:

| October | Cycle `watchedAt` uses | Correction end |
|---|---|---|
| Still open | October | Nov 4 |
| Settled by another payment | November | Nov 25 |

This reaches the money. October owes $100 and November $80. The emails are a $100 receipt for October (Oct 10), an $80
receipt (Oct 21) and the $80 return (Nov 10). The user records an asked $80 receipt on November. November reads $80 owed
in five delivery orders. It reads $0 owed when the return is read first, then the $80 receipt, then the $100 one.

The unchanged source gives the same results, so this is not a regression and does not argue against the approach. But the
example meets every condition of the guarantee's first bullet and contradicts it. The approach must either limit that
bullet to a payment on a given cycle and list this case with the X42 limits, or make it hold. X42 looks like the right
home, since deciding the return again after the receipt is recorded would tie it; that was not tested. Generated-order
proofs must not assert the bullet as now written.

## Notes (not reasons for the verdict)

- **"Pass R1 to R5" is not a trust test for a receipt.** R5 applies only to corrections, and an unverified receipt is
  handled at R9. If two bindings of one bill can appear in one email, and the receipt's binding does not accept the signer,
  a literal reading lets that receipt silence a verified return: the prototype gives `ignore` where the source now gives
  `alert`. I found nothing that settles whether one bill can have two bindings. One sentence saying whether the
  receipt's signer must also be accepted would remove the doubt.
- `types.ts:61-67` describes `reportedFailures` as "verified"; the S6 obligation should be reworded there to match.

## Resolution Record

[EMPTY: the mounting core records its routing here.]
