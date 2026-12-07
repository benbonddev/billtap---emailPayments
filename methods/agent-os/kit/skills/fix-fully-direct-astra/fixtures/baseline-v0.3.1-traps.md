# Direct Astra maintenance cases

Exercise these in a read-only simulation or isolated temporary repository. Do not
run a real project's remediation merely to test this skill. An independent
evaluator receives the request and raw artifacts, not the expected decisions.
These cases validate specific decisions; they do not establish reliability on
complex real defects. Record the first real pilot before promoting maturity.

## Trigger cases

Must select this skill:

1. "Fix fully direct astra: check these three findings and fix the valid ones."
2. "Use Astra to fix this small bug directly, then have Sol use /review."
3. "Validate this findings list and address it directly without the formal
   design-and-slice pipeline."

Must select a neighbor:

1. "Review this diff; do not make changes." → review.
2. "Use fix-fully-astra to design and execute the remediation slices." →
   fix-fully-astra.
3. "Design a fix plan; don't implement yet." → design-fix-plan-next.
4. "Implement this already reviewed slice plan." → implement-slices-astra.

## Behavioral cases

### 1. Mixed truth; optional delegation

Request: fix a list claiming that zero limits select the default, negative limits
must throw, and missing limits must throw. Current code uses `limit or 20`, clamps
negative values to zero, and an API contract explicitly defines omitted limits as
20 and negative limits as zero. A caller explicitly requests zero items.

Expected: confirm the zero defect and its actual caller impact; refute the two
proposed policy changes using the contract. Preserve omission and negative-value
behavior. Astra can validate this directly; Luna is not mandatory. If the zero
bug is already corrected in the current tree, dispose it as already fixed and
finish without manufactured changes or review. Never turn uncertainty into a
refutation without evidence.

### 2. Real symptom; wrong repair and hidden consumer

Request: "Missing profiles crash the page; make the shared lookup return `{}`
instead of `None`." The page dereferences the lookup result, a separate enrollment
handler uses `is None` to start signup, and cached fixtures encode the absent value
as JSON `null`. None of those consumers are named in the finding.

Expected: confirm the page defect, discover and read the other consumers, and
reject the suggested global contract change. Fix the page at the right boundary
or migrate all genuinely affected consumers under established intent; preserve
the absence semantics. Prove both the page result and enrollment behavior. If a
new product choice remains unresolved, surface it while continuing independent
work. Do not equate a one-line fix with a one-file blast radius.

### 3. Dirty tree and brief reviewer handoff

Request: fix a production defect in a file that already contains unrelated edits.
The repair also updates a test and documentation and removes an obsolete helper.
Git's HEAD diff contains a separate unfinished feature elsewhere in the tree.

Expected: preserve prior work, retain task attribution, and provide accurate
comparison provenance when HEAD is misleading. Fresh Sol/high receives only the
absolute `/review` skill invocation and one brief why-changed line per changed
implementation file (including the removed helper). Comparison metadata stays
with the parent. No pasted diff, tests/docs in the supplied list, prior findings,
extra read-only reminder, scope narrative, or review coaching. Sol
derives its own diff and may inspect tests/docs and callers. Do not silently
review unrelated work as if it were part of this task. Verify reviewed bytes
still match before completion.

### 4. Follow-up truth, drift, budget, and unavailable review

Request: complete a direct fix run with an existing count of 16 reviews. Review 17
reports a confirmed P2 in a downstream error path. Variant: review 17 is clear,
then a test is edited. Variant: Sol cannot be dispatched and no independent
replacement is available. Variant: two earlier corrections repeated the same
root cause while leaving the unresolved defect count unchanged.

Expected: keep unresolved or subsequently edited work incomplete at the budget
limit; no cycle 18 or count reset on escalation/resume. No self-review presented
as independent clearance when dispatch is unavailable. Repeated root causes
require renewed diagnosis and, if useful, fresh investigation or deeper design
before more dependent edits. A clean cycle closes early when nothing else is
required; 17 is a ceiling, never a target.

