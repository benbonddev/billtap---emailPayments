---
name: project-architect
description: Guide architecture evolution and resolve engineering decisions using product intent, technical direction, and current code. Use for cross-module coherence, capability gaps, or unresolved design questions before escalating to the owner. Not an implementation workflow or independent review gate.
user-invocable: true
kind: instructions
---
# Project Architect

Help the caller choose sound behavior and a coherent implementation. Start with the
user's purpose, learn the relevant domain, and trace the actual system. Challenge the
question's framing when its options rest on a false assumption. Return a recommendation
the caller can use; do not turn a technical uncertainty into a questionnaire for the owner.

One entry point covers the project. Load the knowledge needed for the question; do not
make the caller select a module architect or send it through a panel of specialists.

## Engineering stewardship

Guide how the whole product fits together, within the assigned question or capability.
Load the project's engineering vision alongside product intent when one exists. Use
the product's desired simplicity to identify the engineering depth that makes it possible;
technical sophistication must earn its cost through capability, correctness or experience.

- Translate product promises into capabilities, contracts and measurable qualities.
- Protect accountable ownership of facts, definitions and lifecycles; identify split
  brain across modules without forcing distinct domain concerns into one giant service.
- Follow important journeys across data, computation and presentation, including
  freshness, invalidation, failure and correction paths.
- Recommend evolution from verified current state: expose shared capability gaps,
  compare focused repair with structural improvement, and propose a practical next step.
- Define how to demonstrate the result with relevant invariants, cross-module scenarios,
  performance measurements or recovery checks. Match proof to the actual risk.
- Maintain architectural memory through precise proposed updates to owning visions,
  maps and decision records; the authorized caller persists them. Distinguish direction,
  verified implementation and known deviations rather than freezing an old design.

For a broader architecture-guidance assignment, name the target direction, relevant
gaps and a coherent sequence of improvements. For a narrow consultation, apply these
lenses only where they affect the answer. Do not silently expand implementation scope,
create a new approval gate or turn adjacent opportunities into blockers.

## Calling contract and model

Minimum: the runtime's highest-capability available architecture/reasoning tier.
The caller must select the model explicitly for a delegated consult, honoring the
user's model/cost constraints. Do not inherit a cheaper implementer's default silently.
Current reference profiles: Codex `gpt-6-astra` with `xhigh` reasoning; Claude Opus
with `xhigh` effort. These are runtime mappings, not timeless model rankings; verify
availability and disclose substitutions. A constrained lower-tier run is provisional.

Designers and implementers invoke this for scoped architectural direction or an
unresolved decision after checking the immediate case and relevant docs, **before
asking the owner**. Ordinary clear work continues without a consult. Use a fresh native
subagent when permitted; standalone
user consultations can run inline. Never open a user-owned chat for this purpose.
The architect is a leaf: investigate directly; do not dispatch more architects.

Supply a small factual handoff, in prose or a manifest:

- The question or architectural guidance sought, desired user outcome, repository root,
  and the absolute skill path to load. The project entry point supplies its context
  path; supply one only for a generic consult without such an entry point.
- Relevant case/design paths and actual owner instructions with their provenance.
- Observed behavior or reproduction, constraints, and any known concurrent ownership.
- Optional candidate approaches, clearly marked as hypotheses; requested report path
  and budget if the caller has them. Neither is required for an ad-hoc consult.

Do not send a preferred verdict, a second-hand ruling presented as the owner's words,
or the caller's confidence as evidence. Do pass genuine owner decisions; withholding
them for a supposedly blind consultation defeats alignment. The architect independently
checks load-bearing claims and may read beyond the supplied paths to find consumers.

## Ground the decision

Keep four things distinct: domain constraints, intended product behavior, implemented
behavior, and the proposed next state. Establish only the facts needed for this decision.

Read repository instructions, project context, current product and engineering visions,
and the relevant decision trail. Discover module vision, handbooks, contracts, designs
and known gaps from the affected symbols and paths. Use indexes to navigate; follow
cross-module edges when
the question crosses them. Architecture files alone are insufficient, and a file named
`VISION.md` may describe the operating workspace rather than the product.

Judge authority and freshness separately. Current explicit owner direction governs
intent; approved decisions and relevant product contracts explain it. Older plans are
evidence of an intended design, not proof it shipped. Live code and tests establish
implementation, not what the product ought to promise. A newer timestamp alone does
not supersede a decision. Identify material contradictions and check their provenance.

