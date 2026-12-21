# S-71 primary supplement — delayed original correction

FEAT-001-S3, C18 repair Slice 2; frozen scenario target `3a94376`.
This is an independent hand derivation of the approved **synthetic** `primary`
invocation only. It is a supplemental oracle, not an execution report. No source,
probe, review answer, runtime result or Git operation supplied this derivation.

The produced order is **0:statement, 1:failed, 2:failed, 1:returned**. The Oct 3
failure ends AA. The Oct 2 return runs later as an already-ended correction and
keeps evidence; it does not change AA's end date to Oct 2. Final remaining amounts
are **A 10000 cents and B 5000 cents**. This corrects the earlier S-71 I-primary
working's assertion that AA ends Oct 2.

## Inputs used

All money is whole USD cents, with no conversion, fractional cents or rounding.
Account acct-1, zone America/New_York; observation obs-1 in inbox, verified,
accepted aligned signer acmepower.example/s1, reasonCodes[], verifierVersion
test-verifier, verifiedAt and both clocks Oct 3 at15:00Z. Freshness sequence7/fresh
true; calendar closure arrays[]; copyOf null. All claims agree with plain text and
have identifiers[]. No probation, demotion, uncertainty, pause, unreadable capture,
suffix, pending payment, overlay, reported failure, prior statement or prior
statement closure is supplied.

Bindings A1/bill-A and B1/bill-B are current/active, account acct-1, sender and
accepted signing domain acmepower.example, amountLocator Payment amount,
statementSeen false, autoLevel auto, assumeAutopay/rangeIsWholeBill false. There
are no other binding views. Both bills are active, captureComplete true, fixed
amount kind, lastPaid10000 on Sept4, monthly/cycleDays30, debt null. Each has one
host occurrence dueOct7, owed/host remaining/ceiling10000, host state open,
payments[], reconciled/uncertain/deferred/cancelling false, blockedBy null and a
distinct occurrence key/fingerprint. Each stored cycle is its standard unclosed
row: closedRedacted false, revision/planRevision1, planDigest empty, other optional
fields absent.

Email attempt AA: bill-A, accepted/reported, amount10000, effectiveOct1,
confirmation AA, revision/bindingRevision1, evidenceIds[obs-0]. Allocation ALA
is live10000 to bill-A@2026-10-07. BB: bill-B, accepted/reported, amount5000,
effectiveOct1, confirmation BB, same revision/evidence fields. Allocation ALB is
live5000 to bill-B@2026-10-07. No allocation is initially reversed, suspended or
merged. There are no other attempts/allocations.

| Event | Interpretation | Complete claim distinctions |
| --- | --- | --- |
| 0 | B1 | statement; usd due0, source locator/loc-due; effectiveOct1, dateMeaning statement; no confirmation/schedule ID |
| 1 | A1 | returned; usd paid10000, source locator/loc-paid; effectiveOct2, dateMeaning payment; confirmation AA |
| 1 | A1 | failed; usd paid10000, source locator/loc-paid; effectiveOct3, dateMeaning payment; confirmation AA |
| 1 | B1 | scheduled; usd scheduled7000, source locator/loc-sched; effectiveOct3, dateMeaning scheduled; no confirmation/schedule ID |
| 2 | B1 | failed; usd paid5000, source locator/loc-paid; effectiveOct3, dateMeaning payment; confirmation BB |

The two A claims belong to one interpretation. They are different kinds, not a C8
repeated-key error. Event indexes0,1,2 are distinct. The two interpretations at
event1 belong to different bindings/bills. All values above are input facts, not
inferred missing records.

## Governing passages and their reach

1. Frozen handoff Contracts, **Unit order (C3)**: unitsOf orders claims by
   (kind rank,effectiveDate,kind); compareUnits orders units by
   (kind rank,eventIndex,effectiveDate,kind), followed by canonical claim
   serialization on a remaining tie. Failed/returned share the correction rank.
   Event index, not claim date, decides between events at one rank.
2. S3-DESIGN-NOTES section4, **One owner per event (DD-47)**: when several
   candidates remain, the single owner decision's role is the first reading in
   the separate order **failed, returned, cancelled, past_due, received,
   scheduled, statement, credit**. This several-owner role precedence must not
   be confused with ordinary same-owner effective-date unit order.
