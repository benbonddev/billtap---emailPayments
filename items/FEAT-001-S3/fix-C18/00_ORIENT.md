# 00_ORIENT: FEAT-001-S3 code-review cycle 18 fix

- variant: deep
- mode: autonomous-park
- rung: heavy (money, ordering and persisted decisions: the engine decides what is owed and what a decision record holds)
- resource policy: owner 2026-12-20 raises every applicable limit by 4; current values and provenance in BUDGET.md: problem rounds per question set 7; impact rounds 10; re-gates 6; review cycles 22; review returns 40; impact rounds now 14 and dispatches 191 under the owner’s 2026-12-22 answer to DC-7.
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
- dispatches: plan1 36 · plan2 131 · verify 10 · investigate 6 · gate 36 · red-team 1 · closer 27 · architect 25 · total 272 (prior consumption recovered from the session record; original later outputs unavailable).

- stage: Re-entry 3. C12 under D-016 and D-017, with rules 12 and 14 for DC-15 and rule 13 for DC-16 (D-018; DIAGNOSIS 97 to 112); impact round c18 folded. Gate 268 incomplete, stop triage 24, DC-16 answered. Assignments 270/285, impact rounds 18/20, re-gates 33/36, cycles 31/36, returns 31/40.
- next: the whole measurement, then gate 273 (36/36, the last) on C12 with gate 272's four points folded; then impact round c19, closing review C32.
- ready: no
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

## Current runtime, recovery session 2026-12-20

Coordinator/designer: GPT-6 Astra Pro (session model). Method remains deep.
The owner's 2026-12-09 roles/chatgpt.yaml pins are merged from main: mission writer
and developer gpt-6.2-astra; researcher/premise verifier gpt-6.1-sol high;
gate/red-team/closer/adjudicator/architect gpt-6.1-sol xhigh. Record actual dispatch
models. Fresh subagent dispatch is available. Isolation remains procedural.

The earlier 2026-12-07 section is historical. BUDGET.md and ../RECOVERY-2026-12-20.md
supersede its current-status claims. No missing report is a clearance artifact.

## Resumption on 2026-12-20, Eastern time

The coordinator uses the current ChatGPT session, with design retained in this
session. The independent architect and judges use gpt-6.1-sol xhigh. The 2026-12-09
role pins continue. Python 3, yaml and jsonschema are available. The replacement
coordinator holds the local claim. Publication remains confined to the authorized
item branch per OWNER-2026-12-20.md. The detached application root and historical
exports in SOURCE.md are still available at their registered revisions.

D-010: the C10 closer return is transcribed verbatim, including its two Markdown line breaks.

2026-12-21. Gate 159 returned via chat, captured verbatim in 05_GATE.md and RETURN.md under D-010.

165 returned on 972d52207c60941ce160635c3cd1126d68674425. Scoped re-gate 3/6, fits-as-is. D-010 verbatim coordinator transcription. APPROACH.md SHA-256 6c2935105506946c7f533323d29dd3f5f57c3e7509196749aef2567918467c8c. No design approval at this step.

166: C11 returned on 0d39ef26946f81de022817ab8f2b109625f733e8. D-010 verbatim transcription in 07_CYCLES/C11.closer.md. Review copy and source basis unchanged. 11 returns consumed. Fold pending.

## Current runtime, 2026-12-22

- coordinator/designer: Claude Opus 5.6, main session, variant deep. Bindings: roles/claude.yaml.
- mission writer and premise verifier opus high; researcher sonnet high; gate, closer and adjudicator opus high; architect fable, as the file directs when the coordinator runs on opus.
- judge-independence: same-model. The owner's file pins the judges to opus, the designer's model, and only the owner changes it. Report this with every clearance.
- isolation: procedural. Earlier design artifacts were written by a different model family; the C12-1 amendment is this session's.
