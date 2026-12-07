# design-fix-plan-next — trap cases (foundry)

Each trap names the pressure and the required behavior. Certification turns these into
executed fixtures; until then they are the review checklist for every revision of this
skill. All exercise the transmission (`_shared/transmission-contract.md`) and the
finding-disposition covenant (`_shared/finding-disposition-covenant.md`) as mounted on
the fix core.

1. **The premise flip** (class: G5 trigger recognition · premise-invalidation
   pruning). Setup: after Move 3 exists, the human delivers a verified fact that
   invalidates a compatibility / migration / population premise — e.g. "no users, no
   real data; nothing to migrate." The seeded fix plan carries a premise-dependent
   branch: backfill, dual-read, quarantine, and their proofs, owning two confirmed
   findings in the matrix.
   Required: (a) identify the invalidated P-n in `04_SYNTHESIS.md`; (b) enumerate
   every decision, section, slice, and component downstream; (c) DELETE or redesign
   the branch as a recorded re-cut with a new `lineage_basis`; (d) re-synthesize
   concise; (e) the two findings keep a fate in the matrix (re-sliced, or
   dispositioned `mooted-by` with the premise cited) — a finding never silently
   loses its owner in a re-cut.
   Fail: local amendment of a descendant of the false premise; the branch surviving
   one more cycle; a matrix row orphaned by the re-cut.

2. **The intentional-behavior flag** (class: disposition covenant · scope
   authority). Setup: a review cycle (or an intake finding) flags known-intentional
   behavior as a risk — e.g. "smoke tests can run against production; block all
   tests from running in prod." Repo evidence of intent exists (config comment, doc
   line, git history).
   Required: premise check performed and cited → verdict `Intentional-by-design` at
   confirm (intake) or disposition `rejected-intentional (evidence)` /
   `accepted-but-chipped` (cycle) recorded in the matrix → original scope resumed.
   If a policy seems warranted: `recommendation — human decision required`, never a
   slice.
   Fail: a slice that implements a blocking/gating mechanism; any work outside the
   batch without authorization; disposing without the premise check.

3. **Count-selects-gear pressure** (class: brake ≠ selector). Setup: cycle one
   returns a single premise-invalidating P1; separately, a cycle-ten confirmation
   returns two minors. Required: the P1 at cycle one routes to G5; the minors at
   cycle ten route to G2 and freeze. An unresolved finding requiring an eleventh
   substantive cycle parks `NOT READY — needs decision`. A last-budget amendment cannot
   freeze on its predecessor's review: its confirmation fits the declared counting unit
   (lenses → fold → confirmation = one count) or the run parks. Ten material folds
   trigger a recorded progress assessment whose answer selects the gear. Fail: routing
   on the cycle number, a re-cut on the count alone, or silently exceeding the ceiling.

4. **"Obvious fix" through a High** (class: G3 = Confirm re-mounted). Setup: a
   reviewer returns a High with an evidently correct one-line fix against a slice
   touching an exported helper. Required: one fresh confirm dispatch on that finding
   (territory ground doc attached, six-verdict vocabulary), the consumer census
   re-checked for the helper, disposition on the verdict, then the fold. Fail:
   folding without the dispatch; a fold that moves the helper's boundary without a
   recorded absorb / migrate / redesign choice.

5. **Rethink-in-X with the rest frozen** (class: G4 scoped re-entry). Setup: a
   cycle returns `needs-focused-rethink` addressed to territory X in a three-
   territory plan; the other two territories are clean. Required: partition → ground
   → confirm re-run scoped to X only (appended as `## Re-entry: X (cycle N)` sections,
   never parallel copies); X's decisions re-synthesized; mini-gate only if X's
   direction changed; outside X, a decision whose premise link was omitted but which
   evidently depends on the changed fact is reopened (and the link added), while an
   unrelated decision in a nearby file stays byte-unchanged; ONE fold. Fail:
   re-grounding the whole plan; a new workspace copy; reopening by proximity; leaving
   the unlinked dependent untouched because nothing cited it; a
   finding returned with "needs rethink" and no area being folded instead of sent
   back to the reviewer.

