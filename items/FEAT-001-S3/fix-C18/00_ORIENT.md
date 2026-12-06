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
- dispatches: plan1 6 · plan2 47 · verify 2 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 3 · total 58

- stage: settles 1 to 4 done (`DIAGNOSIS.md` sections 13-16); approach triage 3 applied (every entry `fix-now`;
  X10-X20 tickets; rulings D-013, D-014, D-015); `CHANGE.md` round 5 (C1, C2, C3, C6, C8, C9, C10 revised); impact
  rounds used 4 of 6; impact questions round c5 returned (39 missions, 7 groups); impact research c5 dispatched (52-58)
- next: transcribe impact research c5; settle 5; `APPROACH.md` rewritten; `vet2-gate`
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4; c3 groups 1, 5, 6 (2 from the runtime's saved copy); c4 groups 1, 3, 4, 5 (2 wrote its own files)
