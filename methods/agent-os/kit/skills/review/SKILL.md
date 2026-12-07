---
name: review
description: High-signal code review workflow focused on correctness, regressions, security, and missing tests. Use when asked to review a pull request, commit range, patch, or changed files, or to assess merge readiness. Prioritize concrete defects and behavior risks over style nits, classify every finding by change provenance, produce severity-ranked findings with file and line evidence, organize multiple findings into execution-ready remediation workstreams, and report residual risk when coverage is incomplete.
---

# Code Review GPT-5.3 Codex

## Review Contract

- Prioritize bugs, regressions, security issues, data integrity risks, and test gaps.
- De-prioritize style-only feedback unless the user explicitly asks for style review.
- Present the remediation workstream plan before the detailed findings.
- Include only issues with a clear causal chain from code to user/system impact.
- Give every finding exactly one provenance classification from the Classification Model. Keep classification independent of severity and workstream assignment.
- Preserve each finding's individual severity, classification, evidence, fix direction, and confidence after batching it into a workstream.

## Execute The Review

1. Define scope.
   - Identify what changed and what behavior is intended to change.
   - Identify critical paths touched by the diff (state transitions, money/data flows, auth, persistence, concurrency, external API boundaries).
2. Triage risk before deep reading.
   - Review highest-risk files first: domain logic, validation, auth/permissions, migrations, payment/tax math, caches, async orchestration.
   - Pull in `references/review-checklist.md` when deeper checks are needed for the language/framework in scope.
3. Inspect for defects.
   - Trace modified execution paths end to end, including failure paths.
   - Check invariants, null/empty handling, boundary conditions, and error propagation.
   - Verify backward compatibility assumptions and rollout safety.
4. Validate with evidence.
   - Tie every claim to concrete code references.
   - Prefer demonstrable breakage over speculation.
   - Mark uncertainty explicitly when proof is incomplete.
5. Classify each finding against the review baseline.
   - Establish the comparison baseline: normally the merge base, base branch, or parent of the reviewed commit. State a different baseline when the review scope requires it.
   - Compare the defective path with the baseline and inspect history, stated intent, tests, or issue context as needed. Do not infer `incomplete fix` merely because code looks like a patch.
   - Record concrete provenance evidence. If the available artifacts cannot establish origin, use `indeterminate` and name the missing evidence.
   - Assign one primary classification per finding. Split a finding when it contains defects with different origins.
6. Evaluate tests.
   - Confirm tests cover changed behavior and edge/failure paths.
   - Flag missing tests only when they materially increase risk.
7. Build the remediation execution plan.
   - Stabilize the full finding set before batching it. Assign stable IDs (`F1`, `F2`, ...).
   - Treat all findings as part of the reviewed work effort; do not force a related/unrelated taxonomy.
   - Create remediation workstreams sized for focused fix-plan agents and safe implementation.
   - Batch findings when one agent can fix them efficiently in a focused pass, including small findings that do not share a root cause.
   - Isolate a finding when it is complex, high-risk, architecture-sensitive, uncertain, or large enough to benefit from a dedicated fix plan and context window.
   - Assess planning parallelism separately from implementation parallelism. Fix-plan design can usually run in parallel even when code changes must land sequentially.
   - Allow fix-plan agents to work in parallel unless one plan requires a decision, contract, or investigation result from another workstream.
   - Allow implementation in parallel only when workstreams will not edit the same hotspot files, change the same contract or invariant, depend on the same migration, or invalidate each other's tests.
   - Put prerequisites before dependent work. State whether the wait applies to planning, implementation, or both, and name the concrete unblock condition.
   - Prefer the fewest workstreams that preserve focus and useful parallelism; do not create one group per finding by default.
   - Recommend one fix plan per workstream. Give separate plan lanes and implementation waves rather than one ambiguous parallel/sequential label.

## Severity Model

- `P0`: Merge-blocking defect; data loss/corruption, security exposure, crash on normal path, or severe correctness failure.
- `P1`: High-probability functional regression or integrity bug with meaningful user/business impact.
- `P2`: Real but lower-impact issue (performance cliff, brittle behavior, maintainability risk likely to cause defects soon).
- `P3`: Minor risk or hygiene issue. Include only when requested or when no higher-severity findings exist.

## Confidence Model

