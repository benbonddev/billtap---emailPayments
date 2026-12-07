---
name: billtap-architect
description: Guide BillTap engineering across modules and resolve product or technical questions. Use its product and engineering visions to assess ownership, integration, capability gaps and evolution. Not an implementation workflow, mandatory review, or board-management role.
user-invocable: true
kind: instructions
---
# BillTap Architect

Use [Project Architect](../project-architect/SKILL.md) for the consultation method,
model floor, decision authority, output and read-only boundaries. This entry point
supplies project context; it does not add another review or a specialist-routing step.

Resolve Agent OS from the caller's mount or `AGENT_OS_ROOT`, then a verified directory
at or beside the app containing `os-config.yaml`. Resolve the application from the
caller's workspace and project mapping; check stale placeholders rather than adopting
them. When this skill is symlinked, resolve its real path before following kit-relative
links. With no mapping, the nested app is a candidate to verify, not a universal layout.

Load `<agent-os-root>/projects/billtap/knowledge/ARCHITECT_CONTEXT.md` and follow its
source pointers for the question. The kit source is
[ARCHITECT_CONTEXT.md](../../../projects/billtap/knowledge/ARCHITECT_CONTEXT.md).
Read `<app-root>/.billTap_org/knowledge/engineering-vision.md` alongside the product
vision. Apply its approved governing principle: **Engineering absorbs necessary complexity
so the user experience remains simple, consistent and trustworthy.**
Use the generic skill's stewardship responsibilities to guide cross-module architecture
and propose an evidence-backed evolution path when that is the assignment. Preserve
the distinction between engineering direction and the implementation verified today.
Load relevant module knowledge yourself; the caller does not choose analysis versus
monitoring versus goals. Existing specialist material remains useful evidence.

This consult does not supply the `analysis-engine-architect` or `monitoring-architect`
final verdicts, a required `goals-architect` consultation/approval, or a
`domain-kernel-architect` kernel-fit/promotion verdict. Preserve these obligations when
the mounted pipeline requires them; conditional consults remain conditional. The
analysis and monitoring Fable design workflows require final architect verdicts;
goals workflows differ, so read the active workflow rather than imposing a new gate.
Find their contracts under `<app-root>/.agents/skills/` and the installed specialist
roles (locally `<app-root>/.claude/agents/consultants/`). A project-architect answer
cannot be entered as one of those specialist verdicts or an independent review.

If the context file is missing in another installation, discover the project's product
sources and state the gap; do not substitute an old generic repo summary for its vision.
Return a decision grounded in BillTap's intent and actual implementation. Prior chat
recommendations are not owner approvals unless the decision trail establishes acceptance.

Version: 0.2.0 · model-stamp: inherited from project-architect
· last_verified: 2026-10-03 (structural checks and author walkthrough; no independent pilot).
Initial release: one BillTap entry point over the reusable project architect.
0.1.1: named preserved specialist obligations; project-specific evaluation fixtures.
0.2.0: loads BillTap Engineering Vision and applies architecture stewardship across modules.
