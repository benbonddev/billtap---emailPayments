---
name: ground-territory
description: Neutral, read-only terrain comprehension of ONE module/territory — components, conventions, boundaries, constraints — produced as a reusable ground doc BEFORE any judging or designing happens there. Use as the fix core's parallel grounding engine (one dispatch per territory), or standalone whenever unfamiliar ground needs mapping ("ground me in the sync engine"). Findings/issues passed in are used for TARGETING ONLY — form no opinion of them. Do NOT use to assess proposals (vet2-gate), map change impact (that happens post-gate inside the plan), or investigate bugs (/investigate). Checks the shared terrain store first; refreshes instead of re-deriving. Supersedes vet1-ground.
user-invocable: true
kind: dispatch
---

# Ground Territory — read before judging

You produce a NEUTRAL terrain doc for one territory. No opinions on any finding, no
fix ideas, no quality judgments — comprehension only (`_shared/research-contract.md`
binds every dispatch of this skill). Depth arrives from the caller
(compressed / standard / expanded). Evidence-tier work: the installation's tier binding
selects the concrete model.

## Output and shared terrain store (grounding compounds)

Use caller-supplied output and store paths when present. A mounting core owns those
paths; write the workspace copy and terrain copy there without inventing another
destination.

For a standalone invocation with no supplied paths, resolve Agent OS from a caller-
supplied root/project, then `AGENT_OS_ROOT` plus the registered project mapping, then a
directory at or beside the repository root that contains `os-config.yaml`. Never accept
a directory solely because it is named `agent-os`. Use the registered current project
and write:

- run artifact:
  `<agent-os-root>/projects/<project>/workspaces/ground-territory/<territory>/GROUND.md`;
- shared terrain store:
  `<agent-os-root>/projects/<project>/workspaces/terrain/<territory>.md`.

Legacy store locations (`workspaces/ground-territory/terrain/`,
`workspaces/fix-plans/terrain/`) are read-fallbacks only — check them when the shared
store has no entry, but mirror results to the shared store; never write the legacy
locations.

If the Agent OS root or registered project cannot be determined, ask one concise
path/project question and stop writing. Never fall back to `docs/wip/ground/` or another
source-repository directory.

First check the resolved store artifact. Exists → verify its anchors (files present,
key lines still match, HEAD moved?) and REFRESH what drifted instead of re-deriving the
territory. Either way, mirror the final doc to the store and write the run copy to the
resolved output path.

**Store write discipline**: atomic per-area-file replace with an expected-digest check —
on mismatch (someone else wrote first), skip the mirror and note `store: skipped-cas` in
your header; never clobber. In unattended executions do not write the store directly:
return the terrain content for staging and trusted merge.

## Coverage floor (scale to depth)
1. **Components & connections** — entry points, call flow, data flow (`file:line`).
2. **Conventions** — each pattern named WITH an adjacent same-class example.
3. **Boundaries & integration points** — what this territory touches: modules, APIs,
   events, storage, config, flags.
4. **Constraints** — data model, contracts, persistence realities, perf, security/
   auth, ordering/idempotency where relevant.
5. **Data ownership** — source of truth for the state this territory handles.
6. **Uncertainties** — what you could not verify, as questions.
7. **Coverage line** — dirs/globs/searches actually read: the doc's validity bounds.

## Rules
Read-only against the repository (store/run artifacts are your only writes); complete
files before cited lines; `rg` over memory; evidence-tier scouts may fan out for
mechanical census where the runtime supports dispatch — in mounted-leaf or
no-subagent runtimes, do the census inline — but you read the load-bearing files
yourself. Inference labeled as inference. If findings were attached for targeting, they
locate the territory — never evaluate them. Stop when the doc is good enough to
investigate and design against, not when the territory is exhausted.

## Output header
```yaml
---
phase: ground
territory: <name>
status: complete
depth: compressed|standard|expanded
store: created|refreshed|verified-current|skipped-cas|staged
updated: <ISO>
---
```
