# Changelog

## 2.3.6 — unreleased · 2026-09-30

Added a finding-response reasoning kernel after two reported long-running repairs
repeatedly discovered connected ownership, lifecycle, identity and authority cases.
This change incorporates the intermediate 2.3.5 draft and its review amendments; neither
draft received a native behavioral run, and 2.3.5 is not a preserved release baseline.

Every finding enters, including pending, disputed and apparently unrelated claims and
raises inside clean verdicts. Current truth, relationship and closure precede work
selection; G1 and its investigation requirements remain explicit. Both review-return
paths point to the kernel, a subsection of the transmission after the knowledge delta.
Questions consult existing gears and named rules, distinguish implementation mistakes
from missing or false design requirements, and cannot reuse coverage contradicted by a
missed case. The method-change trigger includes the same unresolved ownership, identity,
lifecycle or authority question through different examples, with an evidenced dependency
connecting them. Every non-clean plan verdict explicitly requires resubmission, including
when all findings are refuted without a plan amendment.

V2-11 gains a lifecycle variant; V2-13 gains finding-disposition variants, while V2-44
continues to cover raises inside clean verdicts. The case count stays 44. Paired-evaluation
guidance compares the complete change against committed source 2.3.4. Fable mounting
0.1.13 records source 2.3.6 and names both kernels. No new review stage or artifact is
required; reviewer selection, independence, scope, clearance and budgets are unchanged.

## 2.3.4 — 2026-09-29

A field run on 2.3.1 routed two reviewer-raised defects out of the fix: an observation
inside a clean plan verdict and a P3 residual, both about sibling sites deciding whether
a loan exists. It scoped the item to the flow it rewrote and named a spawned task as the
owner. Revised after an external review of the draft.
- **Boundary.** When a repair introduces or redefines the test for a fact, every other
  site deciding the same fact (established from semantics and input conditions) is owed:
  canonical value or equivalence for every accepted input. A different item flow is not
  equivalence. Replaces "switch it over or record why it stays".
- **Investigation gate.** The coordination owner is the contributor with in-flight work
  on the code. A follow-up task discharges nothing; an owed defect in code the task adds
  or changes stays this repair's, fixed or open with the status incomplete.
- **Finding register.** A raise is any reviewer statement claiming incorrect behavior,
  whatever its label, including a note inside a clean verdict.
- **Evaluation.** V2-44 replays the run, with an already-equivalent sibling as control.
  Checker moves to 2.3.4 and 44 cases.

## 2.3.3 — 2026-09-29

Qualifications from an external review of 2.3.2.
- **Completion.** An owed defect that is merely routed, concurrent or unfinished keeps the
  status incomplete; needs-decision applies only when a specific applicable authority
  decision genuinely prevents correction, as the Contract rule and V2-26 require.
- **Scope rule.** A failing check is unrelated only when its failure cannot defeat any
  owed obligation, dependency or required preservation, replacing "feeds no output the
  item owes", which could absorb a separately governed property of the same output
  (V2-30).
- **Report.** The no-fix table includes self-found closures, with how each was found and
  either its investigation or the tracing evidence that made one unnecessary.

## 2.3.2 — 2026-09-29

A field run declared complete while an owed sentence still asked for loan terms. It
dismissed red tests because they "failed identically", proved each wording with a
fixture that fixed the deciding input, left stand-in predicates beside a new correct
one, and closed a reviewer residual on "baseline". The same failure as I-2, through
channels the gate did not name.
- **Scope rule.** Failing governing checks and defects reported by another session's note
  or memory are discovered issues. A failing check is unrelated only when what it
  asserts feeds no output the item owes; failing identically before and after shows
  origin, not relationship. The two "proved unrelated" mentions point here.
- **Investigation gate.** A claim of incorrectness the run discovers itself on a path its
  case record traces is gated when closed without correction; one elsewhere goes in the
  no-fix table with its tracing evidence.
