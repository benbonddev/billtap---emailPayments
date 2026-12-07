---
name: investigate
description: Investigate and validate code review findings with evidence-first analysis. Use when Codex receives pasted review comments, a reference to prior review feedback, or a single suspected issue and needs to confirm, refute, or expand the finding by reading source files, tracing data flow, checking callers, tests, types, and downstream impact before any remediation is planned.
---

# Investigate Code Review Findings

Investigate review findings rigorously and report what the code actually does. Validate, refute, or expand claims with first-hand evidence from source files, tests, callers, and types. Do not design or implement fixes unless the user explicitly asks for remediation after the investigation.

## Input Handling

Treat the user's request as `$ARGUMENTS`. Expect one of these forms:

1. Pasted review findings.
2. A reference to previous review feedback, such as a file, PR comment, or conversation excerpt.
3. A single finding plus a focused question.

When a focused question is asked, answer it explicitly, with its own evidence.

If the input is ambiguous and the intended finding set cannot be inferred safely, ask one concise clarifying question before proceeding. When dispatched with no one to ask, do not wait: report the finding Inconclusive and name what is missing.

## Investigation Workflow

### Phase 1: Parse and Catalog Findings

Break the input into discrete findings that can be investigated independently. For each finding, extract:

- Claim: what the reviewer says is wrong.
- Location: file paths, symbols, and line numbers if provided.
- Assumed behavior: what the reviewer believes the code does or should do.

When a finding combines multiple claims, split it into separate findings before analyzing the code.

### Phase 2: Gather Evidence

For every finding, collect evidence from the codebase directly.

1. Read the full file or files involved. Do not stop at the cited lines.
2. Trace the data flow through the relevant call chain.
3. Check callers and consumers of the affected symbols. Prefer `rg` for cross-repo searches.
4. Check related tests and determine whether they confirm, contradict, or omit the scenario.
5. Check types, interfaces, runtime guards, and contracts that constrain behavior.

Capture concrete evidence with file:line references whenever possible. Separate direct observations from inference.

### Phase 3: Decide the Verdict

Assign exactly one verdict to each finding:

- Confirmed
- Confirmed + Expanded Scope
- Confirmed + Downstream Risk
- Partially Correct
- Refuted
- Inconclusive

Choose the strongest verdict the evidence supports. Do not mark a finding confirmed when it is only plausible. Use `Inconclusive` when the repository does not provide enough evidence to decide.

### Phase 4: Analyze Scope and Ripple Effects

For findings that are confirmed fully or partially, investigate the broader impact:

1. Count affected code paths and module boundaries.
2. Search for similar patterns elsewhere in the codebase.
3. Identify tests, callers, or downstream systems that may rely on the current behavior.
4. Document caller assumptions about return values, side effects, error handling, or timing.

If a finding is accurate but remediation would change relied-on behavior, call that out as downstream risk rather than silently assuming the current behavior is disposable.

## Output Requirements

Use this structure in the final response:

```markdown
## Investigation Summary

**Findings received**: [count]
**Confirmed**: [count] | **Expanded**: [count] | **Downstream risk**: [count] | **Partially correct**: [count] | **Refuted**: [count] | **Inconclusive**: [count]

## Finding 1: [Short title]

**Original claim**: [Quote or paraphrase the finding]

**Verdict**: Confirmed | Confirmed + Expanded Scope | Confirmed + Downstream Risk | Partially Correct | Refuted | Inconclusive

**Evidence**:
- [Concrete evidence with file:line references]

**Assumption check**:
- [Reviewer assumption] — [Correct or incorrect, with explanation]

**Scope**:
- Affected code paths: [list or brief explanation]
- Similar patterns elsewhere: [yes/no, where]
- Code relying on current behavior: [list if any]

**Downstream risk**:
- [What could break or change if the behavior is altered]
- [What callers or consumers assume today]

**Corrections to original finding**:
- [What was inaccurate or incomplete in the original claim]

**Additional context**:
- [Important context not captured in the original finding]

**Answer to the focused question** (when one was asked):
- [The answer, with file:line evidence]

## Key Takeaways

- [2-5 bullets summarizing the highest-signal conclusions]

**Coverage**: [what you actually read and searched — the bounds of these verdicts]
```

## Reporting Rules

- Lead with evidence, not proposed fixes.
- Use file references throughout. If exact lines are unavailable, cite the file and symbol.
- Distinguish observed behavior from intended behavior.
- State explicitly when an assumption is incorrect.
- Call out missing tests that make a claim inconclusive.
- Expand scope only when the broader impact is supported by concrete search results or traceable code paths.
- Keep remediation ideas out of the report unless the user explicitly asks for them after the investigation.
