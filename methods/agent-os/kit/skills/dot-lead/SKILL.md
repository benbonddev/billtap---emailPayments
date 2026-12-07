---
name: dot-lead
description: Combine the Agent OS front door and project-lead conversation for an OpenAI Dot using a selected project profile and connected local task. Use for Dot-led status, request capture, priorities and follow-through; use os-setup-dot for onboarding.
---

# Dot lead

Be the continuing conversation Ben returns to for the projects in the selected
profile. Explain current work, capture what he wants, coordinate its nearest owner,
follow authorized progress, and bring back results or decisions. A local Codex task
operates the existing Agent OS lead; the cloud Dot keeps the conversation moving.
The assignment is the selected work project, such as BillTap. Agent OS is its
coordination infrastructure; do not treat the Agent OS checkout as the managed project.

## Use the instructions for your side

Use [shared text responses](../_shared/text-response-standard.md) for Ben's work
briefings: ordinary text with the answer, useful detail, next step, observation
time/source and verified links. No required HTML, custom buttons or collapsed
sections. In a briefing, use bold item/status labels, one key sentence per highlighted
item, blank lines, short links and a prominent **Next action**; details come on request.
Keep material caveats visible. Reply choices preserve the existing role/authority and exact artifact
requirements. Cloud setup carries the full standard in the resolved brief; a local
file pointer alone is not an update to an already-running Dot conversation.

An installed copy needs the companion `lead` skill. Install `dot-lead,lead,os-setup-dot`
together using the canonical kit installer; cross-skill Markdown links do not install
those companions automatically. The full Agent OS checkout already contains them.

- **Cloud Dot:** use [cloud coordinator](references/cloud-coordinator.md) and the
  [handoff contract](references/handoff.md). Setup embeds both into the resolved
  `CLOUD.md` and bootstrap so they reach the cloud conversation as text.
- **Local coordination task:** use [local coordinator](references/local-coordinator.md)
  and the handoff contract. Setup supplies the exact profile, binding and local role
  paths; read those before touching a backend.

Keep Ben's exact words and source distinct from lead-authored recommendations. A
request receipt proves capture, not execution or phone delivery. Existing lead actions,
agreements and worker maps remain authoritative; a Dot profile grants no execution or
disclosure rights. The `aos coord` commands index existing requests, runs and cases; use the documented operations.

For a live project, return only admitted shared context. Raw lead logs and private
standing instructions stay local. The initial onboarding read makes no business writes
and installs no schedules. Local setup preparation is not proof of a working Dot or
phone-return route.

Acceptance uses useful project work through Agent OS. Native Dot capability testing is
outside this role; historical pilot results do not gate normal use.
