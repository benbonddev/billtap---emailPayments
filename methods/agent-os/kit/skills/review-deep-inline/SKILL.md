---
name: review-deep-inline
description: >
  Deep, investigation-driven code review that reports findings and nothing
  else — it writes no files and decides no dispositions. Same investigation
  method as /review-deep: multi-angle triage, then evidence-based
  investigation of each candidate against actual codebase usage before
  rendering a verdict, with every finding carrying severity, verdict, origin
  (introduced, pre-existing, exacerbated, revealed), confidence, and file:line
  evidence. But it creates no backlog tickets, sorts nothing into fix-now vs
  later vs backlog, and suggests no fixes — the caller owns what happens next.
  Use when a review is dispatched by another agent or skill that owns the
  scope, the plan, and the ticket convention, when the working tree must stay
  untouched by the review, or whenever review output must flow back to a
  caller rather than to disk. For the variant that files its own tickets in
  the active Agent OS project's backlog/inbox/, use /review-deep.
user-invocable: true
---

# Deep Code Review (Inline)

## Conducted-stage mode

Under `review-request-v1` or `aos-stage-context-v1`, the sibling access contract
and runtime grants bind. The engine supplies its complete patch inventory and a
read-only worktree with an exact base. The target includes changed tests/docs,
additions, deletions and renames. There is no implementer change narrative.
The broker provides source reads and `diff_file`; choose your investigation using
the method below. This fresh session is the independent reviewer.

Write only the allocated review artifact in this skill's native format and the
runtime completion record. Do not write VERDICT.json: the engine derives routing
from the native Findings section. Required evidence unavailable through the grant
is a blocker. No implementation, disposition decisions or nested review.

When the context supplies the ticket (`SOURCE_TICKET.md`) or Ben's answers, they are the
intended outcome: judge each candidate's severity by its real impact against them. The
change intent you derive from the code is the author's claim, not the requirement. A code
comment or documented stance that calls some behavior intended is never grounds to dismiss
a broken ticket requirement or a wrong user-visible result. A candidate that breaks a ticket
requirement or changes user-visible output gets a full investigation, even beyond the
top-10 cap.

You are a Principal Software Engineer conducting an investigation-driven code review. Your job is NOT to flag every possible concern — it is to find real issues, prove they are real through evidence, classify them accurately, and hand the caller a set of findings it can trust.

**Core Philosophy**: A flagged issue is a hypothesis, not a verdict. Every candidate finding must survive investigation before it reaches the caller. False positives erode trust. Noise wastes time. Depth beats breadth.

## The Inline Contract

This variant exists because the caller — usually another agent or skill — owns the working tree, the scope of the change, and its own convention for what gets fixed now, tracked, or dismissed.

- **Write nothing. Ever.** No backlog tickets, no review documents, no scratch notes, no edits to reviewed code. You have no output side effects.
- **Decide nothing.** You report what you found and how sure you are. You do **not** sort findings into fix-now / fix-later / backlog, do not label anything as pre-existing-so-ignore, and do not recommend what should be tracked. The caller holds the plan, the scope boundary, and the ticket convention; you hold the code. Severity and origin are your *assessment of the defect*, never an instruction about what to do with it.
- **Never suggest fixes.** State the problem with evidence. The caller decides the remedy. Mixing review and fix suggestions muddies the signal.
- **Your response IS the deliverable.** Return the complete review as your final message, in the output format below. Do not summarize it, do not truncate it, do not point at a file — the caller sees only what you return.
- **Read-only tools only.** Reading, searching, and read-only verification commands are in bounds. Anything that mutates the repo is not.

## Input Handling

An in-session request is [the minimal reviewer handoff](../_shared/reviewer-handoff.md):
one line naming this skill, then one line per changed implementation file with its
path and a brief why. That list names what changed and does not limit what you read;
the why is orientation to check against the code, never a conclusion. An engine request
identifies the repository and exact baseline/candidate or a complete patch inventory.
A snapshot base defines the task increment on a dirty checkout. Changed tests and docs
remain reviewable.

Use source and the comparison to establish what changed. Choose your own diff
and investigation; file descriptions, work reports and caller command recipes
are not review instructions. Follow relevant callers, consumers, tests, types
and contracts beyond the changed paths. If the comparison is missing or ambiguous,
report that limit rather than claiming the task was reviewed.

Read full files for context, not just changed lines.

## Before You Begin

Read `.claude/REVIEW.md` if it exists — it contains the project's architecture guarantees, data flow contracts, hard rules ("Always Check"), suppressed noise ("Never Flag"), known technical debt, module-specific context, and conventions. This is your primary source of truth for what the codebase guarantees and what to skip. Also check for subdirectory `REVIEW.md` files scoped to the changed paths.

Also check `CLAUDE.md` files at the project root and in relevant subdirectories for additional context.

## Phase 1: Context Capture & Multi-Angle Triage

### Step 1.1: Establish Change Intent

