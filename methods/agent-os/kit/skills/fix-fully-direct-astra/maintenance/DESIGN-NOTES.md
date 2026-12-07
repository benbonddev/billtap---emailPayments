# V2 design notes and research basis

Maintainer-only. This is not a plan template, task checklist, or normal-run dependency.
The skill is the deliverable; these notes explain design choices and evaluation limits.

## The intended change

The user wants a direct investigator/designer/implementer with stronger reasoning,
not the file-based design workflow under a new name. The baseline already contains
substantial correctness requirements. V2 reorganizes them around the current repair
model and the decisions that depend on it, so review does not repeatedly finish initial
diagnosis, ownership discovery and preservation analysis.

Working design hypothesis: make consequential unknowns explicit before choosing the
mechanism; resolve them with discriminating evidence; preserve obligations across
implementation; route later surprises by their effect on the model. This should reduce
avoidable review churn without removing independent review. This is a hypothesis to
measure, not a demonstrated reliability improvement.

## Basis supplied by the user

- `SKILL(20260923-024146).md`: fix-fully-direct-astra v0.3.1, the direct workflow to revise.
- `recovery.md`, `changelog.md`, `traps(1).md`: its recovery requirements, history and
  37 maintenance scenarios. Recovery and baseline trap bytes are retained in this package.
- `SKILL(20260923-023357).md`: design-fix-plan-next v0.3.2, the reasoning reference.
- `CORE-CONTRACT.yaml`, `altitude-contract.md`, `transmission-contract.md`,
  `finding-disposition-covenant.md`, `review-contract.md`, `seam-closure-tables.md`,
  `traps.md`, and `SKILL(20260923-023612).md` (vet2-gate): supporting design contracts.

The supplied direct skill's invocation contract is the basis for integration with
plan-review-ultimate, review and reviewer-handoff. Their actual current leaf/formatter
implementations were not recovered from the available files. They remain explicit
installed-kit dependencies; no new version or unverified protocol is supplied here.

## What was retained, adapted or deliberately not imported

| Subject | Decision in v2 |
|---|---|
| Main-designer authority | Retain: scouts report evidence; reviewers independently check; parent decides the repair and owns completion. |
| Current problem model | Adapt into compact conversational repair state, not synthesis/workspace files. |
| Front-loaded reasoning | Resolve decisions that could invalidate later work; no fixed percentage-of-time or tool-call quota. |
| Findings as testimony | Retain premise/authority checks and dispositions before acting, including rejected and inconclusive claims. |
| Transmission | Keep G1–G5 as reusable work choices, not five extra phases or executable workflow machinery. |
| High findings | Require the unresolved preservation/evidence question to be answered; do not mandate a separate investigator for every already-established High. Disputed material rejection still requires independence. |
| Scoped re-entry | Re-ground the affected boundary and its actual dependents, not the whole repository or only the named file. |
| Premise failure | Reopen conclusions and prune unsupported code, tests, proof choices and plans; preserve unrelated/justified work. |
| Altitude | Exact on contracts and correctness-determining decisions; flexible on safely derivable implementation technique. No mandatory slices. |
| Seam census | Preserve the discovery obligation using concise rows or prose and conditional lenses; no always-on eleven-column task artifact. |
| Early falsification | Parent checks the strongest realistic way the mechanism could remain wrong before review; not another mandatory judge. |
| Independent gates | Keep the existing plan-review-ultimate and code-review skills and their different handoffs. Do not introduce vet2 or opening red-team gates. |
| Counts | Since 2.0.1, 17 plan and 17 code substantive reviews are allowed for the entire run. No lineage-based budget renewal. Each substantive confirmation counts separately. |
| Clean first review | A valid first Good-as-is clears the plan; do not force a second closing ceremony. |
| Code-review freshness | Retain fresh review after all post-review task edits, including tests/docs. This was not relaxed to manufacture efficiency. |
| No-change outcome | Retain evidenced closure without artificial plans or either review gate. |
| Recovery proof | Retain the supplied recovery reference, activated early from actual triggers; 2.1.0 sharpened its fallible-dependency paragraph and renamed its section references. |
| Repository integration | Preserve dirty-tree attribution, no Git integration without the existing grant, and main-owned full change inventory. |
| File-free operation | No task-generated plan, log, approval, matrix or review-cycle files. Static skill references and ordinary source/tests/baselines remain allowed. |
| Maturity | Candidate status; no invented pass rate, native-agent run or production validation. |

