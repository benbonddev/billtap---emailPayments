# Feature design with a live manager

Use `kit/skills/design-manager-feature/SKILL.md` in the session you already started. That session
coordinates the conversation; the Agent OS runner launches fresh Claude workers for the stages
below. The agent is disabled, manual, design-through-review, scoped to T1. It never implements.
Use it for a feature where correctness matters more than speed; the ordinary design flows
(`design-with-review-*`) read `backlog/inbox` and are lighter.

| Stage | Skill / seat | Model / effort |
| --- | --- | --- |
| Questions | plan1-turn-into-questions-feature | Opus / high |
| Research | plan2-research-questions-feature | Opus / high |
| Draft, revision, fold | plan3-design-discussion-feature | Opus / max |
| Outline, re-outline | plan4-structure-outline-feature | Opus / high |
| Premise verification | verify-premises-feature | Opus / high |
| Review, confirmation | plan-review-ultimate (opening preset, cold) | Opus / max |
| Finding triage | feedback-triage | Sonnet / high |
| Discussion, delivery | the live manager session | whatever you started |

Questions → research → draft → **discuss** → revise → outline → verify → freeze → review →
triage, fold, re-outline, reverify, refreeze, confirmation when there are findings → **finalize**
→ close. Workers read the registered checkout through the broker (no worktree, no shell). The
researcher gets neutral missions and never the ticket; the designer gets the ticket and the
report and reads the code itself when it wants to; the verifier gets premise questions only and
answers them from the code; the reviewer gets the frozen candidate and the research, never the
decision log. The design is slices, exact at the seams and intent inside; the delivered
`design/PLAN.md` is the implementer's document and nothing else. Design notes and the decisions
behind the shape: `wip_os_designs/design-feature-claude-only/STAGES.md`. Version 0.2.0 carries
the convergence rules from the platform flow's first run: the verifier calls an unknown
premise design-changing or a caveat and sends back only the first kind; research returning
from verification with nothing material changed answers `unchanged` and the case re-checks
without a design rewrite; the shared contract's reasoning kernel is asked at each decision.

## Project setup

The shipped agent `agents/aos-feature-designer-claude-only.yaml` is seated for the `billtap`
project and reads `projects/billtap/backlog/feature-design/`. For another project, copy the agent
file, set `project:` and `agent:`, create that project's `backlog/feature-design/` folder, and make
sure the project registers its repository (`repository_id` in PROJECT.yaml with an entry in
`.local/repositories.yaml`); the workers' source reads go through it. The playbook is never
copied: a fix to the flow reaches every project. Worker files under `agents/workers/claude-*-feature.yaml`
pin models and efforts; the agent's optional `seats:` map overrides them per project.

```sh
./aos doctor agent aos-feature-designer-claude-only
```

Doctor resolves the playbook, skills, workers and capability profile. `aos platform preflight` is
the platform flow's check and expects a platform policy; it is not used here.

## Start a design

Write a ticket in `backlog/feature-design/` describing the desired outcome, known scope and
constraints, existing references (paths, modules, similar features) and acceptance criteria:

```yaml
---
hazard_tier: T1
---
```

```sh
./aos case provision aos-feature-designer-claude-only --ticket backlog/feature-design/example.md
./aos case status example --project billtap
./aos case drive example --project billtap
```

`case drive` runs in its caller's process, and a design stage can run half an hour: from a Claude
Code session run it in the background, or the session's command limit kills the stage mid-claim.
`./aos run example --project billtap` hands the case to the host runner instead. Do not use both
at once.

## Discuss

The case parks at `discuss` with `design/DISCUSSION.md` as the prompt. Read the retained opening:

```sh
./aos platform brief example --project billtap
```

The designer asks only about product direction the ticket left ambiguous; elevation choices
(reality improvements, a better pattern that fits the codebase) are its own and are recorded in
`design/DECISIONS.md` for you to see. Answer with Ben's actual words, including what he does not
know:

```sh
./aos case decide dec_REPLACE acted-on --by ben --note 'D01: option A. D02: I do not know whether exports must stay stable; design for it and label the assumption.'
./aos case drive example --project billtap
```

Notes are limited to 4,000 characters. `dismissed-as-noise` and an empty note cannot pass a
checkpoint. The handoff refuses changed prompt or design bytes.

## Finalize

The case parks at `finalize` with `design/PLAN.md` as the prompt, after the last review or
confirmation returned `Good as is`. Show PLAN, the key decisions and `assumed` claims from
DESIGN and DECISIONS, and the review. Then record what the user said:

```sh
# accepted: the case closes as delivered
./aos case decide dec_REPLACE acted-on --note 'Accepted as the reviewed handoff.'
# a change: a fresh revision incorporates it, then verification, freeze and review run again
./aos case decide dec_REPLACE acted-on --route revise --note 'Keep slice 2 but drop the migration; the table is empty in production.'
./aos case drive example --project billtap
```

A changed outcome is a successor ticket with its own case; do not overwrite reviewed files. A
completed case is a reviewed handoff; implementation is `implement-slices-*` on `design/PLAN.md`,
in its own case or session, when Ben says so.

## Parks and recovery

- `verdict-unrouted`: a stage finished but its word could not be routed; its work is kept.
  Read its outputs and answer with `--route <word>` (one the decision offers).
- a worker `blocked` with a question: the designer or outliner could not settle a product
  question itself; answer it as that stage's checkpoint answer and drive again.
- `rounds-exhausted` or a budget park: the loop limit (fifteen rounds) or a stage's three hours
  ran out; say what is still unknown and the smallest action that unblocks it.
- `candidate-moved`: a file under the frozen candidate changed after the freeze; restore the
  retained bytes if the edit was accidental, otherwise let the freeze run again.

A replacement session resumes from `aos case status`, the pending decision, `manager/STATE.md`
and the current DESIGN, PLAN and ANSWERS; manager notes are coordination, not authority. Wait
for a live claim; use `aos case recover` only when its process ended or its claim expired.
Notes are written with compare-and-swap:

```sh
./aos platform note example STATE.md --project billtap --file /tmp/state.md --expect absent
```
