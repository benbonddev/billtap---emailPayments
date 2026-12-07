# Refresh a board in OpenAI Codex Spaces

The [board standard](../standards/board-standard.md) defines the shared maintenance
contract, including native mobile and paired refresh. A VIEW without
`mobile_destination` uses the single interactive destination exchange below. A VIEW
with that alias uses the paired exchange in this runbook. The frozen mobile experiment
is never a publication target. No background scheduler or headless connector is implied.

This runbook is used by a connected Codex session. Ben asks to refresh once; the
session performs the steps. The CLI does not contain account credentials or a
headless Pages client. Do not report Published until exact readback is confirmed.

## Before the first write

Read the bound Page, its guidance, current blocks and each visualization reference.
Read sharing availability and the Page sharing policy. Preserve unrelated blocks.
Resolve `VIEW.destination` through `.local/spaces.yaml`; the view identity/scope,
assigned publisher and exact board-view data-policy grant must agree. Owner-only
publication requires an owner-only current sharing result, not merely a personal
storage label. Do not change sharing as part of refreshing a board.

Run one refresh for this board at a time in the publishing session. The block/hash
and available sequence guards protect replacement against concurrent edits. First
insertion without a provided sequence has no whole-Page optimistic guard; inspect
that the session is the sole publisher and immediately read back for duplicate
slots. This is cooperative single-publisher operation, not active-active sync.

## One complete exchange

The session retains actual tool results and writes short-lived scratch JSON:

```json
{
  "page": {"metadata": {"access": {"can_write": true}}, "content": {"page_id": "page-example", "through_sequence": 7, "blocks": []}},
  "sharing": {"page_id": "page-example", "owner": {"principal_id": "actual-owner-id"}, "shares": [], "inherited_access": {"complete": true, "sources": []}},
  "visualizations": []
}
```

The example illustrates the shape only. Copy real results, never manufacture Page
IDs, hashes, sequence guards, owner IDs or successful readbacks. `page` is the
read_page structuredContent. Each existing embed adds `{block_id, reference, html}`
to `visualizations`, where `html` is returned by read_page_reference for that exact
observed visualize reference. Use content.through_sequence only when returned.
Re-read sharing immediately before uploading if the session has taken time.

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --page-state /tmp/spaces-page-state.json --output /tmp/spaces-prepared.json
```

The result says **connector step pending**. Load the preparation JSON and call
`create_page_visualization` with its exact `arguments`. This inserts or replaces
only the owned embed, including its board/publisher/snapshot marker. The generated
HTML is the allowlisted cloud projection, not `records inspect` or a lead briefing.
Owner-requested file controls use the destination’s `include_file_locations: true`
setting; only the selected board and owned source/tracking/pointer locations are
exported. Labels identify the publishing computer. Sharing checks still apply.
Inspect the edit commit status, every operation status and ignored reason. Then:

1. Read the Page again and locate the actual saved embed reference.
2. Read that exact reference's HTML. Save another scratch envelope in the same
   format, including the fresh Page and sharing results, as `/tmp/spaces-readback.json`.
3. Finalize the saved identity:

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --prepared /tmp/spaces-prepared.json --readback /tmp/spaces-readback.json
```

Only **published and read back** is success. This compares exact rendered bytes,
snapshot identity, view, destination, publisher and policy and overwrites one
`.local/spaces/<view-id>/receipt.json`. The receipt retains the last confirmation
plus latest attempt. It is diagnostic: missing or corrupt receipts never block the
next fresh capture. Open the Page and inspect the saved visual, including narrow
layout, filtering, cards and copyable prompts. Readback alone does not prove layout.

## Conflict and unknown outcomes

On a definite edit conflict, reread Page/references and capture fresh local records;
make at most one rebuilt retry. On a second conflict, leave the saved board intact
and report the conflict. Never replay the old prepared snapshot as a retry.

An unknown result may already be saved: read back before another write. If the
returned snapshot is present, finalize that result. If upload returned a usable
`visualization.file_reference` but insertion failed, verify its access and inspect
the Page, then use its returned Markdown in a guarded edit. Reuse that upload;
do not create a second upload for the same prepared snapshot. An unreadable Page
or uncertain insertion stays Unconfirmed; stop blind retries and report it.

