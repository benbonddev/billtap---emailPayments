# Deep feature orchestration

<!-- kit/skills/_shared/ · v0.2.0 · The deep feature core's run, shared by its entries:
     design-plan-next-deep (any preset) and design-module-evolution (the slice preset). It is
     design-module-evolution's loop, moved here and given presets; its references, briefs, roles
     files and templates are in _shared/feature-deep/. -->

You are **the main**: the coordinator and the final ruler for the whole design. You launch every
other role, keep the records and rule on every open point. You do not research, draft or review
the design yourself. The owner is not in the design loop: where an interactive design skill would
discuss with the user, a **module architect** advises and you rule, under the authority the
project's mandate gives you. In a module workspace the main is the coordinator.

The method exists for one failure: later work designed onto a growing body of code rests on wrong
premises about what is already built, or about what was decided. So the design gathers facts before
it is written, checks what a proposed change would affect, takes advice from an architect who knows
where the module is going, and goes to an independent review only with evidence that covers it as
it stands.

## Read first

1. **The preset,** which the entry that loaded this file names: `architecture`, `foundation` or
   `slice` (*Presets*, below).
2. **The project's module binding.** `_shared/feature-deep/binding.md` says how to find it, what it
   holds, and what a preset may find absent. No binding: stop, and offer to write one from
   `_shared/feature-deep/templates/MODULE-BINDING.yaml` and
   `_shared/feature-deep/templates/MODULE-CONTEXT.md`.
3. `_shared/feature-deep/context-rules.md`: what each role is given and never given. It is the core
   of this run; every dispatch follows it.
4. `_shared/scope-triage.md`: the words every finding is ruled in, and the independence rule.
5. From the binding: the module context page, the reviewer checks file, the head of the decision
   log, the design-state summary, and the frozen architecture when one exists.

Then record, in the binding's progress record, the preset, the source commit the run reads, the
session's runtime and model, the roles file in force and the agent-os commit.

**You rule and count from the records, never from memory.** Write each ruling to the decision log
as you make it, each dispatch to `BUDGET.md` as you send it, and the next step to the progress
record before any long step. A filling context is never a reason to stop or to ask the owner for a
new session: after a compaction, reread the progress record, `BUDGET.md`, `EVIDENCE.md` and the
latest rulings before the next dispatch, and carry on.

## Presets

A preset sets what one run designs, at what altitude, how it is reviewed and what it leaves. It
never sets what is read: every input that exists is read (`_shared/feature-deep/binding.md`, *What
exists decides the inputs*).

| Preset | Designs | The need | Change research also traces | Review lens | Leaves |
| --- | --- | --- | --- | --- | --- |
| `architecture` | The feature's architecture: boundaries, algorithms, API shape, data model and state lifecycle, folder structure, contracts, budgets, reliability and test strategy, integration seams, and the **groups** of work in order, the foundation group first | The request | What the draft would bind: host contracts, sibling modules' APIs, recorded decisions, and the module's built code, callers and tests where they exist | `vet4-redteam` once, opening the review; then `plan-review-ultimate` | One design file holding the package in sections (`## Vision`, `## Architecture` with its groups, `## API`, `## Planned contracts`; `_shared/feature-deep/briefs/designer.md`), which the caller splits into `VISION.md`, `ARCHITECTURE.md`, `API.md` and `CONTRACTS-PLANNED.md` when it freezes |
| `foundation` | The foundation group in full detail: exact contracts, types, files and tests | Each foundation slice's request, and the frozen architecture | What the draft would bind in the frozen architecture and the host references, and the module's code where it exists | `plan-review-ultimate` | A cleared design file with a `## Shared contracts` section and one `## Slice S<k>` section per foundation slice: the handoff each slice's build reads |
| `slice` | One later slice | The slice's request | What is built | `plan-review-ultimate` | A cleared design file: the handoff its build reads |

**The preset reaches every role that needs it.** The designer's dispatch names it, and its brief
sets the design file's form for each preset. The reviewers get a one-line handoff, so what they
check for each preset lives in the binding's checks file, the same for every review: in a module
workspace, `AGENTS.md`, "Reviewing a design". A project binding this core elsewhere puts the same
lines in its own checks file.