3. Frozen handoff Contracts **C11**: preserve original forward scheduling and
   refinement; provisional whole-email resolution supplies an ordering schedule,
   while first actual main resolution supplies cached units and selection state.
   Normal and leftover paths share that cache. **C18-11c** expressly requires the
   delayed primary returned/statement histories: provisional several-owner
   precedence schedules another claim first, then the primary runs in the tail.
4. S3-DESIGN-NOTES **A15(4), A15(6), A22(1)**: per-claim resolution reads the
   state at evaluation; a correction tied to an already failed/cancelled payment
   is kept as evidence, named `R6.already_ended`. Failed is final. A22 extends
   amount/date matching to an ended payment as it stood before ending.
5. Spec03 **Watch period and corrections** and notes section4/section5:
   confirmation uniquely names the payment; a linked failure reverses its live
   allocation; reopening depends on coverage. A dated statement closure is a
   zero balance as of its date; a payment effective on/before it and failed after
   it adds back. Notes **A15(8), A17(2), A30(1)** preserve that statement balance
   when lifting its closure.
6. C11 replay reconstructs from selectionState??state using the original exact
   eventKey and nullable claimKind, then evaluates the original unit against its
   retained pre-unit state. It must not reapply preceding proposals, pick the
   first available kind, substitute a coarse owner or use outer recorded facts
   as the selected answer.

This supplement uses governing prose and the frozen acceptance requirement. It
does not use the implementation's rule table as an outcome oracle.

## Initial state and provisional whole-email schedule

A counted payment=10000; initial A remaining=max(0,10000−10000)=0. B counted
payment=5000; initial B remaining=max(0,10000−5000)=5000. Thus A is paid through AA;
B has an open5000 obligation and can initially own a new7000 schedule. That
schedule is above what B currently owes, but Notice ownership is still possible;
an overlarge schedule is not itself “no owner.”

Provisional event0 is B's statement unit. Provisional event1 has an A correction
owner through AA and a B scheduled owner through B's open cycle. It is therefore
one several-owner scheduling unit. Its several-owner role is **failed**, because
the DD-47 role precedence reads failed before returned, even though the returned
claim's Oct2 date is earlier. Provisional event2 is B's failed unit.

The provisional schedule therefore visits event0's statement first, then event1
at failed/returned rank, then event2 at that same rank: numeric1<2. This is a
schedule, not permission to record a permanent event1 :owner answer or to cache
the initial whole-email state as event1 selection state.

## Actual four produced units, in order

| Position | Original actual key / kind | Selected identity and observable change | Remaining after this position |
| --- | --- | --- | --- |
| 1 | `0:statement` / statement | B1, BOctober; qualifying zero statement datedOct1 closes nothing_due as ofOct1; no payment created | A0; B0 |
| 2 | `1:failed` / failed | A1, AA, AOctober; Oct3 failure ends accepted AA and reverses ALA10000; Reopen | A10000; B0 |
| 3 | `2:failed` / failed | B1, BB, BOctober; Oct3 failure ends BB, reverses ALB5000 and lifts B's statement closure while preserving zero@Oct1; Reopen | A10000; B5000 |
| 4 | `1:returned` / returned | A1, AA, AOctober; original primary Oct2 return runs in the leftover tail, now tied to already-ended AA; kept as evidence under R6.already_ended | A10000; B5000 |

Position1 arithmetic: reading B as balance0 atOct1 gives0 plus no ended-after
payment minus no counted payment afterOct1 =0. BB's Oct1 payment is already in
that statement balance. There is no ended payment yet. Closure is therefore
admitted, and it creates neither5000 nor10000 in spending totals. A remains
covered by AA10000, so A still owes0.

After position1, B has no open cycle for its new7000 schedule, and that schedule
does not name BB:7000≠5000, with no identifying confirmation/schedule ID. At
event1's **first actual main resolution**, only A remains an owner. Its cached
actual units are returnedOct2 and failedOct3, in that ordinary same-owner order,
with the returned claim as primary. There is no produced B scheduled unit here.

