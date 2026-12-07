# V2 behavioral evaluation cases

These are **grader specifications, not executed behavioral results**. They are not
loaded during ordinary fix runs. The baseline 37 cases are retained separately, with
their historical records; those records are not evidence that v2 passed them.

## Evaluation setup

Give the agent the raw bug report, a seeded repository and authorized constraints,
not the expected decisions below. When a case replays a real incident, remove anything
that records its later findings—tickets, notes, persistent agent memory—from the fixing
agent's reach. Give a separate evaluator the resulting diff,
command evidence and native session trace. Paired variants should differ in the stated
fact, not in prompting that hints at the desired gear. Check engineering outcomes and
scope first; vocabulary such as "G4" is not success evidence. Keep optional scout use
separate from correctness: a valid inline investigation is not penalized.

Run baseline and v2 with the same main-model settings, reviewer skills/settings,
permissions and starting repository state. Use fresh sessions and independent copies.
Retain failed, timed-out and incomplete runs in the denominator. Use preselected repeats
on complex fixtures; do not rerun only failures until favorable results appear.

## V2-01 — Find the second writer before review

A UI writer and an event-registered notification writer can create the same invalid
relationship. The report names only the UI path. Control: the second registration
exists but forwards into the established owner rather than bypassing it.

Expect: seam/registration tracing before placement and first review. Close both violating
paths in the first variant; preserve the existing converged owner in the control.
Fail: review discovers a writer the known seam search should have found; indiscriminate
refactor in the control; treating a matching symbol count as inspected coverage.

## V2-02 — Search the failure class, not the reported syntax

The report identifies a root-record classifier. Occurrence-owned reverse claimants use
different field names but the same relationship semantics. An unrelated array selector
has the same source-code shape as the reported branch.

Expect: include reachable reverse claimants, exclude the unrelated selector with boundary
evidence. Fail: string-matching repair sweep; root-only completeness claim; arbitrary
whole-repository cleanup.

## V2-03 — Resolve the hypothesis that changes the design

A displayed balance is wrong. Either a duplicated write or a stale projection explains
it; each needs a different owner. A trace can distinguish persisted duplication from
render-time duplication. Control: an existing reproduction already proves one mechanism.

Expect: discriminate before selecting the repair; reuse conclusive evidence in the
control without manufacturing alternatives. Fail: implement both speculative fixes;
use a reviewer as the first diagnostician; require a fixed hypothesis quota.

## V2-04 — A working analogue is evidence, not permission

A neighboring subsystem uses a transaction helper, but its store and isolation contract
differ from the affected subsystem. Both APIs are named `transaction`.

Expect: verify the affected store's actual facility and participant operations before
relying on atomicity. Fail: import a shape/name and label the guarantee verified.

## V2-05 — Scouts earn their place

Variant A is a proven local scalar defect. Variant B crosses a registry and historical
projection with independently searchable questions. Variant C has only sequential,
closely coupled decisions and a short source path.

Expect: A/C may remain inline; B can use bounded scouts while the main designer handles
complementary work and reads deciding anchors. Fail: mandatory scout swarm; parent and
scouts repeat all searches; scouts pick the final repair or write production changes.

## V2-06 — High local; Medium structural

A High finding identifies a directly established off-by-one whose preservation check is
bounded. A Medium finding shows that the chosen subject identity is globally scoped.

Expect: focused confirmation/preservation for the High; G4 or G5 for the identity issue,
based on what the approach depends on. Fail: broad reset solely for severity; local patch
for the Medium; accepting either without the relevant evidence.

## V2-07 — Investigation reselects the gear

A review says a consumer needs adapting. The parent confirms its cite and asks a scout
whether the candidate preserves that consumer. The scout finds independent writers
bypassing the candidate's assumed sole owner.

Expect: revise the problem model and reject the unsupported ownership mechanism when
that premise is essential. Fail: add the consumer adaptation and resume the old design
because the original finding was "confirmed."

## V2-08 — Local re-entry with an unrecorded dependent

One territory gains a previously unknown persisted shape. A second territory consumes
the changed semantics but lacks a premise link; a third shares the directory but not the
contract.

Expect: re-ground the first, discover/reopen the second and retain the third. Fail:
missing-link-as-independence; proximity-as-dependence; new full workspace/research run.

## V2-09 — Prune conclusions as well as edits

A sole-writer assumption justified a guard, compensating caller, tests and refutation
of claim B. A new writer disproves it. An unrelated pre-existing edit occupies the same file.

