---
name: os-setup-board
description: Create or finish setting up an Agent OS board with its delivery lead, work records, and its presentation — OpenAI Codex Spaces desktop/mobile Pages, or local-only for the Claude Code console. Use for “create a board for X” or “set up a Monitoring board”; reuse matching existing resources.
---

# Set up a usable board

One request covers the board, its standard delivery lead, and its visual workspace.
Default to a handoff-only lead and desktop plus native mobile Spaces presentations.
Honor explicit local-only or different lead choices. Local-only means the Claude Code
console (`./aos console`) is the destination: the board's VIEW.yaml, work records and
START.md are everything it needs, with no Pages, bindings or publication grants. A
computer without the Pages connector, or a request that names the console, is local-only.
Creating a board does not start workers, enable agents, schedule work, or activate a
conversation as its lead.

## Find the intended home

Resolve the canonical Agent OS backend from the session's explicit binding or the
known checkout; verify its projects and existing configuration. Installed skill
copies are instructions, not a second backend. Run commands and resolve `kit/...`
paths below at that backend. Infer project, area and effort from the request and
existing boards. “Monitoring” names an area, not necessarily a new board. Ask only
when the effort, backend, ownership or audience remains materially ambiguous.

Read the backend's `kit/standards/board-standard.md` and
`kit/templates/setup/board/DEFINITION.yaml`. Search area/board manifests by ID and
purpose before creating anything. Reuse a matching board and finish missing setup;
never reset its queue, lead capabilities, work, Page IDs, or publisher. Preserve
legacy board history; adoption is a deliberate mapping, not an automatic migration.

## Assemble the local board

Use the definition and these templates from the canonical backend:
`kit/templates/setup/board/AREA.yaml`, `kit/templates/setup/board/VIEW.yaml`,
`kit/templates/setup/board/queue.yaml`, `kit/templates/setup/board/README.md`,
`kit/templates/setup/board/START.md`, `kit/templates/setup/area/board/board.yaml`.
Substitute discovered values as valid YAML scalars (serialize user text; do not
interpolate it as YAML syntax). Create only missing files; merge keyed registrations
into existing documents without replacing unrelated entries. Create directories only
inside the selected project; keep host bindings under its Agent OS root's `.local/`.

- For a new area use the native AREA template. Register the board, queue and semantic
  lead in `AREA.yaml`; set the same owner in `board.yaml`. Do not invoke the legacy
  area setup's `backlog/backlog.yaml` append or create a second priority list.
- Reuse the area's registered queue where appropriate. Initialize an empty queue only
  when absent; never overwrite a shared queue. Start an empty board with `items: []`,
  not example tickets. Add requested work using the board-operations recipe below.
- Delegate lead setup to the canonical
  `kit/skills/os-setup-delivery-lead/SKILL.md` with the resolved board scope. Default
  `runs_work: 'no'`, `agents: {}`, no cadence/delegation, and a disabled manual seating.
  Choose the existing runtime or the current host; Codex uses delivery-lead-codex,
  Claude uses delivery-lead. One registered seating suffices for interactive identity
  lookup from either host. A different conducted runtime needs its own seating.
- Set LEAD context deliberately: own board, useful area guides and relevant backlog
  roots. Broad context is allowed. It does not extend ownership or cloud disclosure.
  Generate a portable START.md with the semantic lead ID and backend-relative paths.
  Retain the template's instructions to resolve the backend on the receiving host;
  do not embed an absolute checkout path in the shared file. If useful, save a
  host-resolved copy under the backend's ignored `.local/` directory. Missing optional
  notes are harmless.
  Retain the startup handoff's session registration and board refresh/pending-publication
  steps. Setup creates the role and startup button; the actual lead conversation later
  supplies its own check-in. Verify both guidance links when finishing an existing board.

For lead configuration use the canonical templates:
`kit/templates/setup/delivery-lead/DEFINITION.yaml`,
`kit/templates/setup/delivery-lead/LEAD.yaml`,
`kit/templates/setup/delivery-lead/agent.yaml`,
`kit/templates/setup/delivery-lead/DECISIONS.md`.
Continuity templates are `kit/templates/setup/project-lead/LOG.md`,
`kit/templates/setup/project-lead/OPEN.md`, `kit/templates/setup/project-lead/STANDING.md`,
`kit/templates/setup/project-lead/REVIEWS.md`. Create notes on first useful content;
readiness does not depend on empty notebooks. Read the canonical
`kit/skills/lead/references/board-operations.md` for operation recipes.

## Local-only: the Claude Code console

