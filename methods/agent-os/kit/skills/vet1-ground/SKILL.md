---
name: vet1-ground
description: SUPERSEDED by ground-territory — do not invoke. Retained only as a pointer so existing references resolve. ground-territory is the terrain-grounding executor the fix core dispatches (it carries the shared terrain store, anchor verification, and the research contract). This skill performs no work.
user-invocable: false
kind: dispatch
---

# vet1-ground — superseded

This skill is superseded by `../ground-territory/SKILL.md` (the executor production
v3 actually dispatches, ported to kit at design-skill-system slice 2 with the shared
terrain store at `workspaces/terrain/`).

If invoked: perform no grounding here — state the supersession and point the caller at
`ground-territory`.