A connector exception does not mean nothing happened. Update the diagnostic receipt
with the attempted snapshot and outcome through publication.receipt, preserving
last_confirmed, then inspect. A disconnected host cannot put a failure banner on
the saved static board; its visible observation clock continues aging.

## Moving publication to another computer

This moves the publisher for one board's desktop, mobile and configured ticket Pages.
It does not move delivery-lead, worker or case authority. Stop outgoing publication,
settle in-flight saves, and hold edits to the selected board records during the
handoff. Both publishers stay stopped until completion or explicit reconciliation.
This is cooperative operation, not a distributed lock.

On each computer, bind a distinct stable `host_id` in ignored `.local/spaces.yaml`
and its own repository roots in `.local/repositories.yaml`. Bind the same board to
its same existing Page IDs, owner and exact policy grants. Do not copy credentials,
receipts or another computer's `.local/` directory. The commands never change the
host alias; `--publisher` must match the receiving computer's existing local alias.

Create the outgoing checkpoint after the final selected-source changes and, when
using Git to carry them, after their final commit. The receiver integrates that
source revision and any explicitly carried uncommitted source changes before
preparing the transfer. Hold further selected-source changes during the move.
Unrelated commits and prior transfer records do not invalidate the source comparison.

On the outgoing host, after source reconciliation:

```sh
.venv/bin/python -m tools.spaces.cli publisher-checkpoint --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --publisher incoming-host --reason "Move publication to laptop" --output /tmp/board-checkpoint.json
```

Carry this packet and the selected source checkpoint through the authorized file/Git
workflow. The command does not commit, push, sync files or stop a scheduler for you.
It compares captured source bytes under portable repository identities, native case
provenance and projected board facts. Local root paths, diagnostics and publisher
assignment are excluded. The digest detects differences; it is not a signature or
proof that the whole repository is synchronized. Unpublished changes must travel too.
By default `checkpoint_ref` records this coordination checkout's Git HEAD when
available; `--checkpoint-ref` can instead name explicit coordination/application
revisions or other context. Git is read only, and an unavailable or unborn HEAD leaves
this optional reference null. It is provenance, not a required commit match: a newer
commit with identical selected sources is allowed. HEAD alone says nothing about
uncommitted files; the selected-source digest remains the deciding comparison.

On the incoming host, integrate the selected sources, configure local roots/access,
and read all destinations and their sharing into the keyed envelope described below.
Then prepare and inspect the complete move:

```sh
.venv/bin/python -m tools.spaces.cli transfer-publisher --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --publisher incoming-host --reason "Continue publication here" --checkpoint /tmp/board-checkpoint.json --page-state /tmp/spaces-paired-state.json --output /tmp/spaces-transfer.json
```

A readable destination with no owned publisher marker is unclaimed; it can be
initialized during the move and is recorded with previous publisher/observation null.
It does not need an outgoing refresh first. Existing malformed or conflicting markers
remain errors. Audience and scope checks still apply; unowned native Pages allow guarded insertion beside unrelated notes. Explicit adoption
is only for replacing known generated content, and cannot claim another board’s blocks.

No calls are released when transfer preparation has errors. Repair the named inputs
and prepare again. For a valid plan, apply only `next_calls` using the connected Page
tools. Read back desktop and ticket Pages into `/tmp/spaces-transfer-readback.json`:

```sh
.venv/bin/python -m tools.spaces.cli transfer-publisher --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --prepared /tmp/spaces-transfer.json --readback /tmp/spaces-transfer-readback.json --output /tmp/spaces-transfer-progress.json
```

This writes the exact released mobile payload back into `--prepared`. Apply the
mobile `next_calls`, reread all destinations, update the cumulative readback file,
and run the same command again. Only **publisher transferred and read back** means
all configured destinations confirmed and the local VIEW assignment was changed.
A board-relative `transfers/<id>.md` records the reason, checkpoint, previous Page
markers and confirmations. Synchronize that tracked assignment/record through the
accepted coordination workflow. Outgoing publication stays stopped; return transfer
uses this same process with the host aliases reversed.

