# Operating a standard board

For a VIEW-based board, use this alongside the generic lead skill. It joins existing
operations; it introduces no new authority or state store. Resolve paths/commands
against the verified canonical Agent OS backend. Read its `kit/standards/board-standard.md`,
`kit/templates/board-view/README.md` and, for publication,
`kit/runbooks/spaces-board-publisher.md`. The board README and area LEAD_GUIDE add
specialist context. Historical BOARD_initialize files are useful history, not current
routing instructions. Conducted stages keep their granted inputs and reserved outputs;
the interactive commands below are not permission to use a shell in a conducted pass.

Use [shared text responses](../../_shared/text-response-standard.md) for conversation
updates. Spaces on the tested phone is a reading surface; replies go through the
actual connected Front Door, Dot or lead conversation. Resolve mobile board/ticket
links from admitted existing bindings, keep source freshness visible, and do not
promise a Page chat or Finder action merely because a Page/path exists.

## Identity, pickup and context

The board's owner in board.yaml and AREA.yaml is the semantic lead. LEAD.yaml configures
its role. A Codex/Claude conversation is an operating session; a Spaces publisher is a
separate configured host. Switching runtime does not change board or lead identity.
Separate configured lead variants stay separate. Broad context is allowed; it does not
confer ownership of another board or permission to publish its data.

On operational activation follow the shared lead-registration protocol. Recover OPEN
pointers, current work and existing request handlers before taking work. Status-only
reads do not register a session, claim a request, rewrite notes, or refresh Pages.
Actual request pickup/answer/decline uses the registered session UUID, not just the
logical lead ID, so two runtime seatings do not appear to be one handler:

```text
./aos request take <request-id> --project <project> --by <lead-id> --session <session-uuid>
./aos request answer <request-id> --project <project> --by <lead-id> --session <session-uuid> --outcome <outcome> --pointer <evidence-path>
./aos request decline <request-id> --project <project> --by <lead-id> --session <session-uuid> --reason <reason>
```

These are independent operations, not a startup sequence. Linked requests additionally
use their admitted coordination/pass identity and existing handover; a missing handler
heartbeat never authorizes stealing work. Unlinked work retains the existing OPEN
single-handler convention. Use supported coordination, not a new board-wide lock.

Read proportionally: status needs an overview plus relevant active items; changing one
item starts with its binding, source and current authority; reorder needs the full queue.
Expand when dependencies matter. The conducted `lead_files` loader still supplies broad
configured context; selective reading is not a claim that its payload is smaller.

## Ordinary conversation to existing operations

Run from the canonical backend; replace angle-bracket examples with resolved values.
Ben need not type these commands or special report syntax.

| Request | Existing operation and meaning |
|---|---|
| Where are we? | `./aos status --project <project>` for engine activity; `.venv/bin/python -m tools.spaces.records inspect --view <VIEW-path>` for board records; reconcile before summarizing stage, progress, evidence, blocker and whose move. Inspection is local, not a cloud payload. |
| What is next / give me X's prompt? | `.venv/bin/python -m tools.spaces.cli next --view <VIEW-path>`; add `--work-id <id>` for Continue/Verify/Reconcile or a specific item. Explain the recommendation using current queue/dependencies/activity. A missing worker map does not invent a route. |
| I started / progressed / finished / add this note | `tools.spaces.checkpoint.update` below for manual work. Native case facts retain their own engine writer. Record the report before waiting for verification; only evidence-qualified completion becomes Done. |
| Reprioritize | Existing `reorder` action through `./aos lead apply` under Ben's actual instruction. Read and submit the complete current queue with other boards' entries/pins. Omission refusal means reread/merge, not request another approval. Move/archive is a separate operation. |
| Add this work | Use the complete intake recipe below; there is no single board-aware intake command today. |
| Update the local board | `.venv/bin/python -m tools.spaces.records render-board --view <VIEW-path> --write`; saves BOARD.md atomically after a successful capture using manual/native authority; do not use the unrelated legacy project-board renderer. |
| Refresh Spaces / request from Refresh board… | `tools.spaces.refresh_run status`, then `prepare` or `advance` with `--view <VIEW-path>` per `kit/runbooks/spaces-refresh-runs.md`. Resume pending work; execute released connector calls and confirm each saved destination. A draft, opened chat or CLI preparation is not publication. |

