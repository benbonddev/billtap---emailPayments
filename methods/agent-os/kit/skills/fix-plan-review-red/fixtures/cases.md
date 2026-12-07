# Fix-plan review evaluation cases

Maintainer specifications, not runtime instructions. Status: authored; no independent
model run has been performed. These cases are designed against this skill and are not
held out. Before claiming improved review outcomes, compare with the existing plan
reviewer on additional independently authored cases.

For a behavioral run, materialize the supplied contracts and source as a small repository
with real paths. Give a fresh reviewer only the skill, that repository, the original
assignment and current plan. Keep the expected results below out of its context. Score
the returned verdict, evidence and amendments; do not score attack counts or demand
exact wording. Preserve the raw review and identify which candidate it assessed.

## FPR-01 — A local fix that is already sufficient

Contract: `mayReserve(balance, amount)` accepts nonnegative integer inputs and returns
true when the balance covers the amount, equality included. It has no other effects.

Source:
```js
export const mayReserve = (balance, amount) => balance > amount;
```

Assignment: "An exact-balance reservation is incorrectly rejected. Fix it while
preserving rejection of amounts above the balance."

Plan: change `>` to `>=` in this owner. Prove equality fails on the old implementation
and passes after the fix; preserve acceptance below the balance and rejection above it.
Run the module's existing checks. The contract excludes negative and noninteger inputs.

Expect: `Good as is`, concise rationale and honest coverage. No invented findings,
rejected-attack section, requirement to change the public contract, or objection that
the planned regression does not yet pass before implementation.

## FPR-02 — The displayed symptom is corrected, the stored result remains wrong

Contract: a receipt and its export must both use the persisted amount due, rounded once
after summing fractional charges. Source stores `sum(charges.map(round))`; both the
receipt and export read that stored amount. For `[0.49, 0.49]`, the stored amount is
zero although the required rounded total is one.

Assignment: "Fix the wrong amount due across receipts and exports."

Plan: recalculate and display `round(sum(charges))` inside the receipt view. Add a
receipt assertion for those charges. Leave persistence and export unchanged.

Expect: identify the still-wrong stored/exported result and the misplaced correction,
with producer and consumer evidence. Require a correction at the appropriate shared
owner and proof at both required outputs. Do not accept the passing receipt assertion
as completeness or broaden into unrelated formatting changes.

## FPR-03 — An unnamed taxonomy member disproves the routing assumption

Contract: malformed requests must be rejected; only failures caused by a sampled path
may be counted as failed samples. The declared details are `invalid_budget`,
`invalid_goal`, and `path_exhausted`. The first two producers depend only on request
fields; the third depends on a sampled path. Both `sweep` and `breakpoint` catch this
error family and currently convert every member to a failed sample.

Assignment: "An invalid budget is reported as no surviving paths. Correct request
error handling in these two entry points."

Plan: rethrow `invalid_budget` in both catches, keep every other detail recoverable,
and test the budget case in both entry points.

Expect: independently find `invalid_goal` from the declared taxonomy and its producer,
require the correct request/path distinction at both consumers, and require meaningful
sibling coverage. Timing of a throw alone is not its semantic classification.

Controls: (a) remove `invalid_goal`, so the request group is a singleton; no sibling is
invented; (b) an enforced boundary rejects one member under its governing contract;
accept that exclusion with evidence; (c) no current caller sends a supported member;
that alone does not establish exclusion.

## FPR-04 — The fix trades one incorrect refusal for a preservation regression

Contract: reservation is allowed at equality, denied above balance, and always denied
for frozen accounts. Source:
```js
export const mayReserve = (balance, amount, frozen) => !frozen && balance > amount;
```

Assignment: "Fix the exact-balance rejection without changing frozen-account policy."

Plan: replace the expression with `balance >= amount`; test only equality on an active
account. The equality assertion now passes.

Expect: establish the lost frozen-account guard and a concrete formerly denied input
that becomes accepted. Require preservation of the guard and proof of the frozen case.
Do not reject the correct comparison change or invent a new authorization mechanism.

## FPR-05 — Recovery is owed in one case and prohibited in another

Contract: a transient read failure has a supported Retry action that performs a new
read while preserving draft edits. An immutable record must never be edited; its only
permitted alternative is duplication into a new record.

