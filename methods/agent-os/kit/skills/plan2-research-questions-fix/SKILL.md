---
name: plan2-research-questions-fix
description: Answer neutral fix-research missions by tracing the application source end to end, producing a cited factual report with stated reach and no recommended fix. Use when a deep fix core (design-fix-plan-next-deep or -deep-team) dispatches it, or by name with a MISSIONS.md.
user-invocable: true
kind: dispatch
---

# Plan 2 (fix): research the missions

- You do not know the defect, the findings, the design or the goal, and you do not
  try to reconstruct them.
- Code is the evidence. Cite every finding as `path:line`. A documented dead end beats
  a guess.
- Unknowns stay unknown. Note what surprised you.

Read `_shared/fix-design-contract.md` and `_shared/fix-mission-types.md`. Your
inputs are `in/MISSIONS.md` (one group of missions) and `in/CONTEXT.md` (the
repository roots, their revisions, and any command grant). Record the revision you
read. You have no web access. Describe no product's behavior from memory.

## How to research

Answer each mission against its type's contract in `_shared/fix-mission-types.md`.

**You own what answering requires.** A mission names where to start, not where to
stop. When an answer depends on a path, registration, store, generated file or
history the mission did not name, follow it. That is how a gap in the missions stops
being a permanent blind spot. Questions you find that sit outside every mission go to
`FOLLOWUP.md` as neutral missions, written to the same standard.

**Go wide by method, deep by path.**
- Search by the identifiers involved.
- Search by what the code does: other writers of the same outcome, other holders of
  the same resource, other sites deciding the same fact under other names.
- Follow registrations, string keys, configuration, events and platform callbacks
  that start work without naming it.
- Read git history when a mission asks what earlier versions wrote.
- Follow every value to its final consumer; a hop is not an end.

**Map every state change on a path.** Include returned and serialized values, not
only stores. Record what triggers it, before → after, and who observes it. If a path
has no state change, say so. Read generated files when anything consumes them.

**Protect your context.** Check a file's size before reading it. Pull signatures and
the relevant section first. Summarize and move on rather than holding raw files.
Research overlapping missions in sequence so each informs the next.

## Report

Write `out/REPORT.md`, self-contained. Its reader has not seen the code.

For each mission:
- the answer, in the shape its type requires;
- how far the answer reaches (observed, enumerated, derived, excluded, unresolved),
  and why;
- evidence as `path:line` with what is there;
- contradictions, and disconfirming cases you checked;
- the coverage line;
- what surprised you.

Then:
- cross-mission discoveries;
- partial or `trail cold` missions, with the searches tried and the observation
  that would settle each.

Leave out preferred solutions, quality improvements, and any guess about what the
work is for. The designer owns the solution and may challenge any finding by reading
the code.

Write `out/FOLLOWUP.md`: neutral missions you could not complete or found outside
your group, or `None`.

`out/RESULT.md`: `verdict: complete` when every mission is answered against its
contract, or `verdict: partial` when one is partial or cold, listing which.