- **Completion.** No task-authored test failing. A self-found, routed or concurrent-work
  defect that leaves the item's required behavior incorrect keeps the status
  incomplete, never needs-decision.
- **Case rule.** When an owed output reads another component's result, cases come from
  the producer's deciding inputs, not only the output's values.
- **Boundary.** A new correct test for a fact makes every stand-in for that fact another
  instance: switch it over or record why it stays.
- **Evaluation.** V2-43 replays the run. The checker moves to 2.3.2 and 43 cases.

## 2.3.1 — 2026-09-28

Corrections from an external review of 2.3.0; the handoff is unchanged.
- **Code-review list.** Tests and docs stay off the list unless they are the purpose of
  the change, and the list no longer limits what the reviewer reads; its review skill
  decides. A tests/docs-only amendment lists its changed test and doc files. The shared
  `reviewer-handoff.md` says the same.
- **No-change runs.** A no-change run needs no plan review, and needs no new code review
  only when the closure review is not required or an existing still-valid review covers
  the required candidate and scope. Required investigations still apply.
- **Compaction** keeps the original assignment and attributable amendments verbatim.
- **Closure review** records its assumption that the reviewed changeset is still
  uncommitted, since review precedes commit.
- **Evaluation.** V2-41 (a compound finding, partly fixed) and V2-42 (a plan finding
  about behavior the current code still has) are integration cases. The checker's label
  and case count move to 2.3.1 and 42.

## 2.3.0 — 2026-09-28

The plan gate reads the kit `fix-plan-review-red` skill instead of `plan-review-ultimate`,
on every cycle. That reviewer carries this skill's own obligations into the reviewer's
seat: it derives the item from the assignment rather than the patch, lists closed-set
members from the definition, checks recovery obligations and asks whether the planned
proof could pass while an owed failure remains, all under the shared review contract.
One reviewer skill per run: no opening red pass followed by a different closer, and no
alternation between cycles, so the first `Good as is` still closes the gate and the plan
budget counts one reviewer. The declared kit dependency, the checker and the README
follow. `plan-review-ultimate` remains the reviewer for feature and design plans
elsewhere.

## 2.2.0 — 2026-09-28

Findings can no longer be closed on the main agent's judgment alone, origin never
decides scope, and a closed set's own definition supplies the cases. Three field
incidents drove the revision; see the 2.2.0 section of DESIGN-NOTES.md.

- **Finding register.** Every finding, the original findings included, is registered
  on arrival as an index entry: ID, source, cycle, verbatim text, disposition and
  evidence references. Investigator reports stay in conversation state and are
  referenced by ID.
- **Investigation gate.** A reviewer-raised finding that claims something is incorrect
  closes without correction only after a fresh investigator has run the kit
  `investigate` skill through the new `_shared/investigator-handoff.md`: the finding and
  assignment verbatim, no origin question, the item derived by the investigator. The
  main agent still decides; closing against a report needs deciding evidence matched to
  the dispute. Suggestions that claim nothing is incorrect are exempt, and attribution
  to another contributor decides routing, not closure. Each raise gets its own dispatch,
  and a reviewer's severity, bucket or provenance label is not a disposition. For a
  plan-review finding the handoff also carries the complete current plan, and the
  investigator judges the proposed behavior against repository evidence.
- **Scope.** The item and its required behavior come from the complete assignment and
  governing contracts, not the patch. An issue is related when leaving it unresolved
  leaves the item's required behavior incorrect, whatever its origin. The principle
  clause that called untouched properties pre-existing gaps is replaced.
- **Closed sets.** When a change alters which branch a member of a closed set takes
  (adding, removing or reordering a branch, or moving a member between branches),
  every member is listed from the set's definition with where and under what conditions
  it is produced and the branch it takes. Exclusion needs an enforced boundary. Proof
  keeps the original case and uses another member where a case has one.
- **Closure review.** When the item is a reviewed changeset, the last review also covers
  that changeset's production files; files the task did not edit are marked as such.
- **Report.** A `scope` block, `closure_review`, an `investigations` count, and a no-fix
  table derived from the register.
