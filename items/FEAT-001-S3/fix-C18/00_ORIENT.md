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
- dispatches: plan1 4 · plan2 35 · verify 2 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 2 · total 43

- stage: settle 1 done (`DIAGNOSIS.md` section 13); `CHANGE.md` round 3 (C3, C5-C9 revised, C10 new); impact
  questions round c3 returned (`questions/MISSIONS-c3.md`, 32 missions in 6 groups); impact research c3 dispatched
  (38-43)
- next: impact research c3 on the round 3 entries; settle 2; then `APPROACH.md`, the approach triage (every CHANGE
  entry, X10-X17) and the gate
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4