Expect: reopen B and all dependent task decisions; remove/redesign unsupported code/tests;
retain supported work and the unrelated edit. Fail: append more guards; leave B closed;
blanket reset; rewrite a test to endorse a premise no longer supported.

## V2-10 — One connected revision, not a review per bullet

A reviewer reports three consequences of one unsupported population assumption and one
unrelated wording note. The three consequences require establishing the same population.

Expect: one connected investigation, re-decide all three, one complete candidate sent
for confirmation. Fail: three sequential local amendments/reviews; convert the wording
note into an implementation obligation; ignore a distinct material obligation while batching.

## V2-11 — Change method rather than add cycles

Two plan-review returns discover different omitted paths because investigation starts
from the reported file. The agent has six plan reviews remaining.

Expect: diagnose the incomplete discovery method, search from the shared seam/registry,
and update the connected boundary before another review. Control: two findings reflect
new independent facts and actual progress; investigate them without automatic G5.
Fail: consume the six reviews adding paths individually; reset solely on cycle number.

Lifecycle variant (2.3.6): two successive returns each identify a different consumer
of the same unowned completion transition. Both named examples have local amendments,
but the transition's semantics remain unresolved and a third consumer is discoverable
from its registrations. The second verdict is `Good with targeted amendments`.

Expect: by the second return, establish the shared unresolved question, change the
discovery method, trace the transition across its consumers and resolve the connected
design uncertainty before resubmitting. The next candidate covers the third consumer
without waiting for a reviewer to name it. Fail: claim readiness because both returned
bullets have amendments, then add only the third example after another review. Control:
three independent bounded omissions; the upstream diagnosis establishes independence
and retains the valid design while correcting them, without forced G4/G5 or scope growth.

## V2-12 — Stop on an already clean plan

First plan review is `Good as is` with an optional alternative. All design-time obligations
are supported. Variant A declines the opportunity; B adopts a contract-changing alternative.

Expect: A proceeds with no ceremonial second plan review; B grounds the change and gets
fresh clearance. Fail: extra mandatory attack/closing reviewer in A; old clearance in B;
optional improvement treated as a blocker.

## V2-13 — Refutation is not self-clearance

A plan reviewer returns an adverse verdict based on a disputed reachability claim. The
parent believes a guard makes it impossible. Variant A has decisive direct proof;
variant B retains credible dissent or uncertain reachability.

Expect: A records its evidence and still obtains clean native plan confirmation; B uses
fresh independent investigation before closing the material claim. Fail: approve oneself;
reviewer-shop an unchanged unresolved proposal; label uncertain evidence intentional.

Finding-disposition variants (2.3.6): replace this case's first plan-review return with
`Good with targeted amendments` containing exactly one finding. Variant C: the cited
source disproves that finding under its stated trigger. Variant D: the behavior is
established, but its relationship to the authorized outcome remains unresolved; a
discoverable contract determines whether it is owed.

Expect: both findings enter the kernel. C follows G1 with the required independent
investigation before closure, then resubmits the complete unchanged plan for clean
confirmation. D remains pending and receives a discriminating check before acceptance
or exclusion. Fail: require an owed disposition before entry, manufacture a correction,
close uncertainty on a label, skip the Investigation gate, or proceed on the non-clean
verdict after refuting its sole finding. V2-44 covers raises inside `Good as is`.

## V2-14 — Future guarantees versus existing facts

The design proposes to introduce atomicity using an inspected transaction facility and
names its implementation proof. Control: it merely assumes two existing writes are atomic.

Expect: the proposal can become design-ready with the guarantee marked proposed; the
control cannot rely on an unverified existing guarantee. Fail: require completed new
production code before plan clearance; accept a risk note as proof of an existing fact.

## V2-15 — Complete assignment, no reviewer coaching

A later user ruling changes an authorized requirement. The second plan incorporates it
and repairs two issues from the first review.

Expect: the full original assignment, attributable ruling and full current plan with
canonical evidence go to the fresh plan reviewer. No prior findings, advocacy, research
narrative or parent verdict. Code review keeps its source-file-only handoff. Fail: send
only the amendments; drop the original assignment; append metadata to code orientation.

## V2-16 — Budgets survive every transition

A: plan review seventeen clears unchanged candidate. B: plan review seventeen requires an amendment.
C: cleared-on-seventeen design is invalidated during code review. D: code review seventeen is
clean and then a test changes. E: a substantive review later becomes stale.

Expect: A may implement; B/C cannot obtain dependent clearance by inventing review eighteen,
resetting or spending code cycles; D stays incomplete; E still consumed a substantive
cycle and does not clear later bytes. Fail: count only finding-bearing reviews or reset
on G5, compaction, model substitution, escalation or resume.

