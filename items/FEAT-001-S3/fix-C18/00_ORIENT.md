# 00_ORIENT: FEAT-001-S3 code-review cycle 18 fix

- variant: deep
- mode: autonomous-park
- rung: heavy (money, ordering and persisted decisions: the engine decides what is owed and what a decision record holds)
- resource policy: the deep defaults (problem research rounds per question set 3; impact rounds per candidate 4;
  re-gates 2; review cycles per lineage 18; review returns in total 36; dispatches in total 150)
- isolation: procedural
- models (roles/claude.yaml): designer = this session (Opus, `claude-opus-5-5`); mission writer opus high; researcher
  sonnet high; premise verifier opus high; closure investigator sonnet high; gate, red-team, closer opus high;
  architect (`billtap-architect`, triage) fable xhigh
- judge-independence: same-model (the roles file pins the judges to opus, the designer's model; the architect runs on
  fable)
- tooling: python3 with yaml 6.0.3 and jsonschema 4.26.0; nothing missing. Workers cannot write their `out/` report files here;
  the coordinator transcribes them (D-010)
- workspace: `items/FEAT-001-S3/fix-C18/` (the caller's mount); application roots per `SOURCE.md`
- dispatches: plan1 1 · plan2 12 · verify 0 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 0 · total 13

- stage: round p1 and its follow-up round p1f complete and saved (12 research reports; all transcribed verbatim by the
  coordinator under D-010 except p1f group 2, which wrote its own files). Group p1f-g1 also read
  `items/FEAT-001-S3/scenarios/` (S-62 to S-64, FIXTURES-B.md) outside its roots, as its report says
- next: diagnose (the designer, this session)
- ready: no
