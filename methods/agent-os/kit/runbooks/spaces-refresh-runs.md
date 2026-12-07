# Refresh a selected project Page or board

This adapter makes one requested Home, Backlog or board refresh resumable. A connected agent
performs the actual Spaces calls. It does not install a timer, start a worker, answer
questions, synchronize case files or take over another publisher. A board refresh updates
only that board’s configured desktop, mobile and ticket Pages; Home stays independent.

## Refresh from a board

New Spaces desktop boards include `refresh_button: true`. Bind `VIEW.refresh_chat`
to an actual Codex conversation operating this board's semantic delivery lead:

```yaml
refresh_button: true
refresh_chat:
  thread_id: <verified-thread-UUID>
  host_id: <verified-Codex-host-ID>
  label: <actual-chat-title>
```

Resolve the owner through board.yaml and its registered LEAD.yaml, use the lead's
check-ins to find candidates, then verify the chat through app tools. A session UUID
is not necessarily a thread ID. Use the exact app host ID, not a hostname or publisher
alias. `local` refers to the computer opening the link; it is appropriate for the
tested MacBook Air route, not automatic routing from any other computer. Select a
different contact only as part of deliberate setup/handover, never by newest timestamp.
Do not bind an unrelated helper, another board's lead, or a dead placeholder.

The tested Mac flow is **Refresh board… → review draft in the named lead chat → Send**.
The component uses `openExternal` with the installed app's existing-thread prompt
link. It does not use visualization `sendFollowUpMessage`, which opens a temporary
visualization-editing task, and it does not submit automatically. The draft names
the VIEW and owning lead and asks for the scoped operation below. On receipt, resolve
the current lead configuration and designated publisher, resume an unfinished run
or prepare a fresh one, then confirm each destination. A refresh changes published
views; it does not authorize work starts, source-state changes or Home refresh.

Missing or malformed optional routing leaves cards and Copy refresh request usable.
Use the existing lead startup prompt when a new operating session is needed. Creating
a chat requires Ben's explicit request; a configured role is not a live conversation.
An archived/unavailable chat may need deliberate rebinding. Verify routes after a
computer or owning-session change, preserving the semantic lead and current handlers.
Binding alone does not prove click delivery, and opening a draft does not prove refresh
completion. Report the actual receipt, observation time and pending destinations.
Phone and browser initiation require their own tests; mobile native Pages remain usable
for reading even when HTML controls or Page chat are unavailable.

## One refresh

Work from the selected publisher's Agent OS checkout. Check the current run first:

```sh
.venv/bin/python -m tools.spaces.refresh_run status \
  --view projects/PROJECT/views/project/VIEW.yaml
```

If a run is unfinished, continue it below using its returned run ID. Do not generate a
replacement ID just because a previous chat or scheduled wake-up stopped. If there is
no run, or the previous run is fully confirmed, generate one UUID for the newly requested
refresh and retain it for retries. Read the actual selected Page, sharing and saved
visualizations into the usual `page`, `sharing`, `visualizations` state JSON, then:

```sh
.venv/bin/python -m tools.spaces.refresh_run prepare \
  --view projects/PROJECT/views/project/VIEW.yaml \
  --run-id RUN_UUID --trigger manual \
  --page-state .local/spaces/selected-page-state.json
```

For an explicitly configured scheduled wake-up, use `--trigger scheduled`. The capture
will be labeled Scheduled refresh in the native Page and visual workspace. Choosing this
flag does not create or authorize a schedule.

Only execute the returned top-level `next_calls`, in order, including the listed ordered
native batches in `remaining_arguments`. Preparations are saved before any call is
released. A repeated prepare or status never replays an old upload. The local file path
is returned as `run_file`; it lives in the existing per-view Spaces directory.

After executing a call, read the actual Page and saved visualization again, then:

```sh
.venv/bin/python -m tools.spaces.refresh_run advance \
  --view projects/PROJECT/views/project/VIEW.yaml \
  --run-id RUN_UUID --readback .local/spaces/selected-page-readback.json
```

Native success can release a guarded desktop update. Execute it, read back the actual
saved visualization, and advance again. Only `published and read back` means the whole
configured presentation is confirmed. `result.confirmation` can establish native success
while desktop remains pending. An exact completed retry needs no `--readback` and emits
no calls. A new refresh uses a new UUID after completion.

## Refresh one board

Use the same commands with the board's VIEW:
`projects/PROJECT/areas/AREA/boards/BOARD/VIEW.yaml`. Supply a JSON mapping of actual
Page states keyed by `desktop`, `mobile` and `ticket:WORK_ID`. Each value has the ordinary
`page`, `sharing`, `visualizations` shape. Desktop-only boards use just `desktop`.
Prepare reads the board once for all configured destinations. Both presentations show the
selected manual/scheduled trigger; the trigger does not activate an automation.

