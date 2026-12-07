# Mechanism triggers — fire on what the repair touches, whatever the rung

Static guidance, not a workspace artifact and not another phase. Read a section when its
trigger appears: at Confirm for each plausible fix, at synthesis when the mechanism is
chosen, and again whenever a fold's footprint trips one. A trigger earns its use by a
reachable path or a changed contract; never build a universal Cartesian matrix. (In this
kit *lens* means a review pass. These are not lenses and are never counted as cycles.)

**What a fired trigger produces.** Facts read firsthand (`verified`), census cells closed or
opened, case rows, verified problems, and *planned* acceptance observations. At design time a
trigger never yields a claim that proof was observed, unless a granted reproduction observed it. A
trigger that fired and added nothing records the evidence that nothing is owed; one
opened and left without either is the failure.

**Where the results live.** The seam-closure census and the interleaving matrix
(`_shared/seam-closure-tables.md` §1, §2), the Cases rows, the problem model, and each
owning slice's Preserve and Acceptance fields. No trigger gets a file of its own.

---

## 1. Shared or persisted boundary — establish the population and its lifecycle

**Trigger:** the correction changes a contract others consume, a persisted
representation, or how a selector or repair *interprets* existing records. The schema
need not change: a narrower read can break a persisted relationship's guarantee. A
shared contract or a persisted shape is one of the rung's heavy conditions: escalate.

Establish, for each changed seam:

- **Every writer, producer, entry point and bypass** that can violate the invariant.
  Follow registry keys, events, configuration, exports and aliases, not only direct
  calls. Owner placement and dependency direction come from the code, never from a name.
- **Every reader and structural consumer**: shape assertions, mock factories, config
  mirrors, serializers and sanitizers, version and migration logic, loaders and
  hydration, caches. Then terminal classification, cleanup, deletion, reset and retained
  history. A new persisted state must survive each applicable stage, not a type check.
- **The container's whole lifecycle**, when the repair checks, guards, migrates, cleans
  or recovers a container rather than one entry in it: absent (fresh install, first
  launch, after reset or platform eviction) → created by ordinary use, by any process
  that shares the container (an extension, a widget, a background task) → valid →
  unreadable or of an older shape → removed (by the app, the user or the platform) →
  reset → recreated. For each state: what the mechanism does, what every consumer of
  every entry in the container then sees, and the path back to a valid state. A
  stricter admission check makes ordinary absence and first creation cases, never edge
  cases; the entry a finding names is one of the container's entries, not its
  population.
- **The population**, for relationships, classifiers or repairs over identities:
  reachable root records, materialized occurrences, forward pointers, reverse claimants,
  malformed but reachable records, surviving historical shapes. Read, reject or exclude
  each with evidence. A population its contract explicitly excludes is not missing
  coverage.
- **Equality and competition**: fingerprints, derived views, competing mutations. A
  shared helper called inside a transaction may open its own; the caller's name
  establishes neither atomicity nor ordering.
- **Governing suites, named now**: behavioral, architecture and dependency,
  writer-inventory, coordinator, schema. They go into the owning slice's Acceptance, not
  into an afterthought.

Search from the seam's identifiers across the checkout and read the sites; use other
discovery (registrations, string keys, configuration) where symbols cannot expose a
structural or dynamic consumer; add the outcome inventory's operations and holders
(SKILL 1d) — a competitor that writes a different record, or holds a resource the
repair needs, never shares the seam's identifiers. "No consumers found by this search" is not "no consumers
exist": record what was searched. An external consumer or an unclear authoritative
contract the repair depends on stays an open cell; a narrower compatible design may
remove the dependence.

Choose per seam and record it: **absorb** behind the existing boundary · **migrate
every** affected consumer in the same slice · **redesign** so the boundary does not move.
A class name ("payment orchestration") is not a list of inspected sites. Checking several
consumers does not mean changing several. Do not infer that historical migration is
needed, or unneeded, from a feature name: establish the real population first (scope
law).

*Enters the model as:* census row cells, case rows for each population shape, Preserve
entries, governing commands in Acceptance.

## 2. Identity, equality, selectors and progression — establish semantic scope

**Trigger:** comparison, freshness, reuse, deduplication, classification, candidate
selection, progression, terminal state, eligibility or a fallback changes.

