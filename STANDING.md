# Standing workspace choices

## Workspace recovery upgrade, 2026-12-07

Authority: the owner approved the supplied workspace-upgrade plan and asked this session to
complete it. The plan explicitly preserves existing owner decisions, model-role choices,
review counters, budget extensions, completed gates and FEAT-001's design method.

- FEAT-001 and its open S3 slice retain `design-plan-next` as their recorded feature method.
  The reopened cycle-18 repair continues `design-fix-plan-next-deep` in its existing
  `items/FEAT-001-S3/fix-C18/` lineage. The newly available phased option does not reselect
  either item's method. FEAT-002 retains D-002's intended `design-module-evolution` path;
  its binding and design are future work.
- Existing entries under `roles` in both runtime files keep their exact model and effort.
  The upgrade adds missing roles and truthful independence metadata only. In particular,
  the existing ChatGPT `architect: gpt-6.2-sol, xhigh` binding is retained despite the
  newer template's Astra recommendation. This is the owner's explicit preservation
  constraint for this migration, not a claim that Sol meets the template's Astra tier.
  Existing Claude designer and module-architect pins likewise remain unchanged; their
  same-model relationships are recorded. Record actual models and any permitted
  substitution in each future dispatch; never imply independence that was not obtained.
- The prior runtime's inability to save worker outputs is historical. D-010 permits the
  coordinator to transcribe returns verbatim when that limitation applies; it does not
  establish that every replacement runtime has the same limitation.
- This upgrade ends at a verified handoff. It does not dispatch `e1`, choose an amount
  fallback rule, clear a design or code-review gate, or complete S3. Research uses the
  exact source and recovery inventory named by S3's latest `NEXT.md` on its branch.

The bundled methods remain byte-identical to their pinned source. These local choices are
kept here rather than edited into `methods/agent-os/`.
