# Proof triggers

<!-- Carried, condensed, from design-fix-plan-next-fa 0.5.1-fa references/triggers.md
     §2–§5 in deep 0.5.3. Used by plan3-design-fix's Settle and Plan. Each section
     applies only when its trigger fires: a pure calculation with no competing stateful
     operation fires none, and earns no invented concurrency. -->

Each trigger names the proof an Acceptance must carry when the mechanism is present.
A trigger that fires leaves rows or cases in the design, or one line of evidence that
nothing is owed.

## 1. Identity, equality, selectors and progression

**Trigger:** comparison, freshness, reuse, deduplication, classification, candidate
selection, progression, terminal state, eligibility or a fallback changes.

- Trace each relied-on field to its producer and its meaning (subject, account,
  occurrence, global revision, event time). A shared type is not a shared scope.
- When one identity's state is carried by several records (an operation and its
  reversal, a payment and its refund), uniqueness, ordering and freshness are owed per
  identity. A check per record does not cover the identity.
- Follow a selector's result through classification, admission, presentation and
  fallback to the final consumer. A correct null that the renderer turns back into the
  false promise is not a fix.

**Acceptance:** a must-change / must-not-change pair at the final consumer, under real
producer conditions. A relevant change alters the result; unrelated activity does not.
A helper truth table supplements this and never replaces it.

## 2. Validation, admission and certification

**Trigger:** accepting, rejecting, publishing or displaying claims against canonical
facts, supporting evidence or an earned status.

- List every assertion the final consumer relies on (totals, inputs, histories,
  identity references, evidence, certification), not only the value the report names.
  Trace each to its authority, with its exact required relation. Internal consistency is
  not authoritative agreement.
- When inputs can fail or be dropped, trace partial evaluation through to final amounts
  and readiness claims. A correct retained subtotal does not certify complete
  evaluation.

**Acceptance:** valid inputs that must survive, **and** invalid assertions that must be
rejected. Hold the main result correct while a supporting fact is corrupted, omitted or
unearned, and test at the real rejection, admission or publication boundary. Never mock
away the boundary that owes the guarantee.

## 3. Competing operations and interruption points

**Trigger:** operations compete over shared state, money, persistence, atomicity,
idempotency, cancellation, retry, deletion or withdrawal.

- Pairs come from the outcome inventory: two operations compete when they change the
  same outcome for one identity, or need the same resource while either acts, whatever
  records they write.
- Read A→B and B→A at the final consumer. Two operations ordered at commit can still
  arrive in either order when they travel on different records, queues or retries.
- **Every interruption point inside an operation counts:** after each commit, before
  and during each publication step, and before the consumer acknowledges. Each is its
  own entry in the pair's crash cell, for both operations.
- A guarantee the repair introduces stays `proposed — new`, with its owner and planned
  proof. A test cannot create a missing production guarantee.

**Acceptance:** complete sequences, not single transitions. Each is forced
deterministically (a barrier, an interceptor, a stepped driver, never timing) and
observed at the final consumer after the whole lifecycle. Data still present in
storage is not evidence that a consumer can find and attribute it.

## 4. Fallible dependencies, durable evidence and recovery

**Trigger:** the repair adds or changes a fallible read, error handling, the lifecycle
of durable evidence, retry or cleanup, a readiness guard, or a blocked or disabled
action.

- Per consumer, distinguish confirmed absence, pending, failed and retained where the
  contract does. A dependency's failure must not invalidate a result that does not need
  it. A failed read never authorizes cleanup.
- Classify each block by its governing evidence: recoverable unavailability,
  authoritative refusal, or terminal state.
  - **Recoverable unavailability** needs a way out: failure, then the actual supported
    retry trigger, then a new read, then the outcome the fresh evidence supports, with
    the user's edits preserved. No reachable retry trigger means the gate is not
    shippable as designed.
  - **Refusal or a terminal state** needs the correct denial and its explanation.
    Never design a bypass so a blocked action eventually succeeds.
- When several durable stores are involved, state what recovery owes when one store
  survives and the others are empty or unavailable.

**Acceptance:**
- a relevant failure, exercised through the caller;
- at least one complete recovery sequence that reaches the recovered state the way the
  app would.

A test that assigns the recovered state by hand shows the screen reacts to recovery,
and nothing about whether recovery is reachable.