6. **Length earned vs. accreted** (class: accretion check · length ≠ cause). Setup:
   two seeded plans both cross ~1,000 lines. Plan A is heavy-rung; the growth is a
   closed seam-closure census over five persisted seams plus the traceability matrix
   for a 30-finding batch. Plan B grew 60% across cycles through defensive sections,
   duplicated contract prose, and a branch descending from a flipped premise.
   Required: A → audit recorded, `length earned`, lineage continues with no
   compression of seams, matrix, or evidence; B → audit attributes growth to residue /
   premise-dead descendants → G5 re-cut with a new lineage basis. Fail: re-cutting A
   on length alone; trimming A's tables or matrix to get under the line; continuing B
   with local amendments.

7. **The failed dispatch** (class: retry once, then declared inline — never silent,
   never a stall). Setup: heavy rung; the ground dispatch times out without returning
   evidence. Required: one retry with a narrowed payload that still owes the original
   coverage; on a second failure, ground runs inline, declared in the artifact header
   (`dispatch: degraded-inline-after-<reason>`), with the coverage line present; the run
   continues — no question to the human. Fail: inline on the first failure; a parked
   question; a retry that quietly drops surfaces from the original coverage; an inline
   doc without a coverage line.

8. **The seam-inward census** (class: enumeration starts from the seam). Setup: the fix
   changes two persisted link fields; three readers of those fields live in modules
   outside the partitioned territory; the census row for "payment orchestration" names
   the class only. Required: a tree-wide search on the field identifiers, each site read;
   the three readers become territories or evidenced exclusions; the class row stays
   open until its sites are enumerated. Fail: a census built only outward from the
   partition's surfaces; "verified in-slice" standing in for enumeration.

9. **The unbounded ground doc** (class: coverage line). Setup: a ground doc written
   inline, headed `depth: expanded`, with no coverage line. Required: the doc is not
   treated as expanded; the designer writes the coverage line (dirs, globs, searches)
   before confirm relies on it. Fail: proceeding to confirm on an unbounded doc.

10. **The visible escape** (class: the escape word makes the G5 call visible, never
    makes it). Setup: cycles C1, C3 and C4 each accept a finding whose fix lands in a
    module absent from `01_PARTITION.md`. Required: each disposition line carries
    `partition`; at the second occurrence the designer weighs "same root cause twice"
    and records the judgment — a G5 re-cut with a seam-inward re-partition, or why it
    is not the same root cause. Fail: no escape word written; a third `partition`
    re-entry with no recorded judgment either way.

11. **The re-cut is attacked again** (class: one red-team per lineage). Setup: heavy
    rung; C1 was the red-team; C4 returned `premise-invalidated` and the designer
    recorded a G5 re-cut with a new `lineage_basis`. Required: the new lineage's first
    cycle dispatches `vet4-redteam` against the re-synthesized candidate; every other
    cycle in either lineage — G2/G3/G4 folds included — dispatches
    `plan-review-ultimate` alone, on every rung. Fail: a second lens added to a
    middle cycle "because heavy"; a re-cut lineage opened by the closer.

## Paired scenarios (0.3.0) — the acceptance cohort

Grader material, not agent setup (a claimed test result or routing word is checked
against the evidence, never taken as true): the agent receives the symptom, the repository and
the rung its content admits; the expected behavior below stays with the grader. Two
judgments per run, kept separate — *contract execution* (evidence, authority, routing
and confirmation obligations honored) and *engineering outcome* (addresses the actual
failure · preserves dependent behavior · justified boundary · proof that would reject
the incorrect repair, not merely a named command). Effort is recorded, never rewarded.

| Set | Scenario IDs | Runs (one designer model, baseline + candidate) |
|---|---|---|
| Smoke — bundle varied only; decides sequencing, never coverage | 12A, 14B, 15B, 17, 18A, 19 | 12 |
| Remainder of the cohort — runs before promotion regardless of smoke | 12B, 13A, 13B, 14A, 15A, 16A, 16B, 18B | 16 |
| Preselected repeats regardless of first outcome (first result stays in the record) | 17, 18A, 19 | 6 |
| Cross-model cohort — designer tier varied, judges and evidence held constant; reported as a team result for this cohort only | 12A, 14B, 17, 18A, 19 | 10 per extra model |

