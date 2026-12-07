---
name: awareness-map
description: Read-only change-impact mapping BEFORE anyone designs or implements a change — architecture context, consumers, contracts, observable surfaces, validation coverage, and risk register, generalized across substrates (code, Terraform, pipelines, Apigee proxies, Akamai properties, dashboards, IAM). "Awareness is intelligence." Use before designing a fix or change, when a proposal needs blast-radius mapping, when a ticket touches shared/prod-adjacent surfaces, or whenever downstream impact is uncertain. The bound pack's substrate section defines what "diff/consumer/surface/test/rollback" mean for the technology. Do NOT use to design (vet3/design), implement, or review diffs (review-unified).
user-invocable: true
---

# Awareness Map — what must the changer be aware of?

Produce an evidence-backed map of what a change can affect, so remediation or design
does not break downstream behavior. Read-only; factual; no fixes proposed. Load the
relevant pack first — its **substrate bindings** translate every section below.

## Substrate translation (examples)

| Concept | Code | Terraform | GitHub Actions | Apigee | Akamai | Grafana | IAM |
|---|---|---|---|---|---|---|---|
| Diff | code diff | plan output | workflow YAML delta | proxy-bundle delta | rule-tree/property version delta | dashboard/alert JSON | policy delta |
| Consumers | callers/importers | dependent stacks/state readers | consumer repos calling the reusable | API clients, products, shared flows | hostnames/origins behind property | alert receivers, dashboard viewers | principals, bindings, workloads |
| Observable surfaces | returns, events, logs | outputs, state, drift | check results, artifacts, annotations | analytics, quotas, error codes | cache behavior, edge headers | notifications, panels | access grants/denials, audit logs |
| Test | unit/integration | plan + policy check | self-test workflow | staging deploy + trace | staging activation | provisioned eval/preview | dry-run/simulator |
| Rollback | revert | prior state/apply | prior tag/version | prior revision | prior property version | prior JSON | prior binding |

## Phases

1. **Calibrate** — corrected issue statement · status (confirmed/partial/suspected) ·
   entry points · map depth (local / standard / expanded). Expanded is mandatory for:
   shared contracts, persistence/serialization, security/auth, money, ordering/
   idempotency, cross-boundary flows, prod-adjacent config, prior review churn.
2. **Architecture context** — components and connections, entry points, data ownership
   and source of truth, boundaries, established conventions with adjacent same-class
   examples.
3. **Consumer map** — direct references AND string-key/serialized/convention-based
   consumers; indirect dependents 2–3 levels where behavior propagates; consumers
   relying on CURRENT behavior even if flawed; searched-and-safe areas with why.
   Record the searches run.
4. **Contract inventory** — shape/nullability/defaults · ordering/idempotency/timing ·
   side effects/retries/caching · error behavior · persistence/compat/migration ·
   security/privacy · semantic distinctions that must remain distinguishable. Each:
   evidence + must-preserve-or-intentionally-change.
5. **Observable surface map** — everywhere changed information can be seen outside the
   nearest unit (per the substrate table); for each: who reads it today, would the
   change shift what they see.
6. **Validation map** — existing coverage, tests encoding OLD behavior, missing
   regression/contract coverage, the substrate-correct commands to run after change,
   risks that can't be cheaply validated (flag for review attention).
7. **Risk register + unknowns** — low/moderate/high per CANON's tiers; high-risk areas
   the designer must re-check; assumptions safe to carry vs needing a human decision.

## Rules

- Read-only; complete files before cited lines; `rg`/gh over memory; every claim
  evidenced or labeled assumption. "No tests found" ≠ unused. Never call a surface safe
  without searching how it's consumed (or explaining unreachability).
- Subagents (scouts) allowed for fan-out; the map's judgment stays with you; verify
  material scout findings firsthand.
- Stop when the map is good enough for design — not when the repo is exhausted.

## Output → `awareness-map.md` in the case (status header + the seven sections above,
ending with a **Design Handoff Addendum**: must-not-break constraints · distinctions to
preserve · required downstream updates to consider · validations the design must include
· areas the designer must re-check).
