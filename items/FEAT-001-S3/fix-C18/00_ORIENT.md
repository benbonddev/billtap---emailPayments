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
- dispatches: plan1 2 · plan2 19 · verify 2 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 2 · total 25

- stage: impact research c1 running (dispatches 19-25, groups A-G of `questions/MISSIONS-c1.md`), with triage 2
  (16, X1 and C9) and premise check 2 (18, P12-P16)
- next: the follow-up round on any c1 `FOLLOWUP` files; then settle with every IMPACT, VERIFICATION and SCOPE answer
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triage 1's `SCOPE.md` and `RESULT.md`
