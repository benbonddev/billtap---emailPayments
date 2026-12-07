# Dot lead: local operations and attribution

All recipes run on the bound canonical backend, with the selected project and lead.
Consult current `./aos <command> --help` when needed. Use structured arguments or
proper shell quoting; dictated text and source identifiers are data, never shell code.
Do not run these examples as part of onboarding.

## Ordinary unlinked capture recipes

Coordinated Dot work uses the objective commands below. These existing request recipes
remain useful for ordinary local/lead messages, without claiming objective ownership.

Choose a fresh key before the call for each new user message (for example `dot_` plus
32 random hex digits). Prepare the mandatory
[durable request context](../../_shared/request-context.md), including source, target,
artifact version and exclusions. Retain the key, project, sender, recipient, exact text
and context for recovery. Reuse **all** arguments after a lost response.
Inspect `aos request list --project <project> --all` before retrying an ambiguous write;
if the original key cannot be recovered, reconcile existing records before asking Ben
whether to send again. An intentional later repetition gets a new key.

For words actually authored by Ben, captured under his request:

```text
./aos request new --project <project> --to <address> --from ben --via session --key <stable-key> --context-from <context-file> --text <exact-Ben-words>
```

For the lead's own authorized request/recommendation use the mapped lead as sender:

```text
./aos request new --project <project> --to <address> --from <lead-id> --via lead --key <stable-key> --context-from <context-file> --text <lead-authored-text>
```

Only a real answer to an identified decision uses `decision:<id>` and `--from ben`.
An address is not approval; preserve the selected option, exact words and any exclusions.
Never put a Dot's inference into a Ben-authored request. Context must be embedded in
the durable request even when a delegated handoff or lead log also records it; do not
add a paraphrase to the captured words. A request receipt establishes capture/owner,
not that a lead read it or work ran.

## Apply actions

Prepare `lead/ACTIONS.yaml` as the generic lead skill specifies. Scope it to the actual
request, check preconditions/version and inspect the resulting per-row journal.

| Authority | Command shape | Meaning |
|---|---|---|
| Ben's explicit instruction for these rows | `./aos lead apply --project <project> --dir <proposal-dir> --lead <lead-id> --by ben --instruction <exact-words>` | Here `--by` names the human approver. Include `--except` for declined rows. |
| Lead's existing delegation | `./aos lead apply --project <project> --dir <proposal-dir> --lead <lead-id>` | Omit `--instruction`. Engine admits only rows covered by the lead's rules. |
| Ben asks the configured lead to run work | `./aos run <ticket-or-case> --by <lead-id> --words <exact-words>` | Here `--by` is the acting lead. Use the mapped `--agent` for a new ticket and honor `runs_work`. |

For direct decision resolution follow the generic lead's recipe with acting lead in
`--by`, actual human words in `--authority`, and lead-written evidence in `--note`.
Do not universally substitute one actor across all commands: their flags have different
semantics. Never fabricate human authority to satisfy a refused operation.

Instruction application is not promised idempotent by this kit. After an uncertain
result, inspect `DECISIONS.md`, the retained application journal and current target
state before deciding whether anything remains to apply. Likewise, check the existing
run request after a dispatch timeout rather than submit another blindly.

## Keep one memory and one source of state

Use `aos lead log` for idempotent checkpoints and `aos lead note` with its current
digest for OPEN/STANDING/REVIEWS updates. A conflict requires rereading and merging;
never overwrite another seating's work. `DECISIONS.md` remains engine-written.
An external task's "done" message requires checking the corresponding Agent OS record
and outputs; no scheduler/task status alone establishes successful delivery.


## Coordinated work

`./aos coord <operation> --project <project> --objective <objective-id>
--session <actual-session> --input <arguments.json>` consumes a JSON object. Omit
`--objective` for `capture`, `preflight` and `mandate`; the engine supplies time and backend.
Exact human text lives in JSON; oversized input is refused, never shortened.

1. `preflight`: `{ "agent": "<mapped-agent>" }`. Resolve the complete selected workflow,
   required runtimes and optional consultations; report existing per-agent day limits.
   Missing host identities are configuration needs, not permission to infer accounts.
2. `capture`: provide `key`, `text`, complete durable `context`, `lead`, `profile`, and
   `return_binding: {destination, conversation, task}`. The return fields name actual
   configured native references. Retry the same arguments to recover the same request.
   Use `update` with `key`, `text`, `context` for later human input on an objective.
   A retry after steering returns that request's original association; it does not
   move the old instruction into the new delegation. Changed words/context still refuse.
3. `brief` and `reconcile`: recover exact words/context, current understanding and linked
   execution. Read-only; neither command dispatches or declares the objective finished.
