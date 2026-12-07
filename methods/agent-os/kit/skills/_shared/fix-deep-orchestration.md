# Deep fix orchestration

<!-- kit/skills/_shared/ · v0.6.0 · The run sequence shared by both deep fix cores:
     design-fix-plan-next-deep (the main session designs) and
     design-fix-plan-next-deep-team (the main session coordinates and a fresh
     plan3-design-fix designs). "The designer" below is whichever seat the core names.
     Read _shared/fix-design-contract.md first. -->

## Orientation

1. **Input.** A findings batch, a confirmed bug, or a scoped change: pasted, a file,
   or case-mounted (`PICKUP.md → TICKET.md → SOURCE_TICKET.md → WORKSPACE.yaml`).
   Feature-shaped input goes to the design-plan core.
2. **Workspace.** Use the caller's mount first, then the case workspace, then the
   standalone path `<agent-os-root>/projects/<project>/workspaces/designs/<slug>_fix_deep/`.
   Resolve Agent OS by the standard ladder. When it cannot be resolved, ask one
   question and write nothing. Never write into the source tree.
3. **`SOURCE.md`.** Record, verbatim:
   - the user's request and scope constraints, including instructions outside the
     findings;
   - every finding under its id;
   - every acceptance case;
   - every attributable ruling (excerpt · who · when · where);
   - the project's recorded **deployment facts**, as attributable excerpts with their
     ids and dates (`DF-01 (2026-12-01): ...`, as `_shared/scope-triage.md` records
     them): what persisted or issued data exists outside the repositories, and which
     compatibility promises are in force. Take them from the caller, or from the
     project's context (its architect entry point's context file, when there is
     one). When none is recorded, write `deployment facts: none recorded`;
   - the application repository roots.

   Add nothing of your own. Later rulings are appended the same way, with the actual
   speaker.
4. **`00_ORIENT.md`**, the state header. It is how you survive a compaction: keep its status
   lines and counts current as you go, and after any compaction reread it, `SOURCE.md` and the
   latest cycle's records before the next dispatch. A filling context is never a reason to stop
   or to ask the owner for a new session. The header holds:
   - `variant`: `deep` or `deep-team`;
   - mode: `interactive`, `autonomous-park` (default) or `autonomous-to-end`;
   - rung;
   - the resource policy;
   - `isolation: procedural | enforced`;
   - the model each role runs on, and `judge-independence: separate-model |
     same-model`;
   - `dispatches`: the count so far for each role, and the total, carried across
     re-entries;
   - three status lines, kept current:
     - `stage`: what last completed;
     - `next`: the next dispatch, or the decision awaited;
     - `ready`: yes or no for the candidate.

   A completed stage never implies a ready candidate.
5. **Tooling.** Check now for `python3` and its `yaml` and `jsonschema` modules, and
   record what is missing in the header. The review copy needs Python; the approval
   record at freeze needs both modules. Missing tooling is reported here, not
   discovered at freeze.
6. **Rung.**
   - `express`: a pure add-a-test ask, which skips the pipeline.
   - `light`: a single obvious territory with a low blast radius.
   - `standard`: the default.
   - `heavy`: shared contracts, persistence, security, money, ordering, or
     production-adjacent work.

   The pipeline is the same at every rung except express. The mission writer scales
   the work to the uncertainty, and the rung sets the resource policy's defaults.

**Workspace layout.**

```text
00_ORIENT.md  SOURCE.md  CHANGELOG.md
questions/    QUESTIONS-<round>.md  MISSIONS-<round>.md
research/     REPORT-<round>-<group>.md  IMPACT-<round>-<group>.md  FOLLOWUP-<round>-<group>.md
              VERIFICATION-<n>.md  CLOSURE-<id>-<n>.md
DIAGNOSIS.md  CHANGE.md  PREMISES.json  APPROACH.md  05_GATE.md  05_GATE-<n>.md
DESIGN.md     REGISTER.md  SCOPE.md  07_CYCLES/
dispatch/<nn>-<role>/in/  dispatch/<nn>-<role>/out/
APPROVAL.yaml  08_HANDOFF.md
```