Execute only top-level `next_calls`. Ticket Pages precede the mobile overview; advancing
from their readbacks releases the exact overview, with inline details for unconfirmed
tickets. The run saves that payload before releasing it. Readbacks for later `advance`
calls may contain only newly observed destinations. A complete readback may also include
the still-unwritten mobile Page: before its first call is issued, that state becomes the
fresh preparation input, retaining sequence/hash, ownership and access checks. After
issue, a mismatch remains uncertain publication and never blindly replays the write.
Previously confirmed destinations
remain historical successes, even if their Pages later refresh independently. Delayed
readbacks also establish historical run success; shared per-Page receipts keep the newer
source observation rather than following the time a readback happened to be processed.

`result.confirmed` lists successful destinations, `result.pending` lists prepared targets
awaiting confirmation, and `result.errors` exposes preparation/readback failures by target.
`publication preparation blocked` means errors left no executable calls. Partial preparation
can still return useful calls; a nonzero exit reports errors, not that all work failed.
Only `published and read back` means every configured target in this run was confirmed.
A failed ticket can coexist with a usable mobile overview; its error remains visible.

Lost/failed board writes are inspected using actual readback. If new guards or source
capture are needed, use the explicit supersede procedure below, with the same mapping
shape and a new UUID. It retains old target confirmations while preparing the replacement.
No call is replayed just because a run is pending. Refresh Home separately when requested;
this board run does not publish other boards or Home.

## Pending or failed work

- If no connector is available, keep the run pending; do not call preparation success
  publication success. Continue from actual readback when the connector becomes available.
- If persistence fails, no new call is released. Preserve the reported confirmation, if
  present. Inspect the saved run and actual Page before retrying with the same run ID.
- For a project Page, if fresh readback exactly matches the original pre-write Page state and no native
  success was recorded, advance safely prepares again through current publisher/access
  checks. This recaptures sources; it does not replay old arguments blindly.
- If native readback is incomplete or the Page changed unexpectedly, reconcile the saved
  preparation and Page. Use the explicit replacement procedure below when the old
  preparation no longer fits. Do not blindly repeat batches or overwrite a newer publication.
  Current publisher/policy/access guards remain in the ordinary publisher.
- Native confirmation survives desktop preparation I/O failures (including a missing
  template) and later readback failures. `result.confirmation` retains success while
  `error` and `result.desktop_error` report the desktop problem. Repair it and advance
  with actual readback to obtain a newly guarded desktop call. Only this view waits;
  unrelated views and work remain available. Completed publisher receipts and the two
  confirmed snapshots continue to hold their existing evidence.
- The active file retains the current preparation and a bounded superseded tail.
  Explicit replacement preserves the old preparation as evidence. Ordinary completed
  refresh cycles continue to use publisher receipts and confirmed snapshots for history.

## Replace a stranded preparation

If an unrelated Page edit, partial upload or later manual publication makes the saved
preparation unusable, read fresh Page, sharing and visualization state. Replace the
specific current run using a new UUID:

```sh
.venv/bin/python -m tools.spaces.refresh_run prepare \
  --view projects/PROJECT/views/project/VIEW.yaml \
  --run-id NEW_RUN_UUID --supersede-run OLD_RUN_UUID \
  --page-state .local/spaces/selected-page-state.json
```

The old ID must still be the current run. This first attempts to acknowledge its actual
publication from the supplied readback, retaining any previously confirmed outcome even
if the Page has moved on. The replacement captures fresh sources through ordinary
publisher, policy, Page ownership and access checks; it preserves unrelated Page content.
It does not replay the old run's calls. Stop using any outstanding old calls.

The replacement retains the last five compact old-run outcomes in `superseded_runs`, with
`superseded_count` showing the total. Before replacement, the complete old run is preserved
under the same view’s `refresh-evidence/` directory; each summary links its immutable
byte-exact evidence. Older outcomes remain inspectable without growing the active list. Failed preparation leaves the old run available. Failed persistence releases no
calls. Retry with the same new UUID and old target; an already-saved replacement returns
its current status without replay. Advance that new run from actual readback as usual.
Ordinary new requests and automated wake-ups still resume unfinished runs by default;
this flag explicitly reconciles a particular stranded preparation.

## Recover an unreadable run