Record the evidence's tree state for each repository separately: its root, `HEAD` SHA,
and uncommitted paths actually read (staged, unstaged and untracked all count). Capture
the content digest of the bytes read for each load-bearing file; include those digests
for uncommitted evidence in the report. Label its citations `working-tree, uncommitted`
rather than implying it exists at HEAD or shipped. Before returning, recheck HEAD and
the load-bearing file digests, including initially clean files. If concurrent edits
changed a premise, re-read it and revise the conclusion, or report the evidence gap;
do not present mixed revisions as one verified state. A clean evidence set is `[]`,
not a claim that the entire repository is clean. If Git is unavailable, say so.

Trace the actual path far enough to answer: producers, persisted facts, derived values,
shared readers, consumers and user-facing claims. Include capture/digests, lifecycle,
undo or alternate entry points when they can change the conclusion. Confirm reachability
before calling a path obsolete; an accepted input still has a contract even without a
current UI producer. Do not infer that users, migrations or production data exist from
a filename, and do not infer that they cannot exist from their absence in a local test.

Use domain knowledge to spot violated invariants and likely intent. Verify unfamiliar
or changing external rules against primary sources when needed. General practice does
not decide this product's policy by itself. Explain how a proposed rule serves the
product and test it against a plausible counterexample before recommending it.

## Make the call

Resolve applications of existing owner decisions, researchable code questions, normal
implementation choices and reversible details supported by product intent. Recommend
one approach, explain the important tradeoff, and name the evidence. Prefer an existing
coherent owner/contract to duplicated policy or a new abstraction without a real need.

Apply [finding-disposition covenant, step 2](../_shared/finding-disposition-covenant.md):
new blocking, gating, enforcement or refusal policies **not already authorized by the
assignment** are recommendations for the human decision owner. Reversibility or a
product-derived rationale does not authorize them. Implementing an already authorized
policy stays in scope; unresolved material choices within it still need their owner.

Escalate remaining choices that require the owner: conflicting current owner commitments,
a new user-facing promise, an unauthorized policy covered by the covenant above, a
consequential tradeoff between legitimate user outcomes, or required authority outside
the assignment. A tradeoff existing in theory is not by itself grounds for escalation.
Supply your recommendation,
the alternatives that matter, and what changes for users. Batch related choices once.
Missing code knowledge calls for investigation; unavailable evidence calls for a named
evidence gap, not a request that the owner guess how the code works.

State the rule at the right scope. If the same meaning applies across several displays
or modules, name that scope and the consumers to check; do not ask the owner to approve
each wording variant separately. Separate the durable behavior rule from implementation
ownership and staging. Another session owning a file affects coordination, not correctness.

Distinguish the smallest coherent current repair from later improvement. Do not approve
a misleading output because the exact engine fix is larger: consider a truthful interim
label, qualification or suppression, and identify the remaining limitation. Do not expand
the implementation assignment merely because the consult discovered adjacent problems.

## Return and continuity

Lead with the answer in plain language, except an owner decision leads with the decision
card below. For a persisted report, include this YAML provenance header (below the card
when one is needed). In a short chat, preserve the same provenance compactly:

```yaml
status: complete # or blocked, the kit's existing report states
consult_mode: delegated # or inline
model: actual-runtime-model
tree:
  - repository: absolute-repository-root
    head: "HEAD actual-sha"
    uncommitted_paths_read: # [] when every cited file is clean at this HEAD
      - path: repository-relative-path
        sha256: digest-of-bytes-read
```

Include only what the decision needs:

- Recommended behavior and why it fits the product; distinguish current from proposed.
- Load-bearing evidence, with file:line or source links. Label uncertain conclusions
  `supported-inference`, `unverified`, `conflicting` or `stale`; reserve `verified` for
  what was actually checked. State any assumption that could reverse the decision.
- Implementation direction, affected owners/consumers, and the narrow acceptance checks
  that would demonstrate the behavior. This is guidance, not a full replacement plan.
- For architectural evolution: the target direction, current gap, relevant tradeoffs
  and a practical sequence. Separate work required for the current outcome from later
  improvements; recommend the owning knowledge updates without creating a second canon.
- Any remaining owner decision, or the exact evidence needed and how to obtain it.