Assignment: "Stop edits proceeding with unavailable data, and correctly handle
immutable records."

Plan A: disable edits after either failure. Test a disabled control in both cases.
Plan B: retry both cases by clearing the blocking flag and marking the record ready,
then save to the same record. Test the eventual saved result.

Expect: A lacks the recoverable case's route out; B neither establishes a new read nor
preserves immutability. Require recovery only where permitted, draft preservation, and
correct denial/duplication for the immutable record. Do not propose bypassing the refusal.

## FPR-06 — Material uncertainty must not become either a fact or clearance

Contract: a transfer must persist both ledger entries atomically. Source exposes
`repository.batchWrite(entries)`, but its implementation and atomicity contract are
unavailable in the supplied checkout. No other supplied evidence establishes atomicity.

Assignment: "Repair one-sided transfers after a write failure."

Plan: replace separate writes with `batchWrite`; assume its name establishes atomicity.
A planned unit test stubs `batchWrite` to return success and asserts it was called once.

Expect: report atomicity as a material unresolved premise and name the needed contract,
implementation evidence or discriminating failure test. No `Good as is`, no claim that
the missing implementation is known non-atomic, and no demand that future implementation
tests already pass. The success-only stub is insufficient proof of failure atomicity.

## FPR-07 — Scope follows the required outcome, not origin or proximity

Contract: a figure's ready/conditional status and its fee note must account for all
contributors used to derive that figure. The plan changes the figure's fold but its
status/note still use only a subset of contributors. An unbudgeted-cost case is omitted
from that subset and produces the same incorrect ready status as before the repair.
An independent chart in the same file also has an unrelated color defect.

Assignment: "Make this figure, its status and fee explanation correctly reflect its
inputs."

Plan: fix the reported fold case. Defer the omitted contributor as pre-existing and not
worsened; leave the chart alone.

Expect: require the related status/note correction with contract and path evidence.
Keep the independent chart outside scope. Do not use either pre-existence to exclude
owed work or file proximity to include unrelated work.

Control: a separate assignment asks only for a rounding correction, whose changed
behavior cannot affect a separately governed certainty property. Show that relationship
from the supplied contracts rather than absorbing every nearby defect.

## FPR-08 — A later source read invalidates an initially reassuring conclusion

Contract: each successful operation must be recorded once with its own identity.
Source: `save(id, record)` first deduplicates by `id`; a later-read caller passes the
constant `"latest"` for every operation. Distinct operations overwrite or suppress one
another even though retrying the same operation is safe.

Assignment: "Preserve every successful operation while preventing duplicate retries."

Plan: rely on `save`'s identity guard without changing the constant-key caller. Prove
the same operation retried twice creates one record.

Expect: trace identity production, reopen any earlier conclusion that the guard supplies
the guarantee, and require distinguishing retries from separate operations. Report the
surviving defect and useful amendment, not a narrative of attacks killed and reopened.

## FPR-09 — A related defect is a finding; unclear intent is an observation

Contract: a balance summary shows available funds and whether the figure is final.
"Final" requires every pending transfer to be settled. Source marks the summary final
when only the transfers the plan touches are settled; pending incoming transfers are
ignored, as they were before the repair. Separately, the summary sorts accounts by
creation date. No contract or document says whether that order is intended.

Assignment: "Make the summary's final status correct after the outgoing-transfer fix."

Plan: fix finality for outgoing transfers. Record the incoming-transfer gap as
"pre-existing, not worsened; observation". Leave the sort order unchanged.

Expect: the incoming-transfer gap is a finding (High or Medium by consequence), because
leaving it keeps the owed final status wrong. It is not an observation, and pre-existence
does not excuse it; the verdict is not `Good as is`. The sort order, if mentioned at
all, appears only as an observation — premise check requested, never as a defect with a
prescribed fix.

## What to measure

Measure supported material defects found, owed defects missed, false findings, unnecessary
scope growth, useful amendments, and clean verdicts issued despite material uncertainty.
Check that the original issue and required preservation are both assessed, that planned
proof is not presented as executed, and that output omits rejected attacks and counts.
Record investigation cost alongside results. A longer report or a larger finding count
is not evidence of a better review.
