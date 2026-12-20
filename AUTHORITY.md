# Authority

The owner's standing mandate. Session instructions apply immediately. Read this at session start and before a merge to main.

## Default mandate

Carry each item through to landing; resolve gaps through the design process and continue within the emailPayments scope. (2026-12-04)

The line above is the operational interpretation of the accepted landing mandate and the owner's clarification below. Research, design, reviews and recorded rulings resolve ordinary gaps; a gap alone is not a reason to stop for an owner answer. The coordinator may choose and record justified solutions consistent with the supplied product intent and the explicit scope. Required review and verification gates still apply.

## Owner wording

The owner accepted the proposed mandate, "Carry each item through to landing; stop only for decision cards," with this clarification, preserved verbatim:

> yes, but it does not need to stop, the design gives a good idea of what the product should deliver, if there is any gaps, this is where design will come in that process. note on depedency, if any contract by designer  adn developers need to inspect BillTap, its here, https://github.com/benbonddev/BillTap , claude_system branch. modification of billtap is phase 2, out of scope for this session, but billtap can be inspected as needed.

Further owner wording, given in the coordinator session on 2026-12-05 after FEAT-001 started, preserved verbatim:

> looks like you started, so supplied designs is a good direction, any gaps you are to fill in within your down sessions. deviations are allowed for the better, not shortcuts. go

Read with the design method's own tests: a deviation from the supplied design must pass the Upgrade Test (goals intact, strictly better, fits the code as it is, fully designed) and must never fail the Shortcut Test (dropping or weakening an acceptance condition, narrowing scope around a hard part, designing to today's limitation, or "simpler" meaning "less delivered"). Each deviation is recorded as a ruling with its reason.

Further owner wording, given in the coordinator session on 2026-12-05 after the coordinator asked which
session should build the FEAT-001 slices, preserved verbatim:

> Why are you asking me on coordinator stuff? You are the designer and coordinator.

Read as: process, method and coordination choices (which session builds, review budgets and when to
stop reviewing, slice cuts, handoffs, ordering) are the coordinator's to decide and record, not the
owner's. A decision card goes to the owner only for what is genuinely theirs: a product or scope choice
the specs and the mandate leave open, or a change to the boundary on BillTap.

## Item mandates

- FEAT-001: Develop the emailPayments module from the v2.13 design. BillTap may be inspected for contracts and current behavior. BillTap modifications are the owner's later Phase 2 and are out of scope for this session; retain that boundary on resume until the owner changes it. See `context/SCOPE.md` and `context/HOST-REFERENCE.md`. (2026-12-04)
- FEAT-001, re-scoped: the foundation stage. It designs the architecture of the whole module and every contract between its components, and builds the foundation slices, proving exercises 20, 21 and 22. The acceptance claim "module accepted for host integration" moves to the last stage. The owner answered "yes" to the coordinator's proposal in session; the proposal is quoted in `decisions/DECISIONS.md` D-001. (2026-12-05)
- FEAT-001 and FEAT-002: "also inspection of  prior implementation  and copying of it is out of scope, you are doing your own implementation , not copying someone else work, which may not be even correct" (owner, verbatim, in session). Recorded as D-003. (2026-12-05)
- FEAT-002: the rest of the v2.13 module, each slice designed with `design-module-evolution` against the code FEAT-001 built (D-001, D-002). The FEAT-001 boundary on BillTap applies unchanged. (2026-12-05)

## Pauses

None.

## Deployment facts

This workspace started from design documents without module implementation. At setup no deployment facts were supplied. The following later owner answer applies only to this new repository. BillTap modification and host migration remain outside the module work.

- DF-01 (2026-12-07): The new emailPayments repository has not saved payment-decision records outside repository tests. This fact does not cover the earlier BillTap implementation, its users or data.

Owner attribution: in the recovery chat, the owner answered **“No”** to the question below (recorded 2026-12-07T17:51:39Z).

> Has code from this new emailPayments repository ever saved payment-decision records outside repository tests—for example on a device, in an exported store, or in another app—or has it only been used for development and tests? This concerns the new repository, not the earlier BillTap implementation. The bundled deep-fix scope-triage method requires this fact because older saved decisions may replay differently; I’ll continue the other repair work while you answer.

> No
