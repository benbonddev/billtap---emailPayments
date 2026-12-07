# Luna fix workflows: native roles and shared runtime

Read this at preflight for `design-fix-plan-next-luna` and both `fix-fully-luna*`
profiles. These bindings replace source-stage model assignments for this mounting;
they do not change the original Astra skills. Resolve paths from the real skill
directory, not a guessed Codex installation path.

## Roles and dispatch

| Work | Model | Effort |
|---|---|---|
| Design lead: grounding, dispositions, synthesis, plan, preflight, revisions, transmission decisions | gpt-5.6-luna | max |
| Design evidence, routine transmission investigations, opening and iterative plan reviewers | gpt-5.6-luna | max |
| Foundation/approach check, escalated design investigation, final plan clearance | gpt-6-astra | medium |
| Entire implementation stage | Selected PROFILE.yaml implementation.model | implementation.effort |
| Implementation evidence inventories | gpt-5.6-luna | max |
| Independent code reviews and difficult implementation-finding investigations | gpt-5.6-sol | high |

The outer coordinator owns every native Codex subagent dispatch. With
`collaboration.spawn_agent`, pass the exact
`model`, `reasoning_effort`, and `fork_turns: "none"`, plus a self-contained
mission. A model name in prose or a skill title does not select the running model.
Never change the user's host model setting or create user-owned tasks to simulate
subagents. Report actual dispatch settings.

The outer coordinator dispatches one persistent Luna/max design-stage agent and,
after an executable handoff, one fresh implementation-stage agent with the profile's
model/effort. Use these same stage boundaries for both profiles, including a fresh
Luna implementer in `fix-fully-luna`. The outer coordinator handles user steering,
scope/authority, handoff checks, counters, and final reporting; it does not repeat
the design or implementation work. Send compact stage receipts, not full transcripts.

All stage owners and evidence/review leaves are direct children of the outer
coordinator. Children never spawn agents; access to a spawn tool in the main
session does not imply that children have it. A stage owner is the source method's
"main" designer or implementer for judgment and edits, while the outer coordinator
performs its requested dispatches. This overrides source nested-dispatch and
inline-review degradation instructions, even when a child can spawn agents.

## Stage requests and parent dispatch

Before dispatching a stage owner, resolve skill symlinks and pass real absolute
source-method and runtime paths. Tell it to return `stage_status: needs-dispatch`
whenever its method needs an evidence agent or reviewer. This is a normal pause
for the parent, not a failed gate or a final `design_result: incomplete`.

Persist work completed so far before returning. In the compact receipt include:

- Stage identity and checkpoint/artifact paths, with current counters/lineage.
- `dispatch_requests`: one request per required role, with a stable request ID,
  model/effort, selected skill, target artifact or changed-file reasons, allocated
  parent output path, and candidate digest when applicable.
- The dependency to resume after the requested results return.

Evidence requests retain the source research contract. Every reviewer request
uses [the minimal handoff](reviewer-handoff.md), including foundation and final
design checks. The stage receipt is private transport state, never the reviewer
message. Do not forward `aos-request-v1`, review contracts, or a stage's coaching.

The coordinator validates role, scope, independence, budgets, and target,
then launches each fresh leaf itself with `fork_turns: "none"`. It waits for actual
results, saves the raw response and request ID/model/effort/target digest, and resumes
the same stage owner with result references using native follow-up. Deliver the
review intact; the stage owner adjudicates it. Do not add the author's conversation,
earlier opinions, or design checkpoint to an independent judge's payload.

Keep completed request IDs and receipts in the existing checkpoint so a resume
does not repeat a satisfied dispatch or reset a budget. Changed candidate bytes
require a new review request and the normal cycle accounting. Respect the host's
concurrency limit; queue requests and run required independent lenses sequentially
against the same frozen candidate when needed, collecting both before a revision.
No nested coordinator or busy child waiting for a reviewer it cannot launch.

If a child from an older run reports that it cannot spawn, request its checkpoint
and pending role payload, then dispatch that role from the parent. Missing child
tools are not evidence that Astra, Sol, or independent review is unavailable.
Treat a required role as unavailable only after the coordinator establishes the
actual failure, missing capability, or timeout at its own dispatch boundary.

Design agents may write only their allocated design/workspace artifacts and
authorized AOS evidence/backlog destinations. They never edit production code.
The implementation owner may edit the authorized repository working set. Review
leaves use their selected review skill; the parent persists their raw responses.
No subagent receives Git integration authority. Only the outer interactive lead
can exercise a direct grant under
[Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md).

Use a fresh leaf for every judgment. Never reuse a reviewer as the investigator
of its own findings. The early Astra collaborator is never the final Astra judge.
Keep the parent's conversation, preferred verdict, and earlier reviews out of
independent reviewers' context. Standalone design invocation can run inline when
its actual main model/effort is known to be Luna/max and it has native dispatch;
that main session then launches its leaves directly. Otherwise a coordinator
dispatches the design stage once and handles its `needs-dispatch` receipts.
A correctly dispatched stage must not recursively dispatch a copy of itself.

## Reviewer handoffs

Read the **Code review selection** and **Agent OS project routing** sections of
[the existing runtime](astra-runtime.md). Preserve its Codex-first skill resolution,
task attribution, baseline/frozen-candidate mechanics, residual-risk handling, and
AOS routing. Its Astra role bindings are replaced here.

Follow [the minimal handoff](reviewer-handoff.md) for **every** reviewer. Code
review gets the selected `/review` skill and one brief why-changed line per
implementation file. Design review gets its skill and artifact path in one line.
No extra review instructions or bookkeeping enter either message. The parent
retains the full inventory, snapshots, tests/docs, and live-drift checks privately.

## Waiting and unavailable roles

Wait for required results for up to 10 cumulative minutes per dispatch by default,
using host-supported waits of at most 60 seconds and keeping the user informed.
Explicit failure/unavailability or a stricter caller/runtime limit can end the wait
sooner. Required running work is not complete because another stage looks ready.

Do not silently substitute models/efforts or switch profiles. If a required role
cannot run, finish independent authorized work, preserve artifacts/counters, and
report incomplete with the missing role and actual wait. A user-authorized fallback
must be reported as a profile deviation with the actual model/effort. Local review
cannot satisfy an independent gate; never manufacture Astra clearance.

An end-to-end fix request is not permission to waive its selected workflow's
required reviews. Calling a bypass a "documented fallback" does not authorize it.
If the parent cannot obtain a required design gate, save all completed grounding
and return incomplete before dependent implementation. A later Sol code review
does not replace Astra design clearance. Only an explicit user change to the
workflow can authorize a deviation; ordinary delegation recovery needs no new
permission. If a resumed run already bypassed a gate, preserve and identify its
edits, pause further dependent edits, and recover design against the original
finding and pre-task baseline. Do not treat the patch as its own justification
or retroactively label the skipped gate cleared.

For comparison, retain actual models/efforts, stage durations, available usage
figures, review counts, rework, and unresolved findings in the existing checkpoint
or final result. Missing usage data stays unavailable. No extra telemetry system
or estimated "savings" is required.
