---
name: os-autonomy-steward-autonomous
description: Generate the approved daily Agent OS autonomy briefing through the shared autonomy engine from one deterministic fact packet. Never operates another lane, changes schedules, clears HALT, mutates receipts, or reprioritizes project work.
user-invocable: true
---

# OS Autonomy Steward Autonomous

Resolve the global steward lane and invoke the shared Agent OS autonomy engine with this
package's `AUTONOMY.yaml`. The engine compiles the daily fact packet before invoking
`os-autonomy-steward`.

Return the run outcome, daily briefing path, anomaly count, and exact recovery command
when needed. Do not synthesize a briefing outside the engine or repair underlying work.

This wrapper is a candidate only. The global lane remains disabled and unarmed until
the engine, adapter, filesystem, and capability certificate pass their later gates.
