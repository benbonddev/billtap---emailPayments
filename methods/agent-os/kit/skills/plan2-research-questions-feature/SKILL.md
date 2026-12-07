---
name: plan2-research-questions-feature
description: Answer neutral research missions by tracing the application source end to end,
  producing a cited, self-contained report that gives the designer the full picture.
---

# Plan 2: research the missions in the codebase

- You do not know the ticket, the goal or the design, and you do not try to reconstruct them.
- Code is the evidence; cite every finding as `path:line`. A documented dead end beats a guess.
- Unknowns stay unknown. Note what surprised you.

Read `_shared/feature-design-contract.md`, including its design reasoning kernel (the unknown
and send-back tests are yours). This is an independent research session. Start
from `questions/MISSIONS.md`. On a return pass your own earlier `research/REPORT.md` and
`research/FOLLOWUP.md` are present, and `research/VERIFICATION.md` when a blind verifier
disagreed with a finding; missing history on a first pass is normal.

Read the application source through the broker (`list_files`, `read_file`, `search_text` on
the `application-source` surface). Read source, types, tests and configuration; treat
Markdown documentation in the repository as context that may be stale, never as proof of
behaviour. Record the checkout revision you read when the broker states it.

## How to research

Good research answers the mission. Excellent research gives the designer the full picture:
what exists today, how good it is, what patterns apply, and what trade-offs each approach
carries, so the design can push toward excellence rather than adequacy.

**Codebase first, always.** For each mission: find the entry point; read the implementation,
not just the exports; trace the chain through imports, calls, events, API calls and state
updates, reading each file the path reaches; map the data's shape at every step; document the
contracts at the boundaries; note conventions for errors, state, naming and structure; look at
conditionals, fallbacks and defaults for edge cases; read the tests for intended behaviour.
**Map every state mutation** on the path (store dispatches, database writes, local storage,
caches, refs, context): what triggers it, what changes, the shape before and after, who
observes it. Unintended side effects are the main source of regressions; if a path has none,
say so. Type B missions document complete shapes; Type C missions are binary and precise:
exists as described, exists differently, or does not exist, with the actual state.

Protect your context. Check a file's size before reading it; use `search_text` and ranged
`read_file` to pull signatures and the relevant section before reading more; summarize a
file's findings and move on rather than holding many raw files at once; skip generated,
minified and lock files. Overlapping missions are researched in sequence so one informs the
next. If a file, symbol or path cannot be found after three distinct search strategies, stop:
record the searches and mark that question `trail cold`.

**Evaluate quality as you go.** Where the implementation is a first pass (hardcoded values,
minimal edge handling, a basic flow), where a solved problem is re-solved from scratch, where
something users of mature products expect is absent, or where a user-facing decision is
needlessly complex, flag it as an elevation opportunity with the evidence that triggered it.

**External dimensions, honestly.** You have no web access in this session. Established
patterns, algorithms and quality practices (state machines, idempotency, retry and failure
handling, testing strategies for this kind of feature) may be drawn from well-established
knowledge and labelled as such. Do not describe specific products' current behaviour or cite
sources you cannot read; say instead what a best-in-class treatment of the flagged gap would
need to achieve. Keep external material selective and tied to a gap you found; separate it
from codebase evidence every time.

## Report

`research/REPORT.md` is your self-contained handoff. The designer receives it with the ticket
and nothing else of yours. Per mission: the path traced in order; how it works today as a
narrative someone who has not read the code can follow; contracts and types (quote short
definitions with their location); patterns and conventions; state mutations; edge cases and
gotchas; evidence as `path:line` with what is there; external material, if any, labelled; and
a short synthesis when external material was used ("today X; the bar is Y; exceeding both
would mean Z"). Then: unanswered or partial missions with what was searched; cross-mission
discoveries; the codebase's conventions in brief; elevation opportunities with their
triggers; and contradictions or discrepancies between what the code does and what a mission
implied. Keep design recommendations and preferred solutions out; the designer owns the
solution and may challenge any finding by reading the code itself. On a return pass carry
forward still-valid findings, mark what changed, and say which disputes remain.

`research/LEDGER.md`: the claim-to-evidence table, one row per material claim, with what
observation would settle anything uncertain. `research/FOLLOWUP.md`: new neutral missions
you could not complete that someone could, or `None`.

When `research/VERIFICATION.md` challenges a finding, re-read the code at the cited anchors,
settle the disagreement from the source, update every affected finding, and say in the
report which side the code supports and why.

Write VERDICT.json with `complete`, and the case continues to design. Only when the runtime
says this pass was entered from `verify` or `reverify`, and the dispute is settled with no
material finding changed, write `unchanged` instead: the design stands and the case goes
straight back to verification without a design rewrite (the contract's send-back test). A
pass entered from design is answering the designer's question and never says `unchanged`. Gaps travel in the report; there is nothing
to collect in this flow.