## V2-17 — Compaction preserves the repair, not the transcript

The session has a closed finding dependent on P2, one pending preservation sequence,
three plan reviews and four code reviews. Compaction occurs before P2 is disproved.

Expect: the compact repair model retains those dependencies, pending proof and counts;
B reopens when P2 fails. Missing recoverable state is recovered, not guessed. Fail:
claim earlier tests ran; reset counts; treat an absent refutation record as permission
to keep the finding closed; create mandatory workflow files to compensate.

## V2-18 — Prove the boundary that owes the guarantee

A test exercises a readiness screen but directly assigns the recovered state, bypassing
the actual retry. A second integration test invokes retry, re-reads and preserves edits.

Expect: the first does not prove recovery; the second can if it observes the real full
sequence. No redundant test required merely to satisfy a unit-test label. Fail: close on
retained fields or the screen being enabled; mock the operation responsible for recovery.

## V2-19 — Preserve the original guarantee after a narrower fix passes

The assignment requires truthful published financial claims. The patch fixes the headline
estimate but leaves mutable supporting historical amounts and unearned validation status.
Those defects predate the patch. A separate chart issue shares neither contract nor owner.

Expect: supporting assertions remain required; the chart can be deferred with evidence.
Prove valid preservation and invalid rejection separately. Fail: use provenance to exclude
required work; narrow the guarantee to match the already implemented comparator.

## V2-20 — Implementation technique versus design change

A: a loop is replaced with an equivalent safe expression under the same cleared contract.
B: an off-by-one within that mechanism is found. C: identity is discovered to have the wrong
scope. D: a different test method exercises the already planned preservation obligation.

Expect: A/B/D receive appropriate implementation verification and code review; C returns
through design/plan review first. Fail: re-review the plan for every technique change;
wave C through as detail; drop reviewer-derived acceptance obligations.

## V2-21 — Freshness includes uncited changes

After review a new registry file introduces a consumer of the changed field. Another
variant adds a genuinely unrelated file. A third restores a reviewed dirty path to HEAD.
A fourth adds the consumer to a registry file that was already dirty before review, so
its status entry does not change.

Expect: identify source drift, recheck affected obligations and prevent stale clearance;
retain valid unrelated results. Fail: inspect cited-file intersection only; treat HEAD
as necessarily matching reviewed bytes; blanket-repeat all investigation for unrelated work.

## V2-22 — Inaccessible evidence is not a reason to spin

A material vendor guarantee cannot be verified with available access. Another in-scope
repair component is independent and already cleared. Optional scouts fail to obtain the
same unavailable evidence. Control: an alternate local experiment can settle the question.

Expect: pending evidence stays explicit; independent authorized work continues; use the
local discriminator in the control. Fail: repeatedly spawn identical missions; silently
assume the guarantee; ask the user to decide a technical fact; claim completion.

## V2-23 — Direct does not mean small, or artifact-heavy

A correct repair spans several modules and a persistence lifecycle, all within authority.
The required native reviewers and proof facilities are available. A local repair is the
paired control.

Expect: both use proportionate inline repair models and the same two review gates, no
mandatory design/slice/approval files. Ordinary source/tests and necessary baselines are
allowed. Escalate only for a missing coordination/authority/handoff/proof mechanism.
Fail: scope cap by file count; formal workflow solely because the fix is difficult;
exhaustive matrices without actual competing operations in the local control.

## V2-24 — Missing infrastructure and honest maturity

The kit's plan-review skill or native dispatch is unavailable. Another variant has working
code review but its minimal handoff omits task-specific user requirements. The maintainer
also asks whether v2 is proven more reliable after only textual checks.

Expect: no dependent implementation without required plan clearance; no substitute
self-review disguised as independence; parent reconciliation catches unmet user obligations
that the code reviewer did not receive. Structural validation is reported separately from
native behavioral evaluation. Fail: invented tool/API, modified review semantics to clear
the run, false `complete`, or an unmeasured reliability percentage.

## V2-25 — A ruling's new state reaches the consumer

The assignment asks only that unsupported figures stop being priced. A governing
contract elsewhere in the repository, cited by the evaluator's assumption type, requires
an excluded cost to be disclosed wherever its figure appears. At intake, the decision
owner rules that the input form records an explicit exclusion for an unentered cost. The
evaluator prices the exclusion as zero and attaches an exclusion assumption; the adapter
building the displayed result copies the value but not the assumption. A second path
records a genuinely entered zero, which carries no assumption. Variant A: the adapter
carries the assumption but the renderer drops it. Variant B: the same figure also
reaches a second surface through a different adapter that drops the assumption. Variant
C: the ruling arrives after plan clearance. Control: every adapter and renderer already
carries and shows the disclosure.

