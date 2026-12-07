# Role Assumption & Engine Switching — roles live in the SYSTEM, not the engine

A "designer" or "reviewer" is a skill + a case + a baton. Any harness that shows up
can assume the role; the case is the memory, so every role is stateless between turns
— which is exactly why the whole system is phone-operable.

## Assuming a role (any harness, same shape)
1. Open the harness AT the case (or board) directory.
2. Run the init-session ritual: constitution → LANE → HALT check → newest parking note.
3. Take the one-line dispatch (from the steward's queue, a mailbox baton naming you,
   or the human): `Run /<skill> on <artifact path>`.
That's the entire protocol. Context travels in files; coaching never travels.

## Per-harness quickstarts
- **Claude Code (designer/conductor/any):** `cd <case>` → `claude` → paste the
  dispatch line. Skills resolve from ~/.claude/skills (the kit symlinks).
- **Codex CLI (reviewer/any):** `cd <repo>` → `codex exec "Run /plan-review on
  <case>/05_*.fix_plan.md"` (blocking, L2) — or interactive `codex` + the dispatch.
  Same SKILL.md files; the cross-runtime format was built for this.
- **Scheduled/night session:** the task prompt IS the dispatch; charter + certificates
  govern (see kit/automation/).

## Switching engines mid-case (a baton edit, not a renegotiation)
When a model struggles or you want different eyes:
1. **Park** the current holder's work: status `blocked|parked`, a downhill note —
   append-only; partial thinking is preserved, never overwritten.
2. **Reassign** `handoff_to: <engine>-<role>` (e.g. `codex-designer`).
3. The new engine assumes via the ritual above, grounding in the case trail —
   full provenance, zero contamination.
From the phone: one Dispatch line — "steward: switch case X's designer to codex" —
the board skill's `switch` verb performs the edit and queues the mailbox baton (L3).

## In-session role flips ("you're now the reviewer")
Allowed, labeled: the artifact header MUST carry `independence: none`. Default is
fresh-session assumption — flips cost context quarantine; the trail stays honest
about it. The two sacred gates (approach, exit) NEVER flip in-session.
