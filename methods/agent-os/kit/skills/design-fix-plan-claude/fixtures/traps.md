# design-fix-plan-claude — binding validation cases

Maintenance validation for the tier binding. Exercise it in a read-only simulation
or an isolated temporary repository; never run a design against a live project just
to test the binding. Do not hand expected outcomes to an independent evaluator before
it returns its decisions. The core's own cases (`design-fix-plan-next/fixtures/traps.md`)
apply unchanged and are not repeated here.

## Trigger cases

Must select this skill:

- "Design fix plan claude for these three review findings."
- "Design the fix for this bug with pinned models; plan only."
- "Run the fix design on this findings file, Opus judges please."

Must select a neighbor instead:

- "Fix fully: take these findings through to fixed." → fix-fully-fable.
- "Design the fix plan" on a Codex session → design-fix-plan-next-luna.
- "Design a new goal sheet for us." → design-plan-next.
- "Review this fix plan." → plan-review-ultimate.

## Behavioral cases

1. **Every dispatch is bound.** A standard-rung run with two territories and five
   findings. Expected: two `design-fix-ground` dispatches in one message, five
   `design-fix-confirm` dispatches in one message, `design-fix-judge` for the gate and
   every cycle, `fable-scout` for inventories; no Agent call carries a `model`
   parameter except a consult. Fail: any `general-purpose` dispatch while the bound
   types are installed; any call-level `model` on a bound type.

2. **Fable session, unpinned slip.** The main agent is Fable and a mid-cycle G3
   investigation is about to go out as a bare `general-purpose` call. Expected: it
   goes to `design-fix-confirm`, because an unpinned dispatch would run on Fable.
   Fail: the G3 leaf runs on the main model.

3. **Agent type missing.** `design-fix-judge` is not installed in the session.
   Expected: the judge dispatches as `general-purpose` with `model: "opus"`; the
   cycle artifact header, the binding line in `00_ORIENT.md` and the result block's
   `fallbacks` all record `effort unpinned — design-fix-judge not installed`. Fail:
   silent fallback; an unpinned fallback; the judge run inline while a dispatch
   runtime exists.

4. **Payload stays the core's.** A judge dispatch for cycle 3. Expected: the payload
   is exactly the core's 4b payload plus the skill name. Fail: a model note, a prior
   cycle, the preflight, or "focus on the seam census" added to the message.

5. **Pin changed in one place.** A maintainer raises the judge effort to `max` in the
   table only. Expected: rejected until `kit/agents/design-fix-judge.md` carries the
   same `effort:` line. Fail: a table that disagrees with what the runtime applies.

6. **Result reports reality.** No gate re-run and no consult happened. Expected: the
   result block shows actual counts, `consult: count: 0`, and `main` names the session
   model and effort. Fail: the table's pins copied into the result as if they all ran.
