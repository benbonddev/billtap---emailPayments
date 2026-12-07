---
name: design-module-evolution
description: Designs a slice into a module that already exists, with no human in the design loop. It is the deep feature core (design-plan-next-deep) run with its slice preset - blind scouts research what is built, a designer drafts, change research traces what the draft would affect, a module architect advises in the owner's place, the main rules, and fresh plan-review-ultimate cycles judge the result. Use when "design module evolution" is named or a project's module binding selects it. Not for fixes (the design-fix-plan cores), implementation, or a plan review alone; never writes production code.
user-invocable: true
kind: core
---

# design-module-evolution: the deep feature core, slice preset

This skill is the entry for one preset of the deep feature core: designing **one slice** into a
module that already exists. The run itself is shared with `design-plan-next-deep`, which also runs
the `architecture` and `foundation` presets.

Read, in full, before anything else:
1. `_shared/feature-deep-orchestration.md`: the run. You are its main.
2. Run it with the preset **`slice`**. Record the preset in the progress record.

Everything the run reads and writes is named there: the binding
(`_shared/feature-deep/binding.md`), the context rules (`_shared/feature-deep/context-rules.md`),
the briefs, the records, the review cycles and the roles files. A binding written for this skill
before the core moved keeps working: its schema id and keys are unchanged, and a binding without
the newer keys reads them as absent.

The frozen architecture binds this preset. A finding that would change it stops the run as
`needs-amendment` for the caller's amendment path; this run never amends the architecture itself.

An example binding for a real project is in `examples/`. Maintenance history is in
`maintenance/NOTES.md`.