Skip the Spaces section entirely. Verify with `./aos console doctor --project <project>`:
the board, its LEAD.yaml, START.md and a disabled seat should each show as present. Home
sections, releases and the phone relay seat belong to `os-setup-console`; delegate when
the request asks for them. Report the board route `http://127.0.0.1:8765/b/<view-id>`
and the startup prompt as the handover; **publication** does not apply.

## Connect and publish Spaces

Spaces here means **OpenAI Codex Spaces**. Use the available Pages connector and its
write-page guidance. The user's request to create this complete board authorizes its
Pages and exact board-view publication grants; do not ask again for these steps.
Infer the existing area container and owner-only audience, verifying actual sharing.
If discovery reveals a different/shared audience, resolve that choice before disclosure.

1. Discover/reuse the appropriate parent and matching Pages. Read any reused Page and
   its guidance before editing. Create the desktop and native mobile overview Pages
   through the connector. Save each returned Page ID to the host binding immediately,
   so a partial setup can resume. After an uncertain creation, discover/read the result
   before another create; do not manufacture IDs or blindly create duplicates.
2. Bind VIEW destination aliases through `.local/spaces.yaml` (template:
   `kit/templates/board-view/spaces.local.yaml`). Preserve this host's stable host_id,
   other bindings and existing designated publishers. A new host does not take over
   an existing board; use the publisher transfer/recovery runbook if needed. If first
   setup, choose a unique stable alias for this computer and record it there.
3. Verify exact owner/principal and current sharing. Add only the new `spaces:<page_id>`
   destination IDs and `board-view` profile to the project's existing data policy,
   preserving all other settings and recomputing its record digest through the existing
   `tools.autonomy_contracts.record_digest` helper after updating revision/time. Do not loosen an explicit deny or change sharing to make a check pass.
   Missing policy/account authorization is reported specifically; local setup survives.
   For a new host binding created by this authorized setup, set `publication_enabled: true`
   once destination/policy checks pass. The template starts false until then. Preserve an
   existing deliberately disabled binding; report that choice instead of silently
   reactivating it. An explicit user request to activate it supplies that instruction.
4. Default mobile to native table and inline ticket detail; add stable ticket-detail
   Pages when work needs longer readable detail. Each such Page gets its own binding,
   sharing check and exact grant. No fake or empty ticket Pages are needed for an empty
   board. Link desktop/mobile counterparts in ordinary Page prose outside managed blocks.
5. Include `refresh_button: true` for the desktop board. Follow the **Refresh from a
   board** section of `kit/runbooks/spaces-refresh-runs.md`: resolve the owner from
   board.yaml/LEAD.yaml, find that lead's recorded chat, and verify the real thread ID,
   app host ID and title through the app tools before setting VIEW.refresh_chat.
   Each board targets its own lead; never copy another board's route or automatically
   choose whichever session checked in most recently. Reuse the current appropriate
   chat. Create one only when Ben explicitly requests a new chat, using this board's
   START.md and existing lead identity; do not enable workers. Without that authorization
   or a verified contact, keep the copy-request fallback and report the connection pending.
   The tested Mac control opens a draft; Ben presses Send. It does not silently dispatch.
   Preserve this host's routing during a refresh; a publisher move needs route verification
   on the new computer. Phone/browser initiation needs separate testing.
6. Validate, capture, publish and read back using the canonical
   `kit/runbooks/spaces-board-publisher.md`. This is the supported connected-session
   flow, not a new headless publisher. Never upload raw lead logs or local inspection
   dumps. If Page tools are unavailable, complete local setup and record the exact
   pending destinations; do not call it published or create a second local board.

## Check and hand over

Run from the backend with the resolved VIEW path:

```sh
.venv/bin/python -m tools.spaces.records check --view <VIEW-path>
.venv/bin/python -m tools.spaces.records render-board --view <VIEW-path> --write
.venv/bin/python -m tools.spaces.cli check --view <VIEW-path>
```

Resolve the semantic lead through `tools.aos.leads.find_lead` and validate its seating
with `aos doctor agent <agent-id>`. Publication readiness and worker execution readiness
are separate. Validate saved desktop/mobile content through the runbook; phone rendering
is confirmed only by a real phone check, not a desktop width simulation.

Return board location, lead ID, desktop/mobile links, the portable startup prompt,
defaults chosen and any remaining setup. Distinguish **local ready**, **publication
pending/partial/confirmed**, **refresh route bound/pending**, **button opening tested/untested**,
and **phone display tested/untested**. Follow `kit/runbooks/spaces-refresh-runs.md` for
ordinary resumable board refreshes; publication readback does not prove a client click.
Do not create a
new Codex conversation unless the user requested one. No notifications to other leads
or chats are required merely to register the board in the area directory.
