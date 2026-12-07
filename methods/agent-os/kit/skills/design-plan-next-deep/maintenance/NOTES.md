# design-plan-next-deep: maintenance notes

Version 0.1.0, experimental. Written 2026-12-05.

## Where it comes from

The fix family has a deep core: a thin entry over a shared orchestration
(`_shared/fix-deep-orchestration.md`). The feature family had only `design-plan-next`, a single
skill, and `design-module-evolution`, whose loop lived inside its own skill and designed only into
a module that already exists. Designing a new module, or a large feature, in phases needs the same
loop at more than one altitude.

So the loop moved, unchanged in kind, to `_shared/feature-deep-orchestration.md`, with its
references, briefs, roles files and templates in `_shared/feature-deep/`. This skill runs it with a
preset; `design-module-evolution` runs it with the `slice` preset. The design is
`docs/feature-phases/PROPOSAL.md`, sections 3 and 4.3.

## What the presets add

- `architecture`: the altitude contract as its scope law; at least two real alternatives per major
  decision; prior-art missions answered from published sources; one `vet4-redteam` pass opening the
  review, as the fix family's red-team opens a lineage; the architect's scope triage at the third
  unapproved cycle. A red-team before every cycle was considered and dropped: it would make the
  preset most likely to reopen also the hardest to approve.
- `foundation`: the first group in full detail against the frozen architecture.
- `slice`: as `design-module-evolution` 0.1.4.
- In `foundation` and `slice`, a finding that would change the frozen architecture stops the run as
  `needs-amendment`; the caller's amendment path decides.

## Not yet known

- No preset has run. The `architecture` and `foundation` limits start from the slice limits and are
  provisional until their first runs give evidence.
- Whether the one red-team pass earns its cost at the architecture altitude: measure its findings
  that survive the ruling.

## Check before first use

1. `python3 tools/validate_skills.py kit/skills --skills design-plan-next-deep,design-module-evolution`.
2. The project's binding names a roles file with a row for every key the preset uses, including
   `red-team-reviewer` for the `architecture` preset.