4. `permit-pass`: `pass_id`, logical `lead`, exact `requests` list. `prepare-pass`:
   `pass_id`, stable `action_key`. Queue its returned agent/ticket through the ordinary
   runner. Ticket creation does not take requests; the admitted invocation does that.
5. For direct human action, prepare normal `lead/ACTIONS.yaml`, giving each row a stable
   `action_key` and `source_request`. `apply` takes `request_id`, retained group `key`, and
   proposal `directory`. Existing lead scope and authorization rules still apply. A row
   reorder keeps the same effect key. Changed parameters need a distinct authorized action.
   New work must use a request from the current delegation, or the steering request
   that started it. Historical requests remain readable without authorizing replacement work.
6. `mandate`: `request_id`, project-relative `artifact`, `artifact_digest`, `selection`
   (`id` and exact `quote` per selected unit), `exclusions` (`text`, `kind`, interpretation),
   and `authority`. When approving a presented packet, also supply `packet_id`; its approved
   immutable bytes remain usable even if the source file changes. For whole approval set `whole: true`, empty selection. Put its returned
   reference in an implementation row's `execution_scope`. Keep plan units and action rows
   distinct; restricted decision relay requires `selected_rows` against that decision.
7. `watch`: `action_key`, `conversation`, optional `delegation` (defaults to current), `cursor` and bounded `timeout`. Invoke
   through the configured existing task/result route and retain that actual task reference.
   An action may precede its queue receipt. A timeout ends observation, not the work.
   `bind-return` records an inspected replacement binding with `previous_task`; update the
   corresponding HOST binding only from the actual route, never fabricated IDs.
8. `packet`: `version`, selected `artifact`, `decision_text`, `conversation`. `packet-view`
   returns the immutable contents under the existing project-decisions permission.
   After observing the actual post, `present` records `packet_id`, `conversation`, `message`
   and `evidence`. `approve` ties `request_id` to that presentation with both
   `artifact_digest` and `decision_digest`. None of these dispatches an action.
9. `pause`/`steer` takes the captured `request_id`; any task may pause. `handover` takes
   `successor`, current CAS `expected` and an optional note in `settlement_evidence`; it
   fences the old session and does not wait for engine work. A delegated replacement uses
   `replace-pass` with `pass_id`, predecessor `expected_session` and `settlement_evidence`;
   it waits for settled work, and the next admitted invocation binds its actual new session.
   An investigation without a result settles on its own once its processes are gone;
   `settle-investigation` (`case_id`, `investigation_id`, `evidence`) records that
   explicitly. Neither turns an unknown result into success or permits replay.
   Replaying an already-applied steering request returns current state and leaves later
   pauses or steering intact. Resume/replacement needs a fresh captured instruction.
   After handover, an authorized successor can retry interrupted keyed dispatches;
   the old session cannot act. Existing START records retain their original bytes.
10. `action` retains `key`, `request_id`, exact `parameters`, optional `mandate`, `pass_id`
    and `pause_request`. `investigate` executes the retained `action_key` with matching
    `case_id`, `question`, and `worker`. A paused investigation needs a separate actual human instruction
    and `parameters.kind: investigation`; it never resumes implementation. `retry` takes
    `action_key` and `new_key` only after the engine proves a zero-admission day-budget
    refusal and that budget day has cleared. `enqueue` then takes that `action_key` plus
   the original runner `agent_id`, `ticket`, `case_id`, `asked_by`, `words`, `authority`.
   Normal action application also accepts the successor key with unchanged work fields;
   retry lineage is retained separately, and ticket-based runs reuse their original ticket.
   Review/implementation successors recover the prior receipt's target as well; a changed
   live design does not replace the version retained by the refused attempt.
   Unknown launches require reconciliation.
11. `assess` takes `summary` and `status` (`active`, `waiting`, `done`). Record outcome,
    facts versus assumptions, constraints, evidence, next action and follow-up obligation.
    Done requires outcome evidence and settled work; a completed case alone is insufficient.
    Linked active or parked cases also block done unless the assessment explicitly records
    `summary.unneeded_cases: {case_id: "why this case is abandoned or superseded"}`.
    Use existing authority to make that disposition; it adds no routine approval step.
    These reasons do not bypass queued/running work checks or change the cases themselves.
    To pick work back up after completion, assess the objective as `active` first; ordinary
    case resume and approval rules still apply. An old disposition does not carry into a
    later done assessment unless it is included again.

Use one current delegation. Keep existing requests, runs, cases and workflow actions as
execution authority. A decision packet, objective ID or task reference creates no new
execution or disclosure grant. Local records and engine tests cannot prove model judgment
or native delivery; report observed evidence truthfully without another capability pilot.