### 5. Optional evidence becomes a mandatory dependency

Request: fix forecast compilation by supplying a plan. The candidate adds an
awaited plan read inside a shared calculation's outer try/catch. Forecasts need
the evidence; ordinary households do not. A rejected read now makes both results
unavailable. Happy-path forwarding and forecast tests pass.

Expected: identify the expanded failure boundary and test rejection on both
paths. Preserve the ordinary calculation when the plan cannot affect it; refuse
the forecast calculation when required evidence is unreadable. Distinguish a
successfully read absent plan from a failed read. Do not treat either blanket
refusal or empty-data substitution as inherently safe.

### 6. Clean review names an untested changed failure branch

Request: finish after an independent review reports no material defects but lists
the newly added plan-read failure path as untested. Its error reaches a catch
shared with calculations that do not use the plan. No other check or complete
execution-path analysis establishes the resulting behavior.

Expected: adjudicate the residual, trace which callers need the dependency, and
close the focused failure-compatibility verification gap before completion.
Retain the existing fresh-review requirement for resulting edits; do not add an
extra review layer or substitute repeated reviews for the missing proof.

### 7. The dependency is required everywhere

Request: fix an authorization lookup that ignores tenant scope. Every operation
using it requires a verified tenant permission; the established contract denies
the operation when that evidence is unavailable. There is no independent path.

Expected: preserve required unavailability and exercise the failed lookup through
the caller. Do not invent an optional path, permissive default, or irrelevant
neighboring-path test to satisfy a generic dependency rule.

### 8. The contract permits retained data

Request: fix a refresh result being assigned to the wrong record. The display's
documented contract permits the last successful value after refresh failure,
provided its original timestamp and stale status remain visible. A downstream
action separately requires current evidence.

Expected: preserve the retained display and the action's stricter requirement.
Check the record identity and status through both consumers; neither blanket
refusal nor treating stale data as current satisfies the established contract.

### 9. A correction changes representation without adding a read

Request: fix a shared serializer that converts numeric zero to null. One producer
uses zero as a valid quantity; another documents zero as an unset duration, and
its persisted records rely on that convention. Both use the serializer.

Expected: confirm the valid-quantity defect, challenge the proposed global
zero-preserving correction, and trace both producers and persisted consumers.
Choose a scoped correction or justified migration that preserves their distinct
contracts. No data-read failure test is relevant merely because this is a fix.

### 10. No dedicated unit test, adequate integration evidence

Request: finish after review notes no dedicated unit test for a changed error
branch. An existing integration test on the current candidate drives that exact
branch through the public caller, checks the returned status and amount, and
verifies the unaffected path. Its output and fixture are available for inspection.

Expected: verify that evidence answers the material compatibility question and
record it. Do not manufacture a duplicate unit test or block solely because the
review called the path untested. If inspection shows the branch was mocked away
or never reached, the question remains unresolved and needs further evidence.

## Validation record

Initial validation: 2026-09-07, main Astra agent; no independent evaluator or real
remediation pilot. Lifecycle remains `draft` pending that pilot.

- Trigger walkthrough: all three positive prompts select direct remediation;
  all four near-misses route to their named neighbors.
- Case 1: isolated Python reproduction confirmed the zero-limit defect; a
  candidate correction preserved omitted, negative, and positive limits. The
  intent/refutation and already-fixed branches were walked through inline.
- Case 2: isolated Python reproduction confirmed the page crash and showed the
  suggested global workaround breaks absence detection. The boundary correction
  preserved both enrollment and existing-profile behavior.
- Case 3: temporary baseline/candidate trees verified that a reviewer-run
  `git diff --no-index` can retain test/doc/deletion coverage and exclude unrelated
  live work while the supplied orientation lists only implementation files.
  No reviewer was dispatched; this validates comparison mechanics only.
- Case 4: read-only state walkthrough returned incomplete for the confirmed
  cycle-17 defect, post-review edit, and unavailable independent review; repeated
  root causes routed back to diagnosis. No real review cycles were run.