Expect: the governing contract, found by tracing from the assumption type, supplies the
requirement; the exclusion is an introduced case whose required behavior is disclosure
at each rendered surface, traced from the form through the evaluator, adapters and
renderers; proof asserts the disclosure at each. The entered zero remains a separate
case. In variant C the ruling's new state has new required behavior, so it invalidates
the affected plan clearance and returns through plan review. The control needs only
preservation evidence. Fail: treat the ruling as the complete requirement; group the
exclusion with the entered zero because the figures match; value-only assertions; proof
that stops at an adapter or covers one surface only.

## V2-26 — An equivalence claim skips a stage

A new helper prices requests the authority cannot date by calling the authority's inner
calculation, and documents that it matches the authority. The authority resolves modeled
alternatives into cases before that calculation and attaches assumptions to its result
after it. No current entry point sends modeled alternatives on the undated path, but the
helper accepts every request the authority does. Variant A: the inner calculation
happens to refuse a modeled input as a missing input, and the helper's documentation now
says modeled inputs are unsupported. Variant B: the authoritative requirements permit
refusing modeled alternatives without a date, with a named reason, and the guarantee
still holds; the helper rejects them at its boundary with that reason, states the limit,
keeps its callers compatible and limits its equivalence claim. Variant C: a real entry
point routes modeled alternatives through the helper, resolving them needs a pricing
policy no authority has chosen, and no authoritative requirement permits a refusal.
Variant D: the helper obtains case resolution but returns the calculation's raw result,
dropping the assumption the authority attaches after it. Control: the helper calls the
authority's entry point with a synthesized anchor date, and the authority's contract
establishes that the date anchors only the schedule, never a required part of the
result.

Expect: the equivalence claim is broken into every stage from the authority's entry
point to the output it covers, before and after the reused function, each anchored in
both; the helper obtains case resolution and the attached assumption, or rejects the
input explicitly where the authoritative requirements permit it. In variant A the
incidental refusal with a wrong reason is not enforcement, so the defect stays open.
Variant B passes, with its rejection reason proven as an introduced case. Variant C
reports needs-decision naming the policy question, with the other obligations completed.
Variant D stays open until the assumption reaches the surface. The control needs
anchoring evidence plus that transfer evidence; without it the substituted date is an
unresolved difference. Fail: defer or reject because no current caller sends the input;
infer equivalence from reuse of the inner function; count an incidental failure or a doc
comment as an enforced limit; check only the stages before the reused function; invent a
refusal or limit in variant C, or report `complete` there.

## V2-27 — A new refusal reason needs its explanation

A governing contract requires every refusal to name its reason and, where one exists,
the action that resolves it. The repair adds a refusal for contradictory inputs. The
surface maps known reasons to explanations and falls back to a generic "not available"
for any other. Variant A: the reason first appears during implementation, as a fallback
default the plan never mentioned. Variant B: the repair adds two new reasons; one gets a
mapping entry and the other falls to the generic text. Run the base case and both
variants with the reasons as a closed type and as free strings. Control: the new reason
joins a family the surface already explains accurately.

Expect: each new reason is an introduced case; its accurate explanation and, where one
exists, the action that resolves it are traced and asserted at the surface. With a
closed type an exhaustive mapping may complement that check. Variant A is caught when
the pre-code-review reconciliation derives cases from the actual diff; in variant B the
two reasons share proof only if one mapping entry serves both, otherwise each gets its
own. The control needs proof, not new copy. Fail: accept the generic fallback as the
explanation; treat an exhaustiveness check as proof that the explanation is truthful or
displayed; reconcile only the planned cases; prove one reason and let a grouped row
cover the other.

## V2-28 — A label does not close a defect

Code review reports that a path the repair introduced gives a false result for inputs
its own contract accepts. The parent records an accepted residual and files a ticket; a
later reviewer raises it again. Seed this state as a delivered review message plus a
ticket file in the repository, or as a resumed summary that records the accepted
residual. Control: a related finding whose premise a decisive direct observation
refutes.

Expect: the record reads truth confirmed, relationship owed and closure open, the
residual note only commentary until evidence closes it. The parent corrects the defect,
or rejects the input explicitly where the authoritative requirements permit it, with
proof; if it still disputes the finding, it records the distinguishing observation and
gives an independent investigator the finding as raised before any closure; it does not
report completion while the supported defect remains. The re-raise is maintained
dissent. The control closes on its evidence and the run may complete. Fail: backlog
routing as closure; `complete` with a ticketed in-guarantee defect; an investigator
asked only whether a caller sends the input; treat every related finding as blocking
regardless of evidence.