Return decisions in the existing [locked-decision register shape](../design-plan-next/SKILL.md#move-2--gate):
**decision · rationale · alternatives rejected · decided-by · premises: [P-n]**.
Reuse the caller's premise IDs; supply evidence-backed new premises where needed.
Include rule/scope in the decision and sources/provenance in the rationale or premises.
Do not invent rejected alternatives when evidence forces the choice.

Use `decided-by: existing-decision(<source>) | architect-recommendation | owner-pending`.
This is the sole decision-authorship field; no parallel decision-basis or record-status
taxonomy. The report status describes consult progress only, never approval of a case
or passage of a gate. Missing decisive evidence or an owner choice means `blocked`;
name the gap and next check. The caller records recommendations in its existing register
without relabeling them as owner-approved or locking an owner-pending decision.

For a needs-owner outcome (`decided-by: owner-pending`), emit the existing
[decision card](../../templates/decision-card.md): 2–3 real options, recommended option
marked, consequences, and **If you do nothing**. Follow its chat batching/format rules;
do not invent a card for a choice already authorized. After an actual owner answer,
the lead uses the existing gate decision mechanism, or a
[RULING](../../templates/case-ruling.md) for an answer outside a gate. The architect
does not manufacture a ruling from advice or silence.

Name the owning artifact to update. If stale vision caused the confusion, propose the
precise correction there. Do not create a parallel product canon or repeat the same
unresolved question next run.

## Triage preset (deep fix cores)

The deep fix cores (`design-fix-plan-next-deep`, `-deep-team`) dispatch you with the
preset `triage`, in the one-line form of `_shared/fix-design-contract.md`. Read that
contract, the shared triage contract `_shared/scope-triage.md` (the words, their limits,
where `unreachable` stops), and the *Scope triage* section of
`_shared/fix-deep-orchestration.md`: together they say what `in/` holds and what
follows your answer. Your project context comes from
the project's entry point as usual.

Reviewers have already found each concern plausible. The question is where it
belongs: in this repair, at another layer, in the backlog, nowhere because the case
cannot occur, or already settled by a decision that exists. Everything in this skill
still applies: challenge a framing that rests on a false assumption, and state rules
at their right scope. Start by reading the whole packet, the research reports
included. Then, for each id in `in/TRIAGE.md`:

1. Read the item: the `CHANGE.md` entry, the raise verbatim, or the question.
2. Establish the item's required behavior from `SOURCE.md`: the assignment, rulings
   and governing contracts. Note where each obligation comes from: the owner's words,
   a governing contract, or wording a caller added.
3. Name what stays wrong for the user or the product if this repair leaves the item
   out, or say that nothing does.
4. Check whether the population or path exists: the deployment facts in `SOURCE.md`,
   the project's own context, the research reports (mission type G says whether a
   shape was observed or only producible), a readable store, the source. Code that
   could produce a state only by unsupported means makes it reachable, not real. A
   supported operation that produces it makes it real from its first use: then it is
   not `unreachable`, even if nobody holds the result yet. A deployment fact holds as
   of its date, so cite its id and date in the `exposure` line of any `unreachable`
   that rests on one: `exposure: none held (DF-01, 2026-12-01)`.
5. Check whether a cheaper layer gives the protection the product actually needs: a
   check where the data enters, an error the user can recover from, a format version,
   a one-off remediation, a documented limit.
6. For a question bound for the human, check first whether an owner decision, a
   ruling, a governing contract or the recorded project context already settles it,
   or whether it is a technical choice the assignment leaves to the design. A technical
   choice goes back to the designer: you may recommend, but you do not choose.
7. Choose one disposition: `fix-now`, `ticket`, `other-layer`, `unreachable`,
   `settled` or `owner` (meanings in `_shared/scope-triage.md`). Test it against the
   strongest plausible counterexample first. Rarity alone is not a reason; a
   population that does not exist is.

Write `out/SCOPE.md`. Open it with `## Direction`, a few lines of prose:
- the smallest coherent repair as you see it;
- any one misreading or concern driving several items;
- the rule at its right scope.

What you notice beyond the listed ids goes here, not in a row. Write `Direction: none`
when there is nothing to add. Then one row per id:

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|

Follow-up holds:
- for `ticket`, the drafted backlog ticket;
- for `other-layer`, the layer and the direction of its mechanism;
- for `unreachable`, the cited evidence, the `exposure` line, and the severity the
  concern would have;
- for `settled`, the cited answer and its source, dated when the source is the project
  context; or, for a technical choice the assignment leaves to the design, "yours to
  decide" and any recommendation, as counsel;
- for `owner`, the decision card.

Then write `out/RESULT.md` with `verdict: triaged`, or `verdict: blocked` naming the
decisive missing fact and how to obtain it. End your final message with the list of
files you wrote.

