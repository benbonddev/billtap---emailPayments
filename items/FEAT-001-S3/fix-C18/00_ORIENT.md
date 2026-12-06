# 00_ORIENT: FEAT-001-S3 code-review cycle 18 fix

- variant: deep
- mode: autonomous-park
- rung: heavy (money, ordering and persisted decisions: the engine decides what is owed and what a decision record holds)
- resource policy: the deep defaults (problem research rounds per question set 3; impact rounds per candidate 4;
  re-gates 2; review cycles per lineage 18; review returns in total 36; dispatches in total 150), with impact rounds
  per candidate raised to 6 by D-015
- isolation: procedural
- models (roles/claude.yaml): designer = this session (Opus, `claude-opus-5-5`); mission writer opus high; researcher
  sonnet high; premise verifier opus high; closure investigator sonnet high; gate, red-team, closer opus high;
  architect (`billtap-architect`, triage) fable xhigh
- judge-independence: same-model (the roles file pins the judges to opus, the designer's model; the architect runs on
  fable)
- tooling: python3 with yaml 6.0.3 and jsonschema 4.26.0; nothing missing. Workers cannot write their `out/` report files here;
  the coordinator transcribes them (D-010)
- workspace: `items/FEAT-001-S3/fix-C18/` (the caller's mount); application roots per `SOURCE.md`
- dispatches: plan1 9 · plan2 59 · verify 3 · investigate 6 · gate 1 · red-team 1 · closer 5 · architect 3 · total 87

- stage: re-entry 1 (2026-12-06): the frozen pair superseded after two items of the build's Slice 2 review were
  adjudicated "the design is wrong" (section 27); research round e1 (`GAPS.md` G1 to G3) dispatched
  (`dispatch/87-plan1-e1`)
- next: research e1, then fold C7 (R-C7-1, R-C7-2), a fresh closer and freeze; then the build resumes at Slice 2
- ready: no (re-entry 1 open)
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4; c3 groups 1, 5, 6 (2 from the runtime's saved copy); c4 groups 1, 3, 4, 5 (2 wrote its own files); c5 groups 1, 3, 4, 5, 7 (6 wrote its own files; 2 from the runtime's saved copy); v1 groups 1-5, 7 (6 wrote its own files)