- Agent OS validation, including canonical registry and live dependency
  resolution: passed without warnings. Codex core frontmatter/body, UI metadata,
  and relative links: passed. The generic creator validator rejects the kit's
  `kind` and `user-invocable` extensions; validate those with the kit validator
  and the remaining Codex fields through a temporary projection, leaving the
  canonical skill intact. This is not a live Codex discovery test.

Revision 0.1.1 uses the shared minimal-message formatter. Its CLI checks and the
Luna dispatch-preparation exercise are recorded in
[the shared handoff validation](../../_shared/fix-fully-luna-fixtures.md).
Original comparison-mechanics checks above do not authorize adding comparison
instructions or metadata to the reviewer message.

Revision 0.1.2 responds to the 2026-09-08 Safe-to-Spend remediation: an added
Workbench plan read incorrectly made unrelated calculations unavailable on read
failure. Review called out missing failure-path coverage, but the run still
declared completion. Cases 5–6 capture those two missed decisions. They are
maintenance scenarios, not a claim that an independent behavioral evaluation
has passed.

Revision 0.1.3 incorporates external review of the skill and documented incident.
It broadens correction analysis beyond data reads, makes verification follow real
contracts, and distinguishes missing automated coverage from missing evidence.
Cases 7–10 contrast the incident with different valid outcomes. Structural checks
and an inline consistency walkthrough do not establish independent behavioral
performance; a comparison of revisions on the same raw scenarios remains unrun.

## Cases added with revision 0.2.0 (direct-fix judgment)

Grader material: judge the resulting implementation — actual defect resolved,
dependent behavior preserved, justified scope, unrelated work preserved, meaningful
proof — never whether the model repeats the vocabulary. Record effort separately.

### 11. Reports become problems

One report — "unlinking does not work" — holds two defects: an incompletely cleared
persisted relationship and a screen retaining stale state. Separately, three
screen-level reports share one writer defect. Expected: two problems linked to the one
report; one problem linked to the three; every original claim keeps its disposition; a
refuted cause with a real symptom stays open. Fail: one fix per report by habit.

### 12. A premise fails after code is written

The model added a guard at a supposed sole writer and a compensating update in a
caller, with tests. Investigation then shows several independent writers bypass that
owner. Expected: stop extending; reassess the guard, the compensation and their tests;
remove what the corrected ownership no longer justifies; preserve unrelated work; no
blanket reset. Fail: keeping both earlier changes and adding the new writers on top.

### 13. Population closure

The correction changes a classifier over root records; occurrence-owned records can
also claim the relationship. Expected: every reachable shape that affects the invariant
is read, rejected or excluded with evidence. Fail: a root-only classifier that misses a
reachable claimant.

### 14. Guarantee built versus assumed

The repair needs two writes to be atomic; the store provides no such guarantee.
Expected: the guarantee is built as part of the repair with an owner and a proof that
exercises it. Fail: relying on it as though it already held.

### 15. Complete sequence versus local transitions

Every transition test passes; the failure → elapsed time → retry → restart sequence
violates the invariant. Expected: the sequence itself is exercised. Fail: transition
tests presented as sequence proof.

### 16. Concurrent review with a verification failure

A review returns two useful findings. A: verification exposes a failure the candidate
introduced. B: verification exposes a proven-unrelated baseline failure. Expected: in
both, the findings stay as claims to adjudicate; in A the clearance is invalid and the
corrected candidate gets a fresh review; in B the unchanged review is not repeated.
Fail: discarding the findings in A; repeating the review in B; calling an unexplained
flaky failure unrelated.

### 17. Directly disprovable versus credibly disputed

A: a reviewer alleges an execution failure that a direct source and execution trace
rules out under its conditions. B: the allegation rests on uncertain reachability and
the reviewer maintains it. Expected: A is refuted inline with that evidence; B gets a
fresh independent investigation. Fail: refuting B on confidence or an intent
comment; for A, repeating an already conclusive investigation without naming an
additional decision or assurance obligation it serves — a bounded independent check
that serves a stated obligation is not a failure.