For manual progress read the selected checkpoint's bytes and call:

```python
from pathlib import Path
from tools.spaces.checkpoint import update
result = update(
    root=Path(backend_root), view_relative=view_path, work_id=work_id,
    base=checkpoint_bytes_read, note=ordinary_report, actor=semantic_lead_id,
    session_note=session_or_model_note, changes=changed_fields,
)
```

`changes={}` records an ordinary note. Preserve historical dates for historical reports;
current progress changes advance activity through the writer. Identity is resolved from
VIEW, not supplied from a guessed ticket title. Stale conflicting facts remain attributed
prose for reconciliation; current evidence survives. Missing optional evidence is a warning,
not a reason to lose a note. Reported completion stays Verify until the declared deliverable
and required acceptance are checked. A design completion is not an implemented patch.

For an explicit `current_case`, use current case status and its supported transition or
request path. Do not change CASE.json or override its lifecycle from a manual checkpoint.

## Adding work without another intake engine

This is a recoverable multi-file recipe, not an atomic transaction. On retry inspect what
already exists by `(project, work_id)` and source; complete missing steps without resetting
progress or creating another ID. Before adding, check existing board items, source aliases,
queue tickets, native cases and relevant active work. Reuse existing work where it matches.

1. Keep or create the actual specification at its appropriate project/repository location.
   A pointer is for an existing external specification; a new ticket may itself be the
   specification. Never fabricate an external source for a genuinely new item.
2. Write the scoped ticket/pointer: `work_id` (default filename stem), `area`, `board`,
   title, and a portable `{repository, path}` or `{project, path}` source when it is a
   pointer. Use `tracking: manual-checkpoint` for this manual route. The original source
   stays the specification. `new-ticket` accepts a staged `lead/tickets/<name>.md` and
   files it in backlog/inbox; `move` routes it to the registered queue.
3. Use lead actions under the original user instruction, not an extra permission ritual:

```yaml
schema: aos2-lead-actions-v1
actions:
  - {id: 1, action: new-ticket, from: lead/tickets/example.md, reason: Ben requested this work}
  - {id: 2, action: move, ticket: backlog/inbox/example.md, to: backlog/monitoring/queue, reason: Owning area queue}
```

   Save as `<scratch>/lead/ACTIONS.yaml` and the ticket under `<scratch>/lead/tickets/`.
   Apply with `./aos lead apply --project <project> --lead <lead-id> --dir <scratch> --instruction <Ben-words>`.
   Inspect each action result; resume from actual state after partial results. Then apply
   `reorder` using all current entries plus this filename. Default new work to `later`;
   an explicit ready/admission request still checks current activity and authority.
4. Merge one owned VIEW item binding (`work_id`, project-relative `ticket: backlog/<area>/queue/<filename>.md`, board-relative
   `checkpoint: work/<id>.md`, `current_case: null`, `membership: owned`). Preserve all
   unrelated entries. Create the manual checkpoint with the writer above and `base=None`
   only if genuinely absent, `status: planned`, plus the actual initial report. Declare
   its completion unit and acceptance requirement from the ticket; leave unknown when
   not established. This never marks implementation complete or starts a worker.
5. Run records `check`, CLI `check`, and `render-board`. Reconcile partial intake before
   recommending a start. Refresh once for the completed batch. A new engine intake path
   is not needed; a later helper may automate this recipe without changing its authority.

## Continuity files and decisions

