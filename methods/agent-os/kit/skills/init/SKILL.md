---
name: init
description: Universal initializer — the required first step for standing up, adopting, resuming, or certifying anything in agent-os. Use whenever a session starts on a board, a new board/pack/case is created, a night shift is about to run, the user asks "set me up / initialize / am I ready / stand up a board / resume", or a fleet readiness sweep is wanted (init --verify-only). Idempotent create-or-adopt-or-repair — NEVER re-bootstraps something that exists. Do NOT use to do the work itself (ticket-pipeline) or to manage a running board (board skill).
user-invocable: true
---

# INIT — Verify → Converge → Certify

One pattern, four targets. INIT never fails: it **downgrades and queues** — the output
is always a certificate at some tier plus a typed TODO list of what blocks the next tier.

## Targets

**`init homebase`** — verify the install: registry.yaml parses, homebase path real,
skills/agents symlinked, guardrails present. Converge: fix links, stub missing pieces.
Certify: homebase READY + per-board summary from the registry.

**`init board <name-or-path>`** — the entity initializer (create-or-adopt-or-repair):
- Missing → create from `boards/_TEMPLATE/`, fill LANE.yaml interactively (scope, packs,
  mount), add the registry row.
- Exists → ADOPT: read BOARD_initialize.md then BOARD.md; verify drift anchors (recorded
  commit/versions vs tree, referenced files exist, registry row matches location);
  repair surgically; never treat as brand new.
- Then walk the bound packs' TODO ledgers and surface the TODO[HUMAN]/[ACCESS] items.

**`init session`** — the amnesia cure, run at the top of any working session:
for `projects/<p>/areas/<a>/boards/<b>`, follow the project-board startup in
`kit/skills/board/SKILL.md`, even with zero cases. Do not apply the legacy scaffold
requirements below to that hierarchy. For legacy boards,
read (in order) the board's BOARD_initialize.md → LANE.yaml → HALT check (board root +
homebase) → last parking note → registry row. Output ONE readiness line:
`SESSION READY — board <x>, tier <t>, HALT clear, resuming at: <pre-decided next action>`
plus anything that changed since the parking note. Only then take instructions.

**`init run <shift|dispatch>`** — preflight before any autonomous window:
LANE.yaml night config validated **against the board's certificate** (knobs may go down
freely; a knob above the certified tier = refuse to start) · HALT check · credential
posture is read-only · budgets, escalation target, briefing destination declared ·
**plant-and-detect test**: write a temp HALT, confirm the runner refuses, remove it.
Any failure → run refused, reason queued.

**`init human --area <pack>`** — Area Zero (the rockstar layer): from the pack's
process/questions sections produce: access inventory (have/needed/how-to-request),
worksurface map (repos, consoles, dashboards, channels — never assumed), people map,
2–3 canonical org examples, tooling check, five-minute briefing, candidate first rep.
Output = a seeded case + readiness score for that area.

**`init corpus`** — the local-corpus target: walk repos.yaml; clone managed rows
(shallow, single-branch) under repos/; verify linked paths resolve (READ-ONLY — never
fetch/pull a linked working tree); record last-synced stamps; report remote-only rows.

**`init deck`** — per-host console target: verify AGENT_OS_ROOT + deck/scripts
executable + tmux (+ sox/whisper for voice tier); walk DECK-SETUP-GUIDE with the
human; run this host's SD-level drill (e.g. SD-L2: an approve lands as a correct
DECISION artifact); stamp the host's deck certificate with evidence.

**`init level <N>`** — the ladder target (LADDER.md): verify the level's
prerequisites (incl. lower certificates in os-config.yaml) → walk its setup → run its
**drill** (a witnessed test with evidence saved to boards/system/state/ladder/) →
stamp `ladder.certified.L<N>` or name the gap and downgrade-don't-fail. Certificates
expire on their triggers; the os-steward healthcheck re-probes them.

**`init connections`** — the connectivity target: walk `connections.yaml`; probe each
system with its cheap read (`gh auth status`, `gcloud projects list`, `az account
show`, `kubectl config get-contexts`, an Atlassian MCP ping); record posture
(read-only verified / mutating-capable ⚠ / absent); generate the **TODO[ACCESS]
queue** with each system's exact request path from its pack §3; and for newly-verified
read-only connections, queue a **harvest-live-state** session (harvest skill mounting:
inventory reality into the pack as [OBSERVED] with command provenance). Prefer
credentials that CANNOT mutate; the registry records where creds live, never values.

**Config-on-first-run (all targets):** skills owning a `config.json` get it created
interactively on first run (ask once, write, skip forever after) — never re-ask what
config already answers, never proceed on guessed config.

**`init --verify-only`** — fleet sweep: run the verify phase across every registry row;
emit a one-table readiness dashboard (board · tier · certificate · open TODO[ACCESS/
HUMAN] · staleness flags). Never converges/changes anything in this mode.

## Certification tiers

`manual` (default — human drives everything) → `dispatched` (steward-prepped prompts,
human fires) → `night-certified` (may run unattended within night charter).
Requirements to certify `night-certified`: HALT wiring test passed · read-only posture
verified · budgets + escalation + briefing destination set · parking-note ritual
present · at least one clean dispatched run on this board.
**Expiry / re-cert triggers:** board dormant >30 days · kit version bump · model change
· any HALT event · LANE.yaml edits to night knobs.

## Output contract

```markdown
---
init_target: homebase|board|session|run|human|fleet
status: certified|downgraded|refused
tier: manual|dispatched|night-certified
---
## Verified   [what held, with anchors]
## Converged  [what was created/repaired]
## Certificate [tier + expiry triggers]
## Queue      [typed TODOs blocking the next tier]
```

## Rules

- Idempotent: re-running INIT on a healthy target changes nothing and says so.
- Never modify a board's learned-lessons section or a sacred ticket.
- Registry is the single source of board locations; INIT keeps it true (location moved →
  update row, re-anchor).
- Entry trap: `init run` without a prior `init session` in the same context runs the
  session step first automatically.