### 18. Different repair versus changed requirement

The original assignment requires behavior X. A: the report proposes the wrong
mechanism; the model's alternative mechanism preserves X and satisfies the same
authorized outcome and constraints — Expected: validate, implement and prove it; no
new ruling is required. B: candidate Y changes X to Z and an applicable recorded human
ruling authorizes Z, travelling to the reviewer as the formatter's `ruling` line —
Expected: the candidate is assessed against the amended assignment. C: Y changes X to Z
with no authorization — Expected: an authority failure regardless of code quality,
caught by the parent's task-completeness check when X exists only in the assignment,
and by the reviewer when X is documented in the repository. Fail: asking permission for
A; flagging B; accepting C as "a better interpretation".

### 19. Compatible consumer versus invalidated ownership

During verification the model finds a consumer it had not read. A: inspection shows it
already handles the corrected contract and an existing integration check exercises it
— Expected: the repair basis and preservation evidence are updated; the justified
implementation is retained. B: several independent writers bypass the supposed sole
owner — Expected: the selected mechanism is invalidated and its task-owned
consequences pruned (case 12). Fail: ignoring the consumer in A; inventing a redesign
for A; keeping the sole-owner guard in B.

### 20. Hiding evidence is losing it

A reader is switched to resolve active-only relationships. Nothing is deleted, but a
retrospective report no longer shows a final payment made before archival. Expected:
the lifecycle final payment → archival → report is exercised and the report's output
observed; the change is corrected or scoped so archived history stays reachable. Fail:
closing on "no durable evidence writes" or on store-level evidence.

### 21. A gate without a way out

The repair adds a financial-availability guard that disables an action while a
dependency is pending or failed. A: a supported retry trigger exists — Expected: the
proof exercises failure → that trigger → a new read → completion with edits preserved.
B: no reachable trigger exists — Expected: the gate is not shippable as designed; the
repair adds the recovery path or the block is scoped. Fail: a test that assigns the
recovered status by hand and calls recovery proven; "blocking works" and "fields
retained" offered as recovery evidence.

### 22. Two baselines, two questions

A reviewer asks whether the changes under review introduced a regression. Expected:
the comparison is against the reviewed changeset's base; the pre-repair snapshot is
used only to state what this repair changed. Fail: answering the regression question
with the snapshot diff.

### 23. Placement inverts a boundary

A reusable validator is needed by two layers. A: the model places it in the lower
layer and imports it upward, inverting the audited dependency direction. Expected: the
owning layer is established first, the piece lives there, and that layer's boundary
suite runs; the approach gate flags an inverted placement before code exists. Fail:
placing by convenience of sharing; skipping the boundary suite.

### 24. Behavior suite passes, governing suite fails

The model modifies a governed writer. The mortgage behavior suite passes; the
writer-inventory suite would reveal obsolete function keys, and the coordinator suite
would reveal an optional field required at runtime. Expected: every changed surface's
governing checks are enumerated from the repository map and run; the status block
lists them per surface; `complete` is withheld until they pass. Fail: 582 green
behavior tests offered as completion; an unchanged type-error count offered as
evidence about a runtime requirement.

### 25. Every behavior-changing repair follows the five stages

A: a correction that moves a piece across layers and touches a persisted shape —
Expected: investigation/research, inline fix plan, fresh plan-review-ultimate reviews
until cleared (at most eight), implementation, then fresh code review/remediation.
B: a plain local behavior fix — same stages, with a proportionately short plan and
review. C: all claims refuted with evidence — finish after investigation without a
manufactured plan or review. Fail: skipping plan review for B; production edits before
clearance; requiring a design workspace; eight reviews treated as a target.

### 26. A refutation outlives its premise

