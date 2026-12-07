---
name: os-morning-briefing
description: Daily 07:00 fleet briefing for agent-os.
---
Run `init session` for the homebase, then the board skill with `--fleet briefing`:
roll up every active board's briefing, the consolidated question register, dispatch
drafts pending approval, gate decisions queued, stalls and expired certificates.
Write to each board's briefings/ and to the synced mobile path from connections.yaml.
Charter: read boards + write briefings only. Never commit, never dispatch work.