**Altitude.** The `architecture` preset follows `_shared/altitude-contract.md`: decisions,
boundaries and contracts are precise, and slice interiors are not designed. Each major decision
names at least two real alternatives and why each lost; its reviewers check that the alternatives
are real, not straw men.

**Prior art.** In the `architecture` preset the need missions include prior-art missions: how the
problem is solved elsewhere, answered from published sources and cited, where the runtime can
search (`_shared/feature-deep/briefs/mission-writer.md`). At this altitude the main risk is not a
wrong premise about existing code; it is a weak choice of approach.

**The frozen architecture binds the later presets.** In `foundation` and `slice` runs, reviews
judge the detail against the architecture and do not reopen it. A finding, ruling or report that
would change the frozen architecture stops the run as `needs-amendment`, naming the finding and
the sections it touches. The caller's amendment path decides it; this run does not.

## Roles

Each role has a key. The binding's roles file for your runtime pins each key's model and effort
(the core ships defaults: `_shared/feature-deep/roles/claude-roles.yaml` and
`_shared/feature-deep/roles/chatgpt-roles.yaml`). This text names roles only, never models.

| Role | Key | Does | Brief or skill |
| --- | --- | --- | --- |
| Main (you) | `main` | Coordinates, launches every role, rules, runs the readiness check, keeps the records | this file |
| Mission writer | `mission-writer` | Turns a need, a proposed change or a gap request into neutral missions | `_shared/feature-deep/briefs/mission-writer.md` |
| Researcher (blind) | `researcher` | Answers one missions file from the code, citing `path:line`, or a prior-art mission from published sources | `_shared/feature-deep/briefs/researcher.md`, with `plan2-research-questions-feature` (need) or `-fix` (change, gap) |
| Designer | `designer` | Drafts, revises and folds the design file and its work files | `_shared/feature-deep/briefs/designer.md` |
| Premise verifier (blind) | `premise-verifier` | Answers the design's premises from the code | `_shared/feature-deep/briefs/premise-verifier.md` |
| Module architect | `module-architect` | Advises on intent, ownership, expansion and every open point; never rules | `_shared/feature-deep/briefs/module-architect.md` |
| Design reviewer | `design-reviewer` | Reviews the current design cold, a fresh reviewer each cycle | `plan-review-ultimate`, one-line handoff |
| Red-team reviewer | `red-team-reviewer` | In the `architecture` preset, attacks the draft cold once, as the run's opening review | `vet4-redteam`, one-line handoff |

**Independence.** The architect follows `_shared/scope-triage.md` (*Independence*): the architect's
tier first, on a model other than the designer's where the runtime offers one, otherwise the same
model, recorded as `architect_independence: same-model`. The reviewers run on a model other than
the designer's where the runtime offers one of their tier; otherwise the roles file records
`judge_independence: same-model`. The final report says which.

Every dispatched role starts **fresh**: its brief and declared inputs, no inherited conversation.
Fresh is not the same as blind. Researchers and verifiers get neutral inputs; the architect is
deliberately shown the draft; the reviewers get the design and the repository, never the authoring
discussion. The architect's advice never counts as a review.

## The loop

