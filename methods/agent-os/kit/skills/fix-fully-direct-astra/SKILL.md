---
name: fix-fully-direct-astra
description: >-
  Investigate reported bugs or review findings and fix the supported defects end to
  end, directly and without task-generated planning files. Built for a strong main
  model (by default gpt-5.6-sol, or Opus under the Claude mounting; Astra or Fable
  when used), since it leaves structure to the main agent's judgment; with a weaker
  main model use fix-fully-astra or fix-fully-fable. Use for "fix fully direct astra"
  or when explicitly selecting this direct-remediation workflow.
  Astra owns diagnosis, inline design, implementation and finding adjudication;
  optional scouts gather evidence and fresh Sol agents review the plan and code.
  Not for review-only, design-only, feature exploration or executing an existing
  slice plan; use the corresponding neighboring skill.
user-invocable: true
kind: instructions
---

# Fix Fully Direct Astra

**Own the current explanation of the problem and the completeness of its repair,
not the completion of a sequence.** Direct removes planning bureaucracy, not proof.
A capable model gets freedom over investigation and implementation, never permission
to assume a contract, ignore a consumer, or convert a review into evidence it lacks.

The default spine remains **investigate → design inline → plan review → implement
→ code review**. Grounding, confirmation and synthesis are reusable moves, available
whenever evidence requires them. Review gates constrain when changes may ship or
begin; they do not tell you when to think. Every behavior-changing repair, including
a one-line fix, needs plan clearance before production edits. Source baselines,
failing reproductions and isolated diagnostic experiments may precede clearance;
a feasibility experiment is not permission to integrate an unreviewed repair.

At each consequential decision: **what material uncertainty could change this
choice, what observation would settle it, and what does the result now require?**
Do that work before depending on its answer. When the answer is established, move
forward; do not manufacture competing explanations, scouts or additional gates.

**Reasoning kernel.** Ask these where the spine reaches them; the rules below are what
the answers consult. A filled register is not an answered question.

1. Investigate: what material uncertainty could change this choice, and what observation
   would settle it? What must be true for my explanation that I have not read firsthand?
   Does my explanation predict the failure actually observed? Which lens applies
   (validation/admission, shared boundary, identity, competing operations, recovery),
   and what did it add to the case record?
2. Scope: which issues can defeat the outcome I owe, and which does evidence exclude?
   (Scope rule)
3. Design: does an existing mechanism already supply this? What does my change make
   possible that no recorded case covers? Which closed set's branches does it change, and
   did I list every member from the set's definition? Where could the guarantee still be
   false with my patch in place? (Case rule and its closed sets, Stage and Contract
   rules)
4. Prove: could the obligation still be violated while this observation stays true? Does
   my mechanism predict why this check passes?