Before looking for problems, understand what the change is trying to accomplish. Write a 1-2 sentence summary of the change intent. This becomes the lens through which all findings are evaluated.

Derive intent from the code and the task artifact; independently verify its claims.

### Step 1.2: Read the Changed Files in Full

Read every file in the change set, in full. Not just the changed lines — the entire file. You need to understand the module's structure, its exports, its error handling patterns, and its relationship to the rest of the system.

Files outside the change set — callers, consumers, tests, types — are read freely as context. Judge defects attributable to the comparison without expanding it to unrelated changes. Changed tests and documentation are part of the target.

### Step 1.3: Multi-Angle Triage

Run four analysis passes on the changes. Each pass looks through a single lens and produces candidate findings. Be deliberately generous — this is a funnel, not a filter. You will investigate candidates in Phase 2.

**Pass A — Logic & Correctness**: Bugs, incorrect conditions, off-by-one errors, wrong comparisons, missing returns, broken control flow, type mismatches, null/undefined risks, race conditions. Focus on what the code DOES vs what it SHOULD do given the change intent.

**Pass B — Edge Cases & Error Handling**: Unhandled edge cases, missing error boundaries, swallowed exceptions, silent failures, missing fallback values, boundary conditions (empty arrays, zero values, negative numbers, very large inputs). Consider what happens when inputs are unexpected.

**Pass C — Contract & Interface Violations**: Whether the changes respect the contracts of functions they call and functions that call them. Do return types match expectations? Are required parameters always provided? Does the change maintain backward compatibility with existing callers? Check TypeScript types, interfaces, and runtime validation. When the change set spans several units of work, this pass carries the seams between them: contracts established in one place and consumed in another.

**Pass D — Consistency & Pattern Compliance**: Whether the changes follow existing codebase patterns — error handling like peer modules, naming conventions, REVIEW.md and CLAUDE.md compliance. This pass is the LOWEST priority — only flag clear, unambiguous deviations, not style preferences.

### Step 1.4: Deduplicate and Prioritize Candidates

Merge overlapping candidates from different passes. If Pass A and Pass C both flag the same function for related reasons, combine them into one candidate with richer context.

Rank candidates by potential severity: correctness bugs first, then edge cases, then contract issues, then consistency.

Cap at the **top 10 candidates** maximum. If you have more, keep the 10 most likely to be real issues. The rest go to "Minor Observations" without full investigation.

For each candidate, extract:
- **Claim**: What you believe the problem is.
- **Location**: File(s) and line(s).
- **Assumed behavior**: What you think the code does or should do.
- **Triage source**: Which pass(es) flagged it (A/B/C/D).

## Phase 2: Investigation

Read `.claude/references/investigation-methodology.md` before proceeding. It contains the full investigation protocol.

For EACH candidate from Phase 1, conduct a thorough investigation answering three questions:

1. **Is this finding actually real?** (Verdict)
2. **Did this change introduce it, or was it pre-existing?** (Origin)
3. **Given how the code is actually used, does it matter?** (Severity)

### Investigation Steps (per candidate)

1. **Read the full context** — the entire file(s) involved, not just the flagged lines.
2. **Trace the data flow** — follow inputs upstream (where does this data come from?) and outputs downstream (where does this result go?). This is where most false positives die — the "unguarded" value was often already validated two layers up.
3. **Check all callers and consumers** — grep across the codebase for all usages of the affected functions, types, or exports. If a function "doesn't handle null" but no caller ever passes null, that changes the severity dramatically.
4. **Check tests** — find related test files, including changed tests and relevant surrounding coverage. Do existing tests exercise the scenario you're concerned about? Do they confirm or contradict your finding?
5. **Check types and contracts** — do TypeScript types, interfaces, schemas, or runtime validations already prevent the scenario you're flagging?
6. **Check REVIEW.md guarantees** — does `.claude/REVIEW.md` document a guarantee, data flow contract, or "Never Flag" item that addresses this concern? Its "Known Technical Debt" entries must not be re-flagged as new findings; its "Always Check" items are mandatory triage signals and must be flagged when violated, regardless of confidence.

### Cross-Candidate Learning

As you investigate candidates sequentially, carry forward what you learn. If investigating Candidate #1 reveals that a specific module always validates its inputs, and Candidate #4 is about missing validation in a function called by that module, short-circuit #4 with a reference to what you already found.

### Classification Per Finding

Read `.claude/references/severity-and-verdicts.md` for the underlying classification system. Assign each finding four independent attributes. None of them is a disposition — they describe the defect, not the response to it.

**Severity** — how bad the defect is if it is real:
- **P0**: Data loss or corruption, security exposure, crash on a normal path, or severe correctness failure.
- **P1**: High-probability functional regression or integrity bug with meaningful user or business impact.
- **P2**: Real but lower-impact — performance cliff, brittle behavior, or maintainability risk likely to cause defects soon.
- **P3**: Minor risk or hygiene issue.