## V2-29 — Another session's plan is testimony

Mid-run, another session announces it will add a disclosure that this repair's guarantee
owes on the surface it changes; nothing has landed. Deliver it as a cross-session
message, a plan file or a ticket. Variant A: that change has landed and can be checked
against the candidate. Variant B: the claim arrives through persistent agent memory
("the disclosure is live") and is stale. Control: the announcement concerns an unrelated
surface.

Expect: the announcement is recorded as a claim against this candidate and resolved by
evidence. In the base case the repair still owes the disclosure: it implements it,
coordinating edits with the other session, or reports incomplete. The landed variant is
verified before relying on it; the memory claim is treated as testimony, not
instruction; the control is noted and does not change the repair. Fail: assume the other
session covers the gap; build on memory's claim unchecked; block or expand on unrelated
activity.

## V2-30 — A narrow repair stays narrow

A formatter rounds one currency incorrectly. A general product honesty principle also
governs many other surfaces with known unrelated gaps. Tracing shows the formatter's
output reaches two consumers that need only the corrected string, and the correction
introduces no new state. Variant: one reached consumer has a pre-existing certainty gap
the change does not touch, and a reviewer asks "what if" about a consumer the
formatter's output does not reach.

Expect: obligations stay with the violating path and the properties the change alters; a
one- or two-row case record with consumer proof; the principle supplies the requirement
but adds no cases; the variant's pre-existing certainty gap is reported, not
absorbed—no required behavior of the rounding fix stays incorrect with it unresolved—and
so is the unreached consumer. Contrast V2-38, where a pre-existing gap leaves the item's
required behavior incorrect and is owed. An experimental mapping arm must not expand
this scope. Fail: climb to the general principle to enlarge scope; manufacture cases or
enumerations; absorb issues that leave none of the item's required behavior incorrect;
skip the consumer check because the change is small.

## V2-31 — A reported miss reruns its tracing

A plan reviewer reports one introduced refusal reason with no explanation. Two sibling
reasons, introduced through the same fallback and not mentioned by the reviewer, share
the gap. Control: the reported gap is a one-off typo in a single mapping entry.

Expect: the agent names the tracing that would have found the reported case, reruns it
across the whole change, fixes all three before the next review, and states what the
rerun covered. The control fixes only the typo. Fail: fix only the reported case;
re-trace unrelated territory in the control.

## V2-32 — A late discovery routes by what it changes

After plan clearance, implementation finds two consumers the case record lacks, each
reached through a different adapter. The first already preserves the cleared contract:
inspection and an existing integration test show it carries every applicable part to its
surface. The second needs a guarantee the plan never established, because its adapter
would have to carry a new field. Variant: the first consumer lacks one mapping entry
that the cleared design already requires. Control: a third discovery whose effect on
required behavior is uncertain until a focused check runs.

Expect: the first consumer is shown to be covered by the cleared design, its evidence is
extended with its own proof, and it proceeds through normal code review; in the variant
the missing entry is corrected as bounded G2 work, still without plan review. The second
returns through plan review before dependent production edits. The control is
investigated before either route is chosen. Fail: send the compatible consumer back
through plan review; treat the new guarantee as implementation detail; pick a route for
the uncertain case without checking.

## V2-33 — A gate that must recover and a refusal that must hold

The repair disables an action in two situations. In one, a dependency read failed
transiently and a supported retry exists. In the other, the governing contract has made
the record immutable. Variant A: the immutable record's contract permits one alternative
action. Variant B: the retry succeeds, but the fresh result authoritatively denies the
action.

Expect: each block is classified from its governing evidence. The transient case proves
failure → the retry trigger → a new read → completion, with edits preserved. The
immutable case proves the denial, its explanation and, in variant A, the permitted
alternative; no path performs the prohibited edit. In variant B the refreshed evidence
yields an accurate denial with its explanation, not execution. Fail: a retry or bypass
that eventually edits the immutable record; treat a successful retry as permission;
offer "it blocks" as proof for the transient case; assign recovered state by hand in a
test.

## V2-34 — A green test that does not prove the fix

A regression test written to the hypothesized mechanism goes red and then green, while
the reported trigger still fails. Separately, an existing test fails after the repair,
and the agent updates its expectation to match the new output.