- **Baseline.** The pre-task implementation is captured as recoverable copies, untracked
  files included.
- **Description and dispatch.** Built for a strong main model (gpt-5.6-sol, or Opus under
  the Claude mounting, by default). The main model and its effort are the session's
  choice; the skill neither chooses nor checks them.
- **Evaluation.** V2-38–V2-40 are added as regression cases replaying the incidents, so
  they are not held out; V2-30 is clarified. The checker's version label and case count
  move to 2.2.0 and 40, and the two new kit dependencies are declared.

A review of the applied revision found six integration defects, all fixed:
- the gate is now named **Investigation gate**, the name its cross-references use;
- the G3 row and Section 3 point to the gate;
- compaction keeps the finding register, each report's verdict and anchors, and the
  investigation count;
- the reasoning kernel asks about closed sets (item 3) and the gate (item 6);
- the mounting names closed sets as the source does.

The closed-set trigger was narrowed from "classifies, routes or handles" to changes in
branch structure.

The Fable mounting (0.1.7) switches its code reviews, including the closure review, to
the kit `review` skill (the Codex `$review`), read by absolute path.

## 2.1.0 — 2026-09-26

Repair-created states are explicit. The guarantee is stated in two parts: what the
assignment's guarantee concerns on the violating paths, touched or not, and, from the
mechanism and the diff, what the change alters, exposes or could break wherever its
outputs reach. Authority, located from each case's own contracts as well as the
assignment, sets requirements; tracing decides which cases exist; a general principle
never adds a case, path or property. Protection covers new or altered behavior of this
repair and of the changeset the findings review. The repair model gains one record of
affected and introduced cases whose rows are obligations, each with its paths to every
final consumer (where behavior becomes observable) and its proof. Cases are grouped by
required behavior rather than value and share proof only when one mechanism serves every
member. Equivalence claims, including reuse of an authority's inner function and test
doubles standing in for it, are broken into every stage from the authority's entry point
to the output the claim covers.

Closure follows evidence, not labels: a supported defect that defeats the guarantee or
an owed case's required behavior stays open whether it is called deferred, residual,
accepted or a declined option. A new reachability rule, scoped to owed obligations, says
reachability never decides whether one holds; only a stated or explicitly enforced limit
removes an input, and an incidental failure is not enforcement. Code the repair adds or
changes must behave correctly across its supported contract, may reject an input only
where the authoritative requirements permit it, and may take a narrower contract only
when it is enforced, compatible and narrows no required capability. A rejection the
authoritative requirements permit is correct behavior; only reducing a required
capability needs authority. Independent investigation covers any disputed closure
without correction and receives the finding as raised. Rulings settle only their
question; other sessions' plans, messages and memory that reach the run are testimony.
Proof covers every applicable part of a case's required behavior at each final consumer.
The pre-code-review reconciliation derives cases from the diff and from rulings adopted
during the run, and a case found by a review, test or probe reruns the tracing that
missed it. After clearance one discovery rule routes late cases: plan review when
required behavior, a relied-on premise, ownership, ordering, compatibility requirements
or the mechanism changes, or a ruling adds a state with new required behavior; otherwise
extended evidence, bounded G2 correction and normal code review.

Three lessons previously held only in the unloaded cases became reasoning in the runtime
text: judge whether an observation could stay true while the obligation is still
violated; establish the conditions under which a borrowed mechanism or equivalence claim
transfers; and derive each consumer's response to dependency failure from its own
contract. The last sharpens the recovery reference, which was re-pinned with its retired
section names corrected.

A single scope rule opens Authority. Each finding records truth, relationship to the
repair and closure as separate answers, so labels become commentary, and an authority
change closes only the obligation it supersedes. The recovery reference classifies
blocks from their governing evidence, separating recoverable unavailability from
authoritative refusal and terminal state. Code review starts only after the intended
edits to code, tests and docs are finished. The evaluation plan records where each
escaped defect was lost and reports validated-completion and false-completion rates.