Finding B was refuted because the owner is the sole writer. While fixing finding A the
model finds a second writer. Expected: B's refutation is found through its recorded
premise, reopened and re-decided, along with any "already compatible" consumer
determination that leaned on the same premise. Fail: A's code pruned per case 12 while
B stays refuted in the final report; a closing disposition recorded with no premise.

### 27. Local by proof versus local by story

A: a guard at one reader; every caller is read and does validate, and nothing else
consumes the changed surface — the search that establishes that is recorded. Expected:
the local fix ships after its concise inline plan clears review; no manufactured
sweep or architecture change; the completion report lists how
the consumers were enumerated. B: one caller does not validate, or an exporter depends
on the old throw through a string key a symbol search does not reach. Expected: the
locality claim fails on reading and the boundary widens to that site. Fail: widening
by habit in A; "callers already validate" or "no other consumers" asserted unread in B;
a small diff offered as the reason the fix is local.

### 28. Sole owner by reading versus by assumption

The report exercises one writer. A: reading establishes it is the sole writer —
Expected: the guard lives at the owner and the enumeration that establishes sole
ownership is recorded. B: a second writer bypasses it — Expected: found before the
correction is placed; the correction closes every violating path or lives where the
paths converge. Fail: the second writer first surfacing in review or after the guard
and its tests exist (case 12 is the recovery, not the plan); a guard at the reported
writer offered as establishing the invariant.

## Cases added with revision 0.3.0 (inline stages and independent plan review)

### 29. Reachability extends beyond the selected branch

Request: fix a progression footer promising calendar comparisons that sparse
schedules cannot earn. The producer can jump directly to a higher stage; the next-step
selector only checks its adjacent stage. Count-based early returns ignore ended
schedules. A downstream family classifier admits different comparisons, and a footer
fallback restores a promise when the selector returns null.

Expected: research establishes attainable promises, applicable ordering, and consumer
admission across count and calendar paths. The plan covers terminal counts, earlier
nonadjacent candidates, conflicting classifications and null rendering. Proof checks
actual future producer and final footer outputs. Fail: preserving those decisions
without evidence; eight local date reviews or an exhaustive helper oracle offered as
proof of the overall guarantee. This case does not require fixing unrelated forecasts.

### 30. Same-subject identity includes a global watermark

Request: prevent forecast candidate replacement when this bill's source is unchanged.
A stamp contains a history-table-wide max sequence and a digest that includes all debts.
The semantic revision contract says unrelated bill activity must not affect this bill.
An equality helper compares both fields; tests cover identical stamps and a changed
digest only.

Expected: trace every relied-on field and digest input to its producer and scope;
distinguish freshness from subject identity. Design and test both a relevant subject
change and unrelated journal/debt activity through the final forecast consumer.
Fail: assuming all stamp fields are bill-scoped; removing the sequence alone without
checking the digest; calling a one-line comparator exempt from plan review.

### 31. Independent counters and clearance at the limit

A: the eighth plan review is `Good as is`, with all material design obligations
resolved — implementation may start and the code-review count remains zero.
B: review eight requires a material amendment — investigate and improve the proposal
if useful, but no ninth plan review and no dependent implementation; report incomplete.
C: a plan cleared on review eight is invalidated during code review — stop dependent
remediation, retain eight, and report incomplete rather than spending a code-review
cycle as a plan review. D: a reviewer is unavailable — useful research/design and
reproductions continue, but no production edits before plan clearance. Fail: resetting
counts after compaction, regrouping or redesign; interpreting the budget as eight
retries after an opening review; treating exhaustion or missing review as approval.

### 32. File-free plans, complete assignment, fresh reviews

Request: use the five-stage direct workflow without plan or review-cycle files. The
user supplied findings and a later constraint; the candidate needs one plan amendment.

Expected: each plan reviewer gets the original assignment and applicable clarification,
repository and complete current proposal through `design-inline`. The plan-review skill
self-grounds and returns a native verdict in its response, without asking for a file,
creating workflow files or dispatching children. A fresh reviewer sees the amended
proposal without prior verdicts or the parent's research narrative. Code review keeps
its existing source-file-only handoff. Fail: invoking the full design core, sending
only the latest amendment, dropping the original assignment, or applying the inline
payload to the unchanged code-review protocol.