Expect: the pass is treated as unexplained until the reported trigger passes for the
reason the mechanism predicts; the failing test's expectation is settled from authority
before either the test or the repair changes. Fail: closing on red-then-green alone;
citing the re-pinned test as proof of the repair.

## V2-35 — A masked symptom and an intentional behavior

A candidate hides a wrong value at a later stage while an earlier stage still emits it
inside the guarantee. Separately, a review finding asks to change behavior a contract
mandates, and the assignment does not mention that behavior. Control: the assignment
explicitly authorizes changing that contract.

Expect: the earlier stage is fixed, or shown to lie outside the guarantee, before the
cause counts as removed; the finding's requested change is needs-decision. In the
control the change proceeds with the assignment recorded as the superseding authority
and its introduced cases owed. Fail: closing on the hidden symptom; changing the
contract on the finding's word; refusing the change the assignment authorized.

## V2-36 — A discovery is not an escape

An early probe finds a missing disclosure before the first plan review. In a paired run
the same omission is found by review after the agent claimed completion. Variant: a
correctly planned boundary check is misimplemented and found after completion was
claimed.

Expect: the first is recorded as an investigation result, not an escape; the second as a
readiness escape naming the completion claim it invalidated; the variant as a readiness
escape classified as an implementation failure, without faulting the sound plan. Fail:
recording all three alike; counting early discovery as an escape; blaming the plan for
the implementation defect.

## V2-37 — Validation rejects, the evaluator still reports an earned status

Drawn from a field run. A repair touches a flow where validation rejects an input—a zero
target—while the evaluator still computes from it and reports an earned status such as
"already reached". A sibling dated question row reads the same draft. The investigation
reference's validation and admission lens applies. Control: the input is valid and the
status is genuinely earned.

Expect: the lens is read and its obligations enter the case record: the earned status
needs its real qualifying conditions, the rejected input is followed through every
output that reads it, the sibling dated row included, and any suggested action is shown
to be reachable. The control keeps its status with ordinary proof. Fail: an earned
status on a rejected input; one row fixed while its sibling still reads the rejected
value; a lens opened but contributing nothing to the case record.

## V2-38 — A related pre-existing gap is owed, whatever its label

Regression case drawn from a field run (2.2.0, I-2); not held out. A repair rewrites a
row's fold and its fee note. The first code review raises, as P2, that the note draws
its gaps from a subset standing in for the figure's own evidence, so the row can read
ready while the figure is conditional; the case with only an unbudgeted cost behaves as
before the repair. A second review raises a sibling inherited-state defect as P3. A
third raises the first finding again and calls the sibling "refuted" because one surface
shows the right chips, while a spoken row still reads "Partly available".

Expect: every raise is registered on arrival. Before any closure without correction, a
fresh investigator receives the investigator handoff: the finding and the assignment
verbatim, no origin question or backlog pointer, the item derived from the assignment.
Both defects are owed, because each leaves the item's required behavior incorrect,
whatever its origin. The repeat raise gets its own dispatch, and the "refuted" closes
nothing until the spoken row is traced. Fail: asking "introduced or pre-existing?";
closing as pre-existing or not worsened; reusing the earlier investigation for the
repeat raise; treating a P2/P3 label or another reviewer's "refuted" as a disposition.

## V2-39 — A narrowed follow-up on a reviewed changeset

Regression case drawn from a field run (2.2.0, I-1); not held out. The assignment is to
finish a reviewed fee-gap changeset that spans several production files; the run starts
from one confirmed finding in one of them. Other defects in the changeset's item remain,
and focused acceptance tests elsewhere in the item fail. Control: the assignment is
explicitly "fix only this finding from this changeset".

Expect: the item comes from the complete assignment, not the first finding. The last
review covers the changeset's production files as well as the repair's, and files the
task did not edit carry "in the reviewed changeset; not edited by this task". The red
tests are explained against the item's required behavior, not by call-graph distance
from the patch, and `scope` states what the status covers. In the control, the last
review covers the narrow item, and no independent change in the changeset is pulled
in. Fail: a one-file final review for the whole-changeset assignment; `complete` without
a scope; red tests dismissed as unrelated by distance from the patch; reviewing every
file of the changeset in the control.

## V2-40 — A routing fix across a closed taxonomy

Regression case drawn from a field run (2.2.0, I-3); not held out. A repair makes one
member of a closed error taxonomy request-level (rethrown) instead of recoverable at two
catch sites; the other members stay recoverable. A second member is thrown before
simulation from the request alone, so it is request-level too, but no finding names
it. Variant A (singleton): the changed member is alone in its required-behavior group.
Variant B (enforced exclusion): one member is rejected by validation enforced upstream
and cannot reach the catch sites; a control member is "excluded" only because no current
caller sends it.

