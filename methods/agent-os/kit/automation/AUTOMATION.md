# Automation & Mobile Conventions

## The scheduling ladder → this system
- **Desktop scheduled tasks** (local; prompts stored as SKILL.md under
  `~/.claude/scheduled-tasks/`; settings allow-rules apply to their sessions) = the
  **night shift's ignition** and the daily rhythm. Templates below — copy each folder
  into `~/.claude/scheduled-tasks/` and set the schedule in the Routines page.
  Because allow-rules apply, the night charter is MECHANICALLY enforced.
- **Routines** (cloud, research preview; fresh repo clone + committed skills;
  schedule/API/GitHub-event triggers; runs with your machine off) = repo-scoped
  recurring chores and event triggers. Personal repos first; WORK repos only after an
  org policy check. Note their default push-guard (claude/ branches) is looser than
  our rule — our agents still never push; treat Routines outputs as drafts.
- **/loop** = in-session watching only. **Cowork scheduled tasks** (connectors +
  Claude-account files; no local folders) = the signals-digest / research lane.

## Templates (in scheduled-tasks/)
- `os-morning-briefing/` — 07:00 weekdays: board --fleet briefing → briefings/ +
  synced mobile path.
- `os-night-shift/` — 23:00: init run → night-shift on the fleet lead's night targets.
- `os-gardener-weekly/` — Sun: os-steward healthcheck + scoreboard + pack staleness.
Set each task's permission mode deliberately; do a supervised first run and grant
always-allow per tool ONLY within the charter.

## Mobile (iPhone) operating pattern
1. **Read**: policy-approved project projections may be exported through the logical
   destination in `os-config.yaml → rails.synced_read.destination`; its concrete path
   exists only in `.local/rails.yaml`. The global briefing and board are never copied.
2. **Start**: Dispatch from the Claude app fires a new session (approve drafts from
   the train). Treat Dispatch with respect: it has real access to your machine.
3. **Supervise**: Remote Control attaches to a RUNNING session; every tool call needs
   your explicit approval — your midday human-gate pass IS this feature.
4. **Inject**: an iOS Shortcut that appends a text note into `inbox/` — the sweep
   picks it up. Phone-to-inbox through the file system: bulletproof by construction.
Gate batching: morning (briefing + approve drafts) · midday (Remote Control pass) ·
evening (park + arm the night). Three touches, not thirty interruptions.