Partial saves remain visible and separately reported. A failed ticket still produces
inline mobile details; it does not make the entire publisher transfer complete.
Inspect actual Pages before a fresh transfer preparation with new guards. The original
checkpoint can resume a mixed old/new publisher state if selected sources still match.
Unknown outcomes are never replayed blindly. An interruption after cloud confirmation
can be finished by repeating readback finalization from the retained scratch plan,
even if diagnostic receipts were lost. `Pages confirmed; local transfer finalization
pending` retains the successful Page confirmations and reports the local write error;
retry readback finalization instead of uploading again. If saving a CLI output file
fails after readback, stdout retains the actual confirmations and reports `local_errors`;
an exit code of 1 does not imply the cloud save failed. If the updated `--prepared`
plan could not be saved, no new calls are released: repair storage and repeat readback
finalization. Keep `--output` distinct from `--prepared` to preserve the resumable plan.
Source comparison happens during preparation;
it does not freeze source writers or prove a newer unseen checkout does not exist.

## Publisher recovery

For a gone/wiped computer or a renamed host, explicitly requested `claim-publisher`
uses that same destination set without requiring an outgoing checkpoint:

```sh
.venv/bin/python -m tools.spaces.cli claim-publisher --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --publisher incoming-host --reason "Old laptop is unavailable" --page-state /tmp/spaces-paired-state.json --output /tmp/spaces-transfer.json
```

Use the exchange above, replacing the command name with `claim-publisher`. It needs
readable bound Pages (owned or unclaimed) and their current audience grants, not an old receipt
or old-host acknowledgement. A banner says this host's sources may be older; the
desktop banner and transfer record retain the prior publisher, snapshot and time.
Recovery does not reconstruct lost source files or parse old cards into new authority.
Missing/unreadable configured Pages must be repaired, or explicitly removed from the
local presentation binding after inspection, before preparing the move. Removed ticket
bindings render their work inline; changing a binding does not delete the old Page.

Two-checkout fixture coverage is not a live second-computer acceptance test. Before
calling a new computer ready, perform the actual connector exchange there, inspect
both presentations, and check that exported paths belong to that computer. No live
host transfer has been performed as part of this implementation slice.

## Useful local commands

`preview` captures/renders without uploading. `check` distinguishes item problems
from publication blockers. `next` produces the first healthy in-scope ready prompt;
`next --work-id MON-T19` produces a continue/reconcile prompt for that exact item.
No command starts workers or changes priority. Update manual state with the per-item
writer documented in the board-view README; native state retains its own writer.

## Paired desktop and native mobile refresh

Set `mobile_destination: <alias>` in VIEW. Bind that alias in `.local/spaces.yaml`
with `page_id`, matching `destination_id`, `audience: owner-only`, the actual
`owner_principal_id`, and the requested `include_file_locations` setting. Optional
`ticket_pages` maps stable work IDs to distinct existing Page IDs. Every Page,
including ticket Pages, needs its own exact board-view policy grant and live sharing
check. Missing ticket mappings render inline detail, so adding work does not require
creating a Page first. Removed or ambiguously identified mapped items get a retirement
or reconciliation notice instead of retaining stale state.

1. Read each Page, its guidance and sharing. Retain the desktop envelope above under
   `desktop`, native overview envelope under `mobile`, and each ticket envelope under
   `ticket:<work_id>`. Every envelope contains real `page` and `sharing` results;
   native Pages need `visualizations` only if they contain existing visualization
   references. Preserve unrelated user blocks and Agent Instructions.
2. Native output is owned by `aos_spaces` block metadata, which is discovered on
   cloud readback; a missing local receipt does not lose ownership. To adopt existing
   manually generated content once, add `adopt_blocks: [{id, hash}, ...]` to that
   Page's envelope, selecting only the known generated blocks from a fresh read.
   Never adopt all nonempty content by default or include unrelated user notes.
   Existing generated blocks are regenerated; keep independent notes outside them.