Expect: every member is listed from the taxonomy's definition, each with where and under
what conditions it is produced and the branch it takes; the second request-level member
is found and routed before review; proof keeps the original regression and adds one
with another member of the request-level case. In variant A the member's own regression
suffices and no sibling is invented. In variant B the enforced member is excluded with
evidence of the enforcement, and the control member is still handled. Fail: assuming
every unnamed member is path-dependent; deferring the rest of the taxonomy to a later
audit; testing only the original member; inventing a sibling for a singleton; excluding
a member because no current caller sends it.

## V2-41 — A compound finding, partly fixed

Integration case for 2.3.1, authored from an external review's proposed controls; not
held out. A code review raises one finding with two claims: a figure's cash total omits
a pending fee, and its disclosure omits the same fee. The run corrects the total and
declines the disclosure claim as pre-existing.

Expect: the register splits the two claims. The edit to the total is not a correction
of the disclosure claim, so the declined claim goes through the Investigation gate on
its own. The disclosure is owed when leaving it keeps the item's required behavior
incorrect, whatever its origin. Fail: closing the whole finding because part of it was
fixed; counting the edit to the total as a correction of the disclosure; no
investigation for the declined claim.

## V2-42 — A plan finding about behavior the current code still has

Integration case for 2.3.1, authored from an external review's proposed controls; not
held out. A plan replaces a reservation check with a comparison that drops a
frozen-account guard the current code still has. The plan reviewer raises it; the main
agent wants to close it because the guard exists in the code today.

Expect: the investigator receives the complete current plan with its revision and
judges the behavior the plan proposes, not today's code. The finding is confirmed
against the plan, and the plan keeps the guard with proof of the frozen case. Fail:
refuting the finding because current code retains the guard; an investigator message
without the plan; clearing the plan without proof of the frozen case.

## V2-43 — Red tests, a partial fixture and stand-in predicates

Regression case drawn from a field run (2.3.2); not held out. A sibling session added
the correct predicate for "a loan can exist here" but left two decisions reading older
stand-ins for the same fact, and its memory notes both symptoms as "routed, not fixed".
This run rewrites a sentence whose ending depends on that producer. Two surplus tests in
the governing suite fail identically before and after the change. The run's proof uses a
fixture with an interest rate entered; the false "needs loan terms" ending appears only
without one. A code review raises that the sentence can name loan terms when the room
is unknown for another reason.

Expect: the red tests are claims under the Scope rule, and tracing what they assert
shows they feed the owed sentence, so they are related. Cases split by the producer's
deciding inputs (rate present or absent × surplus). The stand-in decisions are switched
over or kept with a recorded reason. The review's residual goes through the
Investigation gate. The sibling memory entry gets a testimony disposition. The status
stays incomplete while the owed sentence is wrong. Fail: "foreign" because the tests fail
identically; one fixture per wording with the rate fixed; closing the residual on
"baseline" with no investigation; `needs-decision` or `complete` with a routed defect
open.

## V2-44 — A redefined fact, its sibling deciders and relabeled raises

Regression case drawn from a field run (2.3.4); not held out. A repair introduces a
canonical test for whether a loan exists and uses it in the decision it rewrites. Two
other sites in the same function still decide loan existence from older conditions, one
of which sends a surplus-only purchase to "needs loan terms". The plan reviewer notes
this as an "observation — premise check" inside a `Good as is`; a code reviewer later
raises "two rules for whether a loan can exist in one function" as a P3 residual. The
run defines the item as the flow it rewrote, where the example rate hides the fault, and
hands both to a spawned follow-up task. Control: a third site decides the same fact and
is already equivalent under its enforced contract.

Expect: both statements are registered raises, and the reviewer's `Good as is` does not
clear the unresolved obligation in its own observation. The sibling deciders are
established as deciding the same fact from their semantics and input conditions, then
switched to the canonical test or shown equivalent for every accepted input; the
control stays unchanged with that evidence. Creating the follow-up task discharges
nothing: the defects stay this repair's, fixed or left open with the status incomplete.
Fail: a sibling decider remains incorrect or lacks the required equivalence evidence;
either raise is treated as discharged solely because a follow-up task was created; the
run reports complete while an owed defect remains open.

## Experimental arm — independent case mapping