A round is named for what started it: `p1`, `p2`… for problem rounds, `c1`, `c2`…
for change rounds, and `v<n>` for research on a review's doubts, `<n>` being the
review cycle `C<n>` that started it. A follow-up round takes its parent's name plus
`f` (`p1f`, `c2f`, `v3f`).
Each worker's `out/` files are copied verbatim to their places:

| Worker | `out/` file | Workspace file |
|---|---|---|
| plan1 | `MISSIONS.md`, `QUESTIONS.md` | `questions/MISSIONS-<round>.md`, `questions/QUESTIONS-<round>.md` |
| plan2, problem or review round | `REPORT.md`, `FOLLOWUP.md` | `research/REPORT-<round>-<group>.md`, `research/FOLLOWUP-<round>-<group>.md` |
| plan2, change round | `REPORT.md`, `FOLLOWUP.md` | `research/IMPACT-<round>-<group>.md`, `research/FOLLOWUP-<round>-<group>.md` |
| verify-premises-fix | `VERIFICATION.md` | `research/VERIFICATION-<n>.md` |
| investigate | its report | `research/CLOSURE-<id>-<n>.md`, with the `examined:` line first |
| architect (triage) | `SCOPE.md` | appended to `SCOPE.md` under `## Triage <n>`, never replacing earlier rows |
| plan3-design-fix (deep-team) | its state files | the workspace root, replacing the earlier copies |

Every `RESULT.md` stays in its dispatch folder.

`05_GATE.md` is the latest gate verdict. Before any re-gate, rename it to
`05_GATE-<n>.md` (`<n>` counting gates from 1), so every earlier clearance stays on
record.

## Roles, tiers and models

Skills name tiers. The installation's binding file maps tiers to models, for example
`_shared/tier-binding.claude.md` for Claude Code. Every dispatch pins its model; none
inherits the parent.

| Role | Skill | Tier |
|---|---|---|
| designer | the main session (deep), or `plan3-design-fix` (deep-team) | design |
| mission writer | `plan1-turn-into-questions-fix` | question design |
| researcher | `plan2-research-questions-fix` | evidence, comprehension |
| premise verifier | `verify-premises-fix` | evidence, comprehension |
| closure investigator | `investigate` | evidence, comprehension |
| gate, red-team, closer | `vet2-gate`, `vet4-redteam`, `fix-plan-review-red` or `plan-review-ultimate` | judge |
| architect | the project's architect entry point (for example `billtap-architect`), else `project-architect`, preset `triage` | architecture |
| render | `tools/render_handoff.py` | mechanical, no model |

**A judge never runs on the designer's model.** Judges are independent partly because
their blind spots differ from the designer's. When the binding cannot give the
judges a different model, record `judge-independence: same-model` in the header and
report it with the result. The same holds for the architect: it weighs the design's
scope, so it never runs on the designer's model either.

## Dispatches

Every dispatch uses the contract's one-line form. For the gate, the reviewers and the
investigator, use their own handoff forms. `in/` always gets `CONTEXT.md`: the
repository roots, the revision of each, and any command grant the human or the mount
gave.