Use `./aos lead log` for idempotent meaningful checkpoints. LOG carries attributed user
instructions and conversational decisions; promote enduring scoped preferences to
STANDING using `./aos lead note`. OPEN holds pointers, next action and follow-up owner,
not a copy of the queue. REVIEWS is an optional evidence index, not approval authority.
DECISIONS is written by trusted applied-action code, including interactive `lead apply`
for a `runs_work: no` lead. Read it when present; never hand-edit or require it populated.

Notes may be absent until needed. To replace a note, first read its digest with
`./aos lead note --lead <lead-id> --file OPEN.md`; use `--from <file> --expect <digest>`.
For an absent note pass `--expect absent` (the writer checks absence). If it changed, reread and
merge; do not abandon the user's instruction. Native case approvals remain in their
existing records; a LOG entry does not bypass engine acceptance or grant execution rights.

## Refresh cadence and recovery

For manual updates coming through a connected conversation, the optional
[Spaces response pilot](../../../runbooks/spaces-conversation-response.md) wraps the
existing checkpoint writer with a source-version check and an atomic retry receipt.
Use it only for a verified instruction, preserving authority across conversations;
native case decisions and acceptance retain their existing writers.

Refresh on an explicit request, or once at the end of a completed batch of public board
changes before handing back to Ben. Do not refresh for a status question or private note.
A deliberate session close can flush pending changes; it is not the only trigger. Record
changes immediately, then batch the more expensive publication. Conducted/headless/Claude
sessions without Page tools leave publication to a connected session on the designated
publisher host. A different model does not imply different publication authority.

A newly recorded or materially changed interactive lead check-in is a public board
change for this purpose: the renderer projects its allowlisted contact fields into
the session selector and copy button. After confirming the check-in in LOG.md, batch
one board refresh before handing back, including on activation with no ticket changes.
Use the existing publication grants and designated publisher; do not claim publication
from another computer or create a new destination. If tools, policy, publisher access
or synchronized records are unavailable, use the pending-refresh checkpoint and OPEN
pointer below and report `session registered; board refresh pending` with the reason.
A rejected or uncertain publication stops that exchange; do not bypass it or replay
an unconfirmed write. A status-only read creates neither a check-in nor a refresh.

Verify that the confirmed desktop snapshot contains this session's ID and latest
check-in fields before saying the session button is updated. Registration, CLI
preparation and a mobile-only confirmation are insufficient. Home retains an older
board snapshot until its own refresh; refresh Home only when included in the request.

The board's `refresh_chat` is a deliberately selected contact for this semantic lead,
not whichever check-in is newest. Verify the configured thread/host through app tools
when setting up or handing over the route; preserve it on ordinary refreshes. A button
request names the owning lead and VIEW. Resolve that current configuration before
publication, keep existing handlers and execution mode, and report readback separately
from receiving the request. Missing contact information leaves the copy-request route
usable; do not block progress records or invent a chat address.

When refresh cannot finish, append one LOG checkpoint: observed time, VIEW, affected work
IDs/public facts, pending or failed destinations, reason, and who should resume. Keep one
OPEN pointer for that pending refresh; reconcile/update it rather than making a task per
note. Inspect `.local/spaces/<view-id>/paired-receipt.json` (or `receipt.json` for desktop
only) for each destination's last confirmation and latest attempt. These are publisher-
written diagnostics; missing receipts mean unknown, not a blocked note or proof of failure.
`check` validates local inputs; it does not establish cloud freshness. The next publisher
reads current sources and Pages and prepares a fresh capture, never blindly replays stale
HTML. Clear the pending follow-up only for destinations actually confirmed, retaining any
remaining failures. An unconfirmed ticket Page uses inline overview detail per the runbook.

Publish only the session reader's allowlisted fields, never raw lead logs or notes.
Desktop, mobile and details
have independent readbacks; one success cannot certify them all. Spaces does not synchronize
separate clones. Use existing publisher checkpoint/transfer/claim when changing computers.