If the run file is truncated, invalid UTF-8 or structurally unreadable, `status` reports
`prior refresh outcome unknown`, an exact `recovery_digest`, and no calls. This does not
mean the previous update failed. Stop using any outstanding old calls, read fresh Page,
sharing and visualization state, then use a new UUID:

```sh
.venv/bin/python -m tools.spaces.refresh_run prepare \
  --view projects/PROJECT/views/project/VIEW.yaml \
  --run-id NEW_RUN_UUID --recover-digest sha256:OBSERVED_DIGEST \
  --page-state .local/spaces/selected-page-state.json
```

The saved bytes must still match the digest. Recovery preserves them exactly under
`refresh-evidence/` before saving the replacement and releasing new calls. It reuses the
ordinary publisher, access, policy and ownership checks; it never replays unreadable
arguments or treats unknown outcomes as failures. Independently confirmed publication
receipts and snapshots remain intact. A recognizable conflicting view or publisher-recovery
claim still needs its own reconciliation; this option cannot adopt that authority.

Retry with the same new UUID and digest. A saved retry returns its current outcome without
calls. Archive or run-file persistence failures release no calls. Preserve the evidence
reference until the old publication outcome has been reconciled; there is no automatic
purge or new activity registry.

## Optional activation

Before creating an automation, select the real VIEW, its assigned computer/checkout,
cadence/timezone, and confirm that the agent on that host can use the Spaces connector.
Create or update it with the Codex automation tool; reuse an existing matching automation.
Do not install another scheduler or edit automation files directly. Use a thread heartbeat
unless the user explicitly requests a standalone task per run.

The automation's operational instruction should identify this VIEW and publisher, inspect
its current refresh run, resume pending work using actual readbacks, and start a fresh run
only after the prior run is complete. It must use the declared sources and existing grants,
execute only newly released guarded calls, and report native and desktop results separately.
A Home refresh must not trigger board refreshes or remote imports. If host, source or
connector access is unavailable, report that condition without taking over another host.

Activation and a successful unattended cycle are separate evidence. No cadence is enabled
by installing this adapter. Existing Page conversations, board publisher commands, and
manual refresh remain available.

## Include a recorded lead question or answer in Home

When the verified instruction includes filing a scoped lead question and bringing Home
up to date, first record it using [the lead-request procedure](spaces-lead-requests.md).
A successful request receipt is separate from publication. Preserve the original scoped
request JSON; never file it again simply because Home needs retrying.

Read Home's actual Page state, then prepare its refresh with the original request:

```sh
.venv/bin/python -m tools.spaces.refresh_run prepare \
  --view projects/PROJECT/views/project/VIEW.yaml \
  --run-id RUN_UUID --page-state .local/spaces/home-state.json \
  --lead-request .local/spaces/lead-question.json
```

Home must belong to that project and have Runs enabled. The adapter reads the canonical
request and checks that the snapshot includes its recorded state, handler, update time,
answer and sanitized references. It may include a newer answer than the original filing.
A stale, duplicate or otherwise absent row releases no calls. When the explicitly bound
closed request has aged out of the seven-day window, capture includes that one request
from its verified authoritative receipt, retaining its original update date and references.
This applies to initial preparation, lost-call recovery and explicitly bound supersession.
Ordinary Home refreshes and unrelated closed requests keep the seven-day window.
The request remains recorded even when its Home refresh cannot proceed.

The existing local refresh-run file holds the original transport and a `request_publication`
proof bound to the captured snapshot. That proof means the recording was confirmed at
capture, not that publication has succeeded or the request has since stayed unchanged.
Only `published and read back` confirms the configured Home presentations. The transport's
private source message/context is not included in Page data or the CLI proof.

Continue with the ordinary `advance` commands above; they need no `--lead-request`.
A saved run retry returns its evidence without requiring current request/source records.
If the request was answered or reassigned after capture, an already-issued Page update
can still be confirmed historically. Updating the Page to that newer state requires a
new capture. Recovery that prepares a fresh snapshot rechecks the request before releasing
new calls. Persistence failures withhold calls and retain reportable confirmation evidence.

When explicitly replacing an unfinished run via `--supersede-run`, pass `--lead-request`
again if the replacement must include that request. Omitting it requests an ordinary Home
refresh, preserving the old run's outcomes/proof without claiming request inclusion in the
replacement. This keeps Home usable even if that particular request source is unavailable.
A same-ID prepare cannot switch to a different supplied request.

CLI preparation failures report a readable recording receipt separately, so a Home error
is not mistaken for an unfiled question. Publisher, policy, access and readback guards are
unchanged. No board is refreshed, handler started, request answered or schedule activated
by this operation. Across computers, use the backend holding the authoritative request;
this adapter does not copy authority between hosts.