The adjacent kit's shared transmission contract is **not mounted wholesale**. Its
workspace artifacts, per-lineage accounting and additional judge stages would conflict
with the requested direct mode. The direct skill's rule is authoritative for this v2.
Likewise the shared design review-contract is not pasted into the minimal reviewer
handoff: the installed review leaf continues to own its method and output.

## Additions specific to this revision

**Two-direction causal tracing.** Trace the output back to its authority and the proposed
owner forward to its consumers. Reconcile both views before placement. The baseline's
three contract directions remain the invariant; this adds an investigation method.

**Bounded failure-class discovery.** Search for the same evidenced mechanism across
reachable writers, representations and lifecycle paths within the repair's guarantee.
This targets related defects without becoming a general audit or syntax-only sweep.

**Question-shaped delegation.** Give a scout an unresolved proposition, a bounded start,
needed evidence, coverage and counterevidence requirements. Parent synthesis and deciding
reads remain mandatory. Zero-to-two concurrent scouts is a heuristic, not a correctness
ceiling or a requirement to delegate.

**Readiness by evidence, not confidence.** An inline plan is ready for review when its
mechanism, relied-on facts, boundaries and feasible proof are supported. Implementation
results stay prospective until implementation; this avoids demanding the repaired system
exist before a design gate can pass.

**Connected revision.** Resolve shared premises across related feedback before making a
coherent amendment and sending the full candidate for confirmation. Independent questions
are not silently merged, and unknown preservation is not hidden behind a local patch.

**Obligation continuity.** The same repair model connects claim, mechanism, boundary,
change and observed proof. Review-derived acceptance checks cannot disappear between
planning and coding. Compaction must preserve open work and the premises of closed claims.

**Knowledge-delta diagnosis.** Before another review, identify what the previous work
actually established. Recurrence triggers a change of investigation method, not an
automatic architectural reset or another near-identical patch.

## 2.1.0 revision

**Basis.** A 2.0.1 run cleared its plan and code gates, then an external review returned
three incomplete-fix findings. A state introduced through a user ruling lost its
disclosure between evaluator and surface. A helper claiming to match its authority
skipped the authority's case-resolution stage. A newly introduced refusal reason reached
the surface without an explanation. The run had twice closed the second as an accepted
residual on reachability grounds. Its retrospective proposed changes; an independent
critique narrowed them. This revision adopts the critique's smaller set plus the
additions it did not cover. It is a hypothesis to test, not a measured improvement.

**Adopted.**

