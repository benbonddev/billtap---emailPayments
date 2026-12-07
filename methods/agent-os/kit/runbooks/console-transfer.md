---
name: console-transfer
description: Move the Claude Code console (`./aos console`) onto another computer, such as the platform-engineering work computer, and stand up the first real project on it. Fires on "set up the console at work", "transfer the console", "first run on a new machine".
user-invocable: true
runbook: true
---
# Console transfer — runbook

**Start here on a new computer.** Read `tools/console/GUIDE.md` (what the console is and how it
works) and `communications/front-desk/COORDINATOR.md` (the coordinator on Claude, reached from the
phone) once, then follow the steps below in order. They stand up both: the console to see the work,
the coordinator to move it. Run `./aos console doctor` first; its output is the checklist.

The console is a module of the Agent OS checkout, not a separate install. Moving it means
moving the checkout, installing two tools, describing one project, and running one command.
Everything the console shows is read from records under `projects/<id>/`; nothing lives in a
database, so a project that renders here renders there.

## What travels

- **The checkout.** Everything `git status` shows as new or changed and that the console runs
  on: `aos`, `tools/aos/`, `tools/spaces/`, `tools/console/`, `tests/test_console.py` with
  `tests/console_fake_claude.py`, `kit/templates/console/`, `kit/templates/setup/console/` and
  `kit/templates/setup/board/`, the skills `os-setup-console`, `os-setup-board` and
  `front-desk-claude`, this runbook, and the relay seats `agents/front-desk-*.yaml`. Ben decides
  what to commit; the work computer clones or pulls. `.local/` is ignored and never travels: chat
  sessions, the page cache and the launchd plist are per computer.
- **The work project** `projects/platform-engineering`, in this shape: `PROJECT.yaml`,
  `views/project/CONSOLE.yaml`, `releases/<version>/RELEASE.yaml` with evidence paths, one area
  with one board (`board.yaml`, `VIEW.yaml`, `START.md`, `delivery-lead/LEAD.yaml`, `work/`),
  and a queue under `backlog/<area>/`.
- **Skills to pack** (installed copies are instructions; the checkout is the backend):
  - `os-setup-project`, `os-setup-area`, `os-setup-board` (local-only: the console is the
    destination, no Spaces pages), `os-setup-delivery-lead` — the tree the console reads.
  - `os-setup-console` — Home sections, release readiness, the phone relay seat.
  - `os-setup-agent` — a worker seat when runs should happen from the console's controls.
  - `front-desk-claude` with `references/console-cards.md` — the phone path.
  - `os-launchd` — if the console should be always on (the plist is written by `install`).
  - `init` / `os-steward` — readiness sweeps once more than one project is live.
- **Guides**: `tools/console/GUIDE.md` (what it is, vision, design, how to extend), `tools/console/README.md` (routes, flags, limits), the `CONSOLE.yaml` example in it,
  `kit/templates/console/controls/README.md` (what each control files), and
  `kit/templates/board-view/README.md` (board VIEW subjects).

## Preconditions (verify, don't assume; downgrade-don't-fail)
- [ ] Python 3.11+ with `yaml` and `jsonschema` · verify: `.venv/bin/python3 -c "import yaml, jsonschema"` · fail → `python3 -m venv .venv && .venv/bin/pip install pyyaml jsonschema`
- [ ] Claude Code CLI on PATH and logged in · verify: `claude auth status` shows `"loggedIn": true` · fail → `claude login` (pages and cards work without it; only the in-page lead needs it)
- [ ] The checkout is the one `./aos` resolves · verify: `./aos console doctor` prints the expected root
- [ ] Optional: Tailscale for phone browsing · verify: `tailscale ip -4` · absent → the phone uses cards through Remote Control instead

## Steps (each: action → verification → on-failure branch)
1. Clone or pull the checkout; create the venv · verify: `./aos console doctor` runs and lists python with yaml · fail → preconditions.
2. Run the doctor before anything else · verify: no `fail` lines (those are machine blockers: python, yaml, jsonschema, an unwritable `.local`) · "no project" is a `warn` that routes to step 3, never a stop · other `warn`/`note` lines name the next skill or command for each gap. Keep the output; it is the checklist for steps 3 to 6.
3. Stand up the real project with the setup skills, in order: `os-setup-project` → `os-setup-area` → `os-setup-board` (local-only) → `os-setup-delivery-lead` · verify: `./aos console doctor --project <id>` shows the board, its LEAD.yaml, its START.md and a seat (disabled) · fail → rerun the skill that owns the missing file; never hand-write what a skill owns.
4. Describe the project for the console with `os-setup-console`: Home sections in `views/project/CONSOLE.yaml`, a `releases/<version>/RELEASE.yaml` when releases matter, and the relay seat `agents/front-desk-<id>.yaml` · verify: doctor shows `home: views/project/CONSOLE.yaml`, `releases/ present` and the relay seat · the seat stays disabled; `ask` needs only its registration.
5. Confirm nothing was enabled: `grep -l 'enabled: true' agents/*.yaml` lists only seats Ben enabled himself · fail → set it back and report.
6. First run: `./aos console` · verify: the browser opens `http://127.0.0.1:8765/`, the project home and each board render, and editing any work record updates the page within two seconds (SSE) · fail → `note:` lines on stderr name the unreadable file.
7. Prove the lead: open a board, Talk to the lead, ask for the status of one work id · verify: an answer grounded in the record, the record untouched · fail → `claude auth status`, then `.local/console/chat/<view>.json` for the session id.
7a. The coordinator on Claude (no Codex at work), before the phone proof: run `os-setup-dot` with runtime `claude` for the work project · it proposes the connection row and the policy grant and applies them in the shape you ask for when you say go, then runs the desk's setup and `./os front-desk-claude prepare --profile <profile>` · you run `./os front-desk-claude install` and `start` yourself · verify: `status` shows the session and the profile.
8. Prove the phone: first make sure the Front Desk admits the project and that the session's computer binding names this checkout as its local backend (the Front Desk skill refuses cards otherwise; that is correct) · then from the Claude app on a Remote Control session, "Show me the <project> cards" · verify: the Front Desk gives the grounded answer and pastes `./aos console cards --project <id>` output as Interpretation · then "Ask the <board> lead …" · verify: `./aos request list --project <id>` shows the request from `front-desk-<id>`. Report phone readiness separately from local card rendering: cards can render here while the Front Desk is not yet bound.
9. Optional always-on: `./aos console install`, then run the two printed commands yourself · verify: `launchctl list dev.agent-os.console` exits 0 and doctor shows `loaded`.
10. Optional phone browsing: `./aos console --bind tailscale --no-open` · verify: the Tailscale address opens from the phone's browser, read-only; chat and session starts answer 403 there by design, and `AOS_CONSOLE_URL` must name the Tailscale address for the cards' Open-on-Mac links.

## Triage ladder (before asking the human)
page empty or 500 → stderr `note:` lines → the named file's schema line (`aos-board-view-v1`, `aos-project-view-v1`, `aos-console-project-v1`) → `tests/test_console.py` on the fixture → `.local/console/cache/` cleared (safe; it is rebuilt) → still open → report with the doctor output attached.

## Stop conditions
Doctor prints a `fail` line (python too old, no yaml or jsonschema, `.local/console` unwritable). "No project" is not a stop; it is step 3. Never enable an agent, load launchd, or commit to resolve a gap; those are Ben's.

## Outputs
A running console on the new computer, the doctor output saved as the first-run record under
`projects/<id>/` wherever that project keeps evidence, and the list of `warn`/`note` lines Ben
chose to leave open. `Surprises: none | → routed to <path>`
