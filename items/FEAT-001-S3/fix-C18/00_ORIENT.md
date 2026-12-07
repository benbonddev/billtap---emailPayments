# 00_ORIENT: FEAT-001-S3 code-review cycle 18 fix

- variant: deep
- mode: autonomous-park
- rung: heavy (money, ordering and persisted decisions: the engine decides what is owed and what a decision record holds)
- resource policy: the deep defaults (problem research rounds per question set 3; impact rounds per candidate 4;
  re-gates 2; review cycles per lineage 18; review returns in total 36; dispatches in total 150), with impact rounds
  per candidate raised to 6 by D-015
- isolation: procedural
- historical models (roles/claude.yaml, previous session): designer = Opus, `claude-opus-5-5`; mission writer opus high; researcher
  sonnet high; premise verifier opus high; closure investigator sonnet high; gate, red-team, closer opus high;
  architect (`billtap-architect`, triage) fable xhigh
- historical judge-independence: same-model (the roles file pins the judges to opus, the designer's model; the architect runs on
  fable)
- historical tooling: python3 with yaml 6.0.3 and jsonschema 4.26.0. Workers in the previous runtime could not write
  their `out/` report files; the coordinator transcribed them (D-010). A replacement session checks its own tooling
  and records actual models/independence from the preserved `roles/<runtime>.yaml` bindings.
- workspace: `items/FEAT-001-S3/fix-C18/` (the caller's mount); current e1 roots per `CONTEXT.md`, historical roots in `SOURCE.md`
- dispatches: plan1 11 · plan2 66 · verify 5 · investigate 6 · gate 1 · red-team 1 · closer 5 · architect 4 · total 99

- stage: re-entry 1 (2026-12-06): the frozen pair superseded after two items of the build's Slice 2 review were
  adjudicated "the design is wrong" (section 27). The prior session recorded e1 dispatch 87, but its brief and
  outputs are absent from the saved checkpoint; no live worker or completed e1 result is recoverable.
- next: fold the complete e1 reports into C7; source-change missions/research reconcile historical closure/premise evidence before review and freeze. Source-change research and its automatic follow-up are saved. Triage 4 (97) is running on C3, C8 and the affected/outstanding chips, including historical replay and false-paid boundaries. The proposed C3 amendment awaits scope triage and impact. Current-source contract premise checks 98/99 are prepared in parallel.
- ready: no (re-entry 1 open)
- transcribed under D-010 so far: every p1/p1f report but p1f-g2; triages 1 and 2; c1 groups A, C, D, E, F (B extracted
  by script); c1f groups A-D, G; c2 groups 1-4; c3 groups 1, 5, 6 (2 from the runtime's saved copy); c4 groups 1, 3, 4, 5 (2 wrote its own files); c5 groups 1, 3, 4, 5, 7 (6 wrote its own files; 2 from the runtime's saved copy); v1 groups 1-5, 7 (6 wrote its own files)


## Current runtime, recovery session 2026-12-07

- coordinator/designer: GPT-6 Astra Pro, current session; variant deep.
- mission-writer: gpt-6.2-astra high; researcher and premise-verifier: gpt-6.2-sol high.
- gate, red-team, closer, adjudicator and architect: gpt-6.2-sol xhigh, preserving `roles/chatgpt.yaml`.
- judge-independence: separate-model; architect-independence: separate-model, existing pin retained under STANDING.md.
- tooling: Python 3, yaml and jsonschema imports passed; fresh subagent dispatch available. Mission writer 88 wrote all three returned files successfully; no transcription fallback used.
- recovered returns: none for e1 in the complete newly cloned item tree; dispatch 87 stays consumed.
- e1: mission-writing dispatch 88 returned and saved; all three e1 research groups returned and are saved; no follow-up missions requested. Source-change missions 92 saved; researcher dispatches 93–95 returned to reconcile f91b06b → 7fede55; follow-up 96 returned partial for unavailable external deployment evidence; the unknown remains explicit. Existing review cycles 7/18, returns 7/36, impact rounds c1-c5/6, re-gates 0/2 remain unchanged.
