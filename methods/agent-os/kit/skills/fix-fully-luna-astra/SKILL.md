---
name: fix-fully-luna-astra
description: >-
  Resolve findings with Luna/max driving design and routine plan reviews,
  Astra/medium checking the foundation and final plan, Astra/medium implementing,
  and Sol/high reviewing code. Use for "fix fully luna astra" or the mixed Luna
  design/Astra implementation workflow. For Luna implementation use fix-fully-luna;
  for planning only use design-fix-plan-next-luna; for review only use review.
user-invocable: true
kind: instructions
---

# Fix Fully Luna Astra

Read [PROFILE.yaml](PROFILE.yaml), then execute
[the shared workflow](../_shared/fix-fully-luna-workflow.md) with that profile.
Resolve references from this skill's real directory, following Codex symlinks.

This profile selects **Astra/medium implementation**. The design method, Luna/max
design reviewers, Astra/medium foundation and final checks, Sol/high code reviews,
verification, and budgets are shared with `fix-fully-luna`. Honor the selected
profile throughout the run; issue complexity does not silently select another.

The starting session coordinates every agent dispatch. Stage owners return
`needs-dispatch` requests for reviewers; they do not need nested agent tools.
Missing required clearance blocks dependent implementation.
Reviewer messages contain only the selected skill and brief file reasons, or the
review skill and design path. The parent retains all workflow instructions.

Accept findings or a scoped bug report plus repository/caller context. The shared
workflow owns intake, native stage dispatch, authority, handoff, remediation, and
the result contract. Leave work uncommitted by default; only the interactive lead
may exercise a direct grant under
[Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md).

Maintainer cases: [shared fixtures](../_shared/fix-fully-luna-fixtures.md).

---
version: 0.1.4 · target: personal · model-stamp: gpt-5.6-luna/max (design),
gpt-6-astra/medium (design checks and implementation), gpt-5.6-sol/high (code review) ·
last_verified: 2026-09-07 · review_by: first real pilot or source-stage change ·
changes: 0.1.4 (2026-09-11) follow-ups routed by effect on cleared obligations,
implementation-side investigation triggers, three-state re-entry with pruning (shared
workflow + implement-slices-astra 0.1.3) · 0.1.3 raise shared foundation gates and
per-slice reviews from two to eight
