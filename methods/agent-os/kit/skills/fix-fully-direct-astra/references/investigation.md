# Investigation lenses — activate from the actual repair

Static guidance, not a task artifact or another phase. Read the applicable sections
when their trigger appears, before choosing a mechanism. Carry the selected obligations
into the existing inline repair model. A lens earns its use by a reachable path or a
changed contract; do not generate a universal Cartesian matrix or unrelated test work.

## 1. Shared or persisted boundary: establish the population and lifecycle

**Trigger:** a correction changes a contract others consume, a persisted representation,
or how a selector/repair interprets existing records. The schema need not change for
this lens to apply; a narrower read can invalidate a persisted relationship's guarantee.

Build a compact, evidence-backed boundary census. Use a row or short paragraph per
changed seam, whichever communicates the actual population more clearly:

| Boundary | Writers / entry points | Readers / final consumers | Representation and lifecycle | Equality / competing operations | Governing checks |
|---|---|---|---|---|---|

These are dimensions to establish, not empty boxes to fill mechanically:

- Enumerate all writers, producers, entry points and bypasses that can violate the
  invariant. Follow registry keys, events, configuration, exports and aliases, not only
  direct calls. Establish owner placement and dependency direction from actual code.
- Enumerate readers and structural consumers, including shape assertions, mock factories,
  config mirrors, serializers/sanitizers, version/migration logic, loaders/hydration and
  caches. Check terminal classification, cleanup, deletion, reset and retained history.
  A new persisted state must survive each applicable stage, not merely a type check.
- For relationships, classifiers or repairs over identities, include reachable root
  records, materialized occurrences, forward pointers, reverse claimants, malformed but
  reachable records and surviving historical shapes. Read, reject or exclude each with
  evidence. A population explicitly excluded by its contract is not missing coverage.
- Check fingerprints, equality, derived views and competing mutations. A shared helper
  may be called inside a transaction while silently starting a separate transaction;
  the caller's name does not establish atomicity or ordering.
- Identify the governing behavioral, architecture, writer-inventory, coordinator,
  schema and other repository suites before implementation, not only after local tests.

Search from the changed seam's identifiers across the relevant checkout and read the
sites. Use other repository discovery mechanisms when symbols cannot expose structural
or dynamic consumers. Record what was searched and the evidence behind exclusions.
"No consumers found by this search" is not "no consumers exist." Unavailable external
consumers or unclear authoritative contracts remain explicit material gaps when the
repair depends on them; a narrower compatible design may avoid that dependence.

Choose deliberately: absorb the correction behind the existing boundary; adapt all
affected consumers within the authorized repair; or redesign to avoid moving that
boundary. A class name such as "payment orchestration" is not a list of inspected
sites. Checking several consumers does not require changing several consumers.

Stop census expansion when relevant reachable classes and lifecycle paths are accounted
for, with evidence or justified exclusions, not when a desired number of files is read.
Do not infer that historical migration is needed, or unnecessary, from a feature name;
establish the actual population and compatibility obligation first.

## 2. Identity, equality, selectors and progression: establish semantic scope

**Trigger:** comparison, freshness, reuse, deduplication, classification, candidate
selection, progression, terminal state, promise eligibility or a fallback changes.

Derive required behavior from the assignment and authoritative contract before accepting
the existing branch structure. Trace each relied-on field to its producer and meaning:
subject, account, occurrence, global revision, event time or capture freshness. A shared
type does not mean shared scope. Inspect digest inputs as well as outer stamp fields.

Select paired observations where a relevant change must affect the result and unrelated
activity must not. Preserve independently meaningful fields: removing a global watermark
from identity does not imply suppressing its valid use for capture/publication freshness.
Where equality is intentionally global, do not narrow it merely because local identity
was useful in another repair.

For selectors, establish admissible alternatives, ordering and skipped/nonadjacent
candidates; check terminal states and unchanged early returns. Follow the result through
competing downstream classification, admission, presentation and fallback. Returning
null correctly is not sufficient when the final renderer restores the false promise.
One function owner does not prove every branch satisfies the invariant.

Proof targets actual producer conditions and final consumer behavior, including the
relevant must-change / must-not-change pair. A helper truth table can supplement this;
it cannot substitute for behavior a different layer invalidates.

## 3. Validation, admission and certification: trace assertions to authority

**Trigger:** accepting, rejecting, publishing or displaying claims against canonical
facts, supporting evidence or an earned status.

Enumerate the assertions the final consumer relies on, not only the top-level value
named in the report. Trace totals, inputs, histories, identity references, populations,
evidence, metadata, fallback context and certification to their authoritative sources.
Establish the required relation for each: exact scalar, ordered sequence, deduplicated
set, authorized subset or derived result. Internal consistency is not authoritative
agreement; an abbreviated rationale is not a complete evidence population.

An earned status needs its qualifying evaluation evidence and actual admission/promotion
conditions, not the right model name, enum or plausible local count. Do not invent
thresholds or stricter equality than the governing contract requires. When a boundary
lacks authoritative facts needed for the guarantee, supplying or deriving those facts
is part of the design; available fields do not define the obligation's limits.

Test valid inputs that must survive **and** invalid assertions that must be rejected.
Keep the main result correct while corrupting supporting facts, omitting required
evidence or asserting an unearned status. Follow each material distinction through the
actual rejection/admission/publication boundary. If an earlier decoder is supposed to
reject it, test that too; do not mock away the boundary that owes the guarantee.
When inputs can fail or be dropped, trace partial evaluation through final amounts and
success/readiness claims. A correct retained subtotal cannot certify complete evaluation;
exclude failed inputs only when the authoritative contract permits that meaning.

## 4. Competing operations and partial failure: establish order and recovery

**Trigger:** operations compete over shared state, money, persistence, atomicity,
idempotency, cancellation, retry, deletion or authoritative withdrawal. A monetary
calculation with no competing stateful operations does not require invented concurrency.

Identify the actual competing operations and shared invariant. For each material pair
check both A→B and B→A, relevant overlaps, commit/failure points and what restart sees.
A fence in one direction is not evidence for the other. "This ordering is impossible"
needs the actual fence and its scope, including whether it survives restart.

| Operations / invariant | A→B | B→A | Material overlap or failure cut | Restart / observable recovery |
|---|---|---|---|---|

A row can be compressed to prose for one pair. Expand only when distinct behavior
requires it. A transaction guarantee must come from the actual participating operations
and store facility; a lock's lifetime, process boundary and all bypass writers matter.
For a guarantee newly introduced by the fix, establish feasibility, ownership and proof
without claiming it exists already. Tests cannot create the missing production guarantee.

Exercise materially different complete sequences, not just individual transitions.
Use the recovery reference already linked from SKILL.md for retained evidence, independent
stores, cleanup authority, failed/pending dependencies and an actual user-reachable retry.
Prove final consumer output after the full lifecycle; data remaining in storage is not
evidence that consumers can still find and correctly attribute it.

## Using results without creating review churn

A new site with an established compatible contract may close through a read and existing
consumer check. A new population or lifecycle that the mechanism has not accounted for
requires scoped re-entry. Multiple writers invalidate a sole-writer mechanism only when
it actually depends on sole ownership. Correct the explanation before deciding to expand
or replace the patch. Do not promote every discovery to an architectural redesign.

When a reviewer catches an assumed contract, inspect the other current claims built with
the same unsupported source or inference before returning to review. A class sweep is
about shared causal assumptions, not identical words or an arbitrary repository-wide
campaign. Keep conclusions whose evidence still holds, including legitimate exclusions.