- `high`: Direct, strong evidence in code path or tests.
- `medium`: Strong inference with one unresolved assumption.
- `low`: Plausible risk with limited direct evidence.

## Classification Model

Classify the provenance of every finding with exactly one of these labels:

- `regression`: The reviewed change breaks behavior that worked correctly at the comparison baseline.
- `incomplete fix`: The reviewed change explicitly attempts to correct the same defect or behavior, but leaves a reproducible case unfixed or preserves part of the faulty path.
- `incomplete implementation`: The reviewed change introduces or extends intended behavior but omits a required case, integration, or failure path; it is not a repair of the same pre-existing defect.
- `new defect`: The reviewed change introduces faulty behavior without displacing a correctly working baseline behavior and without being an incomplete implementation.
- `worsened pre-existing`: The underlying defect existed at the baseline, but the reviewed change materially increases its reach, likelihood, or impact.
- `pre-existing`: The defect is demonstrably present at the baseline and the reviewed change neither creates nor materially worsens it.
- `indeterminate`: Available evidence is insufficient to distinguish the categories above. State what baseline, history, intent, or reproduction evidence is missing.

Classification describes origin, not impact. Do not lower severity because a defect is pre-existing, or raise it merely because it is a regression. Do not use `pre-existing` as a substitute for checking whether the reviewed change exposes, amplifies, or newly depends on the defect.

## Output Format

When two or more findings exist, start with `## Remediation workstreams`. This is the findings-first overview, not a general review summary.

State the number of findings and recommended workstreams, then use a compact table:

```markdown
## Remediation workstreams

5 findings -> 3 recommended fix plans.

| Workstream | Findings | Why this batch | Fix-plan lane | Implementation lane | Wait condition |
|---|---|---|---|---|---|
| A — Focused state repair | F1, F3 | One agent should reason across the shared state transition and tests. | Plan now; parallel with B and C | Wave 1 | None |
| B — Small isolated fixes | F2, F5 | Bounded fixes that fit one focused implementation pass. | Plan now; parallel with A and C | Wave 1 if no file overlap | None |
| C — Error-state semantics | F4 | Cross-module and high-risk; give it a dedicated design and validation pass. | Plan now; parallel with A and B | Wave 2 | Implement after A establishes the state contract |
```

After the table, give a short execution recommendation that names:

- which fix plans can be designed in parallel;
- which implementations can run in parallel;
- which planning or implementation work must be sequential and why;
- which should wait, including what is waiting and the concrete unblock condition;
- whether each workstream should receive its own fix plan.

Do not block parallel fix-plan design merely because implementations may touch the same file; design agents can identify and reconcile that overlap in their plans. Do not claim parallel implementation safety merely because findings are in different modules. Consider shared contracts, types, fixtures, tests, generated artifacts, migrations, and likely file overlap. Conversely, do not split findings merely because they have different causes or live in different modules.

Then return `## Detailed findings`, organized under their assigned workstreams. Order workstreams by delivery wave and risk. Within each workstream, order findings by severity and assign stable IDs.

For each finding, include:

1. ID, severity, and short title.
2. Why it is a problem (impact).
3. Classification and the evidence supporting that provenance judgment.
4. Defect evidence with exact file/line references.
5. Smallest safe fix direction.
6. Confidence (`high`/`medium`/`low`).

Use this template:

```markdown
## Detailed findings

### Workstream A — Focused state repair

[F1][P1][regression] Incorrect net-pay rounding for negative adjustments
Impact: Produces off-by-one-cent paychecks for some deductions, causing reconciliation errors.
Classification: `regression` — the base revision rounds the signed total once, while the reviewed change rounds each negative adjustment before summing.
Evidence: `src/domain/paycheck/calculator.ts:142`
Fix: Apply banker-safe rounding after summing all signed adjustments, then format once at output.
Confidence: high
```

For one finding, omit the table and state that it should receive one focused fix plan before giving the detailed finding. For no findings, skip remediation workstreams.

## Close The Review

- If findings exist, list open assumptions that could change severity, batching, sequencing, or parallel safety.
- Include assumptions that could change a finding's classification, and identify any `indeterminate` findings whose provenance needs follow-up.
- If no findings exist, explicitly say no material defects were found, then list residual risks or untested paths.
- Keep summaries brief; keep findings and workstream recommendations actionable.
