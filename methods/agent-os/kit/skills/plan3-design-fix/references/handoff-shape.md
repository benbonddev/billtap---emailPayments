# The fix design's shape

<!-- Carried from design-fix-plan-next-fa 0.5.1-fa, Move 3, with the consumer
     dispositions widened to six, and the seam-closure and interleaving tables
     restored in deep 0.5.0 (reviewers treat an unclosed required row as blocking).
     tools/render_handoff.py is the authority for the
     heading lists below. -->

`DESIGN.md` is the candidate, not its history. It holds no round numbers, no review
narration and no finding counts: those belong in `CHANGELOG.md` and `REGISTER.md`.
The developer receives the render of `DESIGN.md` and nothing else.

## Headings (the renderer's parse contract)

The renderer **copies** these H2 sections, in this order, under these names. A
trailing parenthetical is allowed.

- **Overview**
- **Scope** (alias `Scope & non-goals`)
- **Non-goals**
- **Conventions**
- **Contracts** (required)
- **Slices** (required)
- **Required Downstream Updates**
- **Verified Safe Without Changes**
- **Critical Path**
- **Risk Checkpoints**
- **Residual Risks Accepted**

Use the optional ones only when earned.

It **links and never copies** these: Decisions · Current State · Target State ·
Changelog · Requirements Trace · Traceability matrix · Open Questions.

Any other H2 is a render refusal. So anything execution-critical (a constraint, a
preservation obligation, a prerequisite, a stop condition) must live in a copied
section.

## Under Contracts

- **Assignment** (first block):
  - the repository;
  - the user's request and scope constraints in their original words;
  - every intake finding verbatim under its id, followed by its traceability-matrix
    values exactly as they stand (Truth · Relationship · Problem(s) · Slices ·
    Closure);
  - every attributable ruling (excerpt · who · when · where);
  - the required behavior with its authority, as currently established.

  A scoped change gets one row per requested behavior, `SC-<n>`. Review raises never
  appear here.
- **Basis**: only what the implementer must verify or must not mistake for fact.
  Every open fact with its next check, every pilot with its pass and stop conditions,
  and every guarantee the repair introduces (`proposed — new`) with its owner.
- **Seams**, exact and cited. Write no existing shape without citing where it is
  defined.
- **Cases**, one row per affected or introduced case:
  case → required behavior and authority → path from producer to final consumer →
  owning slice → acceptance observation.
  - Group rows by required behavior, never by equal output value.
  - When the mechanism changes which branch a member of a closed set takes (an enum,
    union, error or state taxonomy), list every member from the set's definition.
  - A container the mechanism acts on as a whole gets a row per lifecycle state, or
    evidence that the state is unreachable.
  - Records the defect already wrote are cases too.
- **Reused mechanisms** transfer only what their boundary establishes. Record which
  parts supply the needed guarantee, and why their conditions still hold in the new
  use.
- **Seam closure.** One row of the census in `_shared/seam-closure-tables.md` (§1) for
  each shared or persisted seam the candidate changes. Every cell cites a report's
  `path:line`, `proposed — new`, or an earned-empty search from a report.
- **Interleaving** (ordering, money or persistence work): the matrix in §2 of that
  file, for every competing pair. Each pair covers both directions, a crash after
  each operation, and restart or recovery. "Impossible" cites the fence.
- **Consumer dispositions.** Every shared surface a slice moves carries its
  consumers, enumerated by reading and including structural ones (shape assertions,
  mock factories, config mirrors, generated declarations). Each consumer gets one
  disposition: holds · companion (owned by a slice) · boundary · mechanism · outside ·
  open. "Callers unknown" is a stop, not a residual risk.

## Under Slices

Open with this block, in this wording:

> These slices are a proposed route, not a leash. Each slice states the problem it
> fixes, and that problem is the slice's purpose. A slice is done when its Acceptance
> observation holds at the final consumer, not when its steps are complete. A defect
> that following this plan would produce is a plan defect to report, never a defence.
> How far you may depart from the route is the developer leg of
> `_shared/altitude-contract.md`, which this handoff does not change.

Every slice carries these fields, labeled, in this order:

| Field | Carries |
|---|---|
| **Problem** | the verified problem and its finding or SC ids · what goes wrong and under which conditions · what should happen and on whose authority · why the mechanism explains the observed failure. Stated once; a second owning slice cites it. |
| **Change** | intent and constraints at altitude · the seams touched, by reference to Contracts · what must change. |
| **Preserve** | each consumer and behavior that must stay true, by reference, with its disposition · for a slice that ships before another, what stays true while only it and its predecessors have shipped. |
| **Acceptance** | for each case: trigger → the observation at the final consumer → the command · the reproduction recipe where one was observed · for a competing pair or interruption point, how the test forces each order deterministically, never by timing · one line naming the wrong or partial repair this check would catch. |
| **Stop conditions** | the discoveries that send this slice back to design. |

Slices are vertical, independently shippable and testable, and as large as coherence
allows. Infrastructure with no consumer in this plan gets its own justified slice, or
is deleted.

## Traceability matrix (linked, not copied)

| Finding | Origin | Truth | Relationship | Problem(s) | Slices | Closure |

- Every intake finding keeps its three current answers.
- Every verified, actionable, in-scope problem has at least one owning slice.
- Every slice serves such a problem, or is a named, justified enabler.

## Scope law

A migration, rollout or attestation section earns its place only by an evidenced
obligation: a real population or a compatibility contract. The intake's vocabulary
alone is not enough. A population is real when the deployment facts or a readable
store show it exists; that the code could have produced it is not enough either.

Non-goals lists every item whose effective disposition in `SCOPE.md` (its latest
triage) is `ticket` or `unreachable`, one line each: the concern, its disposition,
and the ticket or the evidence. Superseded rows are not listed. An `unreachable` that
rests on a deployment fact carries its `exposure` line, the fact's id and date
(`exposure: none held (DF-01, 2026-12-01)`), and the severity the concern would have,
so whoever accepts or builds the repair sees what it assumes about who holds data, and
a later change to the fact can reopen it.
