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
- dispatches: plan1 6 · plan2 47 · verify 2 · investigate 0 · gate 1 · red-team 0 · closer 0 · architect 3 · total 59

- stage: settles 1 to 5 done (`DIAGNOSIS.md` sections 13-17); approach triage 3 applied; `CHANGE.md` round 5;
  impact rounds used 5 of 6; `APPROACH.md` ready for the gate; `vet2-gate` dispatched (59)
- next: transcribe the gate's verdict to `05_GATE.md` and route it
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4; c3 groups 1, 5, 6 (2 from the runtime's saved copy); c4 groups 1, 3, 4, 5 (2 wrote its own files); c5 groups 1, 3, 4, 5, 7 (6 wrote its own files; 2 from the runtime's saved copy)
