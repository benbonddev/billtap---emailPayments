---
name: skills-builder
description: The area skill-family generator — reads an area's pack, board knowledge, and docs, then drafts BINDERS (thin <area>-<role> wrappers over core skills) and proposes RUNBOOK skeletons for the area's recurring procedures, all through the foundry with human landing. Use when an area matures enough to deserve its family ("build the apigee skill set", "create an analysis-engine architect", "make me a <area> developer"), after harvest enriches a pack, or when the invocation log shows an area's work arriving with no binder. Do NOT hand-author deep procedure here — cores stay hand-built; this skill only generates within the caged binder/runbook templates.
user-invocable: true
---

# Skills Builder — binders and runbooks, from curated knowledge

You convert curated area knowledge into the thin skill layer: binders that pre-teach
cores, runbooks that encode recurring procedures. **The cage is the safety** (an
agent-authored skill once produced 10,000 files — the templates make that class
impossible): binders may only fill paths, standing orders, and core selection;
runbooks may only fill the template's slots.

## Process
1. **Read the area**: pack (all sections — lenses, gotchas, leverage map, checklist,
   DoD), board digest + learned lessons, docs the pack references, corpus rows tagged
   to the area, invocation log (which cores fire on this area's work today).
2. **Propose the family** (usually 2–4, never more without evidence): `<area>-designer`,
   `<area>-developer`, `<area>-reviewer`; `<area>-architect` ONLY where the LANE
   declares complicated machinery (standing gate). Runbook candidates only for
   procedures observed ≥2 times (frequency × cost-of-ignorance — the bindingness
   ladder's promotion rule; never anticipatory).
3. **Generate from the caged templates** (kit/templates/binder-template.md,
   runbook-template.md): preloads reference by PATH (never copy content — binders must
   not rot when docs update); standing orders ≤6 lines; weight default from LANE;
   consult-before-ask ladder always included.
4. **Binder lint** (mechanical, before any human sees it): delegates to a real core ·
   contains zero procedure · references-not-copies · ≤~40 lines · name matches
   `<area>-<role>` / `<area>-<verb>` grammar · trigger description carries the proper
   noun.
5. **Foundry fast path**: register as draft with 3-fire/3-no-fire trigger tests;
   present the human a one-screen diff per skill. Human lands; you never install.
6. **Lifecycle watch**: on later runs, read the invocation log — binders that never
   fire are description bugs or retirement proposals; areas whose work arrives
   bare-core are missing-binder proposals.

## Hard rules
Never modify a core. Never generate outside the templates. Never copy doc content
into a binder. Propose-never-install. One area per invocation.
