# Start or resume {lead_id}

Paste into a fresh Codex or Claude conversation with access to the canonical backend:

> Continue as `{lead_id}` for `{board_name}` in project `{project}`.
> Resolve the canonical Agent OS backend on this computer from the session's explicit
> binding or known checkout, and verify it contains the project and board paths below.
> Resolve all paths below relative to that backend. Installed skill copies are not
> a second backend. Ask only if the intended backend cannot be established.
> Read its `kit/skills/lead/SKILL.md`, `kit/skills/lead/references/board-operations.md`
> and `kit/skills/_shared/lead-registration.md`.
> Use `projects/{project}/{lead_config_path}` and `projects/{project}/{view_path}`.
> Recover current work and open follow-ups from the records. Register this actual
> session on role activation or resuming authorized operational work; a status-only
> question stays read-only. For an existing Spaces board, follow board-operations to
> publish the check-in through its designated publisher or record publication pending.
> Report session registration and confirmed board publication separately.
> Give me a brief status and the recommended next action. Preserve the configured
> execution mode and current handlers; do not start a duplicate run.

This portable handover prompt keeps the same semantic lead and synced records on
each computer. It is not proof of an active session. Keep any saved copy containing
a resolved absolute backend path under that backend's ignored `.local/` directory.
Local roots and publisher identity remain computer-specific. A source-code checkout
or a shared Page alone does not synchronize Agent OS records.
