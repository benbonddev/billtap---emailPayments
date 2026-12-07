# Module build: scenarios, slices, reviews, verification, handback

How a bug-fix or feature item is built once its design is cleared. `module-coordinator-fix`
and `module-coordinator-feature` both follow this file; the coordinator rules
(`module-coordinator.md`), the contract and the checkpoint policy apply throughout.

Roles come from `roles/<runtime>.yaml`; the implement skill for the runtime from
`agent-os.lock.yaml` under `build:`. The implement skill's own reviews are the code reviews.
Reviews the runbook dispatches itself (a feature's stage terminal review) follow
`context/REVIEW.md` when the module has one, otherwise the lock's code review skill.

## Gates

An item's gates are listed in its `ITEM.yaml` in order, each with its result and the commit
it cleared (the one its final review, freeze or check read):

| Item | Gates |
| --- | --- |
| Bug fix | `design`, `scenarios`, one `code-review-S<k>` per slice of the handoff (added when the slices are known), `terminal-review`, `verification` |
| Feature slice | `scenarios`, `code-review-S<k>` (`<k>` its slice's number in the handoff), `verification`; and `design` first with a per-slice method, and in the phased mode (a foundation slice's `design` passes on the parent's `foundation-design` and cites it) |
| Feature stage parent | `design`, `terminal-review`; in the phased mode `architecture`, `slice-plan`, `foundation-design`, `terminal-review`, the first three in place of `design` |

In a slice item, `<k>` is always the slice's number in the stage's handoff: in the gate's
name, the file names and the implementer's dispatch. A gate passes only on its own evidence;
a later gate never stands in for an earlier one. `not applicable`, with its reason, clears a
gate as `passed` does.

**The mandate authorizes the build.** The design methods leave their approval record
`review-cleared` and say only the human's acceptance approves. Under the standing mandate in
`AUTHORITY.md`, a passed design gate authorizes the build as a conditional authorization,
unless an item mandate or a pause says otherwise (then raise a decision card): record
`authorized_by: AUTHORITY.md` on the gate that authorizes the build, leave the approval record
as the method wrote it, and tell the implementer so in its dispatch. That gate is the item's
`design` gate; in the phased mode, the parent's `foundation-design` for the foundation slices,
and each later slice's own `design` gate. Never write that the owner reviewed
the design.

## 1. Scenarios

Expected figures have their own writers, so that no figure comes from the code under test
and none is checked by the hand that wrote it.

**Applicability.** The scenarios gate applies when the item changes or relies on a figure,
a refusal or a record that a spec or ruling fixes. When it does not, record
`result: not applicable` with the reason; the gate is never skipped silently.

**The writer** (`scenario-writer` role) works from the item's request, the design's required
outcomes and acceptance cases, `context/specs/`, `decisions/IN-FORCE.md` and the module's
test data. It never sees the source path or the candidate. For each scenario it writes two
files:

- `scenarios/S-<nn>.inputs.md`: its ID; the implementation slice whose acceptance it pins
  (or `preservation` for what must not change); what it pins (the finding, rule or
  acceptance obligation); its complete inputs; the contract or passage that governs it; and
  the units, rates, dates, periods and rounding involved. No figures it expects.
- `scenarios/S-<nn>.md`: the working by hand, line by line; the expected figures (exact
  money, or a tolerance the contract justifies); the other observable outcomes (refusals,
  statuses, records); and the invariants it checks;

and any test data or stand-in the scenarios need, under `scenarios/data/`.

**The reviewer** (`scenario-reviewer` role) works in two dispatches. In the first it gets only
the `.inputs.md` files and works every expected figure by hand, into
`scenarios/REVIEW-BLIND.md`, which is committed before the second. In the second it reads the
writer's files beside its own, corrects what differs and says why, and checks each piece of
test data against the shape and rule it stands in for, into `scenarios/REVIEW.md`.

The coordinator reads every correction. One the specs and rulings cannot settle becomes a
decision card, and the item goes on without that scenario. When every scenario is settled,
the gate passes. From then on no expected figure or reviewed test data changes except
through this step.

Scenarios drafted during design are committed when written and listed under `unfinished`
until the gate passes.

## 2. Build

**The build session is the implementer.** It runs the implement skill the lock names for the
runtime as its main agent, on the model `roles/<runtime>.yaml` pins for `developer`; a fresh
build session is started on that model. The skill works as it is written: it grounds the
handoff against the code, builds its slices in order, and runs its own blind review of each
slice and its own terminal review, with its own review skills, models, rounds and finding
triage. Those reviews are the item's `code-review-S<k>` and `terminal-review` gates; the
runbook adds no second code review.

**At the start, tell the skill:** the build is authorized under the standing mandate (Gates,
above); its work report, change set, deviation log and the exit artifacts the handoff's
footer names go to `build/`, one report per slice as `build/S<k>-REPORT.md`; where it would
write a backlog ticket, it writes a bug file instead (`items/BUG-NNN-<short-name>.md` with
`found_by: <this item>` and the finding's severity), which the queue pass places, queued or in
the backlog, in the merge that brings it (`_shared/module-coordinator.md`); nothing goes outside
the workspace; and no expected figure is ever changed. Also tell it to keep its execution map
and contract ledger on disk, in `build/EXECUTION-MAP.md` and `build/CONTRACT-LEDGER.md`, beside
the deviation log, each updated the moment it changes, so a compaction or a reset resumes the
build from them. Also give it the deployment facts from
`AUTHORITY.md` verbatim with their ids and dates, and its architect consultant: the
`build-architect` role in `roles/<runtime>.yaml` when the file names one, which the skill uses
instead of its default consultant model. It may rule a finding `other-layer` or `unreachable`
only when that consultant recommends it (`_shared/scope-triage.md`); such a finding is recorded
with the consultant's row, and an `unreachable` one with its `exposure` line and severity.

**Between the skill's steps, the same session does the coordinator's part:**

1. **When a slice is built and proved,** re-run the validation commands (which run the tests
   of every earlier slice, scenarios included) and this item's scenarios for slices up to
   `<k>` and for preservation, and compare them with the report. A red slice is not done. A
   scenario the implementer disputes (the code is right and the figure wrong, with its hand
   working) is not red: it goes back to the scenarios step, or onto a decision card. Then
   commit and push the slice (`State: S<k> built, in review`).
2. **When the slice's review clears,** commit and push the review's results and the skill's
   dispositions verbatim as `build/S<k>-REVIEW.md`, with gate `code-review-S<k>` passed on
   the commit that review read.
3. **A review finding whose fix would depart from the handoff** challenges the design: see
   Adjudication.
4. **When the skill stops** on one of its own limits, or on a P0 or P1 it cannot clear, raise
   a decision card and park the item.

**Fallback: the division.** When the build session cannot be the implementer (it wrote the
design and no fresh session is available, or it does not run on the `developer` model), the
implementer is a `developer` subagent running the same skill, one slice per dispatch, reused
for later slices and fixes where the runtime allows. If that subagent cannot dispatch
reviewers, the coordinator dispatches exactly the reviews the skill calls for, with the
skill's own review skills, models and rounds, and passes their findings to the implementer to
triage and fix as the skill says; the implementer lists those reviews under "Not performed",
as the skill's conducted mode says. Only who dispatches changes, never the review method. The
coordinator's part, steps 1 to 4, is the same.

## Adjudication

A finding that challenges the design is ruled on by a session that did not write the
design. When the build session wrote it (it carried on after designing), a fresh
`adjudicator` subagent rules instead. Its inputs: the handoff, the finding verbatim, and the
code at the slice's commit. Its output, `build/S<k>-ADJ-<n>.md`, is one verdict with its
evidence:

- **the design holds**: the finding is triaged as any other;
- **the finding is wrong**: it is refuted, with the adjudicator's evidence;
- **the design is wrong**: the design is reopened, as the runbook says, before the slice
  goes on.

## 3. Terminal review

**A bug-fix item:** the implement skill's own terminal review, over the whole item, is the
`terminal-review` gate (in the fallback, the coordinator dispatches it as the skill
specifies). Its results and the skill's dispositions go to `build/TERMINAL-REVIEW.md`.

**A feature stage:** each slice was its own skill run, so no skill review spans the stage.
The coordinator dispatches a fresh `terminal-reviewer` with the review contract, over every
file the stage changed, looking for what crosses slices: a contract one slice made and
another used differently, a rule implemented twice, behavior that held slice by slice and not
together. The reviewer stays independent and raises what it finds. Its findings are confirmed
or refuted with evidence into `build/TERMINAL-FINDINGS.md`.

Then the confirmed findings are triaged under `_shared/scope-triage.md`: one `architect`
dispatch, preset `queue` for the occasion `findings`, over all of them, with the stage's
request and the slices' recorded dispositions of the same concerns. Its output path is
`build/TERMINAL-TRIAGE.md`. The coordinator rules each finding on that advice and records the
ruling in `build/TERMINAL-FINDINGS.md`.
- An earlier disposition of the same concern (a slice's `other-layer`, say) stands while its
  evidence holds. New evidence from the terminal reviewer reopens it.
- `fix-now` findings are fixed as `module-coordinator-feature` says.
- An `other-layer` finding closes only when the protection at the named layer already exists and
  is observed: cite the boundary and the observation. Where it still has to be built, the work at
  that layer is fixed like `fix-now`, in the corrective slice, and the finding stays open until
  that slice clears. Where the layer is outside this module, nothing here can build it: it is an
  `owner` card.
- `ticket` findings become bug files, placed by the queue pass at the merge that brings them.
- `unreachable` findings are recorded with their `exposure` line and severity.
- `owner` findings are decision cards.

The gate passes when a fresh terminal reviewer finds no P0 or P1 open, recorded as
`build/TERMINAL-REVIEW.md`. Open means ruled `fix-now` and not yet fixed, ruled `other-layer`
with its protection not yet built, or waiting on the owner. After two rounds without that, raise
a decision card.

## 4. Verification

On the exact candidate that will enter `main`: merge `main` into the item branch if it has
moved, then run every validation command and every scenario. Record in
`build/VERIFICATION.md`, for each command: the revision, the environment, the result, and
each failure, with known failures that were already there named as such. If anything changes
the candidate afterwards (a conflict, a dependency), verify again.

## 5. Handback

For a bug-fix item, and for a feature's stage parent: write `HANDBACK.md` as the contract
says. Then the final merge, and end the item.

## Resuming the build

| Interrupted | Resume |
| --- | --- |
| During a slice, before its first push | Keep the local work if it fits the last checkpoint: the slice's own tests and the module's validation commands pass on it, and the execution map and contract ledger account for every change. Then carry on from where the map says. If any of that fails, restore the slice's files from the last commit and run the skill from that slice again (in the fallback, dispatch the implementer for it again) |
| During a slice's review | Run the skill's review of that slice again on the pushed slice |
| During the terminal review or verification | Run it again on the committed candidate |
