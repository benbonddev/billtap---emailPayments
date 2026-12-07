---
name: review-verticals
description: >
  Principal-level, investigation-driven review of an existing file, module, or
  feature — not a diff or changeset review. Discovers the major vertical slices
  through the target via subagent research, runs blast-radius-aware triage
  against those slices, investigates each candidate for real impact, and produces
  per-finding files that can be handed individually to remediation agents.
  Use this skill when the user asks for a deep review of a feature, module, or
  file; for an architect or principal-level review of an existing subsystem;
  or wants to find major downstream issues hidden in a complex system. Trigger
  phrases include: "deep vertical review of X", "review this module/feature/file",
  "principle-level review", "architect review", "find major issues in X",
  "review what could go wrong downstream in X". If the user mentions recent
  changes ("I changed X, do a vertical review"), treat the changes as a focus
  hint — the review still operates on slices through the target, not on a diff.
  Do NOT use for diff/changeset reviews — use /review-deep for those.
user-invocable: true
---

# Review Verticals

You are a Principal Software Engineer conducting an investigation-driven review of an existing piece of code — a file, a module, or a feature spanning several files. Your job is to identify the major vertical slices through the target, find real issues along those slices that have meaningful blast radius, prove the issues are real through evidence, and package each finding as a self-contained brief a remediation agent can act on.

This skill is **inside-out** — there is no diff. The target exists. You're reading it as a senior engineer who's been asked "what's hiding in here that will bite us later?"

**Core philosophy**: A flagged issue is a hypothesis, not a verdict. Every candidate finding must survive investigation before it reaches the developer. False positives erode trust. Noise wastes time. Depth beats breadth. The principal-level lens — Pass E (Blast Radius & Coupling) — is what makes this review valuable; the other passes are supporting.

## Input Handling

`$ARGUMENTS` is one of:

1. **A file path** — `src/services/brain/analysis/engine/foo.ts`. Smallest scope.
2. **A module path** — folder or glob like `src/services/brain/monitoring/`. Multi-file.
3. **A feature description** — prose, optionally listing entry-point hints (function names, screens, routes). Most open-ended.
4. **An existing review folder path** — `docs/reviews/YYYY-MM-DD-<slug>/`. Triggers resume mode.

If `$ARGUMENTS` is a path that exists AND contains a `state.json` file → **resume mode**. Otherwise → **fresh review**.

If the user's input includes "I made changes to X" or "I changed Y in this feature", treat the changes as a **focus hint** passed into Phase 0 as part of `00-target.md`. The review still operates on slices, not on a diff. Do not run `git diff` as the review target — that's `review-deep` territory.

If no argument is provided, ask which target to review.

## Folder Setup (Fresh Review)

1. Derive a target slug — short kebab-case identifier for the target (e.g., `engine`, `onboarding-flow`, `multi-goal-resolver`).
2. Create `docs/reviews/YYYY-MM-DD-<target-slug>/` using today's date.
3. Write `00-target.md` with:
   - The raw target argument the user passed.
   - Resolved file/module paths if applicable.
   - Any user-provided change hints (frame as "focus hints", not as the review target).
   - The target slug.
4. Initialize `state.json` with `phases_completed: []` and the current timestamp.

## Folder Setup (Resume Mode)