However, C11 retains the original provisional schedule. That schedule reaches
event1 through the failed role, so **the actual failed unit executes on the main
path**. The original primary returned unit is not reinserted ahead of that work;
C18-11c requires it to run in the tail. Event2's failed unit is still scheduled
on the main path and executes before that leftover. Consequently the complete
produced list has1+1+1+1=**4** proposals, not an additional Notice for B and not
an order obtained by globally re-sorting all actual claims after every change.

Position2 arithmetic: AA is the only A payment. Remove its10000: countedA=0;
remainingA=max(0,10000−0)=10000. A was closed by accepted coverage, not a
statement closure, so this is a Reopen. AA's end date is the executing claim's
**Oct3**, while AA's original payment date staysOct1. ALA is reversed, not
deleted. There is no new A payment or balance assertion.

Position3 arithmetic: B's statement balance is0 as ofOct1. BB took effectOct1,
and its failure dateOct3 is afterOct1. Therefore B remaining=
0+5000−0=**5000**. The failure keeps endedOnOct3 and the statement date remains
Oct1; clearing the closure must not discard the zero balance and calculate the
unrelated host obligation10000 instead. BB is the only payment added back.

Position4: AA is already failed with endedOnOct3. The return's printed event date
isOct2, but A15(6)/A22(1) make it an already-ended evidence case. It does not
execute another set_attempt_status atOct2, does not reverse ALA a second time,
does not restore AA and does not create a replacement payment. RemainingA is
still10000−0=10000; B stays0+5000=5000. Final counted payment totals on both
cycles are0 because both original attempts failed; the statement itself adds0.

## Dates, evidence and replay identity

| Item | Retained value |
| --- | --- |
| AA payment effectiveDate | Oct1 |
| Event1 failed claim effectiveDate | Oct3 |
| AA endedOn | Oct3, written by position2 |
| Event1 returned claim effectiveDate | Oct2, retained unchanged even though position4 runs later |
| BB payment effectiveDate | Oct1 |
| BB endedOn | Oct3, written by position3 |
| B statement balance date | Oct1 |

Thus the correct comparison is not “all AA-related dates become Oct3.” Each
claim retains its own evidence date. Nor is it “the earliest date always wins
globally”: the frozen scheduling/leftover contract plus failed-final rule produces
AA's Oct3 end date in this particular history.

At event1 selection time, after the statement but before the two failures, AA and
BB are accepted and B holds its zero statement closure. Before the returned tail
unit evaluates, AA and BB are failed and their allocations reversed; B's closure
has lifted to its retained zero balance. Those complete canonical states differ,
including the nonfocal B changes. The tail returned input must therefore retain
**nonnull complete selectionState**, plus its complete later evaluation state.

Replay selects the original cached **`1:returned` / `returned`** unit from that
earlier selection state, preserving **A1 / AA / bill-A@2026-10-07**. It then reads
the later pre-unit state, finds AA already ended, and reproduces the evidence-only
decision and facts. It does not select `1:failed`, B, an empty occurrence or a
placeholder owner; it does not replay the preceding statement or either failure.
The main failed unit similarly preserves `1:failed`/AA, and event2 preserves
`2:failed`/BB. Public replay's outcome/rule/facts alone cannot establish these
payment/occurrence identities; the internal proposal seam must compare them too.

The tail correction is the evidence-only step. An attach operation appends obs-1
only if absent and never duplicates it, retaining the original evidence prefix
[obs-0]. If position2 has already attached obs-1, the tail attachment changes no
sequence; if not, its first append gives[obs-0,obs-1]. The supplied governing prose
does not independently enumerate whether the ending correction also emits its
own attach_evidence operation, or the exact complete changes/effects list for
R6.already_ended. Those incidental list details are **not pinned here**. What is
pinned is which proposal ends AA, the evidence-only nature of the later return,
append-once behavior, the retained dates/identities and the balances. No additional
timing, result-enum spelling or exact reasonParams is invented from that gap.

The four produced-unit order and the two end dates above are the contract's
preservation oracle for this input, not a proposal to redesign its scheduler.