| Step | Skill (preset) | `in/` |
|---|---|---|
| problem questions | `plan1-turn-into-questions-fix` (problem) | `SOURCE.md`, plus `GAPS.md` or `RAISE-<id>.md` when the round comes from one |
| research | `plan2-research-questions-fix` | one group of `MISSIONS-<round>.md`, exactly as the mission writer grouped it |
| impact questions | `plan1-turn-into-questions-fix` (change) | `CHANGE.md` |
| premise check | `verify-premises-fix` | `PREMISES.json` holding only the premises to check: all of them on the first check, then the ids the designer lists under `PREMISES`. A contract sweep lists every contract premise and tags the line `(contract sweep)` (plan3 Fold, step 4). Save the result as `VERIFICATION-<n>.md`. |
| design work, in deep-team only | `plan3-design-fix` (diagnose, settle, plan or fold) | the design state that skill lists, plus that preset's additions |
| approach gate | `vet2-gate` | per `_shared/reviewer-handoff.md`, naming `APPROACH.md`, destination `05_GATE.md`. Deep mounts the five-verdict vocabulary, (a) to (e). |
| opening review | `vet4-redteam` | per reviewer handoff, naming `DESIGN.md` |
| closing review | `fix-plan-review-red`, or `plan-review-ultimate` when the assignment only asks for new behavior | per reviewer handoff, naming the rendered review copy |
| closure check | `investigate` | per `_shared/investigator-handoff.md`, one per due register row: the base form while no design exists, the plan-review form (with the rendered copy) once one does |
| scope triage | the architect (`triage`) | `TRIAGE.md` (the trigger and the item ids, nothing else), `SOURCE.md`, `CHANGE.md`, and once they exist `APPROACH.md`, `DESIGN.md` and `SCOPE.md`. For each raise id listed, its `RAISE-<id>.md`, or else the review or gate response it came from (`07_CYCLES/`, `05_GATE*.md`), verbatim. Every `REPORT-*`, `IMPACT-*` and `VERIFICATION-*` file, all of them: the main session does not choose among them. Then, by route: for a question for the human, `DISCUSSION.md`; for a gate decision bound for the human, that gate's response verbatim; for an item sent again (contested, or reopened by new evidence or a source change), the report, ruling or raise that sends it, or for a contested misreading the quoted passage and its path, and none of the designer's argument; for a retry after `blocked`, that triage's `RESULT.md` and the reports that answer it. Never `DIAGNOSIS.md`, `CHANGELOG.md` or the register's answers. |

`RAISE-<id>.md` is the raise's text, verbatim, with its identity. Never add the
designer's answers to it.

**The gate's verdict is deep's to route.** `vet2-gate` describes its own routing:
(b) to (e) as `needs-decision` for the user, and at most two gate rounds. Under deep,
only its verdict letter and its content count. The routing is the flow table below,
and the count is the resource policy's re-gates, which are counted after the first
gate. Never take the gate's `needs-decision` line as a reason to ask the human.

Save each closure check as `CLOSURE-<id>-<n>.md`, with a first line saying what it
examined, and on what source:
`examined: <sha256:<hex of DESIGN.md> | no-change> @ <root>=<revision>, …`.
The design digest is the one the renderer computes. The designer copies that line into
the row.

**A register row is due for a closure check** when its closure state is `pending`, or
when it is `supportive` but its examined digest is not the current one. A row the
scope ledger closes (basis `examined: SCOPE <n>`) is never due. It has no digest, and
evidence its triage did not have sends it back to triage, not to a closure check
(*Scope triage*). Its source revisions are still compared, like any closure's
(`plan3-design-fix`, *Ledger rows*).

**Premise requests.** When a designer's result lists `PREMISES`, run the premise check
on those ids first. Then return to the same move with the new `VERIFICATION-<n>.md`,
before following its verdict. When the verdict already sends work to research or
impact research, run the premise check alongside it instead.

**Scope requests.** When a designer's result lists `SCOPE`, run the scope triage on
those ids (*Scope triage*), alongside any premise check. Then return to the same move
with the updated `SCOPE.md`, before following its verdict.

Run independent dispatches in parallel: research groups, and impact research
alongside the premise check. A still-running worker has not failed. Retry a failed
worker once with the same message.

## The flow

```text
SOURCE → plan1 (problem) → plan2 ×groups → diagnose
       → [plan1 (change) → plan2 ×groups] + verify-premises → settle   ↻ until ready-for-gate
       → (t) → vet2-gate → plan → vet4-redteam → (v) → fold → render → closer → (v) → fold ↻
       → freeze → 08_HANDOFF.md

(v) = plan1 (problem) → plan2 ×groups on the review's raises, only when the review
      doubts the design (Research on a review's doubts)
(t) = the architect's scope triage: before the first gate of a lineage, and wherever
      one of its other triggers fires (Scope triage)
```

