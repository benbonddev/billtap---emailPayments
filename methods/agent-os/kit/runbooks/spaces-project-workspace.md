# Spaces project workspace

Home is a native Page; each board keeps its conversational Page and existing mobile/ticket companions. Backlog has a separate Page when its lead should answer. Native headings/outline provide section navigation; only actual Page links switch conversations. Custom sticky tabs, side rails and section anchors are not assumed available. Rich board embeds use the paper palette, readable status cards and scoped question controls.

## Ownership and host

Home's VIEW declares its selected boards, sections, inventory roots, intended Team roles and destination alias. Phase 1 uses the same connected Agent OS checkout and `host_id` as selected board publishers. Local snapshot files are not synchronized across computers. A board on another publisher keeps its link but has unavailable aggregation coverage until explicit [snapshot delivery](spaces-snapshot-delivery.md) validates its published payload on Home’s computer. Recover Home independently with `claim-publisher`; never take over all boards as a side effect.

Bind private Pages only after reading their identity, complete sharing and guidance. Add their exact `spaces:<page-id>` entries and `project-view` content profile to the project's synced-read policy, with a valid record digest; board grants remain `board-view`. Keep owner identities and actual bindings in ignored `.local/spaces.yaml`. No broad audience or inherited access is inferred.

Each Page has three ownership regions:

- Setup navigation: `aos_spaces_setup`, role `navigation`.
- Setup Agent Instructions: `aos_spaces_setup`, role `instructions`, optional exact work ID.
- Refresh data: existing `aos_spaces`, scoped to view, destination and role.

Refresh never edits setup or unrelated prose. Setup never adopts refresh markers. Agent Instructions use semantic leads and repo-relative references, resolved on the connected computer. Unsupported instruction metadata requires an explicit local binding/fallback design; do not silently use a refresh marker or claim setup succeeded.

## Setup exchange

Read a complete Page and its sharing. For each visualization, read its referenced HTML as well. Save the actual tool observations to an ignored scratch file in this shape:

```json
{"page": "read_page.structuredContent object", "sharing": "get_page_sharing.structuredContent object", "visualizations": [{"block_id": "observed block ID", "reference": "observed visualize reference", "html": "actual saved HTML"}]}
```

The strings above explain fields; substitute actual objects. A large Page may require `read_page(view="full")`; excerpts alone cannot support complete ownership checks.

Save the intended single-paragraph navigation in a scratch text file. Then prepare setup:

```sh
.venv/bin/python -m tools.spaces.setup_cli --view projects/<project>/views/project/VIEW.yaml --page-state .local/spaces/page.json --navigation .local/spaces/navigation.txt --output .local/spaces/setup.json
```

For existing board companions, pass the board VIEW plus `--role mobile` or `--role ticket:<work-id>`. Invoke the returned `edit_page` arguments exactly. Inspect every operation receipt. On conflict or unknown outcome, reread and rebuild only pending edits. Read back and confirm:

```sh
.venv/bin/python -m tools.spaces.setup_cli --view projects/<project>/views/project/VIEW.yaml --prepared .local/spaces/setup.json --readback .local/spaces/page-after.json --output .local/spaces/setup-result.json
```

A Page conversation still needs its own capability evidence. Ask the real board Page about a real ticket. Record scope, local read, local write, publication and mobile outcomes separately. If local tools are unavailable, use published observations and a scoped copied question; do not pretend to file a local request. Verify recording on the next genuine update, not a fabricated completion.

## Refresh one view

`check` and `preview` do not publish or retain baselines:

```sh
.venv/bin/python -m tools.spaces.cli check --view projects/<project>/views/project/VIEW.yaml
.venv/bin/python -m tools.spaces.cli preview --view projects/<project>/views/project/VIEW.yaml
```

