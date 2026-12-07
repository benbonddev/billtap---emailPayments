# BillTap Project Lead working guide

Use this guide only for BillTap Agent OS project operations. It supplements the live
project contract at `projects/billtap/LEADERSHIP.md`; the live project files win when
assignments or operating state differ.

## 1. Resolve the two repositories

Find the Agent OS root by verifying all of:

- `CANON.md`;
- `os-config.yaml`; and
- `projects/billtap/PROJECT.yaml` with `id: billtap`.

Resolve the BillTap application root from an explicit path first. Otherwise accept the
parent of the Agent OS root only after verifying it is a separate Git repository with
BillTap's `AGENTS.md`, a `package.json` named `BillTap`, and `src/App.tsx`. Never persist
the discovered machine-local absolute path as portable project configuration.

Record source evidence using paths relative to the owning repository. Before modifying
either repository, inspect its working tree and protect pre-existing changes.

Run every Agent OS command with the working directory set to the resolved Agent OS
root, using its `.venv/bin/python`. This also applies when invoked from BillTap or a
linked global skill. Resolve delegated skills by reading their canonical
`kit/skills/<name>/SKILL.md` there; they need not be separately installed in the caller.

## 2. Start a project-lead session

Read in this order:

1. `projects/billtap/knowledge/PROJECT_CONTEXT.md`;
2. `projects/billtap/PROJECT.yaml` and `LEADERSHIP.md`;
3. live board manifests matching `areas/*/boards/*/board.yaml`, each board's `LEAD.yaml`
   and its referenced immutable handoff;
4. case manifests matching `areas/*/boards/*/cases/*/CASE.yaml`;
5. backlog status through the supported read-only command; and
6. relevant BillTap source and owning module documents.

Classify observations as verified, supported inference, conflicting, stale, or
unverified. Start with the requested scope; expand only enough to resolve authority,
dependencies, or blast radius.

## 3. Create or adopt an area and board

An area is an enduring BillTap domain. A board is one coherent delivery queue within
that area. A case is one bounded outcome managed by the board.

Before creating anything:

- search `projects/billtap/areas/`, backlog configuration, workspaces, and application
  module docs for existing queues;
- identify the proposed scope, lead surface, and priority authority;
- decide how older boards will be indexed, adopted, frozen, or retained as technical
  evidence; and
- check for overlapping area ownership.

The minimum active board manifest is:

```yaml
schema: aos-board-v1
id: monitoring
project_id: billtap
area_id: monitoring
name: Monitoring delivery
status: active
```

Its path is:

```text
projects/billtap/areas/monitoring/boards/monitoring/board.yaml
```

Also create `LEAD.yaml` from `references/leadership-records.md`, initially unassigned
unless Ben has named the lead. A new board with zero cases is usable for status and
intake planning. `$board` selects project-board startup by its path, without requiring
legacy initialization files or a registry row. Missing generated views are normal.

Use lowercase stable identifiers. Create additional board-local directories only when
their producer needs them; case provisioning and trusted transitions materialize their
own paths. Generated board views are projections and should be rendered from case
state rather than maintained as a second authority.

Update backlog area ownership only after tracing the application paths. Shared runtime
or public-facade files may be cross-cutting dependencies rather than exclusively owned
by a module area.

Run at minimum:

```text
.venv/bin/python tools/validate_project_structure.py
.venv/bin/python tools/validate_project_boards.py \
  --board projects/billtap/areas/monitoring/boards/monitoring --require-lead
```

Use the actual new board path. The first command validates the project scaffold; the
second validates the board identities, case membership and leadership/handoff record
shape. Neither certifies runtime readiness or cross-computer ownership. Run more
specific backlog, case, artifact, or autonomy validation when those surfaces changed.

## 4. Decide between one board and several

Within a board, optional `sections.yaml` uses `aos-board-sections-v1` with a `sections`
list; each entry has `id`, `title`, and `cases` (case-directory names). Sections group
work such as Review & Verification, Features & Improvements, and Bugs & Hardening.
They carry no execution status or priority. A case belongs to at most one section;
unassigned cases stay visible. Validate with the board validator and render the view
using the canonical `tools/render_project_board.py --board <board-path>`; pass
`--check` to detect drift. The Goals area is the first live example.

Keep one module board when feature work, bugs, and architectural remediation compete
for the same sequencing and dependencies. Use categories or generated views to examine
work types without splitting authority.

Create another board only when the candidate has:

