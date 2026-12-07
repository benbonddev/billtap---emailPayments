---
name: design-plan-next-deep
description: The deep feature core. Designs a feature with no human in the design loop, at one of three presets - architecture (boundaries, algorithms, API shape, contracts and the groups of work, opened by one vet4-redteam pass and reviewed with plan-review-ultimate), foundation (the first group in full detail), or slice (one later slice on what is built). Blind research, a designer, change research, a module architect who advises in the owner's place, rulings by the main and fresh reviews. Use when "design plan next deep" is named, or a module's feature runbook dispatches a phase. Not for fixes (the design-fix-plan cores) or implementation; never writes production code.
user-invocable: true
kind: core
---

# design-plan-next-deep: the deep feature core

The feature family's deep core, built as the fix family's is: a thin entry over a shared run.
Where `design-plan-next` is the lighter single skill for small features and work outside modules,
this core is for new modules and large features, designed in phases.

Read, in full, before anything else:
1. `_shared/feature-deep-orchestration.md`: the run, its presets and limits. You are its main.
2. `_shared/scope-triage.md`: the words every finding is ruled in, and the independence rule.

## Choosing the preset

The caller names it: a module workspace's feature runbook dispatches each phase with its preset
(`module-coordinator-feature`, the phased mode). Run alone, take it from the request; when the
request names none, choose and record why:
- **`architecture`** when the binding marks the architecture `not yet`
  (`context.architecture: "not yet: ..."`), or the request asks for one;
- **`foundation`** when the architecture is frozen and the request is the foundation group;
- **`slice`** otherwise, for one later slice. A binding with no `context.architecture` key at all
  was written for a module designed slice by slice (`design-module-evolution`), so it is `slice`.

Record the preset in the progress record before step 1. `design-module-evolution` is this core's
entry for the `slice` preset; either entry runs the same loop.

## What this core does not do

- It does not freeze the architecture, cut the slice plan or build. Those are the caller's: in a
  module workspace, `module-coordinator-feature` freezes each package, runs the slice plan, and
  builds through `_shared/module-build.md`.
- It does not amend a frozen architecture from inside a `foundation` or `slice` run. A finding that
  would change it stops the run as `needs-amendment`; the caller reruns this core with the
  `architecture` preset on the affected sections.
- There is no variant where the main session designs, like the fix family's `deep`. The main
  coordinates and a fresh designer drafts, which keeps a feature hands-off end to end.

---
version: 0.1.0 (experimental; the core is design-module-evolution 0.1.4's loop, moved and given
presets) · last_verified: 2026-12-05 (structural only; no run of any preset)