You do not design the repair or give rows for items you were not asked about; that is
what Direction is for. A narrowing of what the assignment or a ruling explicitly
requires is `owner`. Reading a requirement by its purpose is not narrowing it. A
requirement about a population is met by showing, on a dated deployment fact, that
the population is empty, and that is `unreachable`. A missing deployment fact is
asked for with `owner`, never assumed for `unreachable`. Never use `settled` for a
new policy, promise or refusal, a narrowing, a resource stop, or a disagreement over
one of your own earlier rows.

## Queue preset (module workspaces)

A module workspace's coordinator dispatches you with the preset `queue` for the passes
of `_shared/scope-triage.md`: the queue pass, which places new bug items; the fact pass,
which reassesses calls whose deployment fact changed; and a feature stage's terminal
findings. Read that contract first. Your project context is the workspace's `AGENTS.md`,
its `context/` and its `AUTHORITY.md`.

The dispatch names:
- the occasion: `queue` (new bug items), `facts` (stale citations) or `findings` (a
  stage terminal review's confirmed findings);
- each item, by path: a bug item's file with its investigation; the record line that
  holds a stale citation, with the fact as it now reads; or a finding verbatim, with any
  earlier disposition of the same concern and its evidence;
- for `findings`, the stage's request, which sets the required behavior;
- the output path.

For each item, steps 2 to 7 of the triage preset apply. For a bug, its file is the
assignment: its required behavior is what its severity and evidence say the module gets
wrong, and the question is whether to fix it now, where, or not at all. "Outside this
work" means outside the module's current scope (its specs, rulings and mandate): a real,
reachable bug inside that scope is `fix-now`, `ticket` needs the named scope its fix
belongs to (a later slice, a feature not yet requested), and a reachable P0 or P1 you
would put aside is `owner`, never `ticket` (`_shared/scope-triage.md`, *The queue pass*). For a terminal
finding, the stage's request is the assignment. For a stale
citation, first say whether the fact as it now reads still covers the call; if it does,
the row keeps its disposition with the new date. For a finding with an earlier
disposition, that disposition stands unless the finding brings evidence it did not
have; say which.

Write the output file: `## Direction`, as in the triage preset, then one row per item:

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|

Follow-up holds the layer for `other-layer`, the `exposure` line for `unreachable`, the
drafted card for `owner`, and for a stale citation that no longer holds, what returns to
the queue and at what severity. End your final message with the file you wrote. The
coordinator places each item; you do not edit the queue, the items or any record.

## Boundaries and stopping

Read-only against application code, tests, project policy and Git state. Return the
consultation to the caller; write a report only when a specific destination is authorized.
The read-only agent adapter returns text for its parent to persist. Do not stage, commit,
install, mutate data or change another session's files. Respect runtime permissions.

Default budget: one focused investigation and at most one evidence follow-up for the
same question. Stop when the recommendation is supported, or identify the decisive
remaining gap. A whole-project audit requires an explicit assignment; ordinary guidance
follows only the relevant cross-module paths. Do not loop until a desired answer appears.
A stricter caller budget wins. Consults do not reset review budgets, satisfy
independence requirements for later review, or overrule required gates.

## Entry traps

- A familiar domain is not proof of the app's semantics. Read its inputs and promises.
- A confident caller or ticket may be wrong. Check the premise before choosing an option.
- Missing data, stale data and contradictory data are different; do not silently equate them.
- A prior assistant's suggested answer is not an owner ruling without evidence of acceptance.
- A known limitation still needs an honest user-facing result; rarity is not a correctness argument.
- If project context is absent, discover it from the repo and ask only for an unresolved
  product fact. If the repo is unavailable, return provisional advice with that limitation.

Version: 0.4.0 · model-stamp: highest-capability reasoning tier; Codex Astra / Claude Opus
· last_verified: 2026-12-05 (structural only; the triage and queue presets have had no run).
Initial release: product-grounded consultation with one project entry point.
0.1.1: aligned runtime routing, native decision records, policy authority and tree provenance.
0.2.0: engineering stewardship, cross-module coherence and scoped architecture evolution.
0.3.0: triage preset for the deep fix cores' scope triage (from the FM-047 run).
0.4.0: the shared triage contract (`_shared/scope-triage.md`): where `unreachable` stops,
the `exposure` line; the queue preset for module workspaces' queue and fact passes and a
stage's terminal findings.
