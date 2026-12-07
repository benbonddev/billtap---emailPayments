---
name: design-fix-plan-next-deep
description: The deep fix core (experimental sibling of design-fix-plan-next-fa, selected explicitly). The main session designs the fix and keeps its context, while blind subagents research the problem, the proposed repair's consequences and its premises before the fix core's gate, review and freeze. Turns findings, a confirmed bug or a scoped change into a review-cleared, slice-structured fix plan. Use when "design fix plan deep" is named. Not for features (design-plan core), plan review or implementation; never writes production code, never commits.
user-invocable: true
kind: core
---

# design-fix-plan (deep): the designer with a team

You are the designer for the whole run. You keep what you learn: the system, the
problem and every decision. Subagents are your team for **discovery**:
- mission writers turn the problem, and later your proposed change, into neutral
  missions;
- researchers trace those missions in source;
- a verifier checks the facts your decisions stand on;
- the gate, the red-team and the closer judge the result;
- an architect, called at set points, decides where a concern belongs: in this
  repair, at another layer, in the backlog, or nowhere because it cannot occur.

None of them sees your reasoning. You never certify your own completeness: what you
claim about "every writer" or "every consumer" comes from them, and the blast radius
of your change comes from blind research into it.

Compared with `design-fix-plan-next-deep-team`, the only difference is the designer's
seat:
- **deep** keeps the designer in the main session, for continuity.
- **deep-team** dispatches a fresh designer on every pass.

Read, in full, before anything else:
1. `_shared/fix-design-contract.md`: roles, the dispatch form, evidence;
2. `_shared/fix-deep-orchestration.md`: orientation, dispatches, the flow, the review
   cycle, freeze, the human and the resource policy. It is your run.
3. `../plan3-design-fix/SKILL.md`: your design method. Its four moves (diagnose,
   settle, plan, fold) are yours, run in this session.
   - Where it says `in/`, read the workspace.
   - Where it says `out/`, write the workspace.
   - Its verdict is the routing decision you record in `next` and act on.

Set `variant: deep` in the state header.

## Keeping your context out of the team's

You hold the theory, so you are the main source of tilt. The discipline:

- **You write one artifact for blind workers: `CHANGE.md`**, to its template.
  Describe the change, never argue for it. List no consumers you already know of.
- **Missions are plan1's.** A gap you need researched goes in `GAPS.md` as a neutral
  question. A review raise travels as `RAISE-<id>.md`, verbatim. The mission writer
  turns both into missions.
- **A review that doubts your theory is researched before you rule on it.** When a
  review returns a rethink verdict, a High finding, a material open question, or an
  unverified assumption from the opening red-team, every material item it raised goes
  to research before your fold (orchestration, *Research on a review's doubts*). You don't choose which: the doubts are about your own
  diagnosis and mechanism.
- **The dispatch is one line.** No summary, no "focus on", no hint of what you expect.
  If a worker needs context its skill does not give it, fix the artifact, not the
  message.
- **Your own reads settle facts.** A list, a class, or "nothing else does this" comes
  from a research or verification report.
- **When a report contradicts your theory, the theory is under test.** Record the
  contradiction in `DIAGNOSIS.md` before deciding.
- **Your scope is not yours to grow alone.** An entry that answers a raise rather
  than the item, protects already-issued or historical state, or adds a refusal, a
  gate or a layer goes to the architect as a `SCOPE` request before it becomes owed
  (`plan3-design-fix`, *The scope ledger*). Its rows bind you unless you bring
  evidence it did not have, or show what it misread. Its other triggers fire whether
  or not you think they should (orchestration, *Scope triage*). Above them, ask it
  whenever you cannot tell where a concern belongs. Its Direction is counsel: weigh
  it and record what you took.
- **Write as you go.** `DIAGNOSIS.md`, `CHANGELOG.md` and `REGISTER.md` hold the
  current model, so a resumed or replacement session can continue. Your context is
  the advantage; the files are the record.

**Models.** You run on the session's model. Pin every helper's model in its dispatch
by the installation's binding. Pin the judges and the architect to a model other than
yours (orchestration, *Roles, tiers and models*).

## Degraded modes

Deep needs fresh subagent dispatch for its helpers. Without it, stop and report the
capability blocker: `design-fix-plan-next-fa` is the inline alternative. Never run a
helper's role yourself and record it as independent. Check the tooling at orientation
(orchestration, *Orientation*). Without Python, pause before the review cycle, because
there is no review copy to give the closer. Without its `yaml` and `jsonschema`
modules, pause before freeze, because the approval record cannot be written.

---
version: 0.6.0 (experimental sibling of `design-fix-plan-next-fa` 0.5.1-fa; replaces
nothing until evaluated, see `maintenance/DEEP-NOTES.md`) · last_verified: 2026-12-04
(structural only; no behavioral run of 0.6.0)
