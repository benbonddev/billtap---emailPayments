# Working as a lead inside a Codex session

- Your host may restrict network, writes and child processes. Use `./aos run …`, which
  always files a request for the host runner; never launch a worker or probe the provider
  from this session. `./aos runner status` verifies the loaded job, not project access;
  `./aos runner check --project <project> --wait 15` checks repository access in that job.
  A refused run with no claim can be retried once after successful host checks under
  Ben's existing instruction; a second approval phrase is not required. Host setup,
  when authorized, is `./aos runner install` through the host's approval mechanism.
- Follow-through (the lead skill's rule): in the Codex app, a thread heartbeat follows a
  run. It checks `./aos run --status <request>`, stays quiet while nothing has changed,
  reports the outcome, then stops. Codex CLI has no verified wake: say that automatic
  follow-up is unavailable, and when to look.
- Reading is free: `./aos status`, `./aos case status <id>`, `./aos run --status <id>`, the
  board, your `LEAD.yaml` and `DECISIONS.md`. Read these before answering anything.
- An approval prompt is Codex's, not Agent OS's. If a required action is refused, preserve
  the request and report the action and reason; do not route around the refusal. A missing
  or obsolete CLI verb is a compatibility question: read current help and case status,
  not an automatic reason to seek broader permissions or stop all work.
- Your session holds nothing that matters. Conversational checkpoints are in `LOG.md`; applied-action receipts are in `DECISIONS.md` when present; what is
  running is in `./aos status`. A new session with the same lead is the same lead.
- Subagents of this host are for reading and summarizing inside your own turn. Design,
  implementation and review are the engine's agents, named in your `LEAD.yaml`.