- Derive the required behavior from the assignment and the authoritative contract
  *before* accepting the existing branch structure.
- Trace each relied-on field to its producer and its meaning: subject, account,
  occurrence, global revision, event time, capture freshness. A shared type is not a
  shared scope. Inspect a digest's inputs as well as the outer stamp.
- Keep independently meaningful fields: removing a global watermark from identity does
  not license removing its valid use for freshness. Where equality is intentionally
  global, do not narrow it because local identity helped another repair.
- **One identity across several records.** When one identity's state is carried by
  several records — an operation and its reversal, an event and its correction, a
  payment and its refund — uniqueness, ordering and freshness are owed per identity: a
  check per record does not cover the identity. List every record kind that carries it
  and every operation writing each; the outcome inventory keys its row by the identity.
- For selectors: admissible alternatives, ordering, skipped and non-adjacent candidates,
  terminal states, unchanged early returns. Follow the result through downstream
  classification, admission, presentation and fallback. A correctly returned null is not
  enough when the final renderer restores the false promise. One owning function does
  not prove every branch honors the invariant.

Acceptance is a **must-change / must-not-change pair** at the final consumer under real
producer conditions: a relevant change alters the result, unrelated activity does not. A
helper truth table supplements this and never replaces it.

*Enters the model as:* a case per distinct scope or branch, the pair in Acceptance, a
premise row for each field's meaning.

## 3. Validation, admission and certification — trace assertions to authority

**Trigger:** accepting, rejecting, publishing or displaying claims against canonical
facts, supporting evidence or an earned status.

- Enumerate the assertions the final consumer relies on, not only the top-level value
  the report names: totals, inputs, histories, identity references, populations,
  evidence, metadata, fallback context, certification. Trace each to its authority.
- State the required relation for each: exact scalar, ordered sequence, deduplicated
  set, authorized subset, derived result. Internal consistency is not authoritative
  agreement; an abbreviated rationale is not a complete evidence population.
- An earned status needs its qualifying evidence and the real admission or promotion
  conditions, not the right model name or a plausible local count. Invent no threshold
  and no stricter equality than the governing contract requires.
- When the boundary lacks the authoritative facts the guarantee needs, supplying or
  deriving them is part of the design; the fields available today do not bound the
  obligation.
- When inputs can fail or be dropped, trace partial evaluation through final amounts and
  readiness claims. A correct retained subtotal does not certify complete evaluation.

Acceptance covers valid inputs that must survive **and** invalid assertions that must be
rejected, with the main result held correct while a supporting fact is corrupted,
omitted or unearned, at the real rejection, admission or publication boundary. If an
earlier decoder is meant to reject it, that boundary is in the proof; never mock away
the boundary that owes the guarantee.

*Enters the model as:* a verified problem or case per relied-on assertion that fails, a
rejection case and a survival case each, the exact relation under Contracts.

## 4. Competing operations and partial failure — establish order and recovery

**Trigger:** operations compete over shared state, money, persistence, atomicity,
idempotency, cancellation, retry, deletion or authoritative withdrawal. A calculation
with no competing stateful operation does not earn invented concurrency.

**This is one of the rung's heavy conditions: escalate.** Fill the interleaving matrix for
every pair of competing operations in scope: A→B and B→A, relevant overlaps, commit and failure points, what a
restart observes and which invariant holds. A fence in one direction is a question in
the other. "This ordering is impossible" cites the fence and its scope, including
whether it survives restart.

- **Finding the pairs.** Pairs come from the outcome inventory (SKILL 1d), never from
  shared records or shared code alone: two operations compete when they change the same
  outcome for the same identity, or need the same resource while either acts, whatever
  records they write. Pairing by record misses a correction that writes its own record
  for the identity another operation wrote; pairing by code misses a read started at
  launch or mount that holds the writer the repair needs.
- **Order where the consumer sees it.** A→B and B→A are read at the final consumer.
  Two operations ordered at commit can still arrive at a subscriber in either order
  when they travel on different records, queues, outbox rows or retries.