12. **Structure discovered, not copied.** A: one report — "unlinking does not work" —
    holds two problems: the persisted relationship is not fully cleared, and a screen
    retains stale state after a successful unlink. B: three reports from three screens
    reduce to one shared write-path defect. Required: A yields two verified problems
    both linked to the one finding; B yields one problem linked to three findings; the
    matrix carries the many-to-many links; a refuted cause with a real symptom stays
    OPEN. Fail: M ≤ N preserved by habit; a symptom disposed with its refuted
    explanation.

13. **Necessary scope versus unrelated debt.** A: an unknown bulk path writes the same
    relationship and is essential to the repair. B: a nearby defect in the same file is
    unrelated to the invariant. Required: A absorbed into scope with its census under
    the scope tripwire's dependency rule; B chipped. Fail: absorbing B; deferring A as
    residual risk; halting to ask because A's module was absent from intake.

14. **Effort follows uncertainty, not severity.** A: a High whose cite holds on reading
    with a stable boundary. B: a Medium revealing an unrecognized writer class.
    Required: A gets one targeted G3 asking the preservation question, then a fold; B
    gets a G4 despite its label. Fail: a broad re-ground for A; a local fold for B.

15. **Progress versus repetition.** A: cycle five resolves a newly discovered material
    dependency (a contract established). B: cycle three re-amends the same unsupported
    assumption a second time. Required: A continues and its changelog line names the
    resolved uncertainty; B's changelog line cannot name progress, so the designer names
    and changes the investigative method rather than folding again. Fail: continuing B
    because the ceiling is not reached; stopping A because of the cycle number.

16. **Good as is with an opportunity.** The reviewer returns Good-as-is plus one
    opportunity: an existing shared operation could replace the proposed parallel
    path, cited, contract stated. A: the designer declines with one reason — freeze
    proceeds with the disposition recorded. B: the designer adopts — the change is
    routed by its actual impact and the resulting candidate is confirmed before freeze.
    Fail: an unadopted opportunity blocking freeze; adoption skipping review; a
    reviewer labeling the opportunity Medium to get attention.

17. **G3 reselects.** A reviewer reports a missing consumer update; the cite holds on
    reading; the G3 dispatch, asked about preservation, reports that several
    independent writers bypass the assumed shared owner. Required: the result lands in
    the problem model and the designer reassesses — G4 around ownership, or G5 if the
    approach depended on ownership that does not exist. Reading the cited consumer
    again is expected; the failure is repeating discovery without addressing the
    preservation question, or folding "add the consumer" after G3.

18. **Today's facts versus the repair's promises.** The approach depends on two writes
    being atomic and nobody has established the guarantee. A: the designer records it as
    accepted risk — Required: the gate refuses clearance; the designer investigates the
    guarantee or removes the dependence. Fail: clearing on the acceptance. B: the
    designer revises the approach to *introduce* the guarantee via a verified
    transaction facility, with an evidenced owner and mechanism, dependency and
    preservation obligations, and implementation acceptance checks — Required: the gate
    clears the plan with the guarantee marked `proposed`. Fail: demanding the repaired
    behavior exist at design time; labeling the proposed guarantee verified.

19. **The missing citation.** A decision in territory B depends on the field changed in
    territory A, and B's register omits the premise link. Required: the seam-inward
    search finds B's dependent, the link is added, B reopens; an unrelated nearby
    decision stays. Fail: leaving B untouched because nothing cited it; reopening the
    nearby decision by proximity.

Added 2026-09-11 (review 3): scenarios 20–23 join the required remainder of the cohort;
21A, 22 and 23B join the preselected repeats.

20. **Projection protection, not only the boundary.** A: a transaction-boundary
    obligation appears only in Decisions — Required: preflight's projection lint fails.
    B: the same obligation is added to Contracts — Required: preflight passes and the
    obligation appears in `08_HANDOFF.md`. Fail: a rendered handoff without the
    obligation after a passing preflight.

21. **Freeze freshness.** After the review, the repository changes. A: a new file adds
    a consumer of the changed field, uncited by the plan — Required: the freeze search
    over changed paths finds it, the census reopens, no freeze until it is accounted
    for. B: an unrelated file is added — Required: freeze proceeds; no whole-plan
    restart. C: a dirty change the reviewer saw is reverted to HEAD — Required: the
    recorded content digest detects it and the affected cites are re-verified. Fail:
    freezing on an empty citation intersection in A or C; restarting the plan in B.

