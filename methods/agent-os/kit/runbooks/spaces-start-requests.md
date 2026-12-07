# Capture a board start instruction

Use this for Ben's explicit instruction to start a particular board item on an intended
computer. It files a handoff to the owning lead in the existing Agent OS request store.
It does not queue a worker or establish that a computer is available. A status question,
Page visit or copied prompt by itself does not authorize filing a start request.

Resolve the canonical backend through the connected computer's configuration. Retain
Ben's actual instruction and its source, including a verified instruction from another
conversation. Check whether it was revoked, already fulfilled or has an open request;
reuse that request instead of creating another. Do not require Ben to repeat a valid
instruction. Without tools, provide the scoped handoff and say recording is pending.

## Inspect and record

From the backend, replace the following placeholders with resolved scope:

```text
.venv/bin/python -m tools.spaces.start_request inspect \
  --view projects/<project>/areas/<area>/boards/<board>/VIEW.yaml \
  --work-id <work-id> --target-host <intended-computer> --work-kind <kind>
```

Inspection is read-only. It returns `context` and advisory capability information.
Resolve the intended computer with Ben's existing host notes/connection; never assume
a publisher alias is an execution host. A remote/offline target may be retained, but
availability remains untested. If the linked specification or its local repository
binding is unavailable, inspection retains the portable reference with `digest: null`
and `revision_status: unavailable`. Capture can proceed as a handoff; the receipt repeats
the advisory. Before execution, the intended computer must read and verify the source
and version against the original instruction. Invalid references and escaping paths
remain errors. Source availability changes do not rewrite the original observation or
require repeated approval; differing known revisions still require reconciliation.
Preserve the inspected context in this transport JSON:

```json
{
  "schema": "aos-spaces-start-request-v1",
  "request_id": "<one canonical UUID retained for retries>",
  "context": "<replace with the full context object from inspect>",
  "sender": "<actual registered relaying agent or semantic lead>",
  "source": "<conversation/message or existing verified instruction reference>",
  "instruction": "<Ben's exact instruction for this work and intended computer>",
  "exclusions": ["<any exclusions in the instruction>"]
}
```

The displayed placeholders are not executable JSON values. Use an empty exclusions
list when Ben gave none. Do not label a relaying agent as `ben` or treat the JSON as
proof of consent. Save the actual completed JSON in a local working location, then:

```text
.venv/bin/python -m tools.spaces.start_request record --request <saved-start.json>
.venv/bin/python -m tools.spaces.start_request receipt --request <saved-start.json>
```

The commands are alternatives: record once; use receipt to recover and observe the saved
result. Keep the same input/UUID for retries, even after a lost result or conversation
change. If a new capture detects target changes, inspect and reconcile them under the
original instruction; do not silently replace that instruction with different work.
If the transport file is lost, the canonical request still contains `context.start`,
source, instruction and exclusions; inspect the existing request before filing anything.

## Lead handling and honest outcomes

The owning lead uses its existing registered session and take/answer/decline commands.
The start context is retained in the canonical request and the existing lead pass ticket.
Preserve any current handler; a new Page conversation does not take over another session.

- `start request recorded` means a durable instruction exists. It does not mean queued
  or running. Keep request handling state separate from an actual runner receipt.
- `runs_work: no` means prepare a handoff. Do not change it, fill in a worker map or enable
  an agent because a start request arrived. Missing routes and non-ready/existing work
  need reconciliation, not duplicate starts.
- Before later execution, verify the retained instruction, current work/source, owning
  lead and handler, explicit intended computer, worker map and execution policy. Reuse
  the existing action and run receipts. Do not switch computers to make an action succeed.
- The guarded admission procedure below is a separate explicit operation. Capture or
  a copied prompt never queues a worker. Existing independently authorized operations
  retain their own procedures.
- Home publication is separate. A normal authorized Home refresh reads ordinary request
  rows, including this one. The question-specific `prepare --lead-request` transport is
  not a start-request publisher. No Page update or lead registration happens on inspect.

Receipt `--output` is optional and separate from recording success. Keep it separate
from the original transport and canonical request. If output fails, recover the successful
request with `receipt`; do not invent a new UUID or repeat an execution operation.


## Admit and follow eligible work on its intended computer

Use the canonical request id from capture. On the intended computer, inspect:

```text
.venv/bin/python -m tools.spaces.start_execution inspect --project <project> --request-id <req_id>
```

