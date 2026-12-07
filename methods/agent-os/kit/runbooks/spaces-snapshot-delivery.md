# Bring a published board into Home on another computer

Use this when Home and a selected board have different publishers or separate checkouts.
The board stays with its existing publisher. Import transfers its published presentation
only; it does not synchronize cases, answers, requests, credentials or runtime sessions.

## On the board publisher

After an ordinary successful board desktop publication/readback, export its retained
payload. Work from the connected computer's Agent OS root:

```sh
.venv/bin/python -m tools.spaces.snapshot_delivery export \
  --view projects/PROJECT/areas/AREA/boards/BOARD/VIEW.yaml \
  --output .local/spaces/board-delivery.json
```

The file contains the repo-relative VIEW and allowlisted payload already published to
Spaces. It contains no diagnostic receipt or local configuration. If file-location links
were explicitly enabled on the published board, they remain presentation data; do not
use them as paths on the receiving computer. A change not yet published is not exported.
Use the user's chosen file-transfer channel to deliver this one file to Home's publisher.
This command does not start a transfer service or infer authorization to send the file.

## On Home's publisher

The receiver needs the portable project/board VIEW registrations and its own local
Spaces aliases/policy for the same board Page and owner. Home must select the board in
`board_views`, and this computer must already be Home's assigned publisher. Do not copy
another computer's `.local` directory or claim its board to make import work.

Read the actual board Page, sharing and its visualization using the usual Spaces tools.
Save the same readback shape used for ordinary board publication: `page`, `sharing`,
`visualizations` (each visualization has `block_id`, `reference`, `html`). Read-only
access to the board Page is sufficient. Then:

```sh
.venv/bin/python -m tools.spaces.snapshot_delivery import \
  --packet .local/spaces/board-delivery.json \
  --home-view projects/PROJECT/views/project/VIEW.yaml \
  --readback .local/spaces/board-readback.json
```

Import validates the current board publisher, scope, destination, owner-only audience,
snapshot identity and complete saved board JSON. Different CSS/template versions are
fine when the saved data agrees. A packet or an exported receipt alone is not proof.
For a new import, if the Page now contains a newer snapshot, obtain a new confirmed export
instead of forcing the old file. A failed import preserves the existing cache. For an
exact successful retry, the receiver recovers its own matching receipt before inspecting
the Page; `--readback` may be omitted. Recovery searches latest and previous retained
payloads, returns the original receipt time and never promotes an older payload to latest.
A packet with no retained matching receipt still needs fresh Page verification.

Two Home views can select the same board. The second Home's first import needs its own
scope checks and Page readback, then adds that Home identity to the same local evidence.
Both keep their counts; identical payload history does not rotate. Receipt time names
the original payload verification, not the time another Home was added.

A successful import retains the original observation time in the existing two-file
snapshot store and reports `home_publication: not attempted`, with no connector calls.
Now refresh **only Home** through its normal publisher. One explicit request to import
this board and bring Home up to date authorizes both ordered steps; their outcomes remain
separate. Import never refreshes or takes over the source board.

Home identifies the source publisher and receipt time. Later board publications require
another import and Home refresh. Until import succeeds, Home keeps the board link and an
explicit coverage gap. Runs and current decisions still use the receiver's existing local
records; imported snapshots do not make those records current or grant authority to write
on the remote computer. Decisions and patch questions associated with delivered work are
last-known while receiver-local authority is unsynchronized. They do not count as confirmed
unresolved or resolved merely because a local file says so. This qualification is local
to imported work; ordinary local decisions and Home publication continue normally. Use the owning lead and actual source records to answer or act.

The first adapter verifies desktop board snapshots. Mobile-only snapshots and automatic
transport/scheduled import are not implemented. Ordinary mobile Pages are unchanged.
