---
name: design-conformance
description: >
  Audits a finished change against the design it was built from: are the design's goals
  met, and is every departure from the design's means declared. It is not a code review.
  It reports no bugs, no style, no quality opinion, and it never judges whether a
  deviation was "better". Use after the blind code review is clean, when someone who
  holds the design must confirm the patch is the change the design asked for. The blind
  review stays blind; this audit is the only reader that holds both the design and the code.
user-invocable: true
---

# Design Conformance Audit

## Conducted-stage mode (binding override)

When the runtime supplies `review-request-v1` or an `aos-stage-context-v1`, the sibling `STAGE-CONTRACT.json` is
binding. The design is `design/DESIGN.md`, or `SOURCE_TICKET.md` when the case implements an approved design: there the ticket's body is the design Ben approved, byte for byte. Your inputs are the ticket, that design, `implementation/DEVIATIONS.md`,
the engine's list of files in the sealed patch (`implementation/PATCH-FILES.md`), `proof/PROOF.md`, `answers/ANSWERS.md`
when the case has one, and the worktree the context serves as application source. In the answers, a plain `Answer:` is
Ben's decision: it amends the design and belongs to the goals. An answer marked not Ben's words changes no goal. You have no shell: render each diff with the broker's
`diff_file(path)` and read the full file where a goal needs it. Write the record to the
reserved path under `out/` and `out/VERDICT.json` with exactly one of the words the context
lists, a one-paragraph summary, and the digest of every input relied on. Dispatch no
subagent. Suggest no fixes.

## What this audit is

When the context includes `EXECUTION-SCOPE.md`, it defines the approved selection
within the original design. Build goal rows only for that selection, and separately
check its exclusions. An intentionally excluded step is not missing implementation
or a deviation. Report an excluded prerequisite as a scope conflict, never as approval
to implement it. The audit's completion claim covers the selected scope only.

Two questions, and nothing else:

1. **Are the design's goals met by the patch as it stands?**
2. **Is every departure from the design's means declared, and does each declared one leave
   the goals intact?**

Deviation is not non-conformance. An implementer may be encouraged to improve on a design;
the one failure is a **silent** departure, and the one thing no implementer may do is drop
or weaken a goal. You enforce exactly those two things.

**You do not review code.** No bugs, no style, no structure, no "fits the codebase", no
opinion on whether a deviation was an improvement. A separate blind review owns all of
that. If, while tracing a goal, you see a defect that means a goal is **not met**, report it
as that goal's row with the defect as evidence. Any other defect you happen to see: leave it.

## The three tiers of a design

Sort what the design says before you judge anything.

- **Goals (binding on everyone).** The problems the design marks as fixed by this plan
  (its traceability rows), every slice's ship criterion, preservation obligations, scope
  and non-goals, explicit constraints, and any decision the owner made. Only the owner
  changes these.
- **Means.** The designer's locked decisions, the numbered change steps, contracts and
  seams, file choices. An implementer may depart from these as far as its own skill allows,
  and always on the record.
- **Open.** Whatever the design left to the implementer (a fixture's shape, a helper's
  signature, structure inside a placement the design ruled). Settling these is authorship,
  not deviation. Never report it.

When unsure whether a row is a goal or a means, read its own words: a row that states an
outcome, an obligation, or a limit is a goal; a row that states how is a means.

## A design that follows an implemented change

A design that opens with "Follows an implemented change" is a new design for issues a blind
code review found in an earlier change, and it covers those issues only. The patch holds that
earlier change as well. Audit this design: its goals, and departures from its means. A change
this design's scope does not cover is the earlier work it builds on only when it serves the
ticket: leave that off your divergence list, since the whole-diff code review owns it. A change
that serves neither the ticket nor this design is a silent deviation, wherever it sits. Where
one file holds both, judge each change by what it serves.

## Method

**Step 1. Extract the goal table** from the design and the ticket, before reading any code
or the deviation record. One row per goal, numbered G-1…, each quoting the design's words
and citing where they stand.

**Step 2. Build your own divergence list**, still without opening the deviation record.
Walk the engine's patch file list: render each diff, and compare what was built with the
design's means. Note every difference you can see, and every patched file the design's
scope does not cover (after a redesign, less the earlier work the section above describes).

**Step 3. Judge each goal row** against the worktree and the proof:
`met` (cite file:line or the proof line) · `not met` (cite what is missing or contradicted)
· `cannot verify here` (say exactly what would verify it, as a command or an observation
the owner can make). A ship criterion the proof does not demonstrably cover is
`cannot verify here`, never `met` on the implementer's word.

**Step 4. Now open `implementation/DEVIATIONS.md` and reconcile.**
- In your list, not in the record → **silent deviation**. A finding, whether or not it
  looks like an improvement. An absent record means none were declared.
- In the record → check two things only: every goal row still holds with it in place, and
  it is none of these: a requirement dropped or weakened, tests or edge cases skipped,
  scope narrowed around the hard part, a stub or hardcoded value standing in for behaviour.
  If either check fails → a finding. If both pass → **accepted**, listed for the owner with
  the implementer's stated why, unjudged.
- Classify each accepted deviation yourself, higher class when unsure: `structural`,
  `contract`, `locked-decision`, or `directional` (user-visible behaviour, public API or
  wire semantics, product scope, an explicit constraint, a significant new dependency).
  `directional` is always **flagged for the owner**: goals belong to the owner.
- Under the **`locked` preset** (the default), an accepted `locked-decision` deviation is
  also flagged for the owner: this implementer had no authority to change it. Under the
  **`upgrade` preset** it is listed like any other accepted deviation.

**Step 5. Verdict.**
- `gaps` when any goal row is `not met`, or any finding came out of step 4.
- `conforms` otherwise, including when deviations were accepted or flagged, and when rows
  read `cannot verify here`.

## The record

```
# Conformance: <conforms | gaps>
Patch: <digest from the patch file list>
For the owner: <one line per flagged deviation and per unverifiable goal, or "nothing">

## Goals
| # | goal (design's words, cite) | verdict | evidence |

## Findings            (only when gaps)
F-n: <goal not met | silent deviation | goal broken by a declared deviation | shortcut>
     what the design says / what the patch does / evidence. No fix.

## Deviations accepted
design said / built / implementer's why / class / goals checked

## Open choices seen   (one line each; not judged)
```

A finding names the goal and the evidence, never the repair: the implementer keeps the
freedom to fix it a better way. A silent deviation is repaired by declaring it or by
reverting it; say so once, not per finding.