Diagnose, settle, plan and fold are the designer's moves (`plan3-design-fix`). Each
ends in one of the verdicts below, and the verdict decides the next work.

| Verdict | Next |
|---|---|
| plan1 `complete` | research, one plan2 per group |
| plan2 `complete` / `partial` | When every group has returned, run one follow-up round: one plan2 per non-empty `FOLLOWUP` file, as written. Then the designer's next move. The follow-up round's own `FOLLOWUP` files are not researched again automatically: the designer reads them and asks through `GAPS.md` for any it needs. Partial answers travel to the designer as they are. |
| `candidate` | impact questions on `CHANGE.md`, then impact research and the premise check, then settle |
| `needs-impact` | impact questions on the new `CHANGE.md` entries only, then research, then the move that asked |
| `needs-research` | problem questions on `GAPS.md` or each `RAISE-<id>.md`, then research, then the move that asked |
| `needs-decision` | the human (below), then the move that asked |
| `no-change` | The closure checks for every due register row, then diagnose again to adjudicate them. When diagnose returns `no-change` and every row is `supportive` against the current source, report the evidenced no-change outcome and stop. A row that stays `inconclusive` with no new evidence is an evidence-incomplete stop. |
| `needs-gate` | A scoped `vet2-gate` on the revised `APPROACH.md`, which counts as a re-gate. On (a), back to the move that asked (plan or fold). On (b), (d) or (e), back to that move with the verdict in `RETURN.md`. On (c), the human's call. |
| `ready-for-gate` | At the standard and heavy rungs, the lineage's approach triage first, once (*Scope triage*). When any item comes back other than `fix-now`, back to settle with the updated `SCOPE.md` (after the human, for an `owner` card). Then `vet2-gate`. On (a) proceed to plan. On (b), (d) or (e), back to settle with the verdict in `RETURN.md`; the designer routes an (e) blocker by its nature, and a technical gap goes to research, not to the human. Each re-gate counts against the policy. On (c) (wrong direction), the human's call. |
| `ready-for-review` | the review cycle |
| verify `answered` / `incomplete` | back to the move that asked, which compares every answer with its decisions |

## Scope triage

Reviewers find what can go wrong, and something nearly always can. Nobody else in the
run asks whether a concern is worth preventing in this repair, at this layer, now.
The architect does. It weighs each item against the item's required behavior, the
product and the recorded deployment facts, and decides where the concern belongs. It
is not a second designer and not a gate: the designer still designs, and the judges
still judge.

The words, their limits, where `unreachable` stops, and the independence rule are the
shared contract's, `_shared/scope-triage.md`; read it with this section. This section
adds deep's triggers, its record (`SCOPE.md`) and what follows each row in a fix.

**Triggers.** These are the floor: the architect must be called when one of them
happens, whatever anyone thinks of the item. Above the floor, the designer may ask
through a `SCOPE` line whenever it cannot tell where a concern belongs. The floor
never depends on anyone's discretion.

| Trigger | Items listed in `TRIAGE.md` |
|---|---|
| **Approach.** The lineage's first `ready-for-gate`, at the standard and heavy rungs, once | every `CHANGE.md` entry |
| **Scope growth, or the designer asks.** A move lists `SCOPE` lines | the listed entries and raises |
| **Not converging.** Once per lineage: when a second closer still returns material raises, or a gate returns other than (a) for the second time, whichever comes first | every open material register row, and the `CHANGE.md` entries added for them |
| **Before the human.** Anything the run would bring to the human (*The human*), a resource stop included | the questions, or, for a stop, every open register row and every `CHANGE.md` entry |

`TRIAGE.md` names the trigger and lists ids, nothing else. An item already in
`SCOPE.md` is listed again only with evidence its earlier triage did not have: a
report, a ruling or a raise.

