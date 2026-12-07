# Durable evidence and recovery

Read when the main skill's durable-evidence or recovery triggers apply. Carry these
obligations from research into the inline plan and implementation proof. This is
conditional skill guidance, not a task-generated workflow artifact.

## Fallible dependencies and error handling

For fallible dependencies or changed error handling, follow the caller's catch,
fallback, and readiness logic; distinguish confirmed absence, pending or failed
reads, and retained data where the contract distinguishes them. Preserve the
contract's requirements for correctness and availability; do not invent fallback
or refusal policies.

When dependency availability or failure propagation changes, exercise a relevant
failure through the caller; include a dependency-independent path when one exists.
Select other states from the actual contract and implementation.

## Research the lifetime of durable evidence

**Trace the lifetime of durable evidence.** When correctness depends on
durable evidence surviving partial failure, trace every operation that can
remove, overwrite, or **hide** it — replacement, cleanup, reset, and any change to
selection, projection, or relationship resolution. Evidence that stays stored but
becomes unreachable to a consumer is lost evidence: a reader switched to
active-only relationships deletes nothing and still empties a historical report.
Trace the lifecycle as consumers see it and prove it at the consumer's output
after the full lifecycle (final payment → archival → retrospective report still
shows the payment and its attribution), never at the store. For
each operation, identify the affirmative evidence or explicit lifecycle
authority that permits removal. Verify materially different combinations of
dependency failure and lifecycle transitions; a failed read must not
implicitly authorize cleanup. Tie completion to preservation of the owning
invariant across those paths, not only to successful creation of the evidence.
Record this reasoning and its verification in the existing session notes;
an exhaustive Cartesian test suite is not required.

## Recovery proof obligations

Apply these checks when the repair involves durable evidence, retries, or cleanup
protection — **or introduces a readiness guard, blocks or disables a user action, or
changes what a consumer may do under a failed or pending dependency.** A gate is
correct only if the user can get out of it: exercise failure → an actual supported
retry trigger → a new read → successful completion with the user's edits preserved.
Manually assigning recovered state in a test proves the screen reacts to recovery and
nothing about whether recovery is reachable; whether cached data stays usable during
the gate comes from the actual contract, never from a convenient mock. Select reachable cases from the actual contract; an exhaustive state
matrix is not required. Record the selected paths, expected invariants, and
observed results in the existing session notes before independent review.

- **Independent evidence sources.** For each durable store involved, establish
  what recovery still owes when that store survives but other stores are empty
  or unavailable. Do not assume a completion ledger, plan snapshot, and native
  state always contain the same IDs. Challenge the repair with a reachable case
  where an obligation survives outside the repair's chosen lookup or retry set.
- **Complete recovery sequences.** When retaining evidence for retry, follow it
  through failure, elapsed time or external progress, successful retry, and
  subsequent reuse. Include restart when in-memory authority or state matters.
  Exercise at least one complete sequence that could invalidate the repair;
  separate tests of its individual transitions do not prove the sequence.
- **Related versus unrelated failure.** When replacement failure protects old
  state, verify that a related replacement remains protected and an unrelated
  failure cannot preserve an authoritative withdrawal. Include restart when
  withdrawal authority depends on in-memory markers, and distinguish
  authoritative absence from unavailable inputs.
- **Discriminating regressions.** Apply the general proof rule from Stage 4 of the main
  skill to every selected recovery path: defect regression fails before and passes
  after on the identified defect-bearing version, preservation checks may pass both, an
  execution limitation is recorded with its alternative evidence. Use an isolated
  comparison or test harness that preserves unrelated work.

Unresolved material recovery paths block completion. Carry these results into
the self-verification checkpoint; a clean review cannot substitute for them.