- A two-part guarantee: before any mechanism, what the assignment's guarantee concerns
on the violating paths, read with the specific contracts that define it (for
truthfulness, every assertion the claim makes), touched or not; as the mechanism forms
and from the diff, what the change alters, exposes or could break wherever its outputs
reach, plus each introduced case's requirements. Authority, located from the case's own
type, producer and surface contracts as well as the assignment, sets requirements;
tracing decides which cases exist. A general principle never adds a case, a path or, on
an existing case, a property. - Scope that covers the changeset under review: new or
altered behavior of this repair or of the changeset the findings review is protected
alike, so a follow-up run cannot dismiss a prior change's helper as old code. Triggers
can be an accepted input at a component's boundary, not only a user-reachable path. -
One record of affected and introduced cases in the existing repair model, each row an
owed obligation with its requirement, authority, paths to each final consumer, and
proof. A final consumer is where behavior becomes observable; an adapter, view model or
stored record a later stage reads is not final. A contract-reached input is proved at
the component's boundary, against the authority's entry point or, where that entry point
cannot accept the input, against the authority's anchored stages. Combinations are found
from the conditions the change adds, removes or reorders. - Grouping by required
behavior, never by resulting value, and by inputs, not mechanisms: grouped cases share
proof only when one branch, mapping entry, adapter and path serve every member; "cannot
differ" needs a coverage-backed search plus one rendered proof per distinct path. -
Equivalence claims, stated or implied by reuse, including the agent's own plan,
decomposed into every stage from the authority's entry point to the output the claim
covers, before and after any reused function (including attached assumptions and reason
mapping), or, with no reused function, the stages the output depends on, including
freshness for a copy. Test doubles standing in for an authority make the same claim and
must emit the real states in the real shape. For code only relied on, the owed stages
are those its owed inputs reach. - A contract rule for new code (the owner's ruling):
code the repair adds or changes behaves correctly across its supported contract; it may
explicitly reject an input only when the authoritative requirements permit it and the
guarantee holds; a narrower contract is acceptable when clearly enforced, callers remain
compatible, equivalence claims are limited and no required capability is narrowed; "no
current caller sends this" alone never justifies incorrect behavior or narrowing a
required capability. - A short reasoning kernel near the top lists the governing
questions in spine order—questions only, each still asked where it applies—and every
rule the body cross-references carries a bold name (Scope, Contract,
Pre-existing-defect, Case, Stage, Label, Reachability, Discovery) so references resolve
on sight; the kernel includes receiving a finding (what it established, inferred and
proposed, and the observation that would distinguish it). - Explanations must predict
the observed failure specifically, and a passing regression counts only when the
mechanism predicts why it passes; a symptom hidden at a later stage while an earlier
stage still emits the wrong intermediate is masked, not fixed. A test failing after the
repair is a claim settled from authority, and a test re-pinned to match the repair is
not evidence for it. Before selecting a mechanism, existing capabilities at the owner
are inspected and reuse is preferred where contract and ownership fit; a new mechanism
is justified against suitable options on correctness, preservation, dependency
direction, complexity and change risk, not required to prove every alternative
impossible. Clearance is bound to a per-file digest manifest over task-owned paths plus
the commit and per-file digests of the relied-on paths the repair model names,
recompared rather than recalled; not a single digest of every dirty path, which a
concurrently edited tree would invalidate constantly without saying what changed. An
owed change to intentional, contract-mandated behavior proceeds only on the assignment's
explicit authority. The basis asks what must be true that was not read firsthand; a
clean verdict covers the file versions and files the reviewer was given, later changes
need a fresh review, and it is never evidence that acceptance obligations hold, which
close on their own evidence; the completion report carries escapes and surprises. -
Freshness checks cover membership and content, including changes inside already-dirty
paths and intervening commits, because a matching status set proves nothing about
contents. Escapes are readiness escapes—defects that invalidate an earlier ready or
complete claim—classified by the workflow failure behind them, so early discoveries are
not escapes and implementation defects under a sound plan still are. A claim shown
unable to affect any owed obligation may keep an inconclusive truth, and the G1 row
lists that outcome. A Discrimination rule in the transmission separates refuting a
finding (a distinguishing observation; an explanation compatible with the finding
refutes nothing) from excluding or narrowing it on evidence of scope or authority;
Sections 3 and 5 and kernel item 5 point to it. The existing-capability inspection names
inputs, configuration, branches and mechanisms. Kernel item 1 asks which conditional
lens applies and what it added to the case record, after a field run opened the
investigation reference without carrying its validation lens into the plan; the lens
already covered the miss, so V2-37 records it as an application case rather than a new
rule. - One scope rule stated once in Authority: an issue is owed when evidence shows
leaving it unresolved can defeat the outcome, a guarantee it depends on, required
preservation, or supported behavior the repair or the reviewed changeset introduces;
excluded when evidence shows none holds; pending until either is shown. Each finding
records truth, relationship and closure as separate answers (one evidence anchor may
serve several), so a label is commentary and only evidence changes closure; an authority
change closes only the superseded obligation, never its replacement. - Closure by
evidence, not disposition label, covering declined options, reviewers' residual-risk
notes and an owed case's required behavior as well as the guarantee, its dependencies
and preservation. - One reachability rule, scoped to owed obligations (including every
violating-path case): reachability never decides whether one holds; only a stated or
explicitly enforced limit, whose rejection names it, removes an input; an incidental
failure is not enforcement; a false result outside the owed obligations is impact
evidence. - A permitted rejection is correct behavior: an explicit rejection that
authoritative requirements the repair did not write permit, preserving the guarantee,
needs no proof that full support is impossible. Only reducing a required capability, or
refusing without such permission, needs an authority decision; needs-decision arises
when correct behavior requires a policy no authority has made or an impossible facility,
never from cost or another owner's module. - Independent investigation for any disputed
closure without correction, from G3 as well as code review; the investigator gets the
finding as raised; reachability is never the distinguishing observation for an owed
obligation, and an explanation that could hold alongside the finding leaves it open. -
Testimony from other sessions (messages, plans, tickets, persistent memory) that reaches
the run and touches the changed surface, with "noted, not relied on" for claims that
bear on nothing owed; no backlog surveys. Recorded rulings keep the scope of their
question. - Proof of every applicable part of a case's required behavior at each final
consumer; structural exhaustiveness as a complement, not a substitute. - The
pre-code-review reconciliation derives cases from the actual diff and from rulings and
dependency changes adopted during the run, including new equivalence claims; unmatched
cases follow one discovery rule after clearance: return through plan review when a
discovery changes required behavior, a relied-on premise, ownership, ordering,
compatibility requirements or the material mechanism, or when a post-clearance ruling
introduces a state with new required behavior; otherwise extend the cleared design's
evidence, correct bounded omissions as G2 and continue to code review; investigate
uncertain cases before routing. - Three reasoning operations generalized from the
baseline and v2 cases, which runs never load: whether an observation could stay true
while the obligation is still violated, before it closes anything (baseline 6, 10, 20,
21); the conditions under which a borrowed mechanism or equivalence claim transfers,
including substituted inputs such as an invented date (V2-04, V2-26); and per-consumer
dependency necessity, so a failure never invalidates an independent result and display
evidence never authorizes an action (baseline 5, 7, 8). Blocks are classified from their
governing evidence: recoverable unavailability must prove a real way out, while
authoritative refusal or a terminal state must prove the correct denial; a successful
retry restores evaluation, not permission. They sharpen existing sentences rather than
adding steps. - A case found by a review, test or probe reruns the tracing that missed
it across the whole change, fixing every case it finds and recording what the rerun
covered.

**Deliberately not adopted.**

- A mandatory independent mapping pass before plan review. Its value is unmeasured, so
  it is an experimental arm in the v2 cases. The arm receives the repository, the
  assignment and the candidate's owner, mechanism and changed surfaces, with case rows,
  introduced-state lists and cited authority removed, and locates authority itself.
- Both extremes on new code's contract: a strict infeasibility gate on every narrower
  contract, which forces support for inputs no required capability needs, and rejection
  justified by "no current caller" alone. The owner's ruling above sits between them.
- Requiring reviewers to state their coverage, or reconstructing coverage from their
  transcripts. The shared review skills do not state coverage, the minimal handoff
  forbids adding output requirements, and demanding proven coverage made a compliant
  clean review count for nothing; the owner chose not to change the review skills or the
  handoff, so a clean verdict covers what the reviewer was given.
- Restating principles at several checkpoints. Each obligation is defined once in the
  repair model, its evidence updated through implementation, and it is reconciled at
  review and completion; repetition yields matching claims without added support.
- Literal enumeration of every case, or climbing to general product law to set scope.
- Automatic incompleteness for every finding related to the guarantee: refuted,
  satisfied and inapplicable findings close on their evidence.
- Closed field lists for proof or grouping; the applicable parts come from each case's
  contract.
- "Found before the first plan review" as the success criterion. Early discovery is
  diagnostic; the final repair outcome is the objective.

**Review.** Three blind Opus reviews each returned "good with targeted amendments". The
first found a reachability escape through incidental refusals, further routes for "no
current caller", and cases first created during implementation. The second found that
the first fold had keyed the guarantee to what the change touched, that grouped cases
could share proof across mechanisms, and that the reachability rule was stated in
several places. The third found that the equivalence rule stopped at the reused
function, that protection covered only code the current run wrote, and that the second
fold's new-code clause rested on the "no caller" belief; the owner ruled the contract
rule for new code. All three sets were folded; at the owner's direction the third fold
was not reviewed again. A later external review of the result found two contradictions
the third fold introduced or left: the narrowing order demanded infeasibility before a
refusal the contract rule permitted, and the reconciliation sent compatible late
discoveries back to plan review. Both were corrected under the owner's rulings, and
V2-32 was added.

## 2.3.0 revision

**Basis.** Owner decision (Ben, 2026-09-28) after the review of `fix-plan-review-red`
0.1.0: wire that skill into this workflow as its plan gate.

**One reviewer, not a red opener plus a closer.** design-fix-plan-next pairs a raw red
team (vet4-redteam, no materiality gate) with plan-review-ultimate as the closer because
the red pass's output needs gating. fix-plan-review-red is gated itself: it attacks on
entry and returns the smallest amendments under the review contract, and `Good as is` is
a valid result. Pairing it with plan-review-ultimate would give the cycles after
amendments—where I-2's "not this plan's to change" was adopted and I-3's classification
assumption was accepted—the reviewer without the fix-shaped checks, and on any plan the
first review clears the pair degenerates to red-only anyway. So the gate uses one skill
on every cycle. This supersedes the plan side of the 2.0.0 "Independent gates" decision
row above; the code side is unchanged.

## 2.2.0 revision

**Basis.** Three runs on 2026-09-28.

- **I-1.** A weaker main model narrowed a follow-up on a reviewed changeset. Its plan
  review got a summary of one finding and its code review got one file; red tests in the
  feature were ruled unrelated by call-graph distance; it reported complete without
  saying what that covered.
- **I-2.** A strong main model's own reviewers raised two defects four times, and the
  main agent closed every raise itself: a leading "introduced or pre-existing?"
  investigator question, "pre-existing, not worsened", an earlier investigation reused
  for a repeat raise, and another reviewer's "refuted". It leaned on the principle
  clause that called untouched properties pre-existing gaps. External review reopened
  both as `incomplete fix`.
- **I-3.** A routing fix moved one member of a closed error taxonomy to request-level
  and assumed every other member was path-dependent without reading where they are
  thrown. A later review found a second request-level member. Nothing was dismissed; it
  was never listed.

**Diagnosis.** With a strong model, detection worked and adjudication leaked (I-2): the
main agent was the judge in its own case. I-3 was a discovery miss of rules the skill
already had (basis premises, the Case rule, the classification lens), because an
assumption was never turned into checkable rows. I-1 was a weaker model not applying an
existing handoff rule. It is answered by routing weaker models to the structured
skills and by V2-39, not by restated text.

**Owner rulings (Ben).**
- D1: investigators and scouts are helpers; the main agent decides.
- D2: whatever relates, in order for the item to be considered clean, is in scope, and
  unrelated issues go to the backlog; origin never decides.
- D3: the skill is for strong main models (gpt-5.6-sol or Opus by default; Astra and
  Fable when used). The main model and its effort are chosen at session start.
- D4: the code-review handoff stays a file list with one-line overviews.
- D6: the Fable mounting reviews with the kit `review` skill, which is the Codex
  `$review`. The kit copy is the source of truth for `review` and `investigate`.
- D7: the kit `investigate` is the Codex text with four additions.
- D8: the original findings count as reviewer-raised.

**Reviews.** The proposal went through nine rounds, five of them folding external
reviews. The working draft, with every before/after, disposition and dropped item, is
`agent-os/wip_os_designs/fix-fully-direct-astra-2.2.0-proposal.md`. Not adopted, with
reasons recorded there:
- a binding investigator verdict (D1);
- a richer code-review handoff (D4);
- a model gate at intake (D3);
- bounding the gate by relatedness, which would hand the main agent the judgment I-2
  got wrong before the investigator sees the finding;
- exempting concurrent-edit findings from the gate, since attribution proves origin, not
  truth.

## External primary sources consulted

Retrieved 2026-09-22. These sources support selected design patterns; none establishes
that this particular v2 is better, and none supplies local repository authority. The
source summaries below are intentionally bounded. No external skill is installed or
made a runtime dependency.

### S1 — OpenAI: Build skills

The documentation describes progressive disclosure, SKILL.md metadata, optional
references, explicit skill invocation and symlinked discovery. Applied here: a named
parallel candidate, focused entry description and static references, not a runtime
planning framework.

Source: `https://developers.openai.com/codex/skills/`
Retrieved destination: `https://learn.chatgpt.com/docs/build-skills`

### S2 — Anthropic: Skill authoring best practices

The guidance recommends matching instruction specificity to task fragility, concise
core instructions and reference material loaded when relevant. Applied here: flexible
investigation choices with strict evidence/authority boundaries and conditional lenses.
Its line-count recommendation is guidance, not evidence of correctness.

Source: `https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices`

### S3 — Anthropic: Effective context engineering for AI agents

The article emphasizes high-signal context, just-in-time retrieval, careful compaction
and focused subagents. Applied here: retain concise decisions and unresolved obligations,
reuse source anchors and avoid copying research histories into every downstream request.
Its durable note-taking approach is not imported as mandatory files.

Source: `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`

### S4 — Anthropic: How we built our multi-agent research system

The authors describe lead-agent synthesis, bounded worker objectives, duplicated-search
failure modes and the costs of delegation. Applied here: optional question-specific
scouts and complementary parent work. Research-system performance measurements are not
claimed to predict software-repair performance or justify mandatory parallel agents.

Source: `https://www.anthropic.com/engineering/multi-agent-research-system`

### S5 — Superpowers: systematic-debugging

The source recommends reproduction, tracing origins, examining working patterns and
testing explanations before patching. Applied here: discriminate mechanisms and stop
stacking guesses. Not imported: a fixed failed-attempt count automatically deciding
architecture or a mandatory human architecture conversation for a technical correction.

Source: `https://raw.githubusercontent.com/obra/superpowers/main/skills/systematic-debugging/SKILL.md`

### S6 — Superpowers: receiving-code-review and verification-before-completion

The sources call for technical verification of feedback and fresh evidence before
completion claims. Applied here: evaluate the proposed remedy rather than obeying it,
and bind completion to the current candidate. These reinforce requirements already
present in the supplied direct skill; they are not represented as new discoveries.

Sources:
`https://raw.githubusercontent.com/obra/superpowers/main/skills/receiving-code-review/SKILL.md`
`https://raw.githubusercontent.com/obra/superpowers/main/skills/verification-before-completion/SKILL.md`

### S7 — OpenAI: Testing Agent Skills Systematically with Evals

The article separates outcome, process, style and efficiency measurements and uses
captured runs with deterministic checks plus qualitative evaluation. Applied here:
paired baseline/v2 runs, outcome-first grading and separately reported effort. The
package's structural checks do not stand in for captured native-agent executions.

Source: `https://developers.openai.com/blog/eval-skills/`

## Baseline obligation preservation map

B01–B37 refer to the retained baseline fixture numbers. This map is a design-level
accounting check, not a record of behavioral passes. Original historical validation
records remain historical; v2 does not inherit their maturity.

| Case | Preserved requirement | V2 location |
|---|---|---|
| B01 | Mixed-truth dispositions; no mandatory scouts; no-change exit | Section 1, failure and effort |
| B02 | Wrong suggested fix; shared absence semantics; hidden consumers | Section 1, three directions; Section 2 |
| B03 | Dirty baseline, full inventory, minimal code-review orientation | Authority/state; Section 5 |
| B04 | Budget exhaustion, unavailable review, repeated causes | Transmission; dispatch/budgets |
| B05 | Optional dependency must not break independent callers | Recovery: fallible dependencies |
| B06 | Clean review does not resolve a material untested failure path | Sections 4–5 |
| B07 | Required dependency remains required; no invented fallback | Recovery: fallible dependencies |
| B08 | Retained stale display distinct from current action authority | Recovery; investigation lens 3 |
| B09 | Representation meaning differs by producer/consumer | Section 1; investigation lenses 1–2 |
| B10 | Adequate integration evidence need not be duplicated by unit tests | Section 4, preservation/limitations |
| B11 | Reports merge/split; real unexplained symptom remains open | Section 1, failure |
| B12 | Invalid basis prunes code/tests without resetting unrelated work | Transmission, premise sweep |
| B13 | Reachable population closure beyond roots | Investigation lens 1 |
| B14 | New guarantees built, not assumed | Sections 2 and 4; investigation lens 4 |
| B15 | Whole recovery sequences, not isolated transitions | Recovery; investigation lens 4 |
| B16 | Concurrent verification retains findings but invalidates stale clearance | Section 5 |
| B17 | Direct refutation versus credibly disputed material rejection | Section 5; G3 |
| B18 | Alternative mechanism versus unauthorized requirement change | Authority/state; Sections 3 and 5 |
| B19 | Compatible consumer does not automatically force redesign | Section 4; investigation final section |
| B20 | Hidden historical evidence is lost consumer evidence | Recovery; Section 4 |
| B21 | Guard needs reachable recovery and preserved edits | Recovery; Section 4 |
| B22 | Original changeset base differs from repair baseline | Section 4, comparison provenance |
| B23 | Owner placement and dependency-boundary suite | Section 1; investigation lens 1 |
| B24 | Enumerate and run governing suites, not just local behavior tests | Sections 4 and completion |
| B25 | All behavior repairs use both gates; no-change exemption | Opening; Sections 1, 3 and 5 |
| B26 | A refutation is reopened when its premise fails | Authority/state; transmission sweep |
| B27 | Locality earned from consumers and coverage evidence | Section 1; investigation lens 1 |
| B28 | All writers discovered before placing correction | Section 1; investigation lens 1 |
| B29 | Nonadjacent candidates, terminal states and downstream fallbacks | Investigation lens 2 |
| B30 | Global watermark/digest versus subject identity | Investigation lens 2 |
| B31 | Independent counters, review eight, later invalidation | Dispatch/budgets |
| B32 | Full inline plan, original assignment, history-free reviewers | Section 3; Section 5 |
| B33 | Implementation defect versus false plan premise; carry proof | Sections 4–5 |
| B34 | Supporting assertions traced to authority; reject invalid claims | Investigation lens 3 |
| B35 | Exact/set/subset evidence relation follows the contract | Investigation lens 3 |
| B36 | Certification needs qualifying evaluation evidence | Investigation lens 3 |
| B37 | Pre-existence does not excuse a defect defeating the guarantee | Authority/state; completion |

Historical note: baseline case 18 includes a former `ruling` handoff line. The current
supplied v0.3.1 body and v2 keep code-review orientation minimal; task-specific authority
is the parent's obligation, while attributable user rulings belong in the full plan
review assignment. Do not revive the historical formatter field when running that case.
Likewise references to an older approach gate in historical case prose are interpreted
through the retained mandatory plan-review gate, not added as an extra gate.

## Evaluation and promotion

The added 24 v2 scenarios target early boundary discovery, method-changing recovery,
selective scouts, clean-review stopping, premise pruning, compaction, gate integrity and
honest claims. Version 2.1.0 adds thirteen for repair-created states, equivalence
claims, label-independent closure, external testimony, rerunning a missed tracing,
routing late discoveries, recoverable versus refused gates, tests that do not prove the
fix, masked symptoms with intentional behavior, discoveries versus readiness escapes, a
field miss where validation rejected an input the evaluator still reported as earned,
and a narrow-repair control. They are specifications awaiting native execution, not a
benchmark result.

A practical pilot compares representative local, multi-consumer, persistence/recovery
and semantic/admission repairs against the previous version and v0.3.1 in identical
fresh checkouts. Keep the main model, installed reviewer skills, reasoning settings and
permissions fixed. Repeat preselected hard cases; include held-out real incidents not
used to write these rules.

Judge success from the authorized guarantee and independent consumer checks, including
negative and preservation cases. Record false completion and incomplete/time-limited
runs. Separately measure total effort, review cycles, rediscovery, unnecessary edits and
workflow-file creation. A first-review Good-as-is rate can help diagnose early reasoning;
it must not be optimized at the expense of defect discovery or truthful incompleteness.

No percentage reliability claim, optimal scout count or optimal review budget follows
from this package. Version 2.0.0 retained the earlier 8-plan/17-code caller policy;
version 2.0.1 raises the plan ceiling to 17 at the user's direction. The primary
experiment here is reasoning and evidence selection, not weaker clearance.
