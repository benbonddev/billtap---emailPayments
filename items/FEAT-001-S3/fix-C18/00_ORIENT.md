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
- dispatches: plan1 1 · plan2 6 · verify 0 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 0 · total 7

- stage: round p1 research complete (six groups: g2, g6 complete; g1, g3, g4, g5 partial on texts outside the roots).
  Every `REPORT-p1-*`, `FOLLOWUP-p1-*` and `RESULT.md` was transcribed verbatim by the coordinator from the worker's
  returned text (ruling D-010; the runtime refuses report files from subagents), except group 6's `FOLLOWUP.md` and
  `RESULT.md`, which it wrote itself
- next: the round p1 follow-up round: one plan2 per non-empty `research/FOLLOWUP-p1-g<n>.md` (all six), as written,
  then diagnose. Before dispatching it, the designer decides whether the FEAT-001 frozen design
  (`items/FEAT-001/design/08_HANDOFF.md`, which holds DD-09, C4a and C6) becomes a read-only root: five of six groups
  marked those texts trail cold because they are outside the roots, and they govern what is specified.
- ready: no