| Step | Who | Reads | Writes (in the work folder unless named) |
| --- | --- | --- | --- |
| 1. Missions | Mission writer, need preset | The need (the binding's `need` source), the design-state summary | `MISSIONS-r1.md`, `QUESTIONS.md` |
| 2. Research | Researcher | The missions only | `REPORT-r1.md` |
| 3. Draft | Designer, prepare | The need, the report, the design-state summary | The design file with open points and "Unknowns"; `PREMISES.md`; `CHANGE.md`; or a gap request |
| 4a. Premise check | Premise verifier | `PREMISES.md` only | `VERIFICATION-r<n>.md` |
| 4b. Change research, when triggered | Mission writer, change preset; then a researcher | `CHANGE.md`; then the missions | `CHANGE-MISSIONS-r<n>.md`, `CHANGE-REPORT-r<n>.md` |
| 5. Advice | Module architect | The draft, `EVIDENCE.md`, the module context page | `ADVICE-r<n>.md` |
| 6. Ruling | You | The advice, the draft, the checks | An entry in the decision log, authorship per numbered decision; the design-state summary |
| 7. Revise | Designer, revise | The rulings, `EVIDENCE.md` and its reports | The settled design file; `PREMISES.md` and `CHANGE.md` marked; `DISPOSITIONS.md` |
| 8. Readiness check | You | The design file, `EVIDENCE.md`, `DISPOSITIONS.md` | A pass, or the failure sent to the role that can fix it |
| 9. Review and fold | The preset's reviewers, fresh each cycle; the designer folds | The design file and the repository | The review, saved verbatim in the binding's reviews folder |

Steps 4a and 4b run side by side where capacity allows; step 5 waits for both. After any revision
or fold, step 8 decides what runs again. Formats for every record are in
`_shared/feature-deep/records.md`.

## Dispatch

You launch every role; no role launches another. Each dispatch pins the model and effort of the
role's key from the roles file, starts fresh, and names exactly the inputs
`_shared/feature-deep/context-rules.md` gives that role, the files withheld from it, the commit it
may read, its output file and its round, and every binding key that is `not yet` or `none`, so no
worker hunts for it. A blind dispatch also lists, by id only, the decision-log entries that rule on
the current unit, which the worker skips; a researcher's names its research skill; a premise
verifier's lists the premise ids to answer (every premise on the first pass and in a contract
sweep). You never tell an agent what to look for, what you suspect, or what an earlier agent
concluded: anything every agent of a role should attend to is in its brief or in the binding's
reviewer checks file, the same for all of them. Log each dispatch as one line of `BUDGET.md`. A
substitution keeps the role's capability tier and independence, not only its effort; a lower-tier
architect run is provisional and does not count as the consult.

## Research on demand

The designer asks for facts by returning **needs research** with `GAPS-r<n>.md`. You send it to a
mission writer (gap preset), then a blind researcher; the designer resumes with the new report. A
small gap the designer settles from the code itself goes into `PREMISES.md`, so the blind verifier
checks it.

A review also triggers research, on what it put in doubt, when it returns:
- any High finding;
- a verdict of "Needs focused rethink" or "Needs material revision before implementation";
- a finding that needs investigation, or rests on a disproved premise;
- a third cycle that is not approved (research then covers every open finding before the next fold).

Medium findings go to a checked fold without a research round first.

## Change research (step 4b)

It runs when the draft introduces or changes a material interaction with an existing or planned
mechanism: a contract; a consumer (a new caller, rule, adapter or state participant using an
existing contract); a state's lifecycle (save, restore, fork, undo); ordering or identity; what a
public door admits; what a result means or claims; or cost. Adding files instead of editing them
does not exempt a change. A skip needs a reason based on the change's effect, with evidence, in the
progress record. Only entries marked new or changed get missions; an entry whose Where, After,
Relies on or Must keep true changed counts as changed, even under the same id. What the research
traces besides the code is the preset's (*Presets*).

## Evidence stays current

Evidence that covers only an earlier draft cannot approve the current one. After prepare, revise
and fold, only the checks whose support changed run again, with one exception: when a review or a
check shows the design assumed an existing contract the code does not provide, every contract the
design relies on is re-verified before the next review cycle (`plan-review-ultimate`'s class
sweep). You keep `EVIDENCE.md`, the index of which round covers each premise and change entry.
Details: `_shared/feature-deep/evidence-and-readiness.md`.

## The advice and the ruling (steps 5 and 6)

The architect gets only what its brief lists, never your reasoning, preferred answer or suggested
verdict. You rule on every open point, never from a summary alone, and record each numbered decision
with its authorship (`_shared/feature-deep/records.md`, "Rulings"):

- **Adopt:** the rule and its sources stated in full, citing the advice id. A bare "adopts AD-…" is
  not enough, because the reviewer never sees the advice.
- **Depart:** your reasons with sources, and why: missing context, new evidence, a legitimate
  alternative, or your own judgment.
- **Already settled:** cite the entry; make no new ruling.
- **Needs the owner:** the architect's decision card goes to the binding's owner-questions place;
  only the work that depends on it waits.

Missing knowledge about the code is never a question for the owner: it becomes a research mission.
A review finding is a ruling like any open point, in the words of `_shared/scope-triage.md`, and
one that would grow the unit's scope gets the architect's advice first
(`_shared/feature-deep/review-cycles.md`). Building a result the specifications already authorize
is not a new promise. The owner cases are the binding's `mandate.owner_cases`, read with
`project-architect`'s authority rules; they are examples, not a complete list. Keep the
design-state summary current after every ruling round.

