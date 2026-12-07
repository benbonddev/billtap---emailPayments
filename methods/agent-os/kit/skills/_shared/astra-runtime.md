# Astra workflows — Codex runtime and AOS routing

Shared by `fix-fully-astra` and `implement-slices-astra`. Astra is the main
orchestrator; native Codex subagents provide bounded evidence and independent
review. Do not create user-owned tasks to simulate subagents or change the
user's active model setting.

## Role routing

| Work | Owner/model | Reasoning effort |
|---|---|---|
| Synthesis, verdicts, planning/reconciliation, all implementation, triage, integration | Main Astra agent | Current session setting |
| Territory grounding, finding-confirmation evidence, mechanical scouts, caller/test inventories | `gpt-6.2-sol` | `high` |
| Approach gates, design reviews, per-slice reviews, integrated review | `gpt-6.2-sol` | `xhigh` |
| Risky/disputed/P0/P1 or untraced cross-boundary investigation | `gpt-6.2-sol` | `high` |
| Project-architect consultation, including product judgment | `gpt-6-astra` | `xhigh` |

For consultations load [project-architect](../project-architect/SKILL.md), or the
project entry point supplied by the dispatch. Its model floor owns the consultation
profile; the Sol investigation/reviewer profile is not a substitute. Required module
architect verdicts remain governed by their own mounted workflows.

Use the host's native Codex subagent API. With `collaboration.spawn_agent`, set
the model and `reasoning_effort` explicitly and use `fork_turns: "none"` with a
self-contained prompt. For example:

```javascript
collaboration.spawn_agent({
  task_name: "ground_contract",
  model: "gpt-6.2-sol",
  reasoning_effort: "high",
  fork_turns: "none",
  message: mission
});
collaboration.spawn_agent({
  task_name: "review_slice_1",
  model: "gpt-6.2-sol",
  reasoning_effort: "high",
  fork_turns: "none",
  message: reviewRequest
});
```

Map those settings to supported parameters on other Codex hosts. Read resolved
`SKILL.md` files to use skills; no vendor-specific `Skill` tool is required.
When the design core names another runtime's role or tool, preserve its method
and map its evidence/judge roles through this table.

Keep ordinary judgment inline. Delegate concrete evidence tasks while Astra reads
load-bearing code firsthand. Thin or conflicting evidence escalates to a fresh
Sol investigation. Use a fresh reviewer per gate, never reuse it as an
investigator, and never pass the author's conversation or preferred conclusion.
The parent owns dispatch; children do not delegate further unless a mounted
workflow explicitly requires and permits it. No subagent receives Git authority.

## Code review selection — Codex first

Resolve the review method once at preflight and report its actual path:

1. Prefer an available **Codex `review` skill** from the current skill catalog or
   resolved Codex skill installation. Read it to confirm it is a code-review
   method, not just another skill with the same name.
2. The kit includes that Codex method at `../review/SKILL.md`; use this portable
   copy when no installed Codex review is available.
3. Only if neither Codex copy is available, use the kit's
   `../review-with-risk/SKILL.md` and state the fallback. Read its method directly
   and apply this runtime's scope and read-only contract.

Resolve these relative paths from this file. Both the per-slice gate and the
integrated gate use the selected review method. The parent retains the entire
accumulated candidate, task baselines, tests/docs, and provenance for the integrated
gate. No separate deep-review skill is required.

Every code, approach, design, and plan review uses
[the minimal reviewer handoff](reviewer-handoff.md). Code review messages contain
only the review skill and one brief why-changed line per implementation file;
plan review messages contain only the appropriate skill and artifact path.
Do not supply diffs, comparison commands, scope commentary, supporting contracts,
inspection instructions, or output requirements. The selected skill owns its job.

Source `aos-request-v1` schemas and phase bookkeeping stay with the parent for
review requests. Evidence dispatches retain their research contract. Persist raw
review responses and interpret their native verdicts in parent-owned artifacts;
keep design and code-review verdict taxonomies separate. Astra owns finding
dispositions, follow-up plans, and implementation. Retain explicit residual risk.

## Agent OS (AOS) project routing

Resolve AOS root and project from the caller's mount/project first, then
`AGENT_OS_ROOT` and registered project mapping, then a directory at or beside the
repository root containing `os-config.yaml`. The directory may be named `agent-os`
or `aos`; its name alone is not proof of an installation. Do not guess the project
when multiple registered projects could match.

Backlog work belongs under **`<aos-root>/projects/<project>/backlog/`**. For BillTap,
that is `projects/billtap/backlog/` beneath its resolved AOS root. Read the project's
backlog instructions and existing layout. Producer-created tickets normally go to
`backlog/inbox/`; honor an explicitly assigned registered destination within that
project backlog. Do not invent a source-repository backlog or silently choose a
different project's queue. If routing is unresolved, continue independent code
work and ask only before the needed backlog write.

Before deferring a valid issue, decide whether this change requires, worsens, or
exposes it and whether a minimal safe mitigation belongs now. Backlog only the
broader or unrelated debt. Check for an existing matching ticket; link it rather
than creating a duplicate. A new ticket needs a collision-free filename, date,
source context, file:line evidence, scope classification, deferral/mitigation
rationale, and next investigation prompt. Never ticket refuted or already-covered
claims. Supervised runs write within the authorized project backlog; unattended
runs emit typed proposals for the trusted actuator under the mounted rules.
Ticket production does not authorize organizing boards or executing other tickets.

## Availability and waiting

Subagent use is part of these workflows; do not ask for permission again. Honor
stricter runtime/mount bounds. If Luna/max is unavailable, use Sol/high for that
evidence task and report the substitution. If Sol is unavailable, choose a fresh
supported independent agent and report its actual model; never silently inherit
the main model. If independent dispatch is unavailable or prohibited, use an
explicit local fallback with `independence: none` only where the mount permits it.
A formal gate requiring independence remains blocked.

For project-architect consultations, verify the Astra/xhigh profile is available.
Honor user constraints and the consult skill's substitution rules; a lower-tier
fallback is disclosed as provisional, never reported as satisfying the model floor.

Required evidence, review, and consultation results are blocking inputs. Wait up
to 10 cumulative minutes by default, in host-supported waits of at most 60 seconds,
while keeping the user informed. A few short waits do not establish a timeout.
Earlier fallback requires explicit failure/unavailability or a stricter runtime
budget. Report the role, actual time waited, and fallback or blocked-gate outcome.
Do not close a required running agent because local work looks finished.
