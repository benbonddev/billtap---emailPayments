# Board views for OpenAI Codex Spaces

Follow the [Agent OS board standard](../../standards/board-standard.md) when creating
or maintaining a board. It defines the common setup/update contract and the agreed
desktop/native-mobile presentations. Set optional `VIEW.mobile_destination` to a
host destination alias to enable paired preparation. Without it, the existing
single-destination workflow is unchanged. See the publisher runbook for staged
ticket/overview writes and per-destination readback.

VIEW.yaml binds one board's stable work identities to its native queue and selected
manual checkpoint or native case. `work.md`, `note.md`, `handoff.md`, profiles.yaml
and spaces.local.yaml are reusable examples. Fill actual IDs and relationships;
never copy example work into a live queue. Current Monitoring boards already exist.

Source paths in VIEW are project-relative; checkpoint paths are board-relative.
Original sources use registered repository ID plus relative path. Queue order/pins
are the sole priority authority. VIEW owns relationships, not rank or lifecycle.
Profiles control presentation and the shared freshness warning; host bindings do
not set completion rules or lead capability. Unknown authored fields are tolerated;
only the normalized cloud snapshot is a strict schema.

## Maintaining manual records

Ben speaks normally. The lead resolves the exact item, reads its current checkpoint
bytes, and calls `tools.spaces.checkpoint.update(root, view_relative, work_id,
note=ordinary_report, actor=semantic_lead_id, base=bytes_read, changes=field_changes,
session_note=model_or_session)`. `changes` may be empty for an ordinary note.

The writer locks only that item during reread/merge and atomically replaces it.
Unchanged fields can merge; conflicting stale facts become attributed prose while
current evidence/acceptance/completion survives. A stale report ends recorded, with
conflicting fields named for reconciliation. No publication receipt, typed event,
queue reorder or global board lock is needed. Real storage/path errors are failures.
Applied changes to progress fields advance `last_reported_date`; note-only, title-only
and no-op updates change attribution without claiming new work activity. For a historical
report, pass `last_reported_date` in the existing `changes` mapping. Stale conflicting
reports remain prose, and an intervening activity date is preserved during an automatic merge.
For case-owned work, the writer records notes but refuses to apply lifecycle changes;
the native case keeps its existing trusted writer. This is same-checkout protection,
not synchronization between separate Git clones.

Optional completion-evidence warnings stay on the card but do not prevent a Ready start.
Identity, required ticket/source, lifecycle and blocker problems still require reconciliation.
Missing or malformed optional lead configuration preserves cards and produces an ownership
reconciliation handoff; it does not constrain the capabilities of a configured lead.

Manual labels: planned → Backlog/Ready from queue; working → Reported working;
reported-complete → Verify/Reported complete; done without proof → Verify; done with
matched evidence and acceptance → Lead verified. Unknown stays Unknown. Cancellation
archives even if ready; blocked-on-ben remains a flag and cannot revive work. Blocked
manual records may retain `last_lane: Working` or `Verify`; otherwise use Backlog.

Checked completion names what was checked in `verification.subject`: either a source
reference `{repository, path}` (own-project paths use `{project, path}`), optionally
with `sha256` (either `sha256:<hex>` or the bare `sha256sum` output) so a later change to
that file drops the item back to Verify, or a plain string such as a commit hash, patch
digest or delivered version, recorded as the lead stated it. A path without a digest is
shown as checked but not pinned. Verification records actor/time/result and evidence
references. Required acceptance names its actor and reference; when both it and the
subject carry a digest (`acceptance.subject_sha256`), they must match.
The item’s VIEW declaration, or its selected profile’s completion unit, defines
what must be delivered. A checkpoint reports the unit it verified; it cannot replace
that declaration. A missing/mismatched unit or an old proof for a changed artifact
keeps the item in Verify. Use an actual
sealed patch/report artifact for the declared unit, not a mutable prose assertion.
Native verified-patch completion requires the current sealed patch, retained proof,
matching successful review and owning-case acceptance. Reviewed-design is a distinct
unit; it cannot make an implementation fix Done. Case Complete/Accepted alone is
insufficient. No renderer proves code correctness independently of its evidence.

## Daily use

Run `.venv/bin/python -m tools.spaces.cli check --view <VIEW-path>` to check local
records and publication configuration. `preview` renders a local board; `next`
returns grounded portable text, with `--work-id` for a specific continue/verify/
reconcile prompt. An uncertain top item does not block the next healthy ready item.
A copied prompt is not execution authority; recheck the exact ticket and current
manual/native claims at use. Retain the selected lead's mapped workflow and required
authorization. Lead context may be broad; published source scope stays board-specific.

Use [the publisher runbook](../../runbooks/spaces-board-publisher.md) for `refresh`
and explicit `publisher-checkpoint`, `transfer-publisher` or recovery `claim-publisher`. The connected session handles tools and scratch
files; users do not maintain a publication protocol. No on-page launch/approval/
status-write controls or schedules are enabled. Core and Packs can use different
lead configurations while sharing the same source standard.

New Spaces desktop boards include `refresh_button: true`. Set `refresh_chat` only
to the owning delivery lead's verified Codex thread/host/title using
[Refresh from a board](../../runbooks/spaces-refresh-runs.md#refresh-from-a-board).
Refresh board… opens that chat with a scoped draft; Ben presses Send. The lead uses
the resumable run adapter and confirms each destination. Without a bound chat, the
copy-request fallback stays usable; no placeholder contact or automatic session
selection is needed. The native Mac route is tested; phone/browser initiation is separate.

The older `tools.spaces.records` commands remain local Markdown diagnostics. Their
raw inspection output is not cloud-safe. Publish only the validated projection.


## File location controls

For an owner-requested board, the destination's ignored `.local/spaces.yaml` may
set `include_file_locations: true`. The default is false. On 2026-10-04 Ben explicitly
requested this for Monitoring Reliability's personal Bug fixes Page.

The board gains Copy board path and Show paths; each owned ticket gains Copy ticket
path beside its handoff prompt, plus optional queue-pointer and tracking-record paths.
Ticket means the registered original source when available, otherwise the scoped
queue ticket. The board path is its local board folder. These exact resolved locations
are the only opt-in exception to absolute-path exclusion. Free text, evidence bodies,
private notes, other-board records and cloud handoff text remain excluded or scrubbed.

Paths name the publishing computer, not whichever computer opens Spaces. Another
host refresh resolves its own roots. The controls reveal plain text on demand and
copy it, with selectable fallback if the embed denies clipboard access. No file is
opened or executed. Finder navigation uses Go → Go to Folder with the copied path;
the current embed integration has no verified native Finder action.

## Portable publisher setup

Each computer resolves the same VIEW and Page IDs through its own ignored bindings.
Use a distinct stable `host_id`; bind repository IDs to actual local checkout roots.
`publisher-checkpoint` records selected outgoing source facts; `transfer-publisher`
compares them on the incoming host and changes VIEW only after all managed Page
readbacks confirm. The runbook gives the complete connector exchange and partial-save
recovery. This moves publication only; existing lead capabilities and work ownership
remain separately configured. Two local checkout fixtures exercise the flow; live
second-computer readiness still requires an actual host test.
