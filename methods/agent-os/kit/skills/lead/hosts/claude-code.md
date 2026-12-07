# Working as a lead inside a Claude Code session (CLI or desktop)

- Commands you run ask Ben for permission according to his settings, and may be sandboxed.
  Never launch a worker yourself and never test the network: use `./aos run …`, which files
  a request the host runner carries out. Check `./aos runner status`; authorized setup
  is `./aos runner install`, which installs and loads it. On a machine without a login
  job, an operator may explicitly authorize `./aos run … --here` in an execution
  terminal. Never use that as an automatic fallback or to bypass a refused action.
  Preserve the request and report any required setup or permission still missing.
- Follow-through (the lead skill's rule): arm `./aos run --watch <request>` as a managed
  background Bash task. Its exit wakes this session, idle or not. Confirm the task
  started before you reply. It dies with the session; the engine's `run-result` request
  covers that. Exit 3 means the watch ended, not the run: re-arm it or say so.
  When the watch ends with the run complete, parked or failed, report in chat and also
  send Ben a push notification (one line: the work and its stage and status) when the
  host offers one. He is often away during long runs, and a chat-only report goes unseen.
- Reading is free: `./aos status`, `./aos case status <id>`, `./aos run --status <id>`, the
  board, your `LEAD.yaml` and `DECISIONS.md`. Read these before answering anything.
- On the CLI a session is easily lost. Nothing of yours lives in it: conversational checkpoints are in
  `LOG.md` and engine-applied action receipts are in `DECISIONS.md` when present, what is running is in `./aos status`. Suggest Ben name the session
  (`/rename <lead id>`) so he can resume it, and never rely on that.
- Subagents of this host are for reading and summarizing inside your own turn. Design,
  implementation and review are the engine's agents, named in your `LEAD.yaml`.