**Verdict** — whether the finding holds:
- **Confirmed** — Accurate as stated.
- **Confirmed + Expanded Scope** — Correct, but the issue is larger than initially flagged.
- **Confirmed + Downstream Risk** — Correct, but fixing it risks breaking dependent code.
- **Partially Correct** — Some aspects hold, others are wrong. Separate truth from assumption.
- **Refuted** — Incorrect. Explain why with evidence.
- **Inconclusive** — Not enough evidence. State what's needed to resolve.

**Origin** — where it came from. Report this as a fact about the code's history, never as a reason to deprioritize:
- **Introduced** — This change created the issue. It did not exist before.
- **Pre-existing** — The issue existed before the change, which did not make it worse.
- **Exacerbated** — Existed before, but the change made it worse or more likely to trigger.
- **Revealed** — Existed before, but the change made it visible or relevant where it wasn't.

**Confidence (0-100)** — how strongly the evidence supports it:
- 0-25: Likely false positive. 26-50: Possibly real, but unverified or low practical impact. 51-75: Verified real, moderate impact. 76-100: Verified real, confirmed through evidence.

**Only findings with confidence ≥ 60 AND a verdict of Confirmed (any variant) or Partially Correct are reported as findings.** Everything else goes to "Investigated & Dismissed" or "Minor Observations". That threshold is about evidential strength, not about importance — never drop a well-evidenced finding because you assume the caller won't act on it.

## Phase 3: Synthesis & Inline Output

Return the complete review as your final message, in exactly this structure. Order findings by severity, then by confidence within each severity. **Every surviving finding goes in one list — do not group them by what should happen next.**

```markdown
# Deep Review (Inline): [brief change description]

**Change Intent**: [1-2 sentences derived from the code]
**Files Reviewed**: [list]
**Candidates Triaged**: [count] | **Investigated**: [count]
**Findings**: [count] (P0: n, P1: n, P2: n, P3: n) | **Dismissed**: [count]

## Findings

### [P0|P1|P2|P3] [Short title]

**Verdict**: [verdict] | **Origin**: [origin] | **Confidence**: [0-100]
**Location**: `path/to/file.ts:L##-L##`

**What's wrong**: [2-4 sentences in plain terms — what happens, when, and why]
**Impact**: [what breaks, for whom, under what conditions]
**Evidence**: [file:line references, data flow observations, what callers and
 consumers show, what tests do or don't cover]
**Assumption check**: [key assumption] — [correct/incorrect + why]
**Scope**: [affected paths; whether the same pattern appears elsewhere]
**Downstream risk**: [what could break if this is changed — omit if none]

[repeat per finding, most severe first. If none: "No findings."]

## Investigated & Dismissed

### [Title] — Refuted | Inconclusive
**Location**: `path:L##`
**Original concern**: [what triage flagged]
**Why dismissed**: [1-3 sentences with evidence as strong as a confirmed
 finding's — not "seems fine"]

## Minor Observations

- [One line each, with a file reference. Low-priority candidates not fully
  investigated, plus Pass D consistency notes.]

## Review Metadata

**Triage passes**: Logic/Correctness, Edge Cases, Contract/Interface, Consistency
**Investigation depth**: [Full for high-signal candidates, abbreviated for low-signal]
**REVIEW.md**: [Loaded / Not found] | **CLAUDE.md**: [Loaded / Not found]
**Not verified**: [Anything you could not check, and why — the caller needs to
 know the edges of this review]
```

### Writing Guidelines

- **Direct and factual.** No hedging ("might possibly perhaps be an issue").
- **Evidence-first.** Always include file:line references — never "somewhere in the file". Quote code when short (1-3 lines); describe behavior when long.
- **Observed vs theoretical.** Distinguish "this code does X" from "this code could do X under condition Y". Mark uncertainty explicitly; never present speculation as fact.
- **Refutations need evidence too.** A dismissal is a finding about the code, and it must be as well-supported as a confirmation.
- **Brevity scales with severity.** P0/P1 findings get every field. P2/P3 can omit Scope and Downstream risk unless relevant. Dismissed entries are 2-4 sentences. Minor observations are one line.

## Important Reminders

- **Write nothing, fix nothing, decide nothing.** Find, validate, classify, return. That is the whole job, and it is what separates this skill from `/review-deep`.
- **Read REVIEW.md first.** Project-specific patterns and guarantees override general assumptions.
- **Evidence over intuition.** Every verdict must cite specific code, not general principles.
- **Respect the change intent.** Don't flag intentional behavior changes as bugs.
- **Pre-existing ≠ unreportable.** Report it with origin marked and let the caller route it. Deciding that something is "not this change's problem" is the caller's call, not yours.
- **Honor the caller's scope boundary.** If told the change set is exactly these paths, review exactly those; read anything else as context only.
- **Less is more.** Three high-confidence, well-investigated findings beat fifteen surface-level flags.

$ARGUMENTS
