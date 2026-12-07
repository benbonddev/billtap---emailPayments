# Binder template (aos-binder-v1)

A binder is **domain dress over a design core** — never method. It ships two files:

- `SKILL.md` — frontmatter (`kind: binder`, `core:`) + preload paths + standing orders
  + one delegate line. No phases, no moves, no review architecture (the validator
  rejects phase/move headings in binders).
- `BINDER.yaml` — the machine-readable contract (schema `aos-binder-v1`,
  `autonomy/schemas/design-binder.schema.json`; deep-validated by
  `tools/validate_skills.py`).

## Rules (validator-enforced where possible)

1. **Reference, don't embed**: packs and docs by path; volatile facts are
   fetch-procedures in packs, never recalled values in the binder.
2. **`core:`** is `design-plan`, `design-fix-plan`, or `auto` (intake classifies the
   ticket's shape per run).
3. Binders may not alter phases, contracts, or review architecture, and may not widen
   write boundaries.
4. `surfaces:` and `coverage_extra:` inject into the core's move 1 (design-questions /
   grounding); `consultants:` names who the assumption ladder may route to; `weight:`
   sets the default rung floor.
5. Work-side binders with employer content live in the work content repository; kit
   carries the template and personal-safe binders only.

Copy `SKILL.template.md` + `BINDER.template.yaml`, fill, then run
`python3 tools/validate_skills.py kit/skills`.