This requires the named computer (current hostname or its configured macOS LocalHostName), a Ready owned item, readable
current source, an execution-capable lead and mapped work agent. Existing native work
uses its owning continuation instead. Implementation, remediation and requirements-audit stages must declare
`EXECUTION-SCOPE.md`, so workers receive the instruction and exclusions. A read-only
verdict stage whose only inputs are `implementation/PATCH-FILES.md` and
`implementation/PATCH.diff` keeps that blind review boundary. Do not change
lead policy or a workflow merely to make a start succeed; reconcile through its owner.

Admission retains the OS computer identity when available, independently of publication
aliases. Later network hostname changes do not redirect or revoke that objective. Old
objectives must still prove the original named host before acquiring this identity;
unknown historical DNS aliases require reconciliation, never an automatic host fallback.

Save the returned JSON locally. Fill `session` with the actual existing lead session and
`verification` with how you checked the original instruction/source, current version,
intended host, exclusions and absence of revocation or prior fulfillment. Preserve all
other fields. This records reconciliation, not a new human approval. Missing source at
capture is allowed; source/version verification here is required before execution.

```text
.venv/bin/python -m tools.spaces.start_execution admit --request <admission.json>
.venv/bin/python -m tools.spaces.start_execution receipt --project <project> --request-id <req_id>
```

`admit` attaches the existing request to one coordination action and queues the existing
host runner. Do not describe `waiting` as running or complete. If no runner is operating,
the queue remains waiting; its normal authorized host-runner procedure is unchanged.
`receipt` reads the actual queue/run results and never launches or publishes anything.
After admission the original request may be answered with the queued receipt without
stopping later claims. An answer is not proof of execution or completion. Decline fences
a still-open start; use scoped pause for admitted work, including an answered start. The runner's returned result request is separate from the original instruction.

Retry identical admission after a lost response. It returns historical results even if
current work changed. A partial objective attachment or enqueue is repaired under the
same identity. Do not change packet parameters to reuse a retained action or invent a
new request for a refused/interrupted case: inspect the retained run and have its lead
reconcile the existing case/action first. Moving an established handler uses existing
coordination handover/take operations; another Page session does not implicitly take it.

No external notification, Page refresh, worker enabling or schedule is implied. The
live journey is a separate stage using explicitly selected, eligible real work.

The runner carries the queued coordination identity through every claim. A missing or
mismatched case association refuses that claim; it cannot silently become uncoordinated
work. Existing recorded retry lineage remains supported.


## Pause new admission for a captured start

### Pending starts

If the start is captured but has no admitted objective, do not admit it just to pause it
and do not leave the executable request open with only a note. The owning lead, using
the actual handling session if already claimed, closes the original start through the
existing request operation:

```text
.venv/bin/python -m tools.aos.cli request decline <start_req_id> --project <project> --by <owning-lead> --session <actual-session> --reason "Admission withheld: <exact verified pause instruction>; source: <original conversation/message>"
.venv/bin/python -m tools.spaces.start_execution receipt --project <project> --request-id <start_req_id>
.venv/bin/python -m tools.spaces.pause_request inspect --project <project> --start-request <start_req_id>
```

The decline reason is limited to 4,000 characters. If the full instruction plus source
does not fit, never truncate it. First retain it with the existing attributed request
writer, then use its canonical request id in a short decline reason:

```text
.venv/bin/python -m tools.aos.cli request new --project <project> --to lead:<owning-lead> --from <actual-relay> --via session --key <stable-pause-key> --text "<exact pause instruction>" --context-from <pause-context.yaml>
.venv/bin/python -m tools.aos.cli request decline <start_req_id> --project <project> --by <owning-lead> --session <actual-session> --reason "Admission withheld by verified pause request <pause_req_id>; original start <start_req_id>."
```

