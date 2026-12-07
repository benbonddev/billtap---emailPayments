# Review cycles with plan-review-ultimate

## The dispatch

In the `architecture` preset the review opens with one fresh `red-team-reviewer`, once per run,
dispatched the same way with one line naming `<agent-os>/kit/skills/vet4-redteam/SKILL.md` and the
design file. Its review is saved verbatim as `<unit>-r0-redteam.md`, and its findings are ruled and
folded before the first `plan-review-ultimate` cycle. No cycle approves while one of its Highs is
unruled; ruled means a disposition in the words of `_shared/scope-triage.md`, not necessarily a
change.

Each cycle dispatches a fresh `design-reviewer` (its model and effort from the roles file) with one
line, per `_shared/reviewer-handoff.md`:

> Use `<agent-os>/kit/skills/plan-review-ultimate/SKILL.md` to review `<project>/<the design file>`.

Both paths absolute. Nothing else is sent: not earlier reviews, the designer's replies or change log,
`DISPOSITIONS.md`, advice, the reasoning behind rulings, or the progress record. The skill reads its
own review contract and the repository, including the binding's `context.checks` file, where the
module's own review standards live, the same for every review. The main saves the returned review
verbatim in the binding's reviews folder as `<unit>-r<n>.md`, and records the reviewer's model, effort
and judge independence in `BUDGET.md`.

## What happens after each verdict

| What the review returns | What happens next |
| --- | --- |
| A completed "Good as is" | Approved |
| Medium findings only | A checked fold, the readiness check, then a fresh confirmation cycle |
| Any High finding, "Needs focused rethink" or "Needs material revision before implementation" | Research on what the review put in doubt, then a checked fold, the readiness check and a fresh cycle; the architect again only if the fold raises a new decision or a finding would grow the unit's scope |
| Blocked, incomplete, missing or unrecognized | Not ready: the main reads what blocked it, fixes the cause (a missing input is the main's, missing evidence a research round), and dispatches a fresh cycle |

**Approval** needs a completed, unambiguous "Good as is" for the current draft, whether the cycle is
the first or a confirmation. The absence of findings alone never approves a design. A finding that
shows an assumed contract the code does not provide triggers the class sweep before the next cycle
(`_shared/feature-deep/evidence-and-readiness.md`).

## How the main handles findings

- The ruling records a disposition for every finding, in the shared words of
  `_shared/scope-triage.md`, which defines them and their limits:
  - **refuted** with evidence: the finding is wrong, so it is not triaged;
  - **`fix-now`**: accepted; the design owns it;
  - **`ticket`**: valid, but owed elsewhere; the ticket and its owner;
  - **`other-layer`**: valid, but met more cheaply where the design already reaches, such as a
    check where the data enters, an error the user can recover from, a format version or a
    documented limit;
  - **`unreachable`**: nobody holds the state, on a dated deployment fact from the context page
    or on the code, and no supported operation produces it. Code that could produce a state only
    by unsupported means makes it reachable, not real; a supported operation that produces it
    makes it real from its first use. The ruling carries the `exposure` line, with the fact's id
    and date, and the severity the finding would have;
  - **`owner`**: a narrowing or a new policy, as a decision card.
- **Valid is not the same as owed here.** When accepting a finding would add a population to
  protect, a refusal, a gate or a layer that the unit's need does not call for, the main asks the
  architect where it belongs before ruling. That consult counts against the limit. Narrowing what
  the need explicitly asks for is the owner's call; showing that a population a requirement is
  about does not exist is not narrowing it.
- For a refuted High finding, and for any finding ruled `ticket`, `other-layer` or
  `unreachable`, the main's rule and its evidence go into the design file as settled text.
  `ticket` and `unreachable` rulings are listed under the design's Non-goals. The next fresh
  reviewer judges it on that evidence without seeing any argument.
- If a fresh reviewer raises the same refuted or scoped-out High again, the disputed point is classified first.
  Repetition makes the disagreement important, but two reviewers can share a mistake, such as
  treating a planned mechanism as built.
  - A disputed fact about the code gets one bounded neutral investigation within the remaining
    budget.
  - A product or authority choice goes to its owner: the main within its mandate, otherwise the
    owner.
  - With the investigation budget spent, the owner gets a resource decision: authorize one more
    investigation, or leave the affected work blocked. The owner is never asked what the code does.
- The main, not the reviewer, checks that every accepted earlier finding was closed.

## The checked fold

The designer's brief, "Mode: fold", is binding. In short: confirm each accepted finding in the code;
fix its design-level cause; apply the amendment or a better one with the reason; trace what depends
on the change; write settled facts into `PREMISES.md`; ask for research for what it cannot settle;
mark changed mechanisms in `CHANGE.md`; after an assumed-contract finding list every contract as a
premise; and state the fold's footprint in the change log, which the reviewer never sees. An accepted
finding the designer finds wrong goes back to the main with evidence; it is never skipped.

## Severities

`plan-review-ultimate` reports High and Medium only. A project that keeps its own severity scale for
other reviews maps it in its own process files; this core reads only the skill's verdicts and levels.
