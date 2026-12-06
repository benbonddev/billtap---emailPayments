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
- dispatches: plan1 8 · plan2 59 · verify 3 · investigate 6 · gate 1 · red-team 1 · closer 5 · architect 3 · total 86

- stage: gate cleared; red-team (C1) folded (section 19); premise check 3 answered (section 20); closers C2 (section
  21) and C3 (section 22) folded; the acceptance-case audit p2 folded (section 23: eleven cases amended, five guards);
  closer C4 folded (section 24: the receipt's whole resolution order, the picker class); closer C5 folded (section
  25: the order transcribed from the source); review copy `07_CYCLES/C6.handoff.md` (design digest cc93c498); closer
  (85) and R-C1-7 closure check 6 (86) dispatched
- next: fold the closer and closure check 6; if "Good as is" with nothing to amend and R-C1-7 supportive on the current
  digest, freeze
- ready: no
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4; c3 groups 1, 5, 6 (2 from the runtime's saved copy); c4 groups 1, 3, 4, 5 (2 wrote its own files); c5 groups 1, 3, 4, 5, 7 (6 wrote its own files; 2 from the runtime's saved copy); v1 groups 1-5, 7 (6 wrote its own files)