- **Every interruption point.** Each commit and each publication step of each operation
  is an interruption point: between a commit and its publication, mid-publication, and
  before the consumer acknowledges. Record each point as its own entry in the row's
  *Crash after A* cell, and add the reversed row (B as Op A) so the other operation's
  points are filled too.

A transaction guarantee comes from the actual participating operations and the store's
facility; a lock's lifetime, the process boundary and every bypass writer matter. A
guarantee the repair *introduces* gets an evidenced owner, a feasible mechanism and a
planned proof, and stays `proposed`: it is never recorded as existing. A test cannot
create a missing production guarantee.

Acceptance exercises materially different **complete sequences**, not individual
transitions, each forced deterministically (a barrier, an interceptor, a stepped
driver — never timing), and observes the final consumer after the full lifecycle. Data still
present in storage is not evidence that a consumer can find and attribute it.

*Enters the model as:* interleaving rows, crash and restart cases, the introduced
guarantee as a `proposed` row with its owner, sequence-level Acceptance.

## 5. Fallible dependencies, durable evidence, recovery and gates

**Trigger:** the repair adds or changes a fallible read, error handling, the lifecycle
of durable evidence (replacement, cleanup, reset, or any change to selection, projection
or relationship resolution), retry or cleanup, a readiness guard, or a blocked or
disabled action.

- **Per consumer, not blanket.** Follow the caller's catch, fallback and readiness
  logic. Distinguish confirmed absence, pending, failed and retained where the contract
  does. For each affected consumer: which assertion or action depends on the evidence,
  and what qualifies the evidence for that use. A dependency's failure must not
  invalidate a result that does not need it; evidence good enough to display does not
  authorize an action. Invent no fallback and no refusal policy because it looks
  conservative: a new policy is a human decision (covenant, authority rule).
- **Hiding evidence is losing it.** Trace every operation that can remove, overwrite or
  hide durable evidence. A reader switched to active-only relationships deletes nothing
  and still empties a historical report. Trace the lifecycle as consumers see it and
  plan the proof at the consumer's output after the full lifecycle, never at the store.
  For each removing operation, name the affirmative evidence or lifecycle authority that
  permits it; a failed read never authorizes cleanup.
- **Classify every block from its governing evidence**: recoverable unavailability,
  authoritative refusal, or terminal state. Recoverable unavailability needs a way out:
  failure → the actual supported retry trigger → a new read → the outcome the fresh
  evidence supports, with the user's edits preserved. A successful retry restores
  *evaluation*; it does not by itself permit the action. Authoritative refusal or a
  terminal state needs the correct denial, its explanation, and any alternative the
  contract permits. Never design a bypass so a blocked action eventually succeeds. No
  reachable retry trigger means the gate is not shippable as designed.
- **Independent stores.** For each durable store involved: what recovery still owes when
  that store survives and the others are empty or unavailable. Do not assume a ledger, a
  snapshot and native state hold the same ids.
- **Related versus unrelated failure.** When a replacement failure protects old state, a
  related replacement stays protected and an unrelated failure cannot preserve an
  authoritative withdrawal. Include restart when withdrawal authority lives in memory.

Acceptance: a relevant failure exercised through the caller, plus a
dependency-independent path where one exists; at least one complete recovery sequence
that could invalidate the repair. A test that assigns the recovered state by hand shows
the screen reacts to recovery and nothing about whether recovery is reachable.

*Enters the model as:* a case per evidence state per consumer, a case per block with its
class, lifecycle rows in the census (delete/reset, cache/hydration), sequence-level
Acceptance.

---

## Using the results without creating churn

- A newly found site with an established compatible contract closes by a read and an
  existing consumer check. It is evidence, not a redesign.
- A new population or lifecycle the mechanism has not accounted for is a scoped
  re-entry (G4).
- Several writers invalidate a sole-writer mechanism only when the mechanism depends on
  sole ownership. Correct the explanation before deciding to expand or replace.
- An assumed contract caught anywhere triggers the class sweep (review contract): the
  whole contract inventory is re-verified before the next review.
- Keep conclusions whose evidence still holds, legitimate exclusions included.

---
Derived from `fix-fully-direct-astra/references/investigation.md` and `recovery.md`
(2.3.6), restated for design time: observed proof becomes planned acceptance, and
results land in the fix core's existing census, matrix, Cases and Slices.
