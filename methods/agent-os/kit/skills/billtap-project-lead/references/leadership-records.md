# Durable board ownership and handoffs

Each new or adopted board has `LEAD.yaml` beside `board.yaml`. Existing boards without
it remain readable but have no recorded lead assignment. Use stable logical computer/
lead names supplied by Ben, not absolute paths, credentials, or inferred hostnames.
Creating a board may leave ownership unassigned; assignment is required before its
subsequent semantic management. These records implement a cooperative single-writer
protocol, not a distributed lock. An offline clone cannot establish current ownership.

Initial record (replace null and state only after a named assignment):

```yaml
schema: aos-board-lead-v1
state: unassigned
owner: null
handoff: null
accepted_revision: null
```

For the first assignment, set `state: active` and `owner: <named-lead>`, leaving the
other fields null. Check the latest accepted coordination branch before assigning.
Publish the assignment before another computer relies on it. A current owner is moved
through the handoff protocol below, never by overwriting its name directly.

## Outgoing lead

1. Fetch and integrate the selected coordination branch; read `LEAD.yaml` and verify
   that its active owner is this lead. Account for all same-board divergence first.
2. Finish or park work, stop board-scoped workers and prevent scheduled jobs on this
   computer from restarting them, then release/reconcile case claims via supported
   commands. If jobs cannot be scoped to this board, resolve that before offering it.
   Read-only schedulers may continue. Record true only after checking these facts.
3. Checkpoint required BillTap source separately and verify its exact commit is
   available to the receiver. Use null only when no source transfer is needed, with
   that reason in `next_action`.
4. Create an immutable `handoffs/<unique-id>.yaml` using the format below. Reference
   all unfinished cases, including parked and blocked work. Give a concrete next
   action and relevant repository-relative evidence paths in `next_action`.
5. Set `LEAD.yaml` to `state: offered`, retain the outgoing owner, set `handoff` to the
   new board-relative path, and leave `accepted_revision: null`. Validate and publish
   the record and the complete related Agent OS transition together under the Git
   grant. The outgoing lead stays paused until acceptance; an unaccepted offer does
   not let either lead resume semantic work.

```yaml
schema: aos-board-handoff-v1
id: monitoring-transfer-001
from: monitoring-laptop
to: monitoring-desktop
coordination_base_revision: <full-Agent-OS-SHA-before-this-checkpoint>
billtap_revision: <full-BillTap-SHA-or-null>
active_cases: []
next_action: <specific-resume-action-and-evidence-paths>
workers_quiesced: true
claims_reconciled: true
```

Do not put the handoff's own commit SHA inside its outgoing record: that creates a
self-reference. `coordination_base_revision` is the checked base before the checkpoint.
The exact offered checkpoint is the Git commit containing the immutable handoff and
`state: offered`. Its SHA may be communicated as a locator, but the committed files
are authority. Select it from the accepted branch's history, never from timestamps.

## Incoming lead

1. Fetch the coordination branch and verify the offered checkpoint is in its accepted
   history. Inspect `LEAD.yaml` and the handoff at that exact commit and at the current
   branch tip; reject a superseded offer, changed handoff, or unrelated ownership.
2. Verify the `to` field names this lead. Fetch and check out the exact BillTap revision
   in an appropriate clean checkout when one is specified. Protect local work.
3. Perform cold start, validate the board and leadership files, and run `os case
   status` for each listed case. Check local runtime readiness before execution:
   workers, credentials and certificates must be initialized on this computer. A
   successful document check is not runtime certification. Stop on pending/invalid
   transitions or an unreconciled claim; do not repair CASE.yaml manually.
4. Set `LEAD.yaml` to `state: active`, owner equal to the handoff's `to`, retaining its
   `handoff` path and setting `accepted_revision` to the exact offered checkpoint SHA.
   Validate, integrate again, and publish this acceptance before semantic work starts.
   Without a Git grant, prepare the acceptance for Ben and remain paused.
5. Resume the recorded next action. Acquire any permitted new local case claim through
   its owning transition. Keep the immutable handoff as evidence. For a later transfer,
   create a new handoff file; never rewrite the earlier one.

Chat-only reports are insufficient for assignments, parking for transfer, offers,
and acceptance. These must be written to the tracked records above. A conflict or
cancelled offer requires explicit reconciliation recorded in a new handoff/note; do
not silently reclaim ownership. No computer should infer permission merely because
it has not yet seen another computer's commit.