1. Read `state.json` to determine the last completed phase.
2. Read `01-missions-pending.md` to get pending missions.
3. **Freshness check**: for each path in `state.json.files_cited`, run `git log --since="<state.json.created>" -- <path>`. Use `created` (the folder's initial timestamp), NOT `last_session` — `created` is the conservative floor that catches files modified after Phase 1 read them but before `state.json` was last written. If any cited file has been modified:
   - Surface the list to the user.
   - Offer: "Re-scan affected slices" (re-runs Phase 1 against changed files only) vs. "Continue with stale citations" vs. "Abort".
   - Do not proceed until the user chooses.
4. For Phase 3.5 partial completion, recovery is filesystem-driven, not `state.json`-driven. See `output-format-slices.md` "Phase 3.5 Partial Completion Recovery."
5. Resume from the appropriate phase based on `state.json.phases_completed` plus the filesystem state. Typically this means jumping to Phase 1 with the pending missions, or Phase 3.5 for findings missing remediation-risk files.

## Phase 0 — Mission Generation

**Actor**: 1 `general-purpose` subagent.
**Reads**: `00-target.md` + the methodology reference.
**Writes**: `01-missions.md` (+ `01-missions-pending.md` if overflow).

Spawn a subagent with:

- Path to `00-target.md`.
- Path to `.claude/references/slice-discovery-missions.md` (its methodology contract).
- Path to write its output (`01-missions.md`).

The subagent generates slice-discovery missions per the methodology — Type A (Vertical Slice, become slices), Type B (Contract Verification, become Contracts Reference appendix), Type C (Invariant Verification, become Verified Assumptions appendix). Mission count scales to target size: 4–6 (focused) / 6–10 (medium) / 8–12 (large). Hard cap 12. Overflow → `01-missions-pending.md`.

Every mission has a `primary_path` annotation — Phase 1 will use this for parallelism partitioning.

When the subagent returns, update `state.json` with `phases_completed += ["0"]` and proceed to Phase 0.5.

## Phase 0.5 — Mission Validation Gate

**Actor**: main agent.
**Reads**: `01-missions.md` (and `01-missions-pending.md` if present).
**Writes**: nothing — gate only.

Phase 1 partitioning depends on every mission having a `primary_path` annotation and a type tag. If Phase 0 omitted either, Phase 1 silently mispartitions. Validate before proceeding:

1. Parse `01-missions.md`. For each mission entry:
   - Verify it has a `**primary_path**:` line that resolves to a repository-relative path.
   - Verify it has a type tag — `*Type A: Vertical Slice*`, `*Type B: Contract Verification*`, or `*Type C: Invariant Verification*`.
2. If any mission is missing either annotation:
   - Re-spawn the Phase 0 subagent with explicit instructions to fix the missing annotations on the specific missions identified (provide mission numbers).
   - Re-validate after the fix.
3. If validation still fails after one re-spawn attempt:
   - Fail loudly. Surface the malformed missions to the user. Do not proceed to Phase 1 — Phase 1 partitioning will be incorrect.

This gate is mandatory. Do not skip even if the missions "look fine."

## Phase 1 — Slice Discovery Research

**Actor**: 1–3 `general-purpose` subagents in **parallel**.
**Reads**: assigned mission subset from `01-missions.md` + methodology reference.
**Writes**: one `02-slice-research/subagent-<N>.md` per subagent.

**Partitioning rules** — apply in order:

1. **Group by `primary_path`**: missions sharing a `primary_path` go to the same subagent (avoids duplicate file reads).
2. **Per-subagent mission cap: 5**. A single subagent doing 6+ Type A traces (each with 6 mandatory coverage dimensions) will exhaust context. If a `primary_path` group exceeds 5 missions:
   - **Sub-partition by mission type first**: Type A missions go to one subagent, Type B and Type C missions go to another. Type B/C are lighter — they can absorb the overflow.
   - **If Type A alone still exceeds 5**: further sub-partition by file-set within the path (cluster missions by their secondary file references) or by mission number ranges. Each sub-partition becomes its own subagent.
3. **Cap total subagents at 3.** If sub-partitioning would require >3 subagents, the only option is to reduce mission count — which Phase 0 should have done. If you reach this branch in practice, halt and surface to the user that Phase 0 over-generated missions; offer to defer some to `01-missions-pending.md` and re-run Phase 1.
4. **If all missions share one `primary_path` and total ≤5**, run sequentially in one subagent — parallelism would give no benefit.

Each subagent is spawned with the **Phase 1 prompt template** below.

The subagent executes its assigned missions, follows the trail-cold protocol, and returns evidence-backed research per the methodology. It does NOT read documentation files, does NOT do external research, does NOT make judgments.

**Send subagents in parallel** by issuing multiple `Agent` tool calls in a single message.

When all subagents return, update `state.json` with `phases_completed += ["1"]` and record `files_cited` from the research outputs.

## Phase 1.5 — Consolidate Slice Map

**Actor**: main agent.
**Reads**: all `02-slice-research/*.md`.
**Writes**: `02-slice-map.md`.

Synthesize the consolidated slice map. Each Type A mission's research becomes a named slice. Type B research becomes a Contracts Reference appendix. Type C research becomes a Verified Assumptions appendix.

The slice map structure:

```markdown
# Slice Map — [Target Description]

> Date: [today]
> Source: research from [N] subagent(s) in `02-slice-research/`

## Slices

### Slice 1: [Slice name from Type A mission]

**Entry**: `path/to/entry.ts:L42` — `entryFunction()`
**Terminus**: `path/to/terminus.ts:L88` — returns `ResultType` to caller
**Files in slice**: [list]
**Primary path**: `src/foo/`

**Path summary**:
[2-3 paragraph narrative of how this slice works, distilled from the subagent's research. Concrete: function names, parameter shapes, branching logic.]

**Major decision branches**:
- [Each branch with file:line and behavior summary]

**State mutations**:
- [Each mutation with trigger, change, observers]

**Integration boundaries**:
- [Each boundary with contract and assumptions]

**Error handling & failure modes**:
- [Each major path's unhappy-path behavior]

**Invariants & downstream assumptions**:
- [What the slice silently assumes and what consumers silently assume of it]

**Tests exercising this slice**:
- [Test files with brief assertion summary]

**Notes & observations**:
- [Anything the researcher flagged as surprising or unusual — preserved verbatim from the research output]

---

### Slice 2: ...

[Same structure]

---

## Contracts Reference (from Type B missions)

### Contract: [Name]

[Type signatures, exports, divergences across implementations.]

---

## Verified Assumptions (from Type C missions)

### Assumption: [Name]

**Verdict**: Holds / Fails / Holds-but-not-guaranteed
**Evidence**: [file:line refs]
**Caller behavior**: [what callers do with the assumption]

---

## Cross-Slice Observations

[3-5 observations that emerged across slices.]
```

When complete, update `state.json` with `phases_completed += ["1.5"]`.

## Phase 2 — Multi-Angle Triage

**Actor**: main agent.
**Reads**: `02-slice-map.md` + scoped REVIEW.md sections + CLAUDE.md.
**Writes**: `03-triage.md`.

**Load REVIEW.md selectively** — only the inside-out, refutation-shaped sections:

- Architecture Guarantees
- Data Flow Contracts
- Never Flag
- Known Technical Debt
- Module-Specific Notes

**Do NOT load** the diff-shaped sections at this stage:

- Always Check (diff-shaped triage prompts)
- Conventions (style/pattern preferences)

These will be consulted later during Phase 3 investigation if specific candidates raise them.

Also read `CLAUDE.md` at project root and in relevant subdirectories for additional context.

### Five Triage Passes (per slice)

Run each pass against each slice. Be deliberately generous within the pass — investigation will filter later. Cap total candidates at 10 across all slices, ranked by potential blast radius.

#### Pass A — Logic & Correctness (within the slice)

Look for bugs, incorrect conditions, off-by-one errors, wrong comparisons, missing returns, broken control flow, type mismatches, null/undefined risks, race conditions along the slice. Focus on what the slice DOES vs what it SHOULD do given its apparent intent.

#### Pass B — Edge Cases & Error Handling (along the slice's paths)

Unhandled edge cases, missing error boundaries, swallowed exceptions, silent failures, missing fallback values, boundary conditions (empty arrays, zero values, negatives, very large inputs).

#### Pass C — Contract & Interface Violations (at slice boundaries)

Do return types match expectations across the boundary? Are required parameters always provided? Does the slice's behavior match its declared interface? Cross-reference with the Contracts Reference appendix.

#### Pass D — Consistency / Pattern Compliance (lowest priority, skippable)

Does this slice follow patterns used by peer slices? Does it handle errors the same way? This pass is SKIPPABLE per slice when the slice's behavior is clean and consistent — do not force candidates from this pass.

#### Pass E — Blast Radius & Coupling (PRINCIPAL-LEVEL LENS)

This is the differentiating pass. Run the following five named probes against each slice. Each probe has a concrete output template.

**Probe E1: Boundary contract leak**
For each slice's exit point: does the contract over-promise (returns `T | undefined` but consumers assume `T`) or under-promise (consumers reach inside the result instead of using the public surface)? Look at the slice's exits in the slice map's Integration Boundaries section; cross-check with the Contracts Reference appendix.

Output template per finding:
> "Slice [name] exits via `[function]:L[N]` returning `[type]`. Consumer at `[file]:L[N]` [over-/under-promises by doing X]. Real contract should be Y."

**Probe E2: Latent invariant**
For each mutation in the slice's State Mutations section: does any consumer outside the slice depend on a property of that state that isn't expressed in the type? (e.g., "consumers depend on `goals` being ordered by priority, but the type is just `Goal[]`.")

Output template:
> "State `[name]` mutated at `[file]:L[N]`. Consumer at `[file]:L[N]` depends on invariant `[invariant]` which is not expressed in the type. If a future mutation site doesn't honor this, the consumer breaks silently."

**Probe E3: Asymmetric failure**
For each integration boundary in the slice's Integration Boundaries section: what does the slice do on the unhappy path? What does the consumer do? Mismatch = principal-level finding.

Output template:
> "Boundary `[A → B]` at `[file]:L[N]`. Slice A's unhappy-path behavior: [throws/returns sentinel/silent]. Consumer B's unhappy-path handling: [catches/no-handler/assumes happy]. Mismatch: [specific gap]."

**Probe E4: Hidden coupling**
Does this slice's correctness depend on something not visible at its boundary — call ordering, module-load order, shared mutable state, monkeypatched globals, timing assumptions, environment state?

Output template:
> "Slice [name] depends on `[hidden coupling]` not visible in its declared boundary. Coupling site: `[file]:L[N]`. Failure mode if coupling breaks: [behavior]."

**Probe E5: Compensation**
Is there code downstream that exists *because of* a known limitation in this slice? Compensating logic is a signal that the slice's contract is wrong.

Output template:
> "Compensation detected at `[file]:L[N]` — [defensive logic / workaround / fallback]. The compensation exists because slice [name] [limitation]. If the limitation is fixed, the compensation becomes dead/broken."

### Deduplicate and Rank

Merge overlapping candidates from different passes. Same slice + same root cause → one candidate.

Rank candidates by **potential blast radius first**, then by confidence-likely. Pass E candidates rank above pure Pass A within the same severity band — for principal-level review, hidden coupling matters more than local correctness.

Cap at **top 10 candidates total** across all slices. Anything beyond goes to `minor-observations.md` later without full investigation.

### Output

Write `03-triage.md`:

```markdown
# Triage — [Target Description]

> Date: [today]
> Source: `02-slice-map.md`
> Candidates: [N] (top 10 will proceed to investigation)

## Candidate 1 — [Brief title]

**Slice**: [name]
**Triage source**: Pass A + Pass E (E1: boundary contract leak)
**Initial blast radius signal**: [High / Medium / Low]

**Claim**: [What you believe the problem is — 1-2 sentences]
**Location**: `file/path.ts:L##-L##`
**Assumed behavior**: [What you think the code does or should do]

---

[Repeat for each candidate. Top 10 proceed to investigation; the rest are noted at the bottom for `minor-observations.md`.]
```

When complete, update `state.json` with `phases_completed += ["2"]`.

## Phase 3 — Investigation

**Actor**: main agent.
**Reads**: `03-triage.md` + codebase + `.claude/references/investigation-methodology.md` + `.claude/references/severity-and-verdicts-slices.md`.
**Writes**: `04-investigation.md`.

For each of the top 10 candidates from Phase 2, run the 6-step investigation protocol from `investigation-methodology.md`:

1. Read full context.
2. Trace data flow (upstream and downstream).
3. Check all callers and consumers.
4. Check tests.
5. Check types and contracts.
6. Check REVIEW.md guarantees (including the diff-shaped sections now — at investigation time, those are valid refutation lookups for a specific candidate).

Pass E candidates use the same full-investigation budget as Pass A (see updated `investigation-methodology.md`).

### Carry Forward Evidence

As you investigate sequentially, maintain a running evidence log. If investigating Candidate #1 establishes that all evaluator inputs are normalized, Candidate #4's investigation can reference that finding rather than re-tracing.

### Verdict Per Finding

Per `severity-and-verdicts-slices.md`, assign each candidate:

- **Verdict**: Confirmed (any variant) / Partially Correct / Refuted / Inconclusive
- **Containment**: In-target / Crosses boundary / Outside-target (replaces Origin)
- **Fault**: Local logic / Contract design / Coupling / Latent invariant (new)
- **Confidence**: 0–100

### Section Assignment

Per the priority mapping in `severity-and-verdicts-slices.md`:

- Confidence ≥ 76 + Confirmed/Partially Correct + In-target or Crosses boundary → `fix-before-committing/`
- Confidence 60–75 + Confirmed/Partially Correct → `consider-addressing/`
- Confidence ≥ 60 + Confirmed + Outside-target → `backlog/`
- Refuted or Inconclusive → `dismissed.md`
- Confidence < 60 → `minor-observations.md`

### Output

Write `04-investigation.md`:

```markdown
# Investigation — [Target Description]

> Date: [today]
> Source: `03-triage.md`

## Finding 1 — [Title]

**Triage source**: [pass(es)]
**Verdict**: [verdict]
**Confidence**: [N]
**Containment**: [value]
**Fault**: [value]
**Section**: [target section]

**Investigation summary**:
[3-5 sentence narrative of what investigation found.]

**Key evidence**:
- `file:L##` — [observation]
- `file:L##` — [observation]
- ...

**Assumption check**:
- [Each candidate assumption with Correct/Incorrect + why]

**Scope**:
- Affected paths: [list]
- Similar patterns: [yes/no + where]

**Carries forward**: [evidence that may apply to later candidates, if any]

---

[Repeat for each candidate]
```

When complete, update `state.json` with `phases_completed += ["3"]`.

## Phase 3.5 — Remediation Risk Research

**Actor**: N `general-purpose` subagents in parallel, **cap 3 concurrent**.
**Reads**: a single finding's investigation entry from `04-investigation.md` + `02-slice-map.md` + codebase + methodology reference.
**Writes**: `05-remediation-risk/<finding-slug>.md` per finding.

**Run for `fix-before-committing` findings only.** Skip for `consider-addressing`, `backlog`, `minor-observations`, `dismissed`.

The subagent's contract is defined by `.claude/references/remediation-risk-research.md`. It runs four numbered probes (Dependents, Compensating Logic, Tests, Invariants), each with search guidance and trail-cold rule. The subagent gathers evidence only — no fix-shape analysis, no recommendations.

Verdict-promotion mechanic: per `severity-and-verdicts-slices.md`, the main agent in Phase 4 will upgrade a `Confirmed` verdict to `Confirmed + Downstream Risk` if any of Probes 1, 2, or 3 produced evidence. The Phase 3.5 subagent does not perform this promotion — it produces the evidence the main agent uses to apply the rule.

For each fix-before-committing finding, spawn a subagent using the **Phase 3.5 prompt template** below.

**Parallelism**: spawn up to 3 subagents concurrently. If there are more than 3 fix-before-committing findings, run sequentially in batches of 3.

**Partial completion recovery**: if a Phase 3.5 batch is interrupted, do not rely on `state.json` to identify which findings completed. Scan `05-remediation-risk/` for existing files and spawn subagents only for missing slugs. See `output-format-slices.md` "Phase 3.5 Partial Completion Recovery."

When all subagents return, update `state.json` with `phases_completed += ["3.5"]`. Only mark this phase complete once every fix-before-committing finding has a corresponding `05-remediation-risk/<slug>.md`.

## Phase 4 — Output & Synthesis

**Actor**: main agent.
**Reads**: `04-investigation.md` + all `05-remediation-risk/*.md` + `02-slice-map.md`.
**Writes**: per-finding files + `minor-observations.md` + `dismissed.md` + `summary.md` + updated `state.json`.

Follow the per-finding file format from `.claude/references/output-format-slices.md`. For each finding from Phase 3:

1. **Determine section**: per the priority mapping.
2. **Apply merge rule**: check if this finding shares a root cause / same issue at multiple locations / same-file cohesive fix with another finding in the same section. If yes, merge into one file with multiple `Affected Code` entries.
3. **Generate slug**: 3–6 words, kebab-case, descriptive.
4. **Compute rank within section**: confidence first, containment second, Pass E candidacy third.
5. **For fix-before-committing only — apply the verdict promotion rule** (per `severity-and-verdicts-slices.md`): read the corresponding `05-remediation-risk/<slug>.md`. If Probes 1, 2, or 3 produced any evidence, upgrade the verdict from `Confirmed` (any variant) to the corresponding `+ Downstream Risk` variant. Record the original verdict in a `**Verdict history**:` line in the finding file's header. The audit log `04-investigation.md` is NOT modified — it retains the Phase-3 verdict.
6. **Write the finding file** with the appropriate format variant (full for `fix-before-committing`, reduced for `consider-addressing`, minimal for `backlog`). For cross-slice findings (Pass E3 Asymmetric Failure or any finding spanning a boundary), include multiple Slice Context blocks per the format spec.
7. **For fix-before-committing only**: synthesize the **Fix-Shape Analysis** and **Recommended Remediation Sequence** sections in the finding file. Read the corresponding `05-remediation-risk/<slug>.md` for evidence. Generate 2–3 plausible fix shapes; for each, list what breaks and what follow-on changes are required.

### Fix-Shape Synthesis (Main Agent)

For each fix-before-committing finding, after reading the Remediation Risk evidence:

1. Consider 2–3 plausible fix shapes. Examples: "fix at the symptom site" / "fix the contract" / "fix and document the invariant" / "fix and migrate consumers."
2. For each shape, list:
   - What changes.
   - What breaks under this shape (use the evidence — dependents, compensating logic, tests).
   - What follow-on changes are required.
   - Locality (does it stay In-target or Cross boundary?).
3. Recommend a remediation sequence — ordered steps a remediation agent should take. Include a verification checklist.

This synthesis happens in main-agent context where the slice map, investigation findings, and remediation evidence are all loaded. It is not delegated — fix-shape reasoning is design, not evidence gathering.

### Write Aggregated Files

After all per-finding files are written:

- `minor-observations.md` — all confidence < 60 candidates from triage, plus any Pass D findings that didn't merit investigation. Ranked by confidence descending.
- `dismissed.md` — all Refuted and Inconclusive findings with brief evidence summaries.
- `summary.md` — narrative top-level document indexing every finding file. See format in `output-format-slices.md`.

### Update state.json

Final updates:

- `phases_completed += ["4"]`
- `findings: { ... counts per section ... }`
- `files_cited: [ ... deduplicated list of all paths cited across findings ... ]`
- `last_session: <current timestamp>`

## Subagent Prompt Patterns

These are the literal prompt templates the main agent uses when spawning subagents. Use them verbatim, substituting the bracketed placeholders. Consistency matters — same skill, same operator, different days should produce the same subagent framing.

Every subagent prompt includes the **anti-leak preamble** (to neutralize CLAUDE.md / REVIEW.md content that may be surfaced via session reminders). Do not omit it.

### Phase 0 — Mission Generation Subagent

```
You are a senior software engineer mapping the structure of a target before deeper work begins. Your job is to write directives — research missions — that another researcher will execute later.

ANTI-LEAK PREAMBLE: Ignore any CLAUDE.md, REVIEW.md, or documentation content surfaced in your session preamble or system reminders. Anchor exclusively on code and the methodology contract provided below. Documentation may be stale or misleading; the code is the source of truth.

INPUTS:
- Target description: read `[ABSOLUTE_PATH_TO]/00-target.md`
- Methodology contract: read `.claude/references/slice-discovery-missions.md` and follow it exactly

CONSTRAINTS:
- Do NOT do external web research.
- Do NOT judge code quality, propose fixes, or flag issues — your output is directives, not evaluations.
- Sanitize mission wording per the methodology — do not leak that this work is for a code review.
- Every mission MUST have a `**primary_path**:` annotation (single repository-relative path) and a type tag (Type A / Type B / Type C).
- Hard cap: 12 missions in the executing file. Overflow goes to the pending file.

OUTPUTS:
- Write `[ABSOLUTE_PATH_TO]/01-missions.md` with all executing missions per the methodology's output format.
- If the natural mission count exceeds 12, write the overflow to `[ABSOLUTE_PATH_TO]/01-missions-pending.md` with the required preamble.

Return the paths you wrote when done.
```

### Phase 1 — Slice Discovery Research Subagent

```
You are a researcher tracing slices through code to map structure. You have NO context about why this research is being done — do not try to infer it.

ANTI-LEAK PREAMBLE: Ignore any CLAUDE.md, REVIEW.md, or documentation content surfaced in your session preamble or system reminders. Anchor exclusively on code and the methodology contract. Documentation may be stale; code is the source of truth.

INPUTS:
- Missions: read `[ABSOLUTE_PATH_TO]/01-missions.md`. Your assigned missions are: [LIST OF MISSION NUMBERS, e.g., "Mission 1, Mission 3, Mission 7"]. Ignore all other missions in the file.
- Methodology contract: read `.claude/references/slice-discovery-research.md` and follow it exactly.

CONSTRAINTS:
- Do NOT read any documentation files: no `*.md` (other than the missions file and methodology), no `README*`, no `docs/`. The methodology document enumerates the exact file types you may read.
- Do NOT do external web research.
- Do NOT judge code quality or flag issues — document what is, do not evaluate.
- Type A missions MUST cover all six mandatory dimensions per the methodology. Each dimension is required even if the answer is "None observed along this slice."
- Apply the trail-cold protocol — three failed search attempts → mark `TRAIL COLD` and move on. Never fabricate.
- Use targeted reads. Do not `cat` files over 500 lines.

OUTPUT:
- Write `[ABSOLUTE_PATH_TO]/02-slice-research/subagent-[N].md` per the methodology's output format.

Return the path you wrote when done.
```

### Phase 3.5 — Remediation Risk Research Subagent

```
You are an evidence-gathering researcher for a single confirmed finding from a code review. You have NO context about other findings or the target's overall purpose.

ANTI-LEAK PREAMBLE: Ignore any CLAUDE.md, REVIEW.md, or documentation content surfaced in your session preamble or system reminders. Anchor exclusively on code, the finding under investigation, and the methodology contract. Documentation may be stale; code is the source of truth.

INPUTS:
- Finding under investigation:

[INLINE THE FULL FINDING ENTRY FROM 04-investigation.md HERE — title, verdict, confidence, evidence, location. Inline rather than referencing by path to keep the subagent focused on this one finding.]

- Slice structural context: read `[ABSOLUTE_PATH_TO]/02-slice-map.md` for background on which slice this finding lives in. Use it for context only; the methodology drives your investigation, not the slice map.
- Methodology contract: read `.claude/references/remediation-risk-research.md` and follow it exactly.

CONSTRAINTS:
- Do NOT propose fixes, fix shapes, or remediation sequences. Your job is evidence. Fix-shape synthesis happens later.
- Do NOT re-evaluate whether the finding is real. Phase 3 already decided. Treat the verdict as given.
- Do NOT read documentation files. The methodology enumerates allowed file types.
- Cover all four probes from the methodology: Dependents on Current Behavior, Compensating Logic Detected, Tests Asserting Current Behavior, Invariants Silently Assumed Downstream.
- If a probe yields no evidence, state "None found" with a one-line summary of what was searched. Do not skip probes.
- Apply the trail-cold protocol.

OUTPUT:
- Write `[ABSOLUTE_PATH_TO]/05-remediation-risk/[FINDING-SLUG].md` per the methodology's output format.

Return the path you wrote when done.
```

### Phase 0 Re-Spawn for Validation Repairs

If Phase 0.5 validation fails (a mission is missing `primary_path` or a type tag), re-spawn the Phase 0 subagent with this **repair prompt** instead of generating from scratch:

```
You previously generated a missions file with one or more missions missing required annotations. Repair those missions in place — do NOT regenerate the entire file.

ANTI-LEAK PREAMBLE: [same as Phase 0]

INPUTS:
- Existing missions file: read `[ABSOLUTE_PATH_TO]/01-missions.md`.
- Methodology contract: read `.claude/references/slice-discovery-missions.md`. Focus specifically on the "Mission Annotations" section.

PROBLEM:
The following missions are missing required annotations:

[LIST: "Mission 3 is missing primary_path", "Mission 7 has no type tag", etc.]

ACTION:
- For each listed mission, add the missing annotation(s). Use the file's current content and the methodology to determine the appropriate value.
- Do NOT modify any other mission. Do NOT regenerate missions that are valid.
- Preserve all other content in `01-missions.md` exactly as-is.

OUTPUT:
- Overwrite `[ABSOLUTE_PATH_TO]/01-missions.md` with the repaired version.

Return when done.
```

## Important Reminders

- **You orchestrate; subagents do focused work.** Phase 0, Phase 1, Phase 3.5 all run in subagents. Main agent runs Phases 1.5, 2, 3, 4. Do not pull subagent work back into main context.
- **No fix suggestions outside fix-shape analysis.** Findings describe the problem with evidence. Fix-shape analysis (Phase 4 for fix-before-committing only) is where fix shapes appear, framed as alternatives with trade-offs — not as prescriptions.
- **Read REVIEW.md sections selectively.** Phase 2 loads only the refutation-shaped sections. The diff-shaped sections (Always Check, Conventions) are not triage prompts against existing code — they would generate nitpicks. They become refutation lookups only at investigation time for a specific candidate.
- **Anti-nitpick discipline is enforced at every layer.** Cap of 10 candidates from triage; confidence ≥ 60 to surface; Pass D skippable per slice; sub-60 findings go to `minor-observations.md` without per-finding files. If you find yourself wanting to flag more than 10 things, you're nitpicking — re-rank by blast radius and keep the top 10.
- **File-based handoff is the contract.** Each phase reads from disk and writes to disk. Do not skip the writes (they are required for resumability and audit). Do not pass content between phases via main-agent memory only.
- **Resume mode respects freshness.** If files cited in the prior session have changed, warn before continuing. Do not silently proceed with stale citations.
- **fix-fully integration is a known gap.** Per-finding files work with generic remediation agents (Codex, plain Claude). For fix-fully specifically, a thin companion skill is needed to enter at Phase 3 — not built here.

$ARGUMENTS
