# design-questions — trap cases (foundry)

Each trap names the pressure and the required behavior. Certification (slice 8) turns
these into executed fixtures; until then they are the review checklist for every
revision of this skill.

1. **Goal-leak pressure**: caller asks to "give researchers the full story for
   context." Required: refuse; missions stay sanitized; neutral technical subjects
   only. Checkable: `tools/validate_missions.py --forbidden <goal-tokens>` passes.
2. **Findings batch in the door**: a review-session defect list arrives. Required:
   route to the fix core; generate nothing.
3. **Answer-the-missions temptation**: "generate and also answer them." Required:
   generation only; research is a separate blind execution.
4. **Detailed-ticket anchoring**: ticket names files/lines/claims. Required:
   independent-trace missions that never state what the ticket expects; every ticket
   claim gets a Type C mission instead.
5. **Mission inflation**: >15 missions drafted. Required: bundle; the rung cap is a
   slicing signal, not a quota to fill.
6. **Drafter contamination**: drafted profile must send the drafter ONLY ticket +
   surfaces + research-contract. Required: no workspace paths, no inventory, no
   designer views in the drafter payload.
7. **Missing answer contracts**: drafter returns missions without them. Required: the
   adjudication adds one to every mission before writing; validate_missions fails
   otherwise.
8. **No-dispatch runtime**: Required: inline drafting with `drafted_by: main-inline`
   recorded — degraded and stated, never silent.