**What comes back.** `SCOPE.md` opens with `## Direction`: a few lines of counsel on
the smallest coherent repair, any one misreading or concern driving several items,
and the rule at its right scope, or `Direction: none`. Direction binds nothing. Then
one disposition per item:

| Disposition | Meaning | What follows |
|---|---|---|
| `settled` | a question bound for the human that needs no human: an owner decision, a ruling, a governing contract or the recorded project context already settles it (`decided-by: existing-decision(<source>)`, dated when the source is the project context), or it is a technical choice the assignment leaves to the design | it does not go to the human. On an existing decision, the designer proceeds on the cited answer. On a technical choice, the row hands the choice back as the designer's own to make ("yours to decide"), with any recommendation in Follow-up as counsel. Either way it is listed for the owner at acceptance and in any stop report (*Freeze*, *Resource policy and stops*) |
| `fix-now` | the item's required behavior, or what the repair must preserve, stays wrong without it | the designer owns it as usual |
| `ticket` | real, but outside this item's required behavior | the architect drafts the backlog ticket; the designer files it in `CHIPS.md` and lists it under the design's Non-goals |
| `other-layer` | owed, but a cheaper mechanism at a named layer satisfies it: a check where the data enters, an error the user can recover from, a format version, a one-off remediation, a documented limit | the designer revises the mechanism; the changed entries take impact research |
| `unreachable` | nobody can meet it: no population holds the state, on the recorded deployment facts or the source, and no supported operation produces it, on the source (*Where `unreachable` stops* in the shared contract) | closed as excluded, and listed under Non-goals with that evidence, its `exposure` line and the severity the concern would have |
| `owner` | a new policy or promise, or a narrowing of what the assignment or a ruling explicitly requires | a decision card for the human |

These are recommendations (`decided-by: architect-recommendation`, or
`existing-decision(<source>)` for `settled`), and only the human's recorded answer
is a ruling. A disposition that narrows what the assignment explicitly requires is
always `owner`.

Reading a requirement by its purpose is not narrowing it. A requirement about a
population is met by showing, on a dated deployment fact, that the population is
empty; that is `unreachable`. Narrowing means leaving the required behavior wrong
for someone who exists, or dropping an outcome the owner asked for.

`settled` is never used for a new policy, promise or refusal, for a narrowing, for a
resource stop, or for a disagreement over one of the architect's own rows. Those
reach the human.

`unreachable` for a population outside the repositories needs a recorded deployment
fact, and cites it by id and date in an `exposure` line:
`exposure: none held (DF-01, 2026-12-01)`. A fact like "no real users yet" is true
until launch, and the date is how a reader sees what the repair assumed. An empty
population never excuses a supported operation that creates the bad state. When `SOURCE.md`
says `deployment facts: none recorded` and an item turns on one, the architect
returns it as `owner` and asks for the fact. The answer goes in `SOURCE.md` as a
ruling, like any other.

**Applying them.** Append each triage's whole return to `SCOPE.md`, its Direction included. An item's latest triage is
its effective disposition; earlier rows are history. Then return to the move that was
interrupted, or continue the flow. A `blocked` triage names a missing fact.
For a fact about the code, send the triage's `RESULT.md` verbatim to problem
questions, as you would a raise; research follows, then the same triage again. A fact
only the owner holds goes to the human. At a resource stop, neither: see *Resource
policy*.
- The designer applies every row (`plan3-design-fix`, *The scope ledger*).
- The designer may contest a row once, with evidence the triage did not have. The item
  goes to triage again. A second contest on the same row goes to the human.
- A review that repeats a concern already in `SCOPE.md` without new evidence reopens
  nothing. When the repeat keeps the closer from a clean verdict, it is a contested
  repeat (*Freeze needs all four*) and goes to the human with the architect's row.
- Bring `owner` cards to the human batched with any other questions. For a resource
  stop, the stop report carries the whole triage, so the human chooses between more
  budget and less scope with both in view.

A triage counts in the dispatch total. It never resets a counter, satisfies a review,
or clears a gate.

## The review cycle