## Capability and coordinator boundaries

`runs_work: no` is a complete standard lead: manage, reconcile and hand off. Empty worker
maps are valid; name a missing route only when an action needs it. `on-request` and `yes`
use existing agent maps, agreements and run requests; creating the board enables neither.
Dot discovers the durable lead/board directory and uses existing requests and records.
A session registration is not live presence or a wake mechanism. Preserve actual session
IDs, existing handler ownership, and the distinction between queued, running and reported.

## Explicit start requests from Spaces or Dot

For one owned board item, `tools.spaces.start_request` and
[the start-request runbook](../../../runbooks/spaces-start-requests.md) retain the original
instruction, source revision, intended computer and work kind in the existing request
store. This is a durable handoff, not a worker queue or new grant. Read `context.start`
in the request, reuse its existing handler/receipt, and preserve `runs_work` and the worker
map. A handoff-only lead remains handoff-only. Before any separately authorized execution,
reconcile the original instruction, current target/version, handler and intended host;
a receipt alone neither verifies host access nor proves that work started.


For an already captured start, the runbook's `tools.spaces.start_execution` procedure
inspects and explicitly admits eligible Ready work on its intended computer. The objective retains OS identity when available so later
network hostname changes do not redirect execution.
Reconcile the current source/version under the original instruction, retain the actual
handler, and keep a handoff-only lead unchanged. The existing runner receipt distinguishes
waiting, running and terminal results. An admitted start may be answered with its queued
receipt without stopping execution; the answer is not completion. Scoped pause fences
further claims, including for an answered start. Exact retries recover historical receipts without starting replacement
work; source/handler/policy changes are checked again at the actual claim boundary.


For a verified pause of an existing board start, use `tools.spaces.pause_request` through
that runbook. Capture preserves the relay and original instruction; application fences new
admission on the intended computer. It does not kill the current stage, transfer handlers
or publish. Reuse the canonical pause receipt across conversations; historical application
must not re-pause newer direction. Reconcile the pause request separately from actual run
outcomes. Resume and steering remain separate workflow-specific operations.

For a start captured but not admitted, follow the runbook's **Pending starts** procedure:
the owning lead closes the original request with `request decline`, retaining the verified
pause instruction and source in its reason. If the reason would exceed 4,000 characters,
retain the full instruction and source in an attributed request and reference its id as
the runbook describes; never truncate them. Verify the closed receipt and recheck for
raced admission; if an objective exists, apply the scoped pause too. Never leave an open
start with only a hold note or admit it just to pause it. Preserve the actual handler;
if unavailable, report the hold as pending. Later continuation reuses recorded authorization
with a verified resume instruction; use a fresh start only if no work was admitted,
otherwise reconcile the existing case/run. Never reopen the closed request.


For unchanged resume of an admitted start, use `tools.spaces.resume_request` from the
same runbook. Bind the current pause, preserve original scope/exclusions and use the
current coordinator session on the intended computer. Reuse waiting work; explicit
continuations retain their own action/run receipts. Read application and delivery outcomes
separately and retry the same request after lost results. Newer pauses or steering fence
unfinished delivery. Parked decisions and patch acceptance remain separate; no resume
operation answers them or silently restarts interrupted/uncertain work.

For revised direction to already admitted selected work, use `tools.spaces.steer_request`
from the same runbook. Preserve the exact human instruction, original source, actual relay
and all existing exclusions; choose a current/earlier restart stage explicitly. Capture is
inert. Apply saves a new delegation before reconciling delivery, so old workers can finish
but cannot claim another stage. Let stale queued work settle through its ordinary runner
receipt and retry the same request. Keep the existing case and frozen attempt history;
source-change decisions, completion, patch acceptance and rework limits retain their own
workflows. An unchanged resume can finish steering delivery interrupted by a pause.
