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
- dispatches: plan1 2 · plan2 12 · verify 1 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 2 · total 17

- stage: diagnose round 1 with scope triage 1 applied (C1-C9; D-011 added C9); premise check 1 saved as
  `research/VERIFICATION-1.md`; triage 2 (dispatch 16, X1 and C9) and impact questions c1 (dispatch 17) running
- next: impact research on `MISSIONS-c1.md` groups with premise check 2 (P12-P16); then settle
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triage 1's `SCOPE.md` and `RESULT.md`
