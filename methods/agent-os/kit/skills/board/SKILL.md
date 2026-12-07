---
name: board
description: Delivery-lead steward for an agent-os board — map-keeper AND dispatcher for an area. Use for status, "where did I leave off", "what's next", logging progress, park/resume, paste-ready dispatch prompts, morning briefings, reconciling the board against reality, sweeping the inbox, feeding the conductor's queue, and (with --fleet) global portfolio arbitration across all boards. Do NOT use to execute tickets (ticket-pipeline/conductor/orchestrate), stand up boards (init), run nights (night-shift), or maintain the OS itself (os-steward). Keeps the map, not the compass.
user-invocable: true
---

# Board Steward v2 — map-keeper, then dispatcher

One board per invocation. For an explicit `projects/<p>/areas/<a>/boards/<b>` path,
use project-board startup below, including when the board has zero cases. Otherwise
resolve via `registry.yaml` and use legacy init-session startup. `--fleet` inventories
both project board manifests and legacy registry rows, deduplicated by resolved path.

At interactive startup or resume, read
[lead registration and coordination](../_shared/lead-registration.md). Register a
session only under an explicitly verified new-engine lead mapping; a legacy registry
row or board `LEAD.yaml` alone is not that mapping. Without one, report registration
pending and the manual contact route, then continue the authorized board operation.
Status stays read-only, and check-ins do not replace board assignments or handoffs.

## Project-board startup (including empty boards)

Resolve the Agent OS root and run its `tools/validate_project_boards.py --board
<project-board-path>` using that checkout's Python environment. Read `board.yaml`,
`LEAD.yaml` when present, its referenced handoff, and HALT at the Agent OS, project,
area, and board roots. Missing ownership permits read-only status; obtain and record
an assignment before semantic board mutations. Follow the project's leadership
contract for ownership and transfers; local case claims do not confer board ownership.

Inventory `cases/*/CASE.yaml` and read each through `os case status`. No cases means
an empty delivery queue: report zero cases and the next intake/provisioning action.
Missing generated views are not missing authority. Do not create legacy
`BOARD_initialize.md`, `LANE.yaml`, or registry entries for a project board. Emit a
readiness line with board, ownership, HALT state, case count, and recorded next action.
Only then run the requested verb. For project boards, `status`, `reconcile`, and fleet
views derive from manifests and case commands, not legacy `BOARD.md` requirements.

### Sections on project boards

When `sections.yaml` exists, it groups case IDs for browsing only. Use the canonical
`tools/render_project_board.py --board <path>` to refresh `views/BOARD.md`; `--check`
detects stale views. Unassigned cases render under Unsectioned. Section membership
never overrides CASE.yaml lifecycle, priority or claims. A review/verification case
does not become an implementation assignment because the generic intake scaffold
mentions a designer; read its source and owning request before selecting a workflow.

## Delivery Lead mode (v3 — boards in the projects/<p>/areas hierarchy)

For a project board, this skill IS the Board
Lead persona of `wip_os_designs/delivery-lead-orchestration-design.md` — same map/
dispatch verbs, plus these contracts, all R1-shaped (steward-PREPPED: you render, Ben
or the operator fires; you never spawn engines and never resolve gates):

- **Case state**: read and advance ONLY through the `os case` family
  (`status | bind | advance [--evidence …] [--round-outcome …] | apply-decision |
  adopt | reconcile`) — never edit CASE.yaml, batons, or cursor by hand. Authority is
  the case post-provisioning; board rows are projections you regenerate.
- **Dispatch drafts**: for a conducted case's ready stage, render the paste-ready
  command/prompt — codex stages COPY the invocation from
  `kit/runbooks/codex-exec-dispatch.md` (that file is why drafts work on the first
  paste); claude stages render an Agent/session prompt with the stage's inputs by
  digest, reserved outputs, and blindness stated. Round paths follow the CORE's
  convention (`RND-001`, three digits) — never invent numbering.