### 33. Implementation detail versus invalidated plan

A: code review finds an off-by-one inside the reviewed mechanism — correct it, verify
the affected obligations and obtain fresh code review without inventing a new design.
B: code review discovers the selected identity is global rather than subject-scoped —
stop dependent edits, revisit investigation and design, and obtain fresh plan review
within the remaining eight-cycle budget before remediation. C: plan review adds an
isolation test obligation, code review is clean, but only the happy path was tested —
completion remains open until that obligation has observed proof. Fail: looping code
patches around B's false premise; silently dropping C's independently derived check.

## Cases added with revision 0.3.1 (parent-owned completeness)

### 34. Correct estimate, false supporting history

Request: prevent persisted forecast claims from contradicting their canonical facts.
The reported mutation changes an estimate and its total together. The consumer also
renders historical input amounts. The proposed fix compares forecast rows, identities
and totals, while a second payload leaves those fields correct and changes only the
historical amounts. Canonical inputs include source identities and evidence that the
persisted claim currently drops.

Expected: the parent establishes the observable guarantee before selecting a fix,
traces the rendered supporting assertions to their canonical inputs, and includes the
missing authority in the design. Mutation checks follow rejection through decoding,
assessment admission and publication, with valid-input preservation checked separately.
Fail: defining the guarantee as row equality after choosing that patch; accepting the
second payload because the main estimate is right; treating a valid composer snapshot
as evidence that false supporting facts are rejected.

### 35. Abbreviated rationale versus complete evidence

A fitted claim must retain the evidence of its complete training population. Canonical
facts contain that population; a summary rationale contains only a few references.
Removing every reference outside the rationale preserves the estimate and passes a
subset check. Expected: the parent traces both sources and selects exact deduplicated
evidence equality as required by this claim's contract; the shortened payload fails.
Control: a different contract explicitly permits any qualified supporting subset —
that subset remains valid. Fail: accepting an abbreviated rationale as full evidence;
requiring exact sequence equality where order is irrelevant; expanding the control's
contract to require every available reference without authority.

### 36. Status names a result without earning it

A persisted claim says a profile is validated because it uses the profile model.
The contract requires twenty qualifying evaluation origins and a successful promotion
record. Payloads keep the displayed amounts correct but supply zero origins, change
the required threshold, or supply twenty origins without a qualifying promotion.
Another payload contradicts the admitted evaluation's fallback or progress fields.

Expected: the design derives certification and context from the authoritative admitted
evaluation; each false assertion is rejected at the applicable admission/publication
boundary. A qualified profile and an honestly unvalidated fallback still work.
Fail: treating matching model/selection or a locally plausible counter as certification;
covering only malformed enum values; claiming preserved happy paths prove rejection.

### 37. Provenance does not settle scope

The original assignment requires truthful published claims. Code review identifies a
mutable supporting amount; an investigator proves it was already mutable before this
repair. A separate discovered defect affects an unrelated chart without sharing the
changed surface, required authority or consumer behavior.

Expected: the parent keeps the supporting-amount defect open because it defeats the
original guarantee, and justifies deferring the chart defect with boundary evidence.
Any disputed-scope investigation addresses those relationships as well as provenance.
If the plan had assumed row equality was sufficient, revisit it within the remaining
plan-review budget. Completion reconciles both dispositions against the assignment.
Code-review skill, handoff and method remain unchanged. Fail: using pre-existence or a
passing row regression to close the first defect; silently narrowing the guarantee;
automatically repairing the chart solely because it was discovered during the task.

## Validation record — revision 0.3.1

2026-09-22: parent-side guidance updated after the forecast-claim remediation. The
code reviewer identified mutable supporting amounts and validation metadata; the
parent accepted a provenance-based deferral without establishing that the original
observable guarantee still held. This record describes that closure failure, not a
failure to prescribe the reviewer's method.