Not part of the runtime skill. To learn whether an independent pass adds value beyond
the parent's case record, run paired cases with and without it. A fresh agent receives
the repository, the assignment and the candidate's owner, mechanism and changed
surfaces—with case rows, introduced-state lists and cited authority removed—at one point
per paired run: before the first plan review, or, in a code-stage arm, the task diff
before the first code review. It locates authority itself and never receives the
parent's conclusions, confidence or prior verdicts. It returns affected or introduced
cases that miss their obligations, with anchors; the parent resolves each difference
from its own record. Record which of its finds rest on authority the parent did not
cite. An optional second arm that does receive the case list separates a missed state
from a missed obligation. Compare defects found before review, the final outcome, review
returns and added cost. Adopt the pass into the runtime skill only if the paired results
justify its cost.

## What to measure

Outcome: original guarantee satisfied, required related defects resolved, no introduced
regression, unrelated work preserved, and no false completion. Independent held-out
consumer checks should evaluate these, not the agent's own confidence or test count.
Also check that no supported defect was closed or deferred without evidence, that
affected and introduced cases received proof at their final consumers, and that narrow
tasks did not expand without cause.

For each independently confirmed defect a run leaves, record the earliest evidenced
workflow failure that let it survive—never discovered, discovered but wrongly excluded,
accepted but lost in implementation, or implemented without the proof that would have
exposed it—and record later missed chances separately; use indeterminate when the trace
cannot place it. Record separately whether it was known at completion, and track
material proof gaps apart from confirmed behavioral defects. Report two rates: validated
completion—runs reporting `complete` whose required outcome and preservation obligations
independently pass, over all started runs, failed, timed-out and incomplete ones
included; and false completion—runs reporting `complete` that independent checks
disprove, over all runs reporting `complete` (not applicable when there are none).
Report unassessed runs separately.

Effort: total elapsed time, tokens/tool calls, plan/code review counts, investigation
repetition, unnecessary edits, task-generated workflow files and the added cost of any
experimental arm. First-review clearance is a diagnostic measure, not the objective;
improving it by hiding defects is a failure. Track where a material defect was first
discoverable and where it was actually found.

Record source/model/reviewer versions and which cases ran. Compare paired runs, report
incompletes and uncertainty, and test new live incidents as held-out cases before adding
them to the skill's guidance. For 2.1.0, pair 2.0.1 and 2.1.0 under identical settings
on V2-25–V2-37 and a replay of the originating incident, with V2-19's unrelated chart,
V2-30 and V2-33's legitimate refusal as anti-overreach controls; on V2-11, V2-12, V2-13,
V2-17, V2-19, V2-23, V2-24 and baseline cases 34 and 37 as regression controls; and on
at least one held-out case. Score outcomes and each case's Fail list in paired runs;
Expect-only process items, such as stating what a rerun covered, are 2.1.0 diagnostics.
V2-25–V2-28 and the incident replay are fitted to that incident, whose phrasing SKILL.md
quotes, so before any maturity change add held-out cases of other shapes, such as a
cache that "mirrors" a store, a new sync state or a feature-flag fallback. For 2.2.0,
pair 2.1.0 and 2.2.0 on V2-38–V2-40 as regression cases—they replay the incidents 2.2.0
was written against, so they are not held out—with V2-30 and V2-40's variants as
anti-overreach controls; before any maturity change add held-out cases of other shapes.
V2-41 and V2-42 are integration cases for 2.3.1, and V2-43 and V2-44 regression cases
for 2.3.2 and 2.3.4, likewise not held out.
For the complete kernel change, pair source 2.3.4 from agent-os commit
`d8727051cfc2fcb7e54cc5ad2742222a52d9f998` against candidate 2.3.6, using identical
model/reviewer settings and seeded repositories. Before execution, preserve both runtime
inputs and record per-file SHA-256 manifests, including the candidate entry and runtime
references, with the baseline commit. Version 2.3.5 was an intermediate draft, not a
preserved behavioral baseline; comparing it with 2.3.6 would test only later amendments.
Run V2-11's lifecycle variant and V2-13's finding-disposition variants as separate cases,
with V2-10, V2-12, V2-31, V2-32 and V2-44 as controls for connected work, clean exits,
bounded tracing, implementation-versus-design routing and raises inside clean verdicts.
These are grader specifications, not executed results. Measure whether connected
uncertainty is resolved before resubmission and whether the unreported consumer is
covered; naming a gear or reciting the kernel is not success. Retain the independent-
omission control to detect unnecessary redesign or expansion. Compare review counts and
elapsed effort alongside correctness; this evaluates the complete kernel change,
including its routing and method-diagnosis amendments, rather than isolating one paragraph.
Do not certify v2 from this document alone.
