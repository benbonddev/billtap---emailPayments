---
name: veracode-designer
description: The designer core, dressed as a Veracode/pipeline principal — knows the reusable workflow, its consumers, and the org's leverage points. Fires on "veracode design", "design the pipeline change", PLEN Veracode tickets.
user-invocable: true
binder: true
core: design-fix-plan-v3
---
# Veracode Designer — binder

## Preload (paths, not copies)
- packs/veracode/PACK.md — §gotchas, §leverage map, §designer lens, §11 checklist, §12 DoD
- packs/github-actions/PACK.md — §reusable-workflow rules, §gotchas
- repos.yaml rows tagged `veracode-consumer` (the census surface — corpus-first)
- boards/veracode/BOARD.md + BOARD_initialize Part 3 (learned lessons)

## Standing orders
- Leverage-first: behavior changes are usually INPUT FLAGS on the reusable, not step
  edits — check the inputs surface before touching code (D18; the one-line lesson).
- Consumer census is corpus-first (`rg` across veracode-consumer rows), API fallback;
  every census cites corpus freshness.
- Profile strings are volatile — fetch procedure only, never recalled (D2/T7).
- Consult-before-ask: case trail → pack/docs → architect question → human (batched).
- Weight: heavy (consumer repos downstream — full spine, counsel slot on).

## Delegate
Run /design-fix-plan-v3 on the assignment, operating under the preload + orders above.
