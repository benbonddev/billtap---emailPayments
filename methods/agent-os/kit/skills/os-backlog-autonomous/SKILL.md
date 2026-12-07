---
name: os-backlog-autonomous
description: Run the approved os-backlog intake release through the shared Agent OS autonomy engine for one explicitly configured project lane. Use for supervised, scheduled, or recovery invocation of that lane. Never performs backlog semantics, rebalance, source changes, Git publishing, or schedule mutation itself.
user-invocable: true
---

# OS Backlog Autonomous

Resolve the caller-supplied or ignition-supplied project lane. Load this package's
`AUTONOMY.yaml`, the owning `LANE.yaml`, the approved base release bundle, and the
eligible adapter certificate. Invoke the shared Agent OS autonomy engine. Do not run
`os-backlog` directly outside that engine.

On trigger refusal or run terminalization, report only:

- trigger ID and, when allocated, run/execution ID and outcome;
- authoritative local terminal-ledger, execution-receipt, and briefing paths;
- concise counts or refusal reason; and
- the exact recovery command when action is needed.

The manifest is binding. This wrapper contains no backlog classification,
prioritization, retry, supervision, recovery, or briefing logic. It is a candidate only;
its lanes are disabled and unarmed until later certification.
