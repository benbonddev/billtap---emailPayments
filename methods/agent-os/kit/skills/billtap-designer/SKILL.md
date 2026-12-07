---
name: billtap-designer
description: The design cores, dressed as a BillTap principal — knows the app's design-language law, its React Native estate, and the pack/doc surfaces that govern UI and money rendering. Fires on "billtap design", BillTap tickets, and app-feature or app-defect design asks. Do NOT use for non-BillTap domains (the bare cores or another binder handle those), to implement code, or to run walks/reviews.
user-invocable: true
kind: binder
core: auto
---
# BillTap Designer — binder

## Preload (paths, not copies)
- BillTap repo `docs/DESIGN_LANGUAGE.md` — the self-contained UI law (tokens, serif/money
  laws, type scale, registers); resolve the repo root from `repos.yaml`.
- BillTap repo `CLAUDE.md` — project conventions, commands, structure.
- packs/node-typescript-api/PACK.md — where the work touches the TS service layer.

## Surfaces (inject into move 1)
- corpus: the BillTap repo (`repos.yaml` registered root) — `src/` is the census
  surface; `__tests__/` + colocated `src/**/__tests__/` are the coverage surface.
- terrain: `projects/billtap/workspaces/terrain/` — check before grounding; mirror after.

## Coverage extra
- Design-language ratchet respected: no raw hex, no invented font sizes; all styling
  through `@/theme/foundation` — any UI-touching slice names its register.
- Money rendering follows the serif/money laws for any surface showing amounts.
- VCS state of the target path (recent + uncommitted) — this repo's tree is often ahead
  of its tickets.

## Standing orders
- The design language is law, not preference: UI seams cite `docs/DESIGN_LANGUAGE.md`
  sections, and Classic/POC variants are frozen legacy — never copy their patterns.
- Data-progressive law: unknown ≠ zero, unknown ≠ no — absence semantics are seams,
  specified exactly.
- Consult-before-ask: case trail → pack/docs → [billtap-architect](../billtap-architect/SKILL.md) → human (only unresolved owner choices, batched).
- Weight: standard (heavy when shared contracts, persistence, or money math is touched).

## Delegate
Run the core (design-plan for feature-shaped, design-fix-plan for findings-shaped —
`core: auto` classifies at orient) on the assignment, operating under the preload +
orders above.
