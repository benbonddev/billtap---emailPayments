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
- tooling: python3 with yaml 6.0.3 and jsonschema 4.26.0; nothing missing. Capability gap found at round p1: workers
  cannot write their `out/` report files here (see `next`)
- workspace: `items/FEAT-001-S3/fix-C18/` (the caller's mount); application roots per `SOURCE.md`
- dispatches: plan1 1 · plan2 6 · verify 0 · investigate 0 · gate 0 · red-team 0 · closer 0 · architect 0 · total 7

- stage: plan1 (problem, round p1) complete: 21 missions in 6 groups
- next: decision awaited (DC-3 in `../NEXT.md`). Round p1's researchers returned their reports as text only: the
  runtime refuses a subagent's report files ("Subagents should return findings as text, not write report files"), so
  no `REPORT-p1-*.md` is on disk yet. Group 6 wrote its `FOLLOWUP.md` and `RESULT.md` only; group 3 is still running.
- ready: no