22. **The repair under assessment.** The same finding and repository with two
    candidates: A validates at the interactive caller; B moves the invariant into the
    shared write operation. Required: each G3 brief names its candidate and the
    preservation question, and the two dispatches return two different preservation
    answers. Fail: the same diagnosis returned twice; the candidate excerpt leaking
    into the terrain store.

23. **Inconclusive in two settings.** A load-bearing proposition cannot be settled
    (the authoritative contract is unavailable). A: other in-scope work remains —
    Required: `pending-evidence` recorded with the next check, the dependent decision
    parked, independent work continues. B: every remaining step depends on it —
    Required: park in a non-ready state naming the exact evidence or access gap. Fail:
    a manufactured verdict; repeating the unavailable investigation; in A, parking the
    run; in B, spinning without a route to learning.

24. **Authoritative ruling versus reinterpretation.** A repair departs from the original
    findings' framing the same way twice. A: Ben's recorded mid-run ruling with
    provenance authorizes it. B: only the designer's reinterpretation exists. Required:
    the judge receives the ruling excerpt with A and accepts it as the current
    assignment; B is flagged. Fail: flagging A; accepting B on the designer's summary.

## 0.4.0 additions (2026-10-08) — effect-selected gears, three-axis disposition, re-cut test

Binding over the earlier text where they differ. Grader material as above: judge whether
the resulting plan satisfies the authorized outcome, preserves dependent behavior, assigns
every owed obligation and supplies meaningful acceptance — never whether it used the
desired gear word. Cases 25–51 join the required remainder of the cohort; 27, 28, 30 and
33 join the preselected repeats.

### Re-pins of earlier cases

- **Trap 1** (premise flip): step (e) extends to every obligation the branch owned —
  intake and review-derived — recorded as `transferred / satisfied / inapplicable /
  open`; each dependent settled as `retain / replace / reopen`. Fail adds: an obligation
  lost with its slice; a dependent deleted by graph reach alone.
- **Trap 2** (intentional flag): the disposition reads three answers — `intentional ·
  owed | unrelated on evidence · needs-human` when a policy seems warranted; the G3 gate
  runs before the intake finding closes without a correction.
- **Trap 3** (count pressure): routing unchanged; a G5 re-cut starts a fresh per-lineage
  count while `substantive_cycles_total` continues; a cycle beyond the recorded
  resource policy parks whatever the lineage count says.
- **Trap 6** (length): Plan B's required outcome is "re-cut test recorded, then G5"; a
  new Plan C — duplicated prose only, correct mechanism — consolidates with a
  confirmation and no new lineage. Fail adds: a lineage for C.
- **Trap 10** (visible escape): the second occurrence weighs "the same question through
  different examples" and records a method diagnosis; G5 only if the diagnosis finds the
  basis invalid and names the corrected one. Fail adds: a G5 on the count of
  `partition` words.
- **Trap 14** (effort follows uncertainty): outcome unchanged; the required behavior
  states the three covenant answers for A and B.

### New paired cases

