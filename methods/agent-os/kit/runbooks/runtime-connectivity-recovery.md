# Runtime connectivity recovery

Applies to `tools/aos`. Provider access belongs to the CLI execution host. It does
not grant network tools, shell, broader source access, or broader writes to the
worker. Agent OS never escalates itself or removes worker restrictions.

## Start from current state

Read `./aos case status CASE` and `./aos runner status`. Current case state and CLI
help take precedence over a session log or an older runbook. Never restore a
remembered command just because an old note refers to it.

Case status shows the live decision, recovery guidance and two authority paths:

- **Ben explicitly instructed resolution of this decision:** use
  `./aos case decide DECISION acted-on --note "Ben's instruction; recovery evidence"`.
  That supported path does not require an investigation finding. Record his actual
  instruction, not an inferred approval. If he already gave it and the stated
  conditions are met, carry it out without asking him to repeat it.
- **A lead is acting under its own delegation:** use
  `./aos case resume CASE --finding INVESTIGATION --by LEAD --authority RULE --note "reason"`.
  This requires the configured rule, a finding bound to the current revision and
  decision, and no unapproved design change. Use this for a technical question
  that needs investigation. A general request to run work does not resolve every
  decision the work might encounter.

These paths change neither the case agreement nor its review requirements.
Resolving a decision does not launch a worker. Queue the same existing case with
`./aos run CASE --by LEAD --words "Ben's instruction"` when authorized to continue.

## Recognize the failure

Before claiming a stage, the engine checks provider name resolution. Failure
refuses the launch without spending the stage budget. DNS success alone does not
establish authentication or successful provider access.

Once running, the supervisor stops Codex after 120 seconds of repeated, recent
transport-error events without model/tool progress. It records runtime
connectivity failure and promotes no outputs. Quiet reasoning alone does not
trigger that timeout. Elapsed time remains accounted for. Automatic follow-through
does not spend another model investigation on this known transport failure.

Older cases can still say `budget-exhausted` after spending their whole deadline
reconnecting. Case status recognizes this only from the current decision's linked
attempt: verified start/end records, matching stage and occurrence, zero model
turns, and repeated transport errors without model/tool progress. It reports the
diagnosis separately; it does not rewrite history or authorize a retry. Zero turns
alone is insufficient. A genuine budget exhaustion retains its original guidance.

Restore the execution host's provider access before retrying. Existing diagnostic
evidence may explain the failure; it does not prove today's connectivity. A
reachable public webpage does not prove authentication. Use approved host setup
and the engine's admission/supervision checks; do not invent a required application
investigation, widen worker grants, or raise budgets for a known connection failure.

## Host runner setup and use

`./aos run ...` always files a durable request; it never falls back to launching in
the lead's session. The same open request is reused. `./aos run --status REQUEST`
reports what happened; `./aos runner status` distinguishes missing configuration,
a job that is not loaded, unknown/denied inspection, a mismatch and a ready job.
A loaded job may be idle between requests. Loaded status certifies neither repository
access nor credentials. The command reports it as `loaded`, not workload readiness.

For repository access, use `./aos runner check --project PROJECT --wait 15`. The
request goes through the actual runner and records its execution context, interpreter,
Git error, Python directory access and a sample read of a tracked, non-private file.
It sends no source to a provider and runs no worker. `runner status --project PROJECT`
shows the last result and its timestamp; changed configuration or a check outside
launchd is marked unverified. This is a sampled read check, not proof of all future
reads, writes, provider access or authentication. Every real stage still goes through
normal admission.

A Git refusal preserves the underlying error. A missing executable, wrong root,
permission denial and timeout are distinct failures. A session check cannot prove
background access. On macOS, Documents access can differ by process, but a generic
Git failure alone does not establish a privacy denial. If checks now pass and the
case is active with no claim, the lead may retry the same authorized work once through
the runner. An admission refusal has no parked decision to resolve. A repeated failure
needs investigation of its retained evidence, not another blind retry.

When the OS actually denies access, use its authorized permission controls; do not
move or remap a valid checkout without Ben's direction. `--here` retains the calling
session's restrictions and can restore the original provider-network failure. Do not
recommend it merely because Git succeeds in the session.

`./aos runner install` explicitly installs **and loads** the current checkout's
login job, then verifies readiness. It may execute already queued requests; inspect
those with `runner status` before setup. Use the host approval mechanism if setup
requires it. Installation is a host permission boundary, not a design decision for
Ben to explain. If approval is refused, preserve the request and report the exact
blocked setup action; do not route around the refusal.

Where a login job is unavailable, an operator may explicitly authorize
`./aos run ... --here` in an execution terminal. That is never an automatic fallback
from a sandbox or a denied host-runner setup. It keeps the same worker grants,
case agreement, admission checks and supervision.