Prepare a refresh using fresh complete Page/sharing observations:

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/<project>/views/project/VIEW.yaml --page-state .local/spaces/page.json --output .local/spaces/prepared.json
```

Call the named connector using `arguments`, then each `remaining_arguments` in order when present. Large native companions can exceed 100 existing owned blocks; each batch has exact block hashes. Stop on an unknown/rejected outcome, read back, and rebuild pending operations. Never replay applied writes. Only the final full readback confirms the snapshot; a successful first batch is not publication completion.

```sh
.venv/bin/python -m tools.spaces.cli refresh --view projects/<project>/views/project/VIEW.yaml --prepared .local/spaces/prepared.json --readback .local/spaces/page-after.json --output .local/spaces/result.json
```

For a paired board, input states are keyed `desktop`, `mobile`, and `ticket:<work-id>`. Execute its `next_calls` (including each call's ordered `remaining_arguments`). Return cumulative readbacks to `refresh --prepared ... --readback ...`; retain any returned updated `bundle` before executing the newly released mobile overview. Follow the existing [board publisher runbook](spaces-board-publisher.md).

Bootstrap board history by refreshing each selected board once and confirming readback. Do not extract JSON from saved embeds to invent a history. Home stores the exact board facts it used inline. Each view retains only `latest-confirmed.json` and `previous-confirmed.json`; tool exchange scratch files are not an additional snapshot store. Confirmation failure never advances the comparison baseline. Cache failure after remote success is reported separately and must not cause a blind write replay.

One verified user instruction can authorize an ordered source update, board refresh and Home refresh. Its provenance may come from another conversation; verify scope, artifact, action, revocation and open request. Keep separate receipts. A status question, Page visit or refresh does not authorize execution. Backlog uses its existing worker map and writer, and queued remains a receipt rather than proof of a running process.

## Interpreting Home

Work changed compares confirmed board facts with the previous confirmed Home payload. Eligible journal events cover only untracked cases; eligibility and capture bounds precede the cap, using original event IDs. Incomplete board membership or source history makes the count incomplete, never silently zero for the whole project. A Home refresh can still lag unpublished board changes; source freshness and board links remain beside the tiles.

Needs you uses owning identities and explicit recipient evidence. Current recorded resolutions override older published questions. Unavailable authority is dated last-known, outside confirmed actionable counts. Generic blockers and Unknown work go to the lead first.

Runs reads cases, manual checkpoints and request receipts. Stage occurrence and attempt counts are different. State, update, handler and next checkpoint are recorded; process liveness remains unknown. No new work ledger, percent complete or guessed ETA.

Library reads counts and bytes without file bodies. Seven-day net growth requires comparable successful Home inventories six to eight days apart; a maximum of fourteen daily summaries is carried inside the latest envelope. Checks/previews and filesystem mtimes cannot manufacture history. Age is a maintenance candidate filter. Ask for reference/dependent checks and review an archive proposal before an authorized archive. No delete/purge control is included.

Team reads configured agents/leads and attributable invocation, request-history or lead-log timestamps. Missing activity is unknown. Codex Dot and Claude Front Desk are separate channels over shared records; coordinator runtime/grant/handler changes are a separate ticket.

Broader Phase 2 synchronization and Phase 3 start/pause/resume/steering remain the original roadmap. The bounded response adapters below do not complete those phases.

The first bounded Phase 2 manual-response pilot is now available through
[the conversation response runbook](spaces-conversation-response.md). Its local adapter
does not establish Page-chat connectivity, wider synchronization, scheduling, or Phase 3 controls. Live read/record/publication evidence
must come from the actual conversation and a genuine user update.

The next bounded slice supplies `tools.spaces.response_sync` for an already-recorded
manual response: board publication first, then an explicitly requested Home. It reuses
the paired and project publishers, preserves per-presentation receipts, and releases
Home only when the confirmed board payload is available. Its local exchange never calls
the response writer or Page connectors itself. Follow the conversation response runbook
for preparation, cumulative readback and interrupted-publication recovery.

Phase 2 slice 3 adds `tools.spaces.decision_response` for an explicitly authorized
ordinary native blocked-work answer, attributed to its registered agent or lead.
It uses the case writer, checks revisions and resolver registration under its lock,
and recovers the same answer from existing decision/journal records. It can make the
case eligible to continue; it is not a general start/control endpoint. Direct-human
gates, manual handoffs and patch acceptance keep their existing procedures. Follow
the conversation runbook's native-answer section; publication remains separate and
the shared response publication exchange accepts recorded native answers with an explicitly selected `--board-view`; see the conversation response runbook, Phase 2 slice 4.

## Styled desktop workspace (2026-10-05 correction)

Set `desktop_visual: true` on a project VIEW to publish the paper-style interactive workspace at the top of the same native Page. Its top tabs and contextual rail are HTML controls inside that embed; they do not style the surrounding app or switch its assistant. Board and Backlog links open actual Pages. The native reading view remains below for clients that cannot render embeds. No second Home Page is required.

After native readback, project `refresh` returns `native published; desktop connector step pending` with `next_calls`. Execute that visualization call, read the Page and saved visualization HTML, then finalize again with the original preparation and the new complete readback. Only `presentation: native and desktop confirmed` proves both presentations match the captured payload. Native confirmation can establish the source baseline even when the separately reported desktop presentation is pending. Never replay an applied upload on an unknown outcome; read back first. Later refreshes replace the owned visualization block instead of appending another.

During Home publisher recovery, retain that original preparation until both presentations
are confirmed. It records the prior assignment and exact desktop block/hash/marker;
native success alone does not change the local publisher assignment. Retry finalization
with fresh complete readback after an uncertain desktop outcome. If the original visual
has changed unexpectedly, the result preserves native confirmation and reports desktop
reconciliation pending without issuing a replacement. Do not bypass that guard. Native-only
views can finish recovery immediately after their native confirmation.

Inventory history is optional comparison data. Malformed history entries are discarded
independently of the confirmed payload; Home can still refresh, with Library growth shown
as baseline unavailable when no valid comparable inventory remains.

`preview` now emits a sibling HTML file when this option is enabled. The renderer uses actual projected facts, original spacious tab geometry and the approved paper design language; it contains no network requests or executable workflow controls.

## SPA browsing and separate conversations (2026-10-05)

The Home embed now switches Home, Boards, Backlog, Runs, Library and Team internally. Board selection opens the retained board facts in the right panel; tickets and backlog items have internal detail views and Back navigation. Board views use their own snapshot IDs and observation times. They are the board publications captured by Home, so a newer board publication still requires a Home refresh before appearing here.

“Open board conversation” and “Open backlog conversation” navigate to the existing separate Pages. Their Page IDs, instructions, lead scope and mobile companions are preserved. These links request a separate navigation, but Spaces controls the tab/window behavior. The surrounding Home conversation remains the project conversation regardless of the selected internal route. Copy controls carry project, board/item, source snapshot ID and observation time; copying starts no work. The standalone Backlog Page keeps its own conversation and now has internal item details too.

This supersedes the earlier desktop rule that Backlog and every board selection must immediately navigate away. No additional board shell or coordinator runtime change is required. Native content remains available for mobile clients that cannot display the embed.

## Lead startup and recorded session handoffs

Desktop board views offer a portable lead startup prompt. When the configured lead's LOG.md contains valid `aos-lead-session-v1` check-ins, they also offer a session selector and “Copy session handoff”. A board refresh captures those check-ins; Home obtains them through its next confirmed board-source refresh. These are last-recorded observations, not live session discovery. Multiple sessions stay selectable, and missing records leave the startup prompt available.

The handoff includes separate session and chat identities, computer, runtime and observation time. Reopen the original chat when accessible; otherwise paste into a new connected conversation or the board Page's “Work with this page…” to recover from shared records. This does not import the original conversation history or transfer its identity. The receiving agent must preserve existing handlers and execution permissions, and state when local records or the original chat are inaccessible. Copying itself starts no work.

## Boards published on another computer

Use [confirmed snapshot delivery](spaces-snapshot-delivery.md) to export an already
published board and verify/import it on Home's assigned publisher. Home then refreshes
independently from the retained payload. Board ownership, source authority and work
records remain unchanged; neither copying `.local` nor receiving a packet alone proves
a board publication. Home shows source observation and delivery freshness separately.

## Resumable project refresh

[Refresh runs](spaces-refresh-runs.md) wrap one Home, Backlog or board publication with a stable
run ID, saved preparation and independent native/desktop outcomes. A pending run resumes
before a new one starts. Scheduled captures have a truthful refresh label; schedule
activation still requires an explicitly selected view, publisher and cadence through the
Codex automation tool. Home refresh does not cascade to board refreshes or imports.

### Preserve personal setup edits

Setup records a digest of the navigation or instructions it generated in each `aos_spaces_setup` marker. A later setup updates a block only when its current text still matches that digest, or already equals the desired text. Personal changes remain intact and appear as a per-role conflict with a proposed diff in the saved preparation. An untouched sibling block can still be updated using its guarded operation. Confirmation reports the partial result; it does not claim the conflicted guidance was installed.

Older blocks without a generated digest are adopted only when their text already matches the desired content. Otherwise setup preserves them and reports that their generated baseline is unknown. Reconcile the displayed diff explicitly; do not overwrite personal instructions as a refresh side effect. An empty operation list needs no connector call. After any intervening Page edit, reread and prepare again so hashes and sequence guards remain current. Refresh ownership remains separate from setup metadata.

Backlog-only views may omit unused `board_views` and `inventory`; they default to empty sources. Additional top-level configuration notes are ignored by projection, while scope and publisher bindings retain validation. Invalid project-view configuration produces a JSON CLI error with the failing field.

Library comparison history is independent of the Page's work-change baseline. A missing Page marker or changed selected sections resets work comparison without discarding compatible local inventory history. Growth uses a confirmed summary roughly seven days earlier with the same inventory scope. Each family must be complete in both observations; one unavailable family does not suppress healthy families. Older summaries lacking family-level completeness remain usable only when their whole observation was complete. Previews still do not accumulate comparison history.