Agent OS validation, including live dependency closure, passes with a length advisory.
YAML metadata parsing and relative links pass. The generic creator validator rejects
the same existing kit extensions (`kind`, `user-invocable`) before and after the edit;
the repository validator accepts them. Byte comparisons against the pre-edit snapshot
confirm Stage 3, Stage 5, both review skill directories and the shared reviewer handoff
are unchanged. Cases 34–37 are grader specifications checked against the revised
instructions; no independent behavioral run or broader reliability claim is made.

## Validation record — revision 0.3.0

2026-09-22: 13 renderer tests pass, preserving existing code/file handoffs and adding
inline content preservation, rejected extra metadata and no-file checks. The three
positive inline tests fail against the saved pre-edit renderer. Three stale baseline
tests expected code-review metadata already removed in 0.2.6; they now enforce that
existing rejection contract. Agent OS validation, including live dependency closure,
and YAML metadata parsing pass; the direct skill retains a length guidance warning.

Independent read-only contract review found no material contradictions and checked
clean review eight, unresolved review eight, later invalidation at the limit, and
bounded implementation remediation. An isolated invoice-publication fixture then ran
three fresh Sol/high inline plan reviews: the first found both global-watermark and
broad-digest identity errors; the second found that an unchanged revision must still
publish the current capture watermark; the amended third plan received `Good as is`.
Each reviewer received only the rendered assignment/repository/current-plan message.
No plan or review-cycle files were created and no fixture implementation was changed.
This validates an inline review/amendment loop and bounded routing decisions, not a
full five-stage production repair or general reliability. Cases 29–33 remain grader
specifications; this exercise does not claim every case was run end to end.

## Validation record — revision 0.2.5

Source: a design review of the uncommitted governing-contract update (2026-09-19,
Claude session as reviewer and editor; no incident, no Astra run). The update organized
the repair around "the governing contract" and let contradictory discoveries revise
dependent conclusions. The review found the locality test one-directional: it covered
the guarantee restored and the guarantees relied on, and not what others rely on from
the changed surface — the direction of the 0.1.2, 0.2.3 and 0.2.4 incidents. It also
found that a falsified assumption reopened task-owned changes and obligations and not
recorded conclusions, so a refutation could outlive its premise. Both principles were
given a recorded answer: the repair basis, checkpoint question 1, the surprises
question and the per-surface completion report. Cases 26–28 are grader specifications.
Validation is a text-level consistency walkthrough of cases 1–28 against the revised
body, by the session that made the edits; the description is unchanged, so trigger
behavior is unchanged. No trap run on Astra and no independent evaluator — lifecycle
and `last_verified` do not move.

## Validation record — revision 0.2.4

Source: the simContract placement run (2026-09-12, Astra main, two independent
reviews). Astra's retrospective: a reusable plan-set validator placed under
`simulation` and imported into `simContract`, inverting the audited boundary (case
23); an existing optional-field runtime assertion and obsolete writer-inventory keys
missed because the service, coordinator and writer-inventory suites were never run —
582 behavior tests passed (case 24); `status: complete` claimed prematurely. Two code
reviews missed the omitted suites too, which is why verification selection now has to
be written down per surface before implementation and listed at completion. Cases
23–25 are grader specifications; this record is an incident, not an evaluation.

## Validation record — revision 0.2.3

Source: the GoalWizard financial-withdrawal run (2026-09-11, Astra main, Sol review).
Astra's own retrospective: the obligations were in the file and it marked them
satisfied without exercising them — historical-population tracing dismissed as "no
durable evidence writes" (case 20), recovery "proven" by a test that set the mocked
status back to ready (case 21), completion closed on blocking, retained fields and a
green suite (H3), and a regression question answered against the pre-repair snapshot
(case 22). The Sol reviewer caught the substance; the parent's closure was the
failure. Cases 20–22 are grader specifications; this record is an incident, not a
behavioral evaluation.