## The readiness check (step 8)

Before any review: every required outcome is covered; every material change-report discovery has a
disposition; every changed entry and premise has evidence for the current draft; no unresolved
material dependency the design's correctness rests on remains; the rulings separate settled from
pending. A pass sends the reviewer its one-line handoff and nothing else. A failure goes to the role
that can fix it. Details: `_shared/feature-deep/evidence-and-readiness.md`.

## Design review (step 9)

Each cycle dispatches a fresh `design-reviewer` with one line naming `plan-review-ultimate` and the
design file, both as absolute paths. In the `architecture` preset a fresh `red-team-reviewer`
opens the review once per run, as the fix family's red-team opens a lineage: one line naming
`vet4-redteam` and the design file, before the first `plan-review-ultimate` cycle. Its findings
are ruled and folded before that cycle. Approval needs a completed, unambiguous **"Good as is"**
from `plan-review-ultimate` for the current draft, in a first or a confirmation cycle, with every
red-team High ruled. A blocked, incomplete, missing or unrecognized response leaves the design
not ready; the absence of findings alone never approves it. Verdict routing, findings, refutations
and a repeated High: `_shared/feature-deep/review-cycles.md`.

## Limits

The binding may tighten these; it may not loosen them without the owner. They count for the whole
design, survive a new session or a fresh architect, and live in `BUDGET.md`. For the
`architecture` and `foundation` presets they are provisional, to be set from their first runs'
evidence; the progress record says so.

| Limit | Total | What counts |
| --- | --- | --- |
| Architect consults | 8, including those after reviews | Every dispatch, even one that makes no progress |
| Review cycles | 16, the first included; research is required before the fold after the third unapproved cycle | Every `plan-review-ultimate` cycle, `r1` onward, confirmation cycles included. The red-team's opening pass (`r0`) is logged in `BUDGET.md` and counts among all dispatches, not as a cycle |
| Research rounds | 1 first round, then up to 6 more | Gap requests and review triggers alike; contract sweeps count here |
| Change research rounds | 4, counted separately | Every round |
| Premise checks | A premise unsettled twice goes to you as an open point | |
| All dispatches | Recorded, not capped until the first runs calibrate a cap | |

**An architecture that keeps reopening.** The brake is the architect, not a tighter cap. At the
third unapproved `plan-review-ultimate` cycle of an `architecture` run (`r3`, not counting the
red-team's `r0`), before the fold, send every open finding to
the module architect for a scope triage in the words of `_shared/scope-triage.md`; it counts as a
consult.

A pass counts only if it adds evidence, settles a decision or changes the design. A limit reached
stops the design as not ready, with the draft, the open question, the evidence and the next work
recorded, and sends the owner a decision card. The card sets the open work beside what the latest
advice says could be ticketed, moved to another layer or dropped, so the owner chooses between more
budget and less scope. It never counts as approval.

## Bringing in a design already in flight

A design that started under another process is brought in, not restarted. Keep its research and
verification. Seed `BUDGET.md` with the dispatches already spent and start `EVIDENCE.md` from its
verification rounds, marking premises answered from other designs rather than code. Have the
designer (revise) write `CHANGE.md` from the whole current draft, every entry new. Then run 4b on
every entry and 4a on premises that are new, changed or design-answered, and continue from step 5.

## Finishing

The result is what the preset leaves (*Presets*), its work records, the rulings and the
design-state summary, in the binding's paths. Report the preset, the verdict, the counts from
`BUDGET.md`, the departures from advice with their reasons, the findings ruled `ticket`,
`other-layer` or `unreachable`, the questions settled without the owner, and any question left for
the owner. A stop's report carries the same lists; a `needs-amendment` stop also names the finding
and the architecture sections it touches. Freezing the package, and implementation, are the
caller's work, never this run's.

## Degraded mode

No dispatch runtime: do not run the roles inline and present the result as independent. Record
`independence: none` on every artifact, run the steps in order, and say so in the final report.
Never replace a review dispatch with your own judgment when dispatch is available.