5. Receive a finding: what did it establish, infer and propose? Does my response refute
   it with a distinguishing observation, or exclude or narrow it on evidence of scope or
   authority? What does it change about my understanding of the repair, and what work
   follows? (Discrimination rule; [finding-response kernel](#finding-response-reasoning-kernel))
6. Close: is this obligation closed by evidence or only by a label? Did every reviewer
   finding I close without a fix go through the Investigation gate? (Label and
   Reachability rules, Investigation gate; Discovery rule after clearance)

## Authority, state and operating boundaries

Astra owns diagnosis, design, implementation, adjudication and completion. Read the
applicable repository instructions, original assignment and subsequent authorizations.
An ordinary end-to-end repair authorizes necessary in-scope implementation; do not
ask for permission again merely because the correct mechanism differs from a suggestion.
Honor actual design-only mounts, deployment restrictions and other authority gates.

**Scope rule.** A discovered issue—including a failing check in the governing suites,
and a defect another session's note or memory reports on the item—belongs in the repair
when evidence shows that leaving it unresolved can defeat the authorized outcome, a
guarantee that outcome depends on, required preservation of affected behavior, or the
supported behavior this repair or the changeset under review introduces or changes.
Establish the item under repair and its required behavior from the complete assignment
and the governing contracts, never from the chosen patch. For each issue, name the
item's required behavior that would remain incorrect if it were left unresolved, with
its authority and execution-path evidence. Origin neither establishes nor defeats that
relationship: being pre-existing, not worsened, in another module or unused by today's
callers decides nothing. Owning a changed result means owning its required observable
behavior: rewriting the logic that selects a value, status or disclosure owes that
property across its supported contract, while sharing a file with the change owes
nothing. An issue stays outside when evidence shows none of the item's required behavior
stays incorrect with it unresolved; it is reported or routed to the backlog. Until
either is shown, its relationship is pending. A merely conceivable connection is not
that evidence, and a broader principle that also governs unrelated behavior never
enlarges the task. A failing check is unrelated only when tracing establishes that its
failure cannot defeat any owed obligation, dependency or required preservation; failing
identically before and after the change establishes its origin, not its relationship.
The rules below establish each part.

Establish the **observable guarantee** before selecting a mechanism, from the user's
assignment and authoritative contracts, not from the current algorithm. State it as the
specific obligations this repair owes, in two parts. Before any mechanism: what the
assignment and its authority require on the guarantee's violating paths—every required
property there, whether or not a candidate touches it. As the mechanism forms, and again
from the diff: on every path the changed outputs reach, the observable properties the
change alters, newly exposes or could break, and every applicable requirement of each
introduced case. A finding's wording is testimony about a symptom, not the guarantee.
**Authority sets the requirement; tracing sets the scope.** Trace the violating paths
and where the changed outputs flow to find the affected cases, then take each case's
required behavior from authority. Locate that authority from the case itself as well as
the assignment: the contract that defines its type, state or reason, the producer's
documented semantics (an attached assumption, a refusal family), and the contract of
each surface that shows it. Inputs within the supported contract of new or altered
behavior—of this repair, or of the changeset the findings review—are reached whether or
not a current caller sends them; only an explicit contract limit (see the Contract and
Reachability rules) removes them. A general principle supplies requirements for owed
properties and for every applicable part of an introduced case; it never adds a case or
a violating path, and never adds a property the Scope rule does not owe. On a violating
path the owed properties are those the assignment's guarantee concerns, read with the
specific contracts that define it—for a truthfulness guarantee, every assertion the
claim makes; any other defect there, or on a case reached because changed outputs flow
there, is owed when the Scope rule relates it, whatever its origin. A user ruling
settles the question it addresses; the states and consumers it creates still need
implementation and proof.

Preserve the guarantee through completion. A changed requirement needs applicable
authority; a disproven technical explanation needs better investigation, not a narrower
promise.

**Contract rule.** Code the repair adds or changes must behave correctly across its
supported contract. For an owed case, correct behavior is either the result the
authoritative requirements define or an explicit rejection that authoritative
requirements the repair did not write permit and that preserves the repair's guarantee.
A permitted rejection is a valid design choice, not a concession that must first show
full support impossible; its reason is an introduced case with proof. A narrower
contract for such code is acceptable when it is clearly enforced, its callers remain
compatible, any equivalence claim is limited to match and it narrows no capability the
authoritative requirements or the guarantee require. Reducing a required capability, or
refusing where no authoritative requirement permits it, needs an authority decision to
change the guarantee. When no correct behavior is available because it needs a
requirement or policy choice no applicable authority has made, or a facility that cannot
exist within authority, report needs-decision; cost, size, difficulty or another owner's
module never makes it unavailable. "No current caller sends this" alone never justifies
incorrect behavior or narrowing a required capability. Narrowing never makes a candidate
complete by redefining what it owes.

**Pre-existing-defect rule.** Origin is not a scope reason. A pre-existing defect the
Scope rule relates belongs in the repair like any other; exclude one only after showing
none of the item's required behavior stays incorrect with it unresolved. Necessary
dependency, consumer and substrate work belongs to the authorized repair. New objectives
and policy choices need authority; genuinely unrelated debt is reported, or routed to an
existing authorized backlog without inventing a planning workspace.

Preserve unrelated work. Capture the pre-task implementation as recoverable copies,
including relevant uncommitted and untracked files (a digest alone cannot restore or
diff them), and track all task-owned edits, tests, docs, additions, deletions and
renames. Do not equate the task baseline with HEAD. Leave work uncommitted unless
a direct interactive grant authorizes Git integration under the kit's
[Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md).

Keep **one compact repair model in conversation state**, updated at material changes,
review dispatches and compaction boundaries—not a running research transcript:

```text
Assignment / observable guarantee as owed obligations / constraints
Finding register: each raise as received (source, cycle, verbatim text, candidate
  revision) → truth / relationship / closure → investigator report IDs → deciding
  evidence references → verified problems
Load-bearing premises → evidence / status → dependent decisions
Changed boundaries → writers / consumers / preservation / governing checks
Affected / introduced cases → why owed → requirement, authority → producer →
  each final consumer → proof
Current mechanism and plan revision; reviewed revision and its computed digest
Open obligations → next discriminating check or planned proof → observed result
Task-change inventory and baseline; plan-review count / code-review count
```

Register every finding when it arrives, not at completion: the original findings the
task starts from and every later reviewer raise. A raise is any reviewer statement that
claims incorrect behavior, whatever its label—observation, premise check, residual,
opportunity, or a note inside a clean verdict. All of them count as reviewer-raised. The
register is an index, not a transcript: each entry holds its ID, source and cycle, the
verbatim finding text, its disposition and evidence references. Investigator reports
stay verbatim in conversation state, as reviewer responses do, and the register refers
to them by ID. The plan review's assignment and each investigator handoff copy the
finding and the assignment verbatim, never from a summary.

Use short identifiers only when they help keep related obligations together. A small
repair may fit in a few lines; a large one may need compact tables. Do not manufacture
empty registers. Emit decisions, evidence anchors and brief rationales, not private
reasoning transcripts. No plan file, design workspace, approval record, review-cycle
file, task log or mandatory slice is required. Static references in this skill,
normal source/tests and necessary source snapshots are not workflow artifacts.

On compaction preserve open claims, closed claims' premises, dissent, selected and
rejected mechanisms with their material reasons, proof obligations, reviewed revisions,
source provenance, the original assignment and attributable amendments verbatim, the
finding register with each investigator report's verdict and deciding-evidence anchors,
both review counts and the investigation count. Summaries
may shorten prose, never erase obligations or turn an unrun check into a result.
Revalidate stale anchors before relying on them. If required state cannot be recovered,
do not invent clearance or reset counters;
continue only work whose authority and basis can be established.

## 1. Investigate — discover the repair before committing to it

### Establish the failure, not the suggested patch

Separate symptom, alleged cause, suggested remedy and actual impact. Check each against
the current checkout, intended behavior and a reachable execution path—or, for a claim
about what a component accepts or claims to support, that input at the component's
boundary. Prefer a cheap failing reproduction on the pre-edit tree. Missing tests, no
search hit or an unsuccessful reproduction do not refute a claim. Intent evidence
establishes intended behavior, not that the implementation actually honors it. Check
recent relevant changes when the report may describe a different revision or
environment.

Give every original claim an evidenced truth answer: **confirmed as reported; confirmed
in a different form; refuted; intentional; already fixed; inconclusive**. Truth alone
never decides scope or closure; the transmission records those separately. Closing
without a change names the premise and evidence that justify closure. An inconclusive
material claim retains its unresolved proposition and next discriminating check.
Refuting a cause never closes a real unexplained symptom. Merge reports sharing an
evidenced cause; split independently evidenced problems within one report. Keep the
original links.

A confirmed problem explains its trigger (reachable, or an accepted input at a
component's boundary), expected behavior's authority, failing mechanism, observable
consequence, and what must change and remain true. An explanation is established when it
predicts the observed failure specifically—the actual wrong value, order or state under
the observed conditions—not merely that something could go wrong there. A correction
that makes the symptom unobservable by changing a later stage, while an earlier stage
still emits the wrong intermediate, has masked the defect unless that intermediate lies
outside the guarantee. When two defects are each necessary for the symptom, fixing one
leaves the other latent for another trigger; establish whether it defeats the guarantee
before treating the cause as removed. When credible explanations imply different
repairs, choose the observation that separates them. Do not write several speculative
fixes to discover which one passes.

### Establish the boundary in three directions

Read firsthand **what the repair restores, what it relies on, and what others rely on
from the changed surface**. Start from the invariant and changed identifiers across
the repository, not only from reported files. Establish all materially relevant
writers/producers/entry points before choosing an owner, then read actual consumers,
including indirect registrations, serialized shapes, fixtures and structural uses.
Search is discovery, not proof of compatibility. "No other consumers" needs a coverage
basis; "already compatible" needs the relevant code or execution evidence.

Trace backward from the bad output to its authority/producer, and forward from the
proposed owner to final consumers. Reconcile the two views. Search for **other instances
of the evidenced failure mechanism within this invariant's causal boundary**, not just
matching syntax: another writer, bypass, representation, lifecycle phase or fallback.
When the repair introduces or redefines the test for a fact, every other site that
decides the same fact—in the same function first, then along the item's paths—is owed:
switch it to the canonical value or show it is equivalent for every input its contract
accepts. Establish that sites decide the same fact from their governing semantics and
input conditions; a different item flow is not equivalence.
This is how related bugs enter the repair; it is not a license for a repository-wide
cleanup. A discovered consumer may need preservation evidence, not a code change.

**Case rule — trace what the repair itself makes possible.** New refusal reasons,
exclusions, defaults, intermediate states, fallback results and newly reachable
combinations of existing states are introduced cases, whether a correction, a ruling or
a dependency change introduces them. Each reaches consumers that must show what the
guarantee requires; it is not exempt because it is part of the solution. An affected
case is an existing one on a violating path or whose outputs the change alters; an
introduced case is one the change newly makes possible. Find combinations from the
conditions the change adds, removes or reorders: for each, which existing states can
arrive there together, per their producers, and which output each distinct combination
yields; group them by required behavior rather than enumerating products. A composed
reason is one case per distinct mapping it reaches. **Closed sets.** When the change
alters which branch a member of a closed set takes—an enum, union, error or state
taxonomy—by adding, removing or reordering a branch or moving a member between
branches, list every member from the set's definition, not from the cases at hand. Give
each a row: where and under what conditions it is produced, which branch it takes after
the change, and why that branch is its required behavior. Omitting a member from the
named branches does not exclude it. An excluded member needs evidence of the governing
contract and its enforcement at this boundary; absence from current callers is
insufficient. Rows sharing a branch and requirement form one case. Retain proof of the
original failing case. Where a case has other members, prove the shared handling with
at least one of them; a singleton uses its sole member. Grouping and proof remain
subject to the rest of this rule. Keep each in the repair model with
why it is owed (a reference to the finding or governing contract), its required behavior
and authority, its paths from producer to each final consumer it reaches, and its
planned or observed proof. A final consumer is where the behavior becomes observable to
its audience: the rendered or spoken surface, or a record or response that leaves the
system as the audience's own copy, such as an export or an outbound payload. An adapter,
view model or stored record a later stage reads is not final; prove at that reader's
output. For an input reached only through the contract of code the repair adds or
changes, the final consumer is that component's boundary: prove its output there against
its required behavior (for an equivalence claim, against the authority's own entry point
for the same input; where that entry point cannot accept the input, against the
authority's anchored stages applied to it, never the reused function alone, saying
which), and prove any enforced limit's rejection there and wherever a caller renders it.
Each case row is an owed obligation: every rule here about obligations, including
compaction, reconciliation and completion, covers it, closed rows and their closure
evidence included.

Group cases by required behavior, not by resulting value: cases belong together only
when the contract imposes the same requirement on every applicable part it governs—for
example how a value is derived, its certainty or completeness, what it discloses, its
explanation and next action, or its persistence, ordering, identity or availability.
Different values under the same requirements are one case; the same value under
different requirements—a cost left out and an entered $0—are different cases. Grouping
merges inputs, not mechanisms: grouped cases share proof only when one branch, mapping
entry, adapter and path produce the required behavior for every member; a member that
reaches it through a different one, or reaches another final consumer, needs its own
proof or evidence that it cannot differ: a coverage-backed search showing that each such
consumer carries every applicable part to its audience without transformation or
omission, plus one rendered proof per distinct path; reading the producer alone is not
that evidence. When an owed output reads another component's result, cases come from
the inputs that decide which result the producer emits, not only from the output's
possible values; a fixture that fixes one deciding input proves only that input's
branch.

**Stage rule.** When code this repair adds or changes, code the changeset the findings
review added or changed, or code either relies on for an owed case—or a plan, your own
candidate included—claims or needs to produce what another component produces ("same
as", "mirrors", "the authority's own calculation", or reuse of its inner function), or
borrows another component's mechanism for a guarantee (a transaction helper, a cache
pattern), enumerate every stage from the authority's entry point to the output the claim
covers, before and after any reused function: preprocessing, validation, defaults, case
resolution, ordering, the calculation, and what the authority does with its result
(interpretation, rounding or bounds, attached assumptions or disclosures, refusal and
reason mapping). Where no function is reused, enumerate the stages the claimed output
depends on, including freshness and invalidation for a copy. Anchor where the authority
performs each stage and where the code obtains it. A stage the code does not obtain
makes the claim false for the inputs that stage handles: obtain it, or limit the claim
under the Contract rule. Reusing an inner function does not reproduce the stages around
it; obtaining a stage does not require duplicating the pipeline. Obtaining the stages is
not enough: identify the conditions that make the source's guarantee hold—its inputs and
their meaning, participating resources and relevant lifecycle—and compare the actual
ones. Establish why each material difference preserves the required guarantee (a
substituted input, such as an invented date, must be shown not to change any required
part of the result), or adapt the mechanism, limit the claim under the Contract rule, or
investigate the difference. For code only relied on, the owed stages are those its owed
cases' inputs reach; a stage skipped only for other inputs is a pre-existing defect
under the Pre-existing-defect rule, reported with the inputs it affects. A test double
that stands in for an authority or producer in an owed case's proof makes the same
claim: it emits each state the real producer emits for that case—refusals, exclusions,
attached assumptions, reasons—in the real shape, or the proof covers the double, not the
case.

For shared/persisted boundaries, identity/classification, admission/validation, or
competing stateful operations, read the applicable sections of [investigation
lenses](references/investigation.md) now, before placement or review. For fallible
dependencies, error handling, durable evidence, lifecycle changes that hide evidence,
retry/cleanup, readiness guards or disabled actions, read [recovery
obligations](references/recovery.md) now and carry them into the plan. Do not wait for
an incident in testing to activate an already applicable lens.

### Spend effort where it can change a decision

For each consequential unknown, name the proposition and the decision it affects;
choose the smallest adequate source read, reproduction, experiment or evidence mission.
Prioritize unknown ownership, authority, population, recovery and compatibility before
polishing implementation detail. Check a working repository analogue when it can
separate explanations or reveal an established mechanism; verify its contract rather
than copying its shape. External research serves a named question about actual
versions/semantics: prefer official docs, source or primary research, reconcile it
with installed versions and local configuration, and keep sensitive code out of queries.
External advice cannot establish this repository's contracts or authorize new policy.

**Scouts are optional evidence workers, not substitute designers.** Use them for
independent, bounded questions with useful parallelism or substantial search breadth.
Usually zero to two at once is enough; more needs distinct decisions and nonduplicated
coverage, not a larger finding count. Keep diagnosis, synthesis and the deciding reads
with the parent. While scouts search, do complementary work rather than the same search.

A mission gives: repository and relevant revision; the unanswered proposition and why
it matters; a bounded starting surface; the evidence sought. Ask for anchors, inspected
coverage, counterevidence, limits and the next check if unresolved—not a generic review
or a replacement plan. Mapping missions should not be primed with a suspected cause.
A repair-assessment mission must identify the candidate and preservation question so
it tests the repair, not merely reconfirms the symptom. Scouts remain read-only, do not
delegate, and return messages. You read load-bearing anchors, resolve disagreements
by evidence rather than majority vote, and integrate the result into the repair model.

Stop expanding when the mechanism discriminates, the relevant boundary is accounted
for, relied-on facts are supported, and remaining questions cannot change correctness,
preservation or feasibility. Record material unavailable evidence; do useful independent
work, but do not repeatedly dispatch the same inaccessible check. If every claim closes
without a change and no material symptom or uncertainty remains, finish with the evidenced
no-change outcome: no manufactured plan, implementation or review. Required
investigations and a closure review the item still requires apply (Section 5).

## 2. Design inline — make the repair reviewable, not encyclopedic

Choose the smallest **coherent** correction, not the smallest diff. Before selecting a
mechanism, inspect the relevant existing capabilities (inputs, configuration, branches,
mechanisms) at the candidate owner. Prefer reuse where its contract and ownership fit;
justify a new mechanism against the suitable existing options on correctness,
preservation, dependency direction, complexity and change risk. Reuse still passes the
Stage rule's transfer check. State why the correction's owner can enforce the invariant
across the violating paths and why dependent behavior survives. Improve a substrate when
necessary to supply the guarantee, with its own owner, cost, risk and proof; do not add
dormant infrastructure or unrelated modernization. Consider an alternative when evidence
leaves a real choice, not to satisfy an option quota.

Specify shared boundaries precisely: representations, authority, absence/error semantics,
ordering, preservation and observable acceptance. Leave local implementation technique
to the implementer—you—within these constraints. A branch, ordering choice or algorithm
that determines correctness is a design decision even inside one function; "interior"
is not an excuse to omit it. Perishable line anchors aid navigation, not implementation
scripts. Avoid pseudo-code so detailed that plan review becomes a second code review.

Keep one complete current proposal, with these contents in whatever compact shape fits:

- **Problems and guarantee:** original claim dispositions, verified mechanisms, the
  obligations owed with their authority, necessary preservation and justified exclusions.
- **Correction and boundary:** owner, changed surfaces, all violating paths closed,
  affected and introduced cases with their required behavior and paths, dependent
  adaptations, exact shared contracts and material ordering.
- **Basis:** load-bearing existing facts with evidence; guarantees introduced by the
  repair labeled `proposed`; decisions linked to their premises. `Unknown` is not
  `verified`, and a proposed transaction is not an existing transaction guarantee. For
  the chosen mechanism, ask what must be true that you have not read firsthand; each
  answer is a premise at status unknown until read.
- **Proof:** each obligation's trigger (reachable, or at the component boundary for a
  contract-reached input), expected final consumer output, distinguishing
  regression/preservation checks, and actual governing repository commands. State how
  the proof observes the real boundary rather than mocking it away. Before any
  observation—a test, source read, reviewer verdict or structural check—closes an
  obligation, ask whether the obligation could still be violated while that observation
  stays true; if a concrete, relevant counterexample survives, find and inspect the
  missing link, and if the evidence already rules it out, reuse it instead of
  manufacturing another test. Assertions cover every applicable part of a case's
  required behavior at its final consumer, not only a headline value. For a closed set,
  an exhaustive mapping or type check can catch a missing entry; it cannot show the
  entry is truthful or displayed, so it complements the behavioral check rather than
  replacing it.
- **Open items:** material evidence gaps or genuine authority decisions with their
  next step. None may silently support the candidate's readiness.

**Before the first review, challenge the explanation and correction yourself.** Use
already gathered evidence where adequate; otherwise run the focused probe now. Ask:
"Where could this guarantee still be false with my patch in place? What does my change
make possible that no recorded case covers? What valid behavior could my correction
invalidate? Which observation would expose each?" Include the
strongest realistic alternative writer, input distinction, failure sequence or consumer
counterexample the mechanism warrants. This is one risk-directed falsification pass,
not a new reviewer, ritual edge-case count or loop of internal approvals. A source-level
walkthrough may suffice when it establishes the behavior; a plausibility story does not.

The candidate is review-ready when the diagnosis, boundary and affected or introduced
cases are supported, material existing facts are verified, the proposed mechanism is
feasible at its actual owner, and its proof obligations are executable or have explicit
adequate alternative evidence.
Future implementation results need not exist yet: a new guarantee needs a grounded
mechanism and planned proof, not a claim it already holds. Resolve consequential design
uncertainty before sending the reviewer the job of discovering it. **Do not hold a ready
candidate for cosmetic perfection or hide uncertainty to obtain a first-pass approval.**

## 3. Plan review — independent check, not outsourced investigation

Resolve and read [fix-plan-review-red](../fix-plan-review-red/SKILL.md), the plan
reviewer for every candidate in this workflow, and the kit's
[inline plan handoff](../_shared/reviewer-handoff.md#inline-plan-review-message).
Send the handoff's **inline delegated invocation** with that skill's absolute path in
its skill line, the repository, original assignment and applicable attributable user
clarifications, original findings as claims, and the **complete current plan**.
Canonical evidence anchors, premise statuses and acceptance obligations belong in the
plan; prior verdicts, parent confidence, research narration and reviewer coaching do
not. The leaf self-grounds, establishes the failure and the owed repair independently,
challenges the correction and returns its native verdict in a message, without workflow
files or children. It is the whole plan gate: do not mount the file-based design core,
add a separate red-team or vet2 stage before or after it, alternate reviewer skills
between cycles, rewrite the review rubric, or send only an amendment.

A fresh Sol reviews each candidate. Preserve the raw response and its reviewed revision
separately from parent dispositions. Route every returned raise, under any verdict,
through the transmission's disposition standard and finding-response kernel below,
including raises inside `Good as is`. A first `Good as is` can close this gate
immediately when the clearance conditions below hold; it needs no ceremonial closing
pass. `Good with targeted amendments` is not clearance for an amended proposal;
`Needs focused rethink` and `Needs material revision before implementation` require the
evidence/design work selected by the transmission. After any verdict other than
`Good as is`, or a plan amendment, send the complete resulting candidate to a fresh
reviewer when its readiness is established.
A parent refutation never converts an adverse native verdict into approval, and is
tested under the Discrimination rule; settle credible dissent and obtain clean
confirmation within the remaining budget. A plan-review finding closed without amending
the plan goes through the Investigation gate (Section 5), with the complete current plan
attached.

**Clearance requires the current plan's `Good as is`, a still-valid source basis and
no unresolved material design-time obligation.** Intended post-implementation tests
remain obligations, not design-time failures. Optional opportunities may be declined
with a reason when the candidate meets its obligations without them; adoption is a
change requiring ordinary grounding and fresh review.

## The transmission — use at intake, review, implementation and testing

**A finding is testimony, not a work order.** Read its evidence; separate verified
facts, inference and proposed remedy. Establish the actual defect, authority and
preservation question. Before acting, record three separate answers—together, the
finding's disposition; one evidence anchor may support several. Truth: confirmed as
reported or in a different form, refuted, intentional, already fixed, or inconclusive.
Relationship: owed under the Scope rule, unrelated, optional improvement, or pending.
Closure: open, satisfied, inapplicable, or changed by applicable authority. A pending
relationship stays open to its next discriminating check, and so does an inconclusive
truth—unless evidence independently shows the claim could not affect any owed obligation
even if true; then record truth inconclusive, relationship unrelated with that evidence,
and closure inapplicable to this repair, without presenting it as a refutation; a
genuine authority question is needs-decision. Owed work is the repair's until closed;
confirmed unrelated debt is reported or routed to the backlog; an optional improvement
is adopted or declined. When truth is intentional but the relationship is owed—the
assignment asks to change behavior a contract mandates—that is a requirement change: it
proceeds only when the assignment explicitly authorizes changing that contract, recorded
as the superseding authority with its introduced cases owed. A finding's suggestion
alone is not that authority; the finding is needs-decision. An authority change closes
only the superseded obligation: record and satisfy any replacement obligation
separately. A remedy is chosen only when you can explain its mechanism and what it
preserves. Useful cited facts are reused, not needlessly rediscovered; new
counterevidence can invalidate old conclusions. Messages, plans, tickets, notes and
persistent memory from other sessions or contributors that reach this run—delivered to
it, loaded into its context, or met while tracing an owed case—and touch the changed
surface are testimony under the same rule; record a disposition for each ("noted, not
relied on" suffices for testimony that neither supports nor contradicts the candidate or
an owed case), and do not survey backlogs for them. Another party's planned fix is not
evidence about this candidate.

**Discrimination rule.** When refuting a finding, identify the disputed proposition and
the observation that would distinguish it from your explanation under its stated
conditions. An explanation compatible with the finding does not refute it. Exclusion or
narrowing instead requires evidence establishing the applicable scope or authority;
neither requires pretending the finding is false. Deferral leaves owed work open, and
reachability alone never closes an owed obligation. Closure follows the Label rule.

**Label rule.** Labels are commentary; only closure changes state, and only evidence
sets it. **A supported defect that defeats the authorized guarantee or an owed case's
required behavior, their dependencies or required preservation—including a regression
the repair introduces—stays open whatever it is called:** deferred, residual, accepted,
a reviewer's residual-risk note, or a declined option whose absence leaves a case wrong.
Deferral records unfinished work; it does not satisfy the obligation. Closure requires
evidence that the obligation is satisfied, inapplicable, or explicitly changed by
applicable authority. A finding that is refuted, already satisfied or based on an
inapplicable requirement closes on that evidence.

**Reachability rule.** Inside a component's supported contract, a false result on an
owed obligation—any violating-path case, an input whose output the change alters, an
input that new or altered behavior of this repair or of the changeset the findings
review accepts by its signature, types or what it claims to support (unless explicitly
rejected under the Contract rule), or an introduced case—defeats the guarantee whether
or not a current caller sends the input; reachability bears on severity and order, never
on whether that obligation holds. Only a visible limit places such an input outside the
supported contract: stated where callers see it, or enforced by an explicit rejection at
the component's boundary whose reason names the limit; an incidental failure inside the
calculation is not enforcement. A limit whose violation would yield any false observable
result, of whatever kind the contract governs, must be enforced. Choosing a limit
follows the Contract rule—a permitted rejection is correct behavior, while reducing a
required capability needs authority—and its rejection reason is an introduced case. A
false result that leaves none of the item's required behavior incorrect—such as a defect
on another caller's path through code the repair touched—is impact evidence under the
Pre-existing-defect rule.

| Established effect on the current repair | Work to engage |
|---|---|
| **G1 — no required change:** note, refuted claim, intentional behavior the assignment does not ask to change, already resolved issue, a claim shown unable to affect any owed obligation (whether confirmed or inconclusive), declined opportunity whose absence leaves every case correct | Record why. Do not manufacture an amendment. Recheck that closure leaves the candidate valid; gate clearance rules still apply. |
| **G2 — bounded correction:** diagnosis, ownership and contracts remain valid; a specific omission or implementation defect is understood | Confirm the boundary involved (a missing case first reruns the tracing that missed it), correct once, verify its obligations; use the appropriate fresh review. Do not re-ground unrelated territory. |
| **G3 — investigate:** material proposition unresolved, High/P1 preservation not established, or credible disagreement | Reuse the cited facts and test the unresolved proposition. Use a bounded fresh investigator when helpful; closing a gated finding without correction—refutation, rejection, exclusion, deferral, residual acceptance or narrowing—goes through the Investigation gate (Section 5). Then select G1/G2/G4/G5 from the result—not from the original label. |
| **G4 — scoped re-entry:** a new writer/consumer class, state, persistence surface or dependency makes part of the boundary unresolved (after clearance, route a discovered case by the Discovery rule) | Re-ground that area, confirm its obligations and re-decide the affected mechanism. Find direct/transitive dependents; preserve decisions whose support remains valid. Revise once after the connected uncertainty is resolved. |
| **G5 — replace the invalid basis:** ownership, authority, identity, lifecycle or another load-bearing premise is false | Stop extending the approach. Reopen dependent conclusions and prune/redesign dependent task changes, then synthesize a corrected candidate from still-supported decisions. Do not patch descendants of a false premise. |

Severity signals consequence and evidence needs; it is not an automatic patch size.
A Medium can demand G4/G5; a well-established High may need a focused preservation
check and bounded correction. A verified premise failure engages G5 immediately,
even on the first cycle. Repeated root-cause findings require a method diagnosis;
G5 follows if the basis is invalid, not just because the issue repeated.

For mixed findings, group by the premise/boundary they affect, resolve the highest
structural impact first, then make **one coherent revision per connected correction**
and submit one complete plan—not a review after each bullet. A local amendment cannot
be approved while its supporting boundary remains uncertain. Do not batch independent
unanswered questions into an unbounded scout mission merely to save a dispatch.

A premise sweep includes closed dispositions (especially refuted/already compatible),
selected mechanisms, preservation claims, proof choices, and **all task-owned code,
tests and supporting changes**. Follow actual dependency/semantic searches as well as
recorded links: a missing link does not establish independence; proximity does not
establish dependence. Remove or redesign unsupported descendants, retain justified work,
and never blanket-reset unrelated edits. A wrong assumed contract also triggers a
check of other current contract claims built with that same unsupported assumption.

**Before another review, state the knowledge delta:** what changed in understanding or
supported correctness, what remains open, which cases the revised mechanism introduces,
and why the next action resolves it. For an accepted escape, name the missed discovery
method when identifiable: "searched live records, not all relationship claimants," not
just "Stage 1 missed it." When a review, test or probe finds a case the model lacks,
misgroups or under-specifies, name the tracing that would have produced it, rerun that
tracing across the whole change before the next review and state what the rerun covered,
fixing every case it finds, not only the reported one. If the same obligation reappears,
the same unresolved ownership, identity, lifecycle or authority question recurs through
a different example, or two corrective passes cannot name evidence-backed progress,
change the investigative method before another amendment or review. Establish the shared
question from the cases' actual dependencies; a common label alone does not establish
repetition. After a second material plan-review return, perform this upstream diagnosis
before a third review; the diagnosis selects work, not an automatic restart. Reuse valid
results. Check growth for duplicate prose, compensating guards and premise-dead design—
not an arbitrary length cap. New contracts and real consumers can justify growth.

### Finding-response reasoning kernel

**Every finding enters this kernel**, at intake, review, implementation or testing,
including disputed or apparently unrelated claims and raises inside clean verdicts.
Being true or owed is not an entry condition. Start by inspecting the evidence and
recording the current truth, relationship and closure under the disposition standard
above; retain `inconclusive`, `pending` and `open` where unresolved. Then use the
questions that can change the next action, keeping the answers in the existing repair
model and knowledge delta.

1. **What has this finding established, and what remains uncertain?** How does it relate
   to the authorized outcome? What evidence supports no required correction (G1), or
   selects work under G2–G5 or needs-decision? A suggested amendment is not proof.
   Update the disposition as evidence develops; G1 closure follows the Investigation
   gate where applicable. (Scope, Discrimination and Label rules; gear table)
2. **What else follows?** Which sibling cases or transitions depend on the affected
   invariant or premise? A missed or misgrouped case requires the tracing rerun above;
   coverage contradicted by the finding cannot excuse it. Reuse still-valid evidence
   and keep expansion within the owed boundary. (Case rule; knowledge delta)
3. **Implementation or design?** Did the code violate a cleared requirement, or did the
   design lack or misstate it? Which decisions remain supported? (Discovery rule)
4. **Are revisions converging?** Are different examples exposing the same unresolved
   question, or are amendments creating obligations a different coherent correction
   would avoid? What evidence calls for a change in method or mechanism? (Knowledge
   delta's method diagnosis; G4/G5)
5. **Why is the next candidate ready?** What establishes the affected invariant across
   its relevant cases? Addressing every returned bullet alone does not establish
   readiness. Resolve remaining material uncertainty before resubmitting. (Section 2's
   review-ready standard and planned proof; Section 4's observed proof; knowledge delta)

The existing gates govern clearance and closure; this kernel adds no approval or artifact.

## 4. Implement — preserve the plan's obligations through real code

Implement the cleared mechanism end to end, including required adapters, lifecycle
paths and governed inventories. Track each acceptance obligation to its actual change
and observed proof. Re-ground implementation sites against current code. Ordinary
technique choices inside the cleared contract do not need plan review again.

**Discovery rule.** After clearance, return through Sections 1–3, stopping dependent
production edits, when a discovery changes required behavior, a relied-on premise (the
diagnosis included), ownership, ordering, compatibility requirements or the material
repair mechanism. A post-clearance ruling or dependency change that introduces a state
with new required behavior invalidates the affected plan clearance. Otherwise establish
that the cleared design covers the discovered case, extend its evidence, correct any
bounded implementation omission as G2 work and proceed through normal code review: an
off-by-one within a valid mechanism, or a newly found consumer that already preserves
the cleared contract, is evidence and implementation work, not a manufactured redesign.
A newly required consumer guarantee changes required behavior and cannot be waved
through as detail. Investigate an uncertain case before choosing either route.

For each changed surface enumerate the repository's governing checks: actual callers'
suites, architecture/dependency tests, schema/inventory/governance checks and required
repository commands, as applicable. Run them and inspect results. Nearby behavior tests,
a passing test count, unchanged type-error counts and static review do not substitute
for a runtime obligation. Existing tests are evidence to evaluate, not authority to
weaken the intended contract. A test that fails after the repair asserts behavior
someone required: establish from authority whether the test or the repair is wrong
before changing either. A test updated to match the repair is not evidence for the
repair; its new expectation needs its own authority. A discarded failing probe retains
an evidenced disposition.

Keep three proof outcomes distinct:

- **Defect regression:** the behavioral assertion fails on the identified defect-bearing
  version and passes on the corrected candidate. Setup/compilation failures do not
  count. An original defect uses the saved pre-task implementation; a repair-introduced
  defect uses its retained faulty candidate. Never overwrite the original baseline to
  create a convenient before/after, and retain the original regression after repairing a
  new one. The assertion exercises the reported trigger, or one the explanation shows
  shares its mechanism, and the mechanism must predict why the check now passes; a pass
  the mechanism does not predict is a new uncertainty, not a result.
- **Preservation:** a reachable trigger—or, for a contract-reached input, a call at the
  component's boundary—produces the required final consumer output; the check may pass
  before and after. Do not claim history preserved from store rows, recovery from
  manually assigning ready state, or invalid-input rejection from valid input success.
  Use the applicable investigation/recovery reference obligations.
- **Execution limitation:** identify what could not run, why, and alternative observable
  evidence. Never report unexecuted checks as passed. A material unproved obligation
  blocks completion; a missing unit test alone does not when adequate evidence exists.

Use isolated comparisons that preserve unrelated work. Distinguish the original
changeset base, this repair's pre-task baseline and a repair-introduced faulty candidate;
each answers a different regression question. Verification belongs to the candidate
and relevant environment actually checked, not to a filename that later changed.

Before code review, reconcile the assignment, inline plan and actual diff. Derive from
the actual diff, and from rulings and dependency changes adopted during the run, every
state, reason, exclusion, fallback, default and newly reachable combination that can
reach an observable output, and every claim that code behaves as another component does
(checked under the Stage rule). Match each to a case row whose proof exercises it, and
route an unmatched one by the Discovery rule. For every material obligation name its
trigger, expected output and observed evidence; confirm all violating paths and consumer
directions, relevant neighboring checks, the strongest counterexample and every
surprise/discarded probe have a disposition. Check what the correction can bypass or
reclassify, including downstream checks, error precedence and absence/readiness
semantics. Close material evidence gaps first. This is the **same repair model**, not
another checklist file. No original finding, reviewer-derived obligation or necessary
downstream task disappears because implementation has begun. Revisit this reconciliation
against the final candidate.

## 5. Code review — adjudicate, repair and finish honestly

Use a **fresh Sol**, separate from investigators and plan reviewers. Resolve and read
the kit's [review](../review/SKILL.md) and use its real absolute path with the [minimal
reviewer handoff](../_shared/reviewer-handoff.md). Resolve kit paths from this skill's
real location through symlinks. The code-review message is exactly its skill invocation
line plus one physical line per changed implementation file giving the absolute path and
brief reason. Include implementation deletions/renames; omit tests/docs unless they are
the purpose of the change. The list names what changed; it does not limit what the
reviewer reads, which its review skill decides. Add no diff base, snapshots, prior
findings, rulings, proof results, parent verdicts, focus areas or other coaching. The
leaf owns diff discovery and method; the parent retains provenance and full task
accountability.

Review the stable accumulated candidate: finish the intended edits to code, tests and
docs before dispatching, since any later task edit needs a fresh review. Longer
verification may run concurrently when it cannot mutate reviewed sources. Resolve all
results before completion. Findings remain useful claims even when verification fails;
clearance does not survive a change or a new fact invalidating its basis.
A baseline failure proven unrelated under the Scope rule need not force an unchanged
review to repeat; failing identically before and after shows origin only, and
unexplained flaky failures are not proven unrelated.

Apply the transmission's disposition standard and finding-response kernel to every
code-review raise, including residual limitations and raises inside clean verdicts.
A bounded defect within the valid plan returns to implementation; a false plan premise
returns to design and plan review first. A material execution claim is refuted only by
evidence ruling it out under its stated conditions. Intent comments, confidence, an empty
search or a happy-path test are insufficient. A reviewer's
severity, bucket or provenance label (P3, "consider addressing", `pre-existing`,
`indeterminate`) is not a disposition: a related finding is owed whatever label it
arrives with.

**Investigation gate.** Hear an independent investigator before closing a
reviewer-raised finding without fixing it. Reviewer-raised includes the original
findings the task starts from. A claim of incorrectness the run discovers itself—a
failing governing check or a defect it finds—on a path its case record traces is gated
the same way when closed without correction; one elsewhere is recorded in the no-fix
table with its tracing evidence. The gate covers every such finding that claims
something is incorrect, whatever you think of its relevance: the claim's content
decides, never the reviewer's severity or bucket. Only a suggestion that claims nothing
is incorrect is exempt: it is an optional improvement, adopted or declined with a reason
recorded in the register. Attribution to another contributor's concurrent edit decides
routing, not closure. For this coordination exception, the owner is the contributor with
in-flight work on the code. Creating or assigning a follow-up task does not discharge
this repair's obligations. An owed defect in code the task adds or changes remains this
repair's responsibility: coordinate its correction, or leave it open and report
incomplete. Any proposed closure without correction must satisfy the Scope rule, Label
rule and this gate. Routing an open finding to its owner needs no investigation;
coordinate with the owner, or leave the finding open and report the status incomplete.
Closing it as refuted, unrelated or needing no correction goes through this gate like
any other finding. Before closing a gated finding without correcting it—by refutation,
rejection, exclusion, deferral, an accepted residual or narrowing to a stated or
enforced limit—dispatch a **fresh independent Sol** with the kit's
[investigator handoff](../_shared/investigator-handoff.md), which runs the kit
[investigate](../investigate/SKILL.md) skill, with the finding and the assignment copied
verbatim from the register and, for a plan-review finding, the complete current plan
with its revision. An incidental edit that leaves the finding's claim true is not a
correction. The investigator independently reports whether the finding is true and,
deriving the item from the assignment itself, which of the item's required behavior
would remain incorrect if the finding were left unresolved. Investigators and scouts are
helpers; you decide. When you close against the investigator's report, record in the
register the deciding evidence that addresses the disputed answer: a distinguishing
observation for a disputed fact (Discrimination rule), the governing requirement or
contract for a disputed relationship or scope. Never close with an origin label
("pre-existing", "not worsened", "introduced elsewhere"; see the Scope rule), and never
on an inconclusive result unless evidence shows none of the item's required behavior
stays incorrect. Every raise gets its own dispatch; a repeat raise never reuses an
earlier report. Dispatch a further investigation of the same raise only to settle
conflicting evidence, carrying that evidence as neutral counterevidence, never to obtain
a more permissive answer; every report is kept and indexed in the register. Another
reviewer's "refuted" is not a closure. Independence reduces shared framing; it does not
replace missing evidence.

Every post-review task edit, including tests/docs, needs appropriate verification and a
fresh code review within budget. Do not reuse an earlier clean result for later bytes. A
clean verdict covers the file versions and files the reviewer was given; later changes
need a fresh review. A clean verdict is not evidence that acceptance obligations hold;
recovery, original scope and every acceptance obligation close only on their own
evidence. Optional improvements do not block completion; when adopted, they receive
normal scope, design-impact, verification and review treatment.

**Closure review.** When the item is a reviewed changeset—the complete assignment is to
make that changeset's work correct, established under the Scope rule, never from the
chosen patch—the last code review covers that changeset's production files as well as
the accumulated candidate. Take them from the original review's handoff when available,
otherwise from the changeset's diff; add to the list, never drop from it, and list
since-deleted files as removals. A listed file this task did not edit carries the why
line "in the reviewed changeset; not edited by this task". A narrow assignment within a
larger changeset ("fix F2 from this PR") covers its own item, not every independent
change in that changeset. Record the list and why it is complete in `scope`. The
closure review is a code review under every rule here: it counts against the budget,
and its findings go through the finding register and the transmission. A task edit
after it needs a fresh closure review. No extra review is needed when the last ordinary
review already covered the required list. The rule assumes the reviewed changeset is
still uncommitted, as review precedes commit.

## Dispatch, budgets and completion

Use native runtime subagents, not user-owned scheduled tasks. The main agent is the
session's model at the session's reasoning, as selected when the session starts
(typically `gpt-5.6-sol`; `gpt-6-astra` when used); this skill neither chooses nor
checks it. Preserve the kit's subagent role preferences: optional evidence
`gpt-5.6-luna` / `max`, independent review/investigation `gpt-5.6-sol` / `high`.
These are installation bindings, not a claim that every host exposes these names. With
the kit's supported `collaboration.spawn_agent`, use the role's model/reasoning and
`fork_turns: "none"`. For other runtimes, use the documented fresh-context equivalent,
never invented APIs. Children are read-only leaves; evidence messages use Section 1,
investigators the investigator handoff, and reviewers only their designated handoffs.
Do not pass parent history into a "fresh" reviewer.

Wait for required results within the caller/runtime deadline; otherwise allow up to
10 cumulative minutes per dispatch, in waits of at most 60 seconds with useful updates.
Do not duplicate an active worker. Explicit failure may end the wait sooner. Retry a
transient failure once only when justified; keep the question and evidence obligation.
Optional scout unavailability falls back to parent investigation. Required independence
may use a supported disclosed independent-model substitute, never concealed self-review.
Without plan review, continue useful research/design/reproductions, not dependent
implementation. Without code review, finish useful authorized implementation/proof but
report incomplete. State actual substitutions, timeouts and missing independence.

**Budgets: at most 17 substantive plan reviews and 17 substantive code reviews across
the entire run, counted separately.** One returned substantive review consumes one
cycle, including confirmation and a review made stale by later edits. Dispatch failures
without a substantive review do not. Re-entry, redesign, compaction, substitution,
regrouping, resume or escalation never resets either count. A clean seventeenth plan review
can clear that revision; an amendment needing review eighteen cannot. Never spend code
reviews as substitute plan reviews. Stop early when complete. Resource limits stop
work; they never choose the gear or relax readiness.

Before completion, compare the current tree with the state used by plan/code reviews and
verification. Inspect intervening relevant changes, including additions and dirty
paths—not only previously cited files. Freshness checks must detect membership and
content changes: record the commit, a file-level listing of added, deleted, untracked
and dirty paths (untracked files listed individually, not as collapsed directories) and
the checkpoint time, and compare all three—including changes inside paths already dirty
or untracked, such as files modified since the checkpoint, and changes an intervening
commit brought in. A matching status set is not evidence of unchanged contents. Inspect
potentially relevant changes under the Scope and Discovery rules; preserve clearance for
changes shown unrelated. Reopen affected obligations; unrelated changes do not restart
everything. Bind the pre-task baseline and each reviewed or verified candidate to a
digest manifest (sha256 per file) over the task-owned paths, recorded in the repair
model. Record the source basis beside it: the commit and per-file digests of the
relied-on paths outside the task that the repair model names, so the tree-wide
comparison before completion is computed for those too and names exactly which one
changed. Before relying on any clearance or verification, recompute and compare rather
than recall; a mismatch reopens the affected obligations until the difference is
inspected. Plan clearance permits its planned implementation, not arbitrary changes in
its supporting dependencies.

**Complete** requires: the original authorized guarantee satisfied; every finding with
evidenced truth, relationship and closure, and every finding subject to the
Investigation gate closed without correction only after its required investigation; no
unresolved required defect, whatever its disposition label, and no material proof gap;
every affected or introduced case reconciled to observed proof of its required behavior
or to a closure meeting the Label rule (reachability never closes an owed case; see the
Reachability rule); still-valid plan clearance for the implemented mechanism; required
checks passed or failures proved unrelated under the Scope rule; no task-authored test
failing; and no owed defect left open—one that is merely routed, concurrent or
unfinished keeps the status incomplete, and needs-decision applies only when a specific
applicable authority decision genuinely prevents correction; and independent review of
the current accumulated candidate, covering the file list the Closure review rule
requires, with no unresolved actionable findings. A no-change run needs no plan review.
It needs no new code review only when the closure review is not required for the item,
or an existing still-valid review already covers the required candidate and scope;
required investigations still apply. At budget/evidence limits report incomplete; use
needs-decision only for a genuine authority choice, not a technical unknown. Escalate to
the formal design route only for a missing authorization, coordination, durable handoff
or verification mechanism—not size or intellectual difficulty.

Report a compact YAML block with `status: complete | incomplete | needs-decision`,
`scope`, `independence: independent | none`, `closure_review: clean | open |
not-applicable`, `plan_review_cycles`, `review_cycles` (code only, closure reviews
included) and `investigations` (investigator dispatches). `scope` is a short block
naming the item and findings the status covers, the file list the last review covered,
and why that list is complete. A status covers its scope and nothing more: when the
scope is narrower than the assignment, the status is not `complete`, and the report
names the uncovered remainder and its next action. Then report each finding's truth,
relationship and closure; the reconciled affected and introduced cases; the no-fix table
derived from the finding register, one row per reviewer-raised or self-found finding
closed without correcting it (original findings included), giving its register ID,
source and cycle (for a self-found one, how it was discovered), candidate revision,
disposition, the investigator report's ID and verdict (or, for an exempt suggestion, its
exemption reason; for a self-found one off the case paths, the tracing evidence that
made investigation unnecessary), and a reference to the deciding evidence (a report
label alone is not evidence), marking every closure made against an investigator's
report; open findings routed to another contributor, with their owners; backlog items
routed as unrelated; verified consumer boundaries and governing-check results per
changed surface, material limits and one line per changed file explaining why it
changed. Group surfaces only when each remains identifiable. Unlisted consumers/checks
or unmet obligations cannot be hidden behind a total test count. Report readiness
escapes: owed cases or defects that invalidate an earlier claim that the candidate was
ready for a stage or complete, each with the claim, the discovering stage, the earliest
evidenced workflow failure—discovery, exclusion, implementation or proof—and the check
that should have caught it. Discoveries made before the relevant readiness claim, and
obligations genuinely created after it, are not escapes against that claim; a defect
caught during implementation need not invalidate a sound plan. Also report a line
`surprises: <what was routed where> | none`. Include reviewer-skill paths and any model
fallback. For incomplete work name the exact remaining obligation and next useful
action, without promising background continuation.

---
Version: 2.3.6 · lifecycle: candidate · target: personal, direct remediation.
Maintainer material: [design and research notes](maintenance/DESIGN-NOTES.md),
[change record](maintenance/CHANGELOG.md), [validation](maintenance/VALIDATION.md),
[baseline cases](fixtures/baseline-v0.3.1-traps.md), [v2 cases](fixtures/v2-cases.md).
These are not required reading or tasks during normal fix runs.