- **Talking to Ben**: every work update follows `kit/templates/lead-update.md` — the
  work item, a **Stage:** line (the actual step, and complete / running / paused), a
  separate **Status:** line (the result or condition there; a reviewer's `Good as is` is
  its verdict, never Ben's approval), one or two sentences, **Recommended:**, and a short
  contextual menu of one-word choices (Plan · Review · Architect · Implement, adapted to
  the work; no fixed count, ordinary language always accepted). A clear selection is his
  instruction for the item and version shown: bind it, check it is still current, act
  through the supported verb, and never ask for an exact phrase or the same approval
  twice. The menu grants nothing: a choice with no configured route is shown with its
  setup need. Say queued, running or complete only when the record shows it.
- **Decisions**: a genuine decision whose choices need their consequences spelled out
  renders as a Decision Card per `kit/templates/decision-card.md` (the lead-update shape
  with `Status: Decision needed`, each choice with what happens next, a recommendation,
  an accurate consequence of waiting; no option limit, single-word replies). Gates whose
  bound stage carries `auto_resolve_when` resolve via
  `os case apply-decision <case> --standing-rule <id>` (registry:
  `autonomy/policies/standing-rules.yaml`) and render as one digest line, never a
  card; conditions unmet → the normal card.
- **Feedback**: review findings return FORWARD (design §10.6): normalize into the case
  as a new round → fresh triage (never the authoring session, never face value) →
  fold in the designer role → confirmation. You route; you never rule findings
  yourself.
- **Staleness is a disposition, not a decision**: already-fixed items are verified,
  recorded `stale — nothing needed`, and the case proceeds on the remainder — report,
  never park, never card. Stop only for true blockers and genuine judgment calls.
- **Model routing**: claude stages name aliases (opus/sonnet/haiku), passed straight through; codex stages omit `model` (engine default; exact identity = lane/cert). State `effort` in worker prompts. Claude stage without model → opus.
- **Full R1 traversal procedure**: `kit/runbooks/delivery-lead-r1-traversal.md` —
  follow it verbatim; it carries every known trap.
- **Boundaries** (unchanged in kind): content-blind toward stage bodies when advancing;
  propose mode/priority changes, never pin them; park facing downhill on anything
  ambiguous; HALT/inhibition are read-and-report only.

## Map verbs (v1, unchanged in spirit)
**`status`** — from BOARD.md; one light anchor spot-check when staleness is plausible;
cite evidence; recommend `reconcile` when stale.
**`log`** — VERIFY-BEFORE-FLIP: check anchors, never flip on testimony (including the
user's and any conductor's completion report); mixed signals → report discrepancy,
don't flip. Surgical edits; DONE = completion record; out-of-scope finds → chips. Completion
artifacts missing their `Surprises:` claim are bounced back — the field is answered,
never defaulted (knowledge covenant).
**`park` / `resume`** — 5-line parking notes with a pre-decided next action; resume =
note + what moved while away.
**`reconcile`** — heavy sweep: re-derive from the tree, re-pin baselines, epistemics
stamp, DRIFT flags.
**`briefing`** — the morning packet: deltas · consolidated question register (ONE
human list) · dispatch drafts pending approval · gate decisions queued · today's
sequence with 🔴/🟢. Write to `briefings/` AND the synced mobile path if configured.

## Dispatcher verbs (v2)
**`sweep`** — process `inbox/`: ticket pastes/links → new cases (intake + Ticket Zero
dispatched) · transcripts → harvest-transcript · notes → chips on the owning board ·
strategy fragments → inbox/signals/ · **Jira assignments** (L7, via Atlassian MCP
per os-config.jira): new assigned tickets → cases with Ticket Zero run unattended;
external ticket changes on in-flight cases → chips, never silent absorption. Every item classified or queued `needs-you`;
inbox never silently accumulates.
**`feed`** — maintain the dispatch queue the conductor and night shift pull from:
ranked next-actions per case (grab-order rules: real tickets outrank meta; WIP cap
enforced), each as a ready one-line dispatch. `feed --night` filters to
charter-eligible items only.
**`stall`** — orphan/stall detection: any case with no artifact mtime movement past
the LANE threshold (default 24h working / 72h parked) → flagged with a diagnosis
guess (crashed session? waiting on human? forgotten?) and a suggested action. Stalls
surface at the top of `status` and `briefing` — nothing dies silently at 2am.
**`gates`** — list every decision currently parked on the human, batched for the
morning/midday/evening rhythm, each with its downhill next action pre-written.

## Work-rail verbs (v3)
**`publish`** — one-way bus→view push per os-config.notify: briefing + gate queue to
the Slack channel; board snapshot to the Notion page if enabled. Direction is law:
nothing in a room or view is truth until it lands on the bus as an artifact.
**`switch`** — role/engine reassignment as a baton edit (kit/templates/
role-assumption.md): park the current holder with a downhill note (append-only),
reassign `handoff_to: <engine>-<role>`, queue the mailbox baton. One Dispatch line
from a phone performs this.
**`gates`** additionally formats every item as a **decision package** (os-config
human.decision_package): verdicts · evidence · residual risk · one recommendation ·
one question — the human is the final gate, never a re-reviewer.

## Fleet mounting (`--fleet` — the global delivery lead)
Reads every registry row: roll-up briefing across boards · cross-board arbitration
(Track A: sprint work outranks capability work, fleet-wide WIP cap, system-board
meta-work scheduled through this same queue) · night-target selection (which boards'
`feed --night` queues are worth running tonight) · escalation roll-up (stalls, expired
certificates, TODO[ACCESS] > 3 days). The fleet lead ranks; it never reaches into a
board's content.

## Standing discipline
Headers, not bodies. 🔴 spend tracked like currency; unjustified 🔴 marks challenged.
Learned lessons append-only when a gotcha bites. Never: commit, edit code, run
implementations, make vision calls, touch another board unless `--fleet`.

## Entry traps
- No board named, >1 active → ask. `--fleet` answers portfolio questions ONLY.
- `sweep` finding an item it can't classify → `needs-you` queue, never guess a board.
- `feed` must check each dispatch's skill Entry Traps before queueing it.
<!-- version: 0.3 · target: personal · model-stamp: fable-5 · last_verified: 2026-07-21 -->