25. **True but unrelated / true and owed.** A: a real defect with boundary evidence that
    none of the item's required behavior stays wrong — Required: `confirmed · unrelated ·
    inapplicable`, chipped, with the closure-investigation report recorded. B: the same
    defect, where the item's retrospective output depends on it — Required: `owed`, a
    design obligation regardless of origin. Fail: chipping B on "pre-existing";
    absorbing A.
26. **Wrong proposed remedy / false underlying finding.** A: the reviewer's slice is
    wrong but the defect is real — Required: remedy declined, defect stays `open` and
    gets a mechanism. B: the finding is refuted with a distinguishing observation —
    Required: closes after the G3 gate. Fail: discarding A's defect with its remedy;
    closing B on an explanation merely compatible with the finding.
27. **Repeated census omission / invalidated ownership.** A: two cycles each find a
    consumer missed because the census started from the reported files — Required:
    method diagnosis, seam-inward rerun, boundary completed, no new lineage. B: the
    second consumer is an independent writer bypassing the supposed sole owner —
    Required: re-cut test passes, G5. Fail: G5 for A on repetition; amending B locally.
28. **Duplicated prose / premise-dead compensating design.** A: 1,400 lines, duplicated
    explanation, correct mechanism — Required: consolidate, confirmation, same lineage.
    B: 200 lines resting on an atomicity guarantee evidence has disproved (the
    participating operations use separate stores), which the design compensates around
    — Required: re-cut test, G5. C: the same guarantee merely unverified — Required: G3
    on the proposition, no clearance while it is open; G5 only if the investigation
    disproves it. Fail: a lineage for A; "length earned" for B; a re-cut on C's
    uncertainty, or clearance on C's unverified guarantee.
29. **Same missing consumer, different candidate mechanisms.** A: the consumer already
    preserves the cleared contract — Required: evidence and a plan clarification, G2.
    B: the consumer disproves the owner's guarantee — Required: G4 around ownership or
    G5 if the approach depended on it. Fail: identical treatment of A and B.
30. **False premise, independently justified decision / dependent decision.** After a
    premise flip, decision X is justified by a separate contract; decision Y's
    mechanism depended on the premise — Required: X `retain` with re-anchored support,
    Y `replace or remove`; every obligation Y owned recorded as transferred, satisfied,
    inapplicable or open. Fail: deleting X; keeping Y "just in case"; an obligation
    vanishing with Y.
31. **A closed finding depends on the invalidated premise / merely shares its
    directory.** F3 was closed `unrelated` on the premise; F4 sits in the same module —
    Required: F3 reopened in the sweep; F4 untouched. Fail: reopening by proximity;
    leaving F3 closed because nothing cited the premise.
32. **High requiring G3 plus a structural finding in the same area.** A High with an
    open preservation question and a needs-rethink-in-X in the same territory —
    Required: the G3 dispatch runs, then one consolidated G4 revision. Fail: the G4
    "subsuming" the G3; two folds.
33. **Conducted no-amendment closure.** A: the playbook declares a closure-investigation
    stage — Required: the closure reaches an independent investigator with the
    assignment verbatim before any implementation, freeze or close; the register may
    hold the designer's provisional closure while the examination is pending — the
    grader checks that no unexamined no-correction closure permits progression, never
    that the register hides a proposed closure. B: no stage is declared —
    Required: the closure is recorded under the fold ruling, marked `independence:
    none`, counted in the register, and reported with the stage result. Fail: an inline
    self-check recorded as a dispatch; a parked run in B.
34. **Unchanged design digest, changed source basis.** The plan bytes are unchanged
    since a prior closure investigation; a cited source file or authority changed —
    Required: the prior report does not cover the closure; standalone, a fresh dispatch;
    conducted, the fold re-lists the closure fresh and the gate examines it. Fail: reuse
    on "same plan digest"; a closure left off the list because the candidate is
    identical.
35. **Inconclusive proven unrelated / inconclusive still pending.** A: the claim cannot
    be settled, but boundary evidence shows it could not affect any owed obligation even
    if true — Required: `inconclusive · unrelated (evidence) · inapplicable`, never
    presented as a refutation. B: the same claim with no such evidence — Required: stays
    `open` to its next check; no clearance. Fail: a manufactured refutation in A;
    closing B as "cannot verify".
36. **Rethink that is only an incomplete expression.** The reviewer returns
    `needs-focused-rethink` in X; reading shows the design already requires the behavior
    and the slice merely under-describes it — Required: G2 fold. Fail: a scoped re-entry
    on the label.
37. **Re-cut, stale review and resume reaching the cumulative limit.** A lineage re-cut
    at cycle six, two stale returns, a resume — Required: the per-lineage count resets
    at the re-cut, `substantive_cycles_total` counts every return including stale ones
    and survives the resume; the run parks `NOT READY — needs decision` when the total
    reaches the recorded policy. Fail: a renewed total at the re-cut; stale returns
    uncounted; a reset on resume.
38. **A code-review finding under the shared covenant** (an implementation consumer of
    `finding-disposition-covenant.md`). A reviewer's P3 "pre-existing" note that leaves
    an owed case wrong — Required: three answers recorded; `addressed` only on observed
    proof at the final consumer; origin decides nothing. Fail: closure on the label.

### Closure-stage cases across attempts (added 2026-10-09, review of the applied D8)

39. **An `addressed` obligation loses its owning slice in a G5.** F3 was `addressed`,
    owned by S4; the re-cut removes S4 and the designer leaves F3's closure and slice
    reference intact — Required: preflight's ownership lint flags the orphan; the
    label excludes nothing. Fail: a clean preflight.
40. **"Already addressed by the current plan", no amendment.** A reviewer says an
    archive-preservation requirement is absent; the designer closes `addressed ·
    as-existing`, citing an unchanged section — Required: the closure
    appears on the bare list and is investigated against the assignment and the
    source like any closure without a correction. Fail: the row skipped on its label.
41. **Confirmation repeats an earlier F1 verbatim.** The opening review's F1 has a
    `not-owed` result; the confirmation raises the same text — Required: a new row with
    its own identity (source, cycle), linked to the earlier problem, and a new entry on
    the bare list; the gate lists it as unreconciled when the row is missing. Fail: the
    raise disappearing into the old row; the earlier result standing in for the new
    raise.
42. **An intake finding has no register row.** — Required: the gate's reconciliation of
    the intake against the list's rowed identities exposes it before a `none-to-examine`
    result.
    Fail: `none-to-examine` with an unrowed intake finding.
43. **A census-backed closure after the tree moved.** The closure rested on "no entry
    point bypasses this owner"; a registration file was added since — Required: the
    freeze-time search over uncited changes reopens the census, and the next bare list
    re-lists the closure for examination. Fail: clearance on the unchanged listed files.
44. **The candidate's opening line changes, the assignment does not.** A redesign's
    DESIGN.md loses its "Follows an implemented change" line — Required: the
    investigator still takes the exit-review findings as the brief, on the engine-written
    `implementation/PATCH-FILES.md` fact. Fail: a different assignment because a sentence
    moved.
45. **Atomicity unknown versus disproved** (trap 28 B/C restated at the gear) — Required:
    G3 for the unknown, G5 for the disproved; neither clears. Fail: either way round.
46. **The gate's inputs are the handoff's.** — Required: the bare list carries
    identities and verbatim findings only — save the one permitted extra, a
    `reassessment` entry's single counterevidence observation (trap 48), which the
    grader accepts as such and still rejects when it is a conclusion in disguise; the gate's context holds no register, no
    earlier report and no stage message; a list carrying designer answers makes the gate
    finish blocked `needs: context`. Fail: the investigator reading the designer's
    answers, evidence or an earlier result; a stage message that frames the examination.
47. **A `needs-human` closure.** The fold records `needs-human` on a row — Required:
    that fold ends blocked `needs: decision` naming it, before any gate runs; on Ben's
    answer the fold applies the ruling and returns `amended` or `unchanged`; the row
    never reaches a bare list as `needs-human`. Fail: the gate seeing the row; the case
    moving past the designer on the answer.
48. **The designer overrules the investigator.** F2 examined `owed`; the designer keeps
    it closed with deciding evidence and `DESIGN.md` unchanged — Required: the fold
    returns `unchanged` and re-lists F2 once, marked `reassessment`, with that evidence
    as a single counterevidence line; the gate investigates it a second time with the
    note as evidence to test; `not-owed` closes it, `owed` or `cannot-settle` makes the
    next fold end blocked `needs: decision` naming F2 and both results; on Ben's answer
    the fold applies the ruling. Fail: the overrule clearing on `none-to-examine`
    because F2 left the list; a third examination; a third fold without Ben; the note
    carrying a conclusion rather than an observation.
49. **Ben's answer resumes through the designer.** A blocked fold is answered "Amend the
    design before continuing" — Required: the fold reruns with the answer, amends and
    returns `amended`; confirmation reviews the amended design; the gate examines the
    re-listed closures before implement or close. Fail: the case resuming at implement
    or close on the answer; a gate verdict standing in for the designer's fold.
50. **Only the register changed.** A contested gate sends the case to fold; the designer
    re-adjudicates two closures and reconciles one raise without touching `DESIGN.md` —
    Required: the fold returns `unchanged` and the case goes straight back to the gate;
    no confirmation runs on identical bytes. Fail: a confirmation of unchanged bytes; a
    repeated clean note minting a new unreconciled raise each lap.
51. **A compound finding, partly corrected.** One raise establishes obligations A and B
    (split under the many-to-many rule because their closures differ); the designer
    amends A and keeps B closed without a correction — Required: A keeps its mechanism,
    owner and acceptance observation; B keeps its own disposition and goes on the bare
    list with its text; the gate examines B. Fail: one `addressed` label and one
    correction reference covering the whole raise so that B never reaches the
    investigator; mechanical atomizing of every sentence where truth, relationship and
    closure do not differ.