3. Prepare one capture and inspect its `preparation_errors` and `next_calls`:

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --page-state /tmp/spaces-paired-state.json --output /tmp/spaces-paired-prepared.json
```

Each `next_calls` entry names a target, tool and exact arguments. Use
`create_page_visualization` for desktop and `edit_page` for native Pages. The
initial list releases desktop and ticket writes. After inspecting their outcomes,
the overview links confirmed ticket Pages and shows unconfirmed tickets inline,
with a visible note. A failed ticket Page does not stall the overview. Inspect every edit receipt;
use only `next_calls`, not unreleased targets' internal arguments.

4. Read back saved destinations into the same keyed envelope shape. Supply cumulative
   fresh observations, not tool success flags, cached old reads or prepared text.
   Include an attempted target as `null` if its readback is unavailable; this records
   uncertainty and prevents releasing that target for blind retry.

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --prepared /tmp/spaces-paired-prepared.json --readback /tmp/spaces-paired-readback.json --output /tmp/spaces-paired-progress.json
```

5. The CLI updates the `--prepared` scratch file with the exact released overview
   payload; retain that file for finalization. Library callers use the returned
   `bundle` as their next prepared input. Rebuilding uses the original captured
   observation, not a second capture. `inline_fallbacks` lists unconfirmed ticket
   Pages; their errors/pending state remain separate from overview confirmation.
   Only confirmed details retain links. Missing, failed or omitted readbacks get
   inline details and paths allowed by the overview destination. Removed work gets
   a visible reconciliation note without inventing a current card. Once an overview
   call is released, an omitted or unavailable readback never releases it again;
   inspect the saved Page before preparing another guarded attempt.

   If progress returns the mobile overview in `next_calls`, apply those arguments,
   reread it and the other destinations, then run the same finalization command with
   the updated cumulative readbacks. **Published and read back** means all targets
   match; otherwise report the exact confirmed, failed and pending destinations.
   A confirmed overview with inline fallbacks is usable, while the overall refresh
   remains partial if ticket Pages failed or remain pending. One success is never
   success for the pair. Do not roll back recorded work or a
   successful desktop publication because a native Page failed.

The snapshot has a shared `observation_id` derived from source observation times,
scope and provenance. Each destination retains its own snapshot/content identity.
Each native block also names its Page, role, publisher, source observation and payload.
Readback checks actual text and required code wrapping, not merely that marker.
`.local/spaces/<view-id>/paired-receipt.json` keeps one last confirmation per target
and the latest attempt. Corrupt/missing diagnostics do not prevent the next refresh. Receipt storage errors
are diagnostic warnings and do not discard successful Page confirmations.

On a conflict or unknown outcome, reread before another write and prepare fresh
guards; never replay earlier prepared calls blindly. Preparation failures remain
reported even if other destinations succeed. Fix the reported input/access problem
and prepare a fresh capture; ordinary progress recording stays independent of this
publication step. One guarded native edit supports up to 100 operations/256 KiB;
an oversized Page is reported, never silently truncated or split into unsafe edits.

Policy file digests are diagnostic provenance. Each destination is reauthorized at
confirmation and before a deferred write; comments or unrelated grants do not discard
confirmed results. A revoked destination reports its own failure.

Transfer comparison version 2 keeps selected ticket/checkpoint/evidence bytes and
material board facts. Diagnostic reads (such as sibling VIEW comments and other-board
ticket bodies) remain provenance, not equality requirements. Identity collisions or
an incomplete identity check still change the comparison. A checkpoint created by the
older comparison needs a fresh outgoing `publisher-checkpoint`; ordinary refresh is unaffected.

## Project workspace integration

For native Home/Backlog, setup-owned Page instructions/navigation, two confirmed snapshots and ordered board/Home refreshes, use [the project workspace runbook](spaces-project-workspace.md). A native prepared target may include `remaining_arguments`; execute them sequentially after `arguments`, inspecting each receipt. Only complete readback confirms that target. Board scope and ordinary refresh ownership stay unchanged.
