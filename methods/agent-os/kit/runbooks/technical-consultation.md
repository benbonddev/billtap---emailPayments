# Focused technical consultation

Use this when investigation could resolve an assigned case's blocker, clarify a product
choice, explain repeated review findings, or determine whether the fix needs a scope
split. It is one question for the existing technical lead/architect, followed by durable
findings. The lead skill owns the research method. Ordinary fixes need no extra stage.

## Setup

The kit provides `technical-consult` (Claude) and `technical-consult-codex`, using the
`consult` preset of `lead`. Both research code and project knowledge through the existing
read-only source/map broker. Their runtime grants do not include shell or web; a live
lead may use additional tools only when its environment actually grants them. Missing
external evidence is returned as a precise access gap, never silently assumed.

Create the focused agent using `kit/templates/setup/tech-lead/consult-agent.yaml`. Point
it at the existing technical lead's requests folder and share its day budget. Keep it
manual and disabled; an explicit runner request can invoke it. Keep the broader
`technical-lead` agent for backlog/area passes. The setup definition creates both.

A delivery lead names the focused agent in `agents.architect`. With `runs_work:
on-request` or `yes` and `consult_on_blocker: true`, a read-only consultation of an
assigned, unclaimed active/parked case can be proposed and applied without another
approval: by the pass, or in a live session with `aos lead apply --project <p> --dir <dir>
--lead <lead>` and no `--instruction`, which applies only rows the lead holds a rule for and
records the rule, not Ben's words. This does not delegate a product decision, widen the agreement, or grant
resumption authority. A standalone Architect request follows the existing instruction
path; `runs_work: no` keeps the lead in advice-only mode.

## Request and result

A `run` row has `kind: architect`, the subject `case`, a neutral `question`, and optional
`links` to relevant project-relative Markdown artifacts. The engine retains the source
ticket, current design and the case's `answers/ANSWERS.md` automatically. Include a blocked attempt's draft or a specific
review when it contains the unresolved question. Only those artifacts are copied; no
whole investigation or review history is injected into the worker's opening context.
The request pins the subject revision and artifact bytes. It becomes one ticket pinned
to the focused agent. Repeating it reuses the request/run; changed context is distinct.

The worker writes `lead/FINDINGS.md`, a short report and one `answer-request` action.
The existing own-request rule applies that answer without asking Ben to approve advice.
The engine retains the findings beside the asking lead and returns a request with its
path. This works across session loss. The delivery lead reads the result directly while
following the run, or picks it up in its next pass; no new schedule is installed.

A technical resolution goes to the designer under the existing scope and authority.
A product choice or material scope change goes to Ben with options, consequences and a
recommendation. An unavailable observation returns as an evidence/access gap. Any of
these can be a completed consultation. The subject case stays where it was until its
owner uses the supported recovery path; findings are advice, not approval or automatic
review clearance. When FINDINGS explicitly says `Disposition: technical-resolution`
and `Changes-design: no` in its opening lines, and the subject revision and artifacts
still match, the engine also records it in the existing investigation format and
returns its finding ID. `case resume` can use it under the lead's existing delegation;
no second research run is needed. A product choice, evidence gap, changed design or
unclassified answer stays advisory and produces no resume finding.

Before acting, compare the finding's case revision and sources with current records.
A stale answer is context, not permission. Include the relevant conclusion and evidence
references in the recovery/decision note for the designer. Apply decisions to the design
and continue independent review without sending the consultant's advocacy to the reviewer.