- a durable outcome distinct from the parent queue;
- multiple cases rather than a single large ticket;
- its own milestones and ordering;
- a lead who can manage it independently; and
- an explicit dependency relationship back to the parent or project portfolio.

Do not split solely because the module is large or because "features" and "bugs" have
different names.

## 5. Run routine lead operations

For project status, report active/warm/dormant boards; active, parked, blocked, and
decision-waiting cases; live backlog counts; cross-board dependencies; stale
projections; and one recommended next action.

For a single board, use `$board` with its explicit path. For backlog organization, use
`$os-backlog`. For case creation, use `$os-case-provision`. For case state, use the
supported `os case` commands. Read those skills when routing to them; this guide does
not reproduce their mechanics. Read each delegated skill from the canonical Agent OS
checkout. For an empty board, report zero cases and a concrete next intake action;
create the first case only from an explicitly routed source through case provisioning.

## 6. Work from different computers

A useful assignment is:

| Computer | Active role |
|---|---|
| interactive primary | BillTap project lead and cross-board arbitration |
| module computer A | Monitoring Board Lead |
| module computer B | Analysis Board Lead |

Each computer clones both repositories locally and installs the kit skill. All Board
Leads integrate the same Agent OS coordination branch, while BillTap implementation may
use separate source branches.

Safe concurrency:

- all computers may read the project;
- different computers may manage different boards;
- one computer manages a particular board at a time, as recorded in its `LEAD.yaml`;
- one valid claimant acts on a claimed case; and
- project-wide rollups, policy, registries, and shared decision ledgers have one writer
  during an update.

Git is the durable transport, not a shared live filesystem. Filesystem locks and case
compare-and-swap checks do not span independent clones.

## 7. Prepare a board checkpoint

Before the change, fetch and fast-forward the selected coordination branch, verify the
expected board/case revision, and account for local changes.

After the change:

1. stop at a valid artifact boundary;
2. inspect all changed paths, including global records emitted by trusted transitions;
3. validate the complete transition;
4. prepare one focused coordination commit;
5. fetch again and integrate intervening changes;
6. stop for semantic reconciliation if the same board, case, or shared authority
   changed remotely; and
7. publish only through the approved named remote under a direct interactive Git grant.

Never force-push to resolve coordination. Long-lived per-board Agent OS branches are
not parallel authorities; their accepted work must enter the selected coordination
branch before another computer treats it as current.

## 8. Transfer a board

Follow `references/leadership-records.md` for the required tracked offer and acceptance.
The outgoing lead quiesces board workers, reconciles claims, writes the immutable
handoff, and publishes `LEAD.yaml` in offered state. The incoming lead verifies both
repositories, case status and local readiness, then publishes acceptance before
resuming. Report the offered commit SHA; persist it in the receiver's acceptance.

Chat history, copied `.local/` state, timestamps, and verbal completion reports are not
handoff authority.

## 9. Install the skill on another computer

Once the skill is present on that computer's accepted Agent OS coordination revision,
make it discoverable to the local command-center runtime. For a task that opens at the
Agent OS repository, create a machine-local link from the runtime's global skill root:

```text
ln -s <agent-os-root>/kit/skills/billtap-project-lead \
  <codex-skill-root>/billtap-project-lead
```

Use the equivalent Claude skill root when that harness should lead the project. The
link is machine-local and must be created independently on each computer.

For tasks opened from the BillTap application repository, link the same canonical
skill into its local runtime surfaces. With Agent OS nested at `<BillTap-root>/agent-os`,
run from the BillTap root:

```text
mkdir -p .agents/skills .claude/skills
ln -s ../../agent-os/kit/skills/billtap-project-lead .agents/skills/billtap-project-lead
ln -s ../../agent-os/kit/skills/billtap-project-lead .claude/skills/billtap-project-lead
```

An existing correct link is already installed; do not overwrite an existing directory
or a different link blindly. Verify every link resolves to the intended canonical
`SKILL.md`. For a non-nested checkout, use a machine-local absolute link and keep it
untracked. Create global links independently per computer. Relative nested links are
portable only when both repositories use the documented layout.

Do not use managed kit-sync copies for this role: it operates on the canonical project
and its complete tool environment. The original 0.1.0 installation copied incomplete
support tools into BillTap. When upgrading, inspect its skill and root install receipts,
back up the old copies, and remove only unchanged files owned by that installation.
Preserve modified files and support paths shared by other skills. Then create the links
above. No Agent OS support tools should be installed at BillTap's `tools/` for this role.
Installation does not copy authentication, schedules, certificates, or `.local/` state.