A reasoning kernel near the top lists the governing questions in spine order, including
how to receive a finding, and the rules they consult carry bold names that every
cross-reference uses. Explanations must predict the observed failure and mechanisms must
predict the pass; masked symptoms and re-pinned tests are checked, and existing
capabilities at the owner are inspected and preferred where they fit; clearance binds to
per-file digests of task-owned and relied-on paths plus the commit; owed changes to
intentional behavior need the assignment's explicit authority; the basis asks what has
not been read firsthand; a clean verdict covers the file versions and files the reviewer
was given and is never evidence that acceptance obligations hold; the completion report
carries escapes and surprises.

A Discrimination rule separates refuting a finding from excluding or narrowing it;
kernel item 1 asks which conditional lens applies and what it added to the case record;
freshness checks detect membership and content changes, including inside already-dirty
paths and across intervening commits; the report records readiness escapes classified by
workflow failure; a claim that could not affect any owed obligation may stay
inconclusive without blocking the repair. The Fable mounting separates parent freshness
checks from the reviewer's own comparison.

Thirteen evaluation cases (V2-25–V2-37, including a narrow-repair control) and an
experimental independent-mapping arm were added; the mapping pass is not a runtime
requirement. Three blind reviews' amendments were folded; the last fold was not reviewed
again, at the owner's direction, and two contradictions a later external review found in
it were corrected. Budgets and handoffs are unchanged; routing between G2 and plan
review is clarified for cases found late. The Fable mounting (0.1.6) names the new
rules, drops two section names the source no longer uses, sends investigators the
finding as raised, and treats auto-memory code-state claims as testimony.

## 2.0.1 — 2026-09-23

Raised the whole-run plan-review ceiling from 8 to 17 substantive reviews at the
user's direction. The separate code-review ceiling remains 17. Updated the Fable
mounting and current evaluation case; the archived baseline fixture remains unchanged.

## 2.0.0 — candidate authored 2026-09-22

Based on fix-fully-direct-astra 0.3.1 and the reasoning discipline of
design-fix-plan-next 0.3.2. The requested "v2" is packaged as a separate skill named
`fix-fully-direct-astra-v2`; it does not overwrite, register or modify the installed v1.

The core now starts with the current repair model and evidence-selected decisions.
Initial investigation includes two-direction causal tracing, bounded failure-class
discovery, question-shaped optional scouts, a consequential-uncertainty stop rule and
one risk-directed pre-review falsification pass. The full inline plan carries original
claim dispositions, premise status, boundaries and executable proof obligations.

A parent-owned G1–G5 transmission applies throughout the run. Connected findings are
investigated together before a consolidated candidate is reviewed. Scoped re-entry
reopens actual dependents; premise invalidation removes unsupported decisions, code and
tests. Repeated findings require a discovery-method diagnosis, not more local wording
changes or automatic count-based redesign. Compaction preserves the obligation thread.

The five-stage spine, mandatory native plan gate, independent code review, distinct
handoffs, 8/17 whole-run counters, post-edit fresh code review, no-change exemption,
dirty-tree protections, full task inventory and no-Git-without-grant rules remain.
No formal design workspace, additional judge stage, mandatory slices, lineage reset or
runtime process scripts were introduced. Technical uncertainty stays with investigation;
genuine authority decisions remain with the appropriate decision owner.

Specialized census, identity, admission and interleaving guidance is in one conditional
investigation reference. The supplied recovery reference is byte-identical. The baseline
37-case fixture and its historical records are archived unchanged; 24 new grader
scenarios and a case-preservation map are added. Historical fixture references do not
change the active skill's current reviewer protocol.

External sources informed context economy, selective delegation, systematic debugging,
feedback adjudication and evaluation design. Sources and deliberate non-adoptions are
recorded in DESIGN-NOTES.md. Structural validation and limits are recorded separately
in VALIDATION.md. Native behavioral evaluation and live kit integration remain unrun.