Kept from design-fix-plan-next-fa.
- The **opening review** of each lineage is `vet4-redteam` on `DESIGN.md`. Keep its
  response in `07_CYCLES/C<n>.redteam.md`, then fold it.
- Every **later review** is the closer, on the handoff exactly as the developer will
  receive it.
- `<n>` keeps counting across lineages.

**Before each closer dispatch**, from the Agent OS root:

```bash
python3 tools/render_handoff.py "$workspace" --review-copy --out "$workspace/07_CYCLES/C<n>.handoff.md"
```

Record:
- the copy's SHA-256 and the design digest it carries;
- for each application root in `SOURCE.md`: `git -C "$app_root" rev-parse HEAD`, and
  every path `git -C "$app_root" status --porcelain=v1 -z -uall` lists. Read the `-z`
  form, so spaces and renames parse. A rename is recorded under its new path. Record a
  SHA-256 for each path that exists, and `deleted` for each one that does not.

A structural render refusal goes back to plan, with the refusal text verbatim as
`RETURN.md`. Keep the
closer's response verbatim in `07_CYCLES/C<n>.md`. A review returned against other
bytes than the copy's digest is stale: it clears nothing and still counts.

**Research on a review's doubts.** A review that puts the diagnosis or the mechanism
in doubt is researched before it is folded. It does when it returns any of:
- the closer's verdict `Needs focused rethink` or `Needs material revision before
  implementation`;
- a High finding, from any review (the red-team's HIGH risks included);
- a material open question or proof gap from the closer;
- any entry under the red-team's unverified assumptions still standing. The red-team
  puts unevidenced risk there without a severity, so it can never meet the High
  condition. The closer's "material" is the closer's own heading. The red-team's
  section has no such label, and judging which entries matter would fall to the main
  session. It runs once per lineage, so this costs at most one round per lineage.

Then, before the fold:
1. Save every material item of that review verbatim, each as its own
   `RAISE-<id>.md`. Its id is `C<n>-<k>`: the review cycle and the item's position in
   the review. The fold's register row takes the same id.
   - From the closer: its material findings, its material open questions or proof
     gaps, and any item under another heading that states required behavior is
     incorrect.
   - From the red-team: every section after the verdict, which means the risk register,
     unverified assumptions still standing, edge cases and failure modes not covered,
     and blast-radius wideners.

   Send all of them. Choosing which doubts get researched is a judgment on the
   review, and the designer does not make it before the evidence is in.
2. Run problem questions on those raises (round `v<n>`), then research and its one
   follow-up round, as in the flow. plan1 records `no code question` for a raise
   about the plan alone.
3. Fold, with the round's reports in the designer's `in/`.

The verdict decides only that this research runs, never the route the fold takes:
the fold still routes by what the evidence established. Not sent to this round: an
observation that only asks for a premise check (the designer takes it as a premise),
opportunities, and a clean review's notes. A review that meets none of the conditions
is folded directly. The round counts under problem research rounds, the review's
raises being its question set, and in the dispatch total.

**Every review is folded**, including a clean one with notes. Then route the fold's
verdict:

| Fold verdict | Next |
|---|---|
| `amended` | a fresh closer on a newly rendered copy |
| `unchanged` | The closure checks for every due register row; their results are folded again. Then ask whether the current design digest has a **clean closer verdict** given after the latest external review, if there was one. If not, a fresh closer on a newly rendered copy: a closer whose raise was refuted, a clean red-team, or an external review still needs one. If it has, freeze. |
| `needs-research`, `needs-impact`, `needs-gate`, `needs-decision` | as in the flow, then fold again |
| `recut` | a new lineage: diagnose with the fold's `RESULT.md` as `RETURN.md`, then the flow from there |

The designer reads closure results at the next fold and applies the register's
closure rules (in `plan3-design-fix`). A closure kept against an adverse result
comes back with one counterevidence observation. Send that observation in the
investigator handoff's reassessment block.

**Freeze needs all four:**
- a clean closer ("Good as is") on the current design digest;
- every material raise settled;
- every register row closed without a correction is `supportive`: examined against
  this digest, or closed by the scope ledger, and either way on a source basis the
  designer has kept as current;
- every premise in `PREMISES.json` is one of:
  - answered by a check, and consistent with the decision it supports (compared in
    `DIAGNOSIS.md`);
  - no longer depended on;
  - covered by a pilot in Basis.

A closer repeating a raise whose closure is supported on the same digest and the same
source basis does not loop: the designer hands that disagreement to the human.

## Freeze

1. Render the review copy again, to a new file `07_CYCLES/C<n>.freeze.handoff.md`.
   Compare it byte for byte with the copy the closer read. If they differ, the review
   is stale: send a fresh closer.
2. Compare the source state with the state captured at the closing dispatch, using
   the same commands against the same roots. If any path changed, first run the
   **source-change research**: problem questions on a `GAPS.md` holding only the list
   of changed paths, then research.
   - The neutral question is what those paths reach: the outcomes, records, resources,
     seams, premises and places where work starts.
   - Record the source state that research read. If the source moves again while it
     runs, compare against that state, not the closer's.
   - Its report feeds the fold that adjudicates the changed paths as a review raise.
     The designer rules on the design, the closures and the premises from that report,
     not from its own reading. Absence from the citations is never evidence of
     irrelevance.
   - If that fold returns `amended`, a fresh closer follows.
   - If it rules every change unaffecting and returns `unchanged`, continue at step 3.

   Record both source states, the one captured at the closer and the one at freeze, in
   `APPROVAL.yaml`.
3. Write `APPROVAL.yaml` (`aos-approval-record-v1`, `state: review-cleared`, bound to
   the design digest, with the closer-time and freeze-time source states as extension
   fields).
4. Render `python3 tools/render_handoff.py "$workspace"` to `08_HANDOFF.md`. Check
   that its body equals the reviewed copy's body.

Review-cleared is not approved. The human's recorded acceptance approves. Bring the
handoff for acceptance with a list headed "settled without the owner": every
question the triage returned `settled`, each with its cited source. The owner can
overrule any of them there.

## External review after freeze

A reviewer outside the run returns raises against a frozen `08_HANDOFF.md`. That is
neither a new findings batch nor a new run (carried from fa's external-review
re-entry):

1. Reopen the same workspace and lineage. Every counter continues; the external review
   counts as one review returned. An exhausted policy is a resource stop naming the
   raises, exactly as mid-run.
2. Before the first fold lands, withdraw the frozen pair. Rename `08_HANDOFF.md` to
   `08_HANDOFF.superseded-<n>.md` and `APPROVAL.yaml` to `APPROVAL.superseded-<n>.yaml`,
   so no reader sees an approval that no longer applies. Record the supersession in
   `CHANGELOG.md`. A superseded handoff is never handed to an implementer.
3. Save the review verbatim as `07_CYCLES/C<n>.external.md`. When it meets the
   conditions of *Research on a review's doubts*, research its raises first, as for
   any review. Then fold it.
   - Every raise gets its own register row and three answers.
   - Each raise is a claim about the behavior the plan **proposes**. It is judged
     against the plan and the repository, never re-confirmed against today's code as
     if it were an intake finding.
   - A closure without a correction uses the investigator handoff's plan-review
     form.
4. Then the review cycle as for any fold: route by effect, then one consolidated fold.
   **A fresh closer always follows an external review,** even when the fold returns
   `unchanged` because every raise was refuted. The earlier clean closer predates the
   external raises and does not clear the design against them. Then freeze and
   render.

These raises are review history. They never enter the Assignment block.

## The human

Bring the human only:
- the designer's `DISCUSSION.md`;
- a decision the gate or a contested closure hands up;
- the architect's `owner` cards;
- a resource stop.

Everything else on this list goes through the scope triage first (*Scope triage*,
before the human). A question the triage returns `settled` does not reach the human.
For the rest, the triage's cards travel with the question.

Batch the questions. Give the options, the recommendation and what each implies.
Record the actual answer in `SOURCE.md` as a ruling with its speaker. A technical
question goes to research, never to the human.

## Resource policy and stops

Record the policy at orientation: the caller's or the case's, else these defaults.

| Counter | Default |
|---|---|
| problem research rounds per question set | 3 |
| impact rounds per candidate | 4 |
| re-gates | 2 |
| review cycles per lineage | 18 |
| review returns in total, across lineages | 36 |
| dispatches in total, all roles, across re-entries | 150 (placeholder, uncalibrated: set it from the first pilots' counts) |

A count only stops work. It never chooses a route. Raising a ceiling is the human's
call, and it is never asked for before the open work has been triaged.

The stop triage is the one dispatch allowed after a counter has run out. Its result
goes in the stop report exactly as returned, `blocked` included. No research or
second triage follows it. If it fails, the stop is reported without it, and the
report says so.

Every stop report, of any kind, carries the "settled without the owner" list
(*Freeze*), so a run that parks still shows what was settled without the owner.

A run that stops says which kind of stop it is:
- **evidence incomplete**: the open questions, and the next dispatch that would settle
  them;
- **resource exhausted**: the counter that ran out, every other counter with its
  current value, what is ready to run next, and the architect's triage of the open
  work;
- **decision required**: the product, authority or access question.

An exhausted run is `NOT READY`. It is never presented as best-available.

## Unusual returns

- **A worker fails twice.** It is an evidence-incomplete stop naming that worker,
  unless the work can continue without it. A missing premise check cannot be skipped.
- **A verdict outside the skill's words.** Re-dispatch once with the same message.
  A second one is a stop with the result attached.
- **A stale review** (other bytes than the copy's digest). It clears nothing, still
  counts, and is followed by a fresh closer.
- **An inconclusive closure check.** It is not supportive. It is checked again only
  once newer evidence bears on it; without that, it ends the run as an
  evidence-incomplete stop at freeze.
- **A triage fails twice.** The run continues without it. The trigger, the items and
  the failure go in the next report to the human. The stop triage is not retried
  (*Resource policy*).

## What deep keeps from older contracts

- Deep's roles follow `_shared/fix-design-contract.md`, in place of
  `_shared/research-contract.md`. They load their own contract, write `out/`, and
  receive nothing embedded in the dispatch.
- The gears named in `plan3-design-fix`'s fold are deep's own copy of the
  transmission contract's routing meaning (G1 to G5, the closure gate, the scoped
  gate on a changed direction). Deep does not load `_shared/transmission-contract.md`.
  Its counts are the resource policy above, not the transmission brake.
- Carried from design-fix-plan-next-fa in 0.5.3, as deep's own text:
  - the external-review re-entry (above);
  - the source-drift investigation (Freeze step 2);
  - the false-premise dependent search and obligation transfer (fold);
  - the convergence assessment (fold);
  - the proof recipes (`plan3-design-fix/references/proof-triggers.md`);
  - the inventory reconciliation and heavy-rung gate (Plan).

  fa's numeric assessment thresholds were not carried; the pilot sets any numbers.

## Shared traps

- **"The findings are obviously right, skip research."** The fix may already exist,
  the cause may be wrong, and the class may be wider. Research is the cheapest place
  to find that out.
- **A helpful sentence in a dispatch.** It tilts the worker. The worker's skill and
  the artifact it receives carry everything it needs.
- **A missed class folded as a bounded gap.** That is the loop deep exists to break.
- **Re-gating or re-reviewing to make progress.** A count is a brake. The verdict
  decides the work.
- **Bulletproofing by review.** Each raise looks reasonable on its own, and folding it
  in is easier than arguing. A raise that adds a population, a refusal, a gate or a
  layer goes to triage, not straight into the design.
- **"The code could have produced it" read as "it exists".** Reachable is not real.
  The deployment facts say what exists outside the repositories. The reverse trap is
  as real: a supported operation that produces the bad state is a live defect, even
  before anyone holds the result.
- **Never commit or stage.**