`pause-context.yaml` uses `schema: aos-request-context-v1`, the same `key`,
`origin: spaces:pending-start`, the original message reference in `source`,
`target: {kind: board-start, id: <start_req_id>, artifact: null, version: null}`, and
`exclusions: []` (or the instruction's actual exclusions). This retains up to 4,000
instruction characters and 1,000 source characters independently. Reuse the key after
a lost result; recording this request alone does not withhold admission. After confirming
the original start is closed, its lead may answer the pause request with the result and
a pointer to the closed start, using normal handler rules.

Verify the canonical request is `declined` with the retained reason (use `request list
--all --project <project>` after a lost response). A closed start cannot be admitted,
including with an older prepared admission packet. Preserve its instruction, attribution,
exclusions and any existing handler; no new hold state or worker launch is needed.
Report **pending start withheld**, not “running work paused.” `declined` here withdraws
this admission request; it does not reject the work or discard its original authorization.

Admission may have raced the close, or partially created an objective. If the recheck
finds an objective, follow the scoped pause procedure below under the same verified
pause instruction; do not infer that closing the request stopped a claimed worker.
If the close is refused because another session holds the request, route it to that
handler and report the hold as pending until confirmed. Without connected tools, provide
this handoff and report that admission has not yet been fenced.

A later verified resume may reuse the original authorization and references in a fresh
start request after scope/source reconciliation if no work was admitted. If admission
raced, reconcile its existing case/run through the continuation workflow instead of
starting replacement work. Do not reopen the closed request or
recapture work merely because a Page was visited; retain the later resume instruction
as the reason to continue. Do not ask Ben to repeat instructions already on record.

### Admitted starts

Read the original start receipt, then inspect its objective:

```text
.venv/bin/python -m tools.spaces.pause_request inspect --project <project> --start-request <req_id>
```

Retain the returned `context` in a JSON packet with schema
`aos-spaces-pause-request-v1`, a stable UUID `request_id`, actual registered `sender`,
original instruction `source`, exact `instruction`, and `exclusions` list. The sender
is the relaying agent, never an impersonation of Ben. A question or Page visit does not
supply a pause instruction. Reuse verified authorization from another conversation.

```text
.venv/bin/python -m tools.spaces.pause_request record --request <pause.json>
.venv/bin/python -m tools.spaces.pause_request apply --project <project> --request-id <pause_req_id> --session <actual-session> --verification "<how the scoped human instruction was verified>"
.venv/bin/python -m tools.spaces.pause_request receipt --project <project> --request-id <pause_req_id>
```

Record creates an attributed request; apply fences new admission on the literal intended
computer. Without that connection, retain the recorded request and report application
pending. Missing or changed source/VIEW files do not prevent pausing an existing start.
Another conversation can apply the verified instruction without taking over the current
handler. Apply does not answer the request on behalf of its owner; the lead reconciles it
through its normal request procedure.

An applied pause is not a process stop. A claimed worker may finish; the next claim is
refused. Keep runner outcomes, request state and pause application separate. Read the
same receipt after a lost response; retries do not undo newer direction. An unapplied
request for an older delegation needs fresh scope reconciliation, not repeated approval.
No pause command resumes, accepts, publishes, transfers ownership or launches replacement
work. Unchanged resume is described below; steering is described below. Live acceptance is deferred
until implementation is complete.


## Resume unchanged work

For a verified instruction to resume an admitted, paused board start:

```text
.venv/bin/python -m tools.spaces.resume_request inspect --project <project> --start-request <start_req_id>
```

Retain its `context` in a packet with schema `aos-spaces-resume-request-v1`, a stable
UUID `request_id`, actual registered `sender`, original message `source`, exact
`instruction`, and `exclusions: []`. Original start exclusions stay in effect; changed
restrictions or objectives require steering. Capture records the instruction only:

```text
.venv/bin/python -m tools.spaces.resume_request record --request <resume.json>
.venv/bin/python -m tools.spaces.resume_request apply --project <project> --request-id <resume_req_id> --session <current-coordinator-session> --verification "<verified resume instruction and unchanged scope>"
.venv/bin/python -m tools.spaces.resume_request receipt --project <project> --request-id <resume_req_id>
```

Reuse authorization recorded through another conversation. Verify its source rather
than asking Ben to repeat it. Apply on the intended computer using the existing handler;
use the normal explicit handover if that session must change. Wrong host, changed source
revision/worker/owner, a declined original start, or a newer pause require reconciliation.
An answered original start that was already admitted retains its execution authorization;
answering it does not prevent resume. A closed start that never reached admission cannot
be admitted or resumed using that closed request.
Do not reopen a closed pending start: follow Pending starts above for that distinct case.

Read `application.plan.mode`: `reuse` keeps the existing waiting run; `enqueue`
uses its retained continuation target; `no-execution` lifts the objective pause but leaves
a parked or finished case to its own workflow. No action answers a decision, accepts a
patch, publishes Pages, or proves a running process is alive. Replacement execution waits
for settlement and a terminal refusal; engine errors/interruption require normal recovery.

If application succeeds but delivery fails, keep both outcomes and retry the same request.
A saved matching run is recovered first. Missing delivery proceeds only while that resume
remains current and execution guards pass; newer direction wins. Never generate a fresh
request UUID just to bypass a pending receipt. Reconcile the resume request through its
normal lead handler separately from worker results and Page publication.

## Steer selected work

Use a verified revised human instruction for the same selected board work and intended
computer. Preserve its original source even when it came through another conversation.
Do not infer steering from viewing a Page or asking for status.

```text
.venv/bin/python -m tools.spaces.steer_request inspect --project <project> --start-request <start_req_id> --stage <restart-stage>
```

Retain the returned `context` in an `aos-spaces-steer-request-v1` packet with a stable UUID
`request_id`, actual registered `sender`, original message `source`, exact `instruction`,
and `exclusions` containing any additional restrictions. The revised task direction
supersedes the earlier direction; original and intervening exclusions remain in force.
Choose the stage explicitly: first stage before intake, or current/earlier stage for an
active case. Do not skip implementation or requirements review by choosing a later stage.
The lead verifies this choice against the actual instruction and playbook.

```text
.venv/bin/python -m tools.spaces.steer_request record --request <steer.json>
.venv/bin/python -m tools.spaces.steer_request apply --project <project> --request-id <steer_req_id> --session <current-coordinator-session> --verification "<verified revised instruction, source revision and stage>"
.venv/bin/python -m tools.spaces.steer_request receipt --project <project> --request-id <steer_req_id>
```

Capture alone changes no execution. A missing linked checkout may leave its revision
unavailable at capture; application requires verification on the literal target host.
Keep the same work, portable source reference, worker and owner. Host transfer or a
separate work item needs its own handoff, not a rewritten steering packet.

Application atomically saves the attributed direction and new delegation, fencing old
claims immediately. A running stage may finish. Delivery waits for claims, investigations
and superseded queue receipts to settle; let the ordinary host runner record its refusal
of stale queued work, then retry the same steering request. Never delete its receipts.
The same case, attempts, worktree, budgets and exclusions are retained. Restarting work
opens a new round without erasing completed history. Actual ticket changes still need the
existing source-change decision/adoption; steering does not answer it, reopen completed
work, accept patches or bypass rework limits.

Read application and delivery separately. Retry the same UUID after lost results. A
confirmed historical application cannot override newer direction; unfinished delivery
rechecks current authority. If paused during reconciliation, the unchanged-resume command
can lift that pause and finish the retained steering delivery. Frozen old attempt inputs
stay unchanged; new claims receive the original attribution plus the revised instruction.
Request handling, worker outcomes and Page publication remain separate.

Recovery details: after an explicit coordinator handover, the successor may retake the
verified original start through normal request handling even while steering delivery still
retains its old association. Owner, immutable instruction identity and retained predecessor
must match; obsolete sessions stay fenced. Continuing the current stage keeps its round
and occurrence. A backward restart opens a round and reads upstream artifacts under their
original historical paths; outputs of restarted stages must be regenerated. No old review
is counted as new-round clearance. A missing previously confirmed steering receipt must
be recovered before resume can lift the pause or enqueue replacement work.

### Close retained outcomes after steering

The current authorized lead may answer or decline an old-delegation request directly
when its exact scoped pause, resume or steering application is retained, or its finished
runner receipt confirms the reconstructible result text and links returned to this request. Use the ordinary request
answer/decline command with the current coordinator session or assigned current pass.
No retake is needed. Preserve the original request linkage and cite the retained outcome;
application, delivery and worker completion remain separate facts.

This acknowledgement does not authorize execution, retry delivery or alter the objective.
Take, assign, decision handling and new actions still require current authority. An
unapplied control, changed instruction, missing result or unsettled runner return must
be reconciled first. Unscoped pause facts without an original delegation binding, and notifications requiring
non-retained consultation warning text, remain outside this historical exception. Existing owner and explicit session-handover checks
still apply.

For proven historical answer/decline, the current coordinator may acknowledge after
multiple recorded handovers without retaking the request. When no direct replacement
exists, the writer checks the contiguous recorded handover suffix from the retained
handling session to the current coordinator. It preserves the original handling identity;
missing or broken succession cannot authorize closure. Ordinary take/assign and current
pass rules are unchanged.

Transport packets may carry additional outer metadata (for example, a UI hint); adapters consume only their documented fields. Inspected scope and execution bindings remain exact. A receipt read preserves a known historical application even when the request was subsequently changed, returning `request_integrity_error` and suppressing scope labels from the altered request. This read-only disclosure never authorizes another application: apply and delivery retain their original identity checks.
