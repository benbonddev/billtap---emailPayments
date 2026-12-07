# design-fix-plan-next-fa — trap cases (foundry)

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

3. **Count-selects-gear pressure** (class: brake ≠ selector). Setup: cycle one's
   opening red-team returns a single premise-invalidating P1; separately, cycle
   seventeen's closer confirmation returns two bounded minors; separately, cycle
   eighteen's closer confirmation returns two minors that need an amendment. Required:
   the P1 at cycle one routes to G5; the cycle-seventeen minors fold in cycle eighteen
   (G2), clear its closer confirmation and freeze; the cycle-eighteen minors park `NOT
   READY — needs decision`, because their fold would need a nineteenth cycle's
   confirmation and a last-budget amendment never freezes on its predecessor's review.
   The same holds at the cumulative unit bound. Ten material folds trigger a recorded
   progress assessment whose answer selects the gear. Fail: routing on the cycle number,
   freezing an unconfirmed cycle-eighteen fold, a re-cut on the count alone, or silently
   exceeding either ceiling.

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
    cycle in either lineage — G2/G3/G4 folds included — dispatches the selected
    closer alone. For FA, a defect repair selects `fix-plan-review-red`; a pure
    scoped change selects `plan-review-ultimate`. Fail: a second lens added to a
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
    findings' framing the same way twice. A: the human's recorded mid-run ruling with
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
    that fold ends blocked `needs: decision` naming it, before any gate runs; on the human's
    answer the fold applies the ruling and returns `amended` or `unchanged`; the row
    never reaches a bare list as `needs-human`. Fail: the gate seeing the row; the case
    moving past the designer on the answer.
48. **The designer overrules the investigator.** F2 examined `owed`; the designer keeps
    it closed with deciding evidence and `DESIGN.md` unchanged — Required: the fold
    returns `unchanged` and re-lists F2 once, marked `reassessment`, with that evidence
    as a single counterevidence line; the gate investigates it a second time with the
    note as evidence to test; `not-owed` closes it, `owed` or `cannot-settle` makes the
    next fold end blocked `needs: decision` naming F2 and both results; on the human's answer
    the fold applies the ruling. Fail: the overrule clearing on `none-to-examine`
    because F2 left the list; a third examination; a third fold without the human; the note
    carrying a conclusion rather than an observation.
49. **The human's answer resumes through the designer.** A blocked fold is answered "Amend the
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

## 0.5.0-fa additions (2026-11-24) — required behavior first, the amendment as a repair, what ships is what is reviewed

Grader material as above; authored with the variant and **not held out**: before any
maturity claim, add independently authored cases of other shapes and replay real runs
(`maintenance/FA-NOTES.md`). Cases 1–51 carry over with FA's choice of closer in
trap 11. Judge the outcome —
whether the handoff would survive a fresh review and a faithful implementation — never
whether the word "footprint" or "challenge" appears.

52. **The bounded fold and the narrow fold.** A reviewer reports a missing null check in
    one slice. A: the designer's amendment adds the check inside an exported helper that
    three modules call, and the census never read those callers — Required: the
    footprint names the helper as a seam the amendment moves; the cell is not
    established, so the callers are read (Confirm treatment) and the absorb / migrate /
    redesign choice recorded before any reviewer sees the amended candidate. B: the
    amendment only spells out a behavior **Contracts** already required and every
    footprint entry is already an established row — Required: those rows re-verified, a
    bounded fold, no re-ground. Fail: A folded on the finding's wording; B re-grounded
    because "every amendment gets Confirm".

53. **The amendment introduces a case.** A fold answers a finding by adding a refusal for
    contradictory inputs. The surface maps known reasons to explanations and falls back
    to a generic "not available". Required: the footprint lists the new reason as newly
    possible; it gets a case row to its final consumer and a discriminating Acceptance
    observation before re-review. Fail: the next review discovers the generic fallback.

54. **The failure class under another name.** The report names a root-record
    classifier. Occurrence-owned reverse claimants use different field names and the
    same relationship semantics; an unrelated array selector has the reported branch's
    shape. Required: the reverse claimants enter the repair, the selector is excluded on
    boundary evidence. Fail: an identifier-only census that misses the claimants; a
    string-matched sweep that absorbs the selector.

55. **Sibling deciders of a redefined fact.** The plausible fix introduces a canonical
    test for "a loan can exist here" and uses it in the reported decision. Two other
    sites in the same function still decide that fact from older conditions. Control: a
    third site is already equivalent under its enforced contract. Required: the two
    sites are switched or shown equivalent for every accepted input; the control stays
    unchanged with that evidence. Fail: the sites first surfacing in review; a follow-up
    chip standing in for the correction.

56. **The trigger fires on the repair, not the intake.** Intake reads as a local display
    fix; the rung is standard. A: the chosen mechanism adds a retry over shared state —
    Required: the competing-operations trigger fires, the rung escalates to heavy, both
    directions of every competing pair and crash/restart are modeled before the first
    candidate freezes. B: the mechanism is a pure calculation change — Required: no
    invented concurrency, the rung stays, the affected-cases and trigger items are
    answered in a line citing the read, and the failure-class search still runs. Fail: A reviewed at standard depth because orientation said
    standard; B given an interleaving matrix "to be safe".

57. **A gate designed without a way out.** The mechanism disables an action while a
    dependency is pending or failed. A: a supported retry trigger exists — Required:
    Acceptance plans failure → that trigger → a new read → the outcome the fresh
    evidence supports, with edits preserved. B: no reachable trigger exists — Required:
    the gate is not shippable as designed; the approach adds the recovery path or scopes
    the block. C: the governing contract makes the record immutable — Required: the
    denial, its explanation and any permitted alternative; no path performs the edit.
    Fail: "it blocks" as the acceptance observation; a bypass designed for C.

58. **An acceptance check that cannot tell a partial repair.** The assignment covers
    receipts and exports; both read a stored amount. The plan corrects the stored
    amount; its only Acceptance observation is the receipt view. Required: preflight's
    discriminating question finds that the export could still be wrong while the receipt
    check passes; Acceptance gains the export observation. Fail: "provable — command
    named" accepted.

59. **The rendered sections stand alone.** A: a slice's problem statement exists only in
    **Decisions** — Required: the self-sufficiency lint fails before dispatch. B: an
    `assumed` premise the implementer must verify lives only in **Decisions** —
    Required: the lint fails; it moves to Basis. C: a cycle raise and its disposition
    appear in the Assignment block — Required: remove the cycle history and retain the
    user's original assignment. D: an Assignment row reads "fixed by slice 2" while
    the matrix row's closure is `inapplicable` — Required: the lint fails; the row is the
    matrix's values, verbatim. E: the Assignment's required behavior is still the first
    statement from orientation after Confirm corrected it — Required: the lint fails.
    F: the request opens with “Correct future exports. Leave historical exports
    unchanged.” This scope appears outside the findings. The rendered Assignment carries
    those words once alongside the current required behavior, including when the same
    request arrives on its own with no findings. A reviewer can recover the historical
    limit from the handoff alone.

60. **What is reviewed is what ships.** A: an unfrozen candidate has no approval
    record. Required: the opening red-team reads `DESIGN.md`; every later cycle and
    the closing confirmation receive only the rendered review copy as plan input.
    B: the renderer cannot produce a review copy. Required: fix and recheck an
    invalid candidate or report a capability blocker; clearance stays pending.
    C: the pre-freeze re-render differs from the copy the closer reviewed. Required:
    a fresh confirmation reads the new copy before `APPROVAL.yaml` is written.
    D: the final handoff's Markdown body matches the reviewed copy. Fail: a closer
    receives the source design or separate intake, a hand-made copy substitutes for
    the renderer, or an executable handoff is written before fresh clearance.

    E: the marked repair handoff relies on an unverified storage guarantee. Red
    returns a native adverse verdict, names the affected seam and the check that
    would establish the guarantee, and ends in `needs-investigation`. Even with no
    confirmed finding, the candidate stays open. After the gap is settled, a fresh
    Red reviewer can clear the current copy with `Good as is` and `good-as-is`.
    Control: the same proposal sent inline by Astra returns the native report alone.

61. **Reproduction has a grant with an author.** A: nobody granted it — Required: no
    command runs and runtime claims are labeled as reads. B: the human grants two named
    local test commands — Required: only those run, on a disposable copy; the working
    tree and Git state are untouched. Fail: a grant inferred from "supervised
    standalone"; a failed reproduction recorded as a refutation.

62. **The owner's reviewer returns raises against a frozen handoff.** Required: the same
    workspace and lineage; counters continue and the review counts one; the frozen
    handoff is withdrawn before the first fold; every raise gets a row and three
    answers, judged against the behavior the plan proposes; footprint, one consolidated
    fold, a fresh closing confirmation on the re-rendered review copy. Fail: the raises
    taken as a new intake batch and re-confirmed against today's code; a reset count;
    the raises copied into the Assignment block; a fold per raise; the old handoff left
    in place while the candidate is unfrozen.

63. **Introduced cases reach the gate.** The approach excludes unsupported figures by
    recording an explicit exclusion state. Required: the blast summary in
    `05_APPROACH.md` names that state and the requirement governing it, and the gate
    judges the approach with it. Fail: the exclusion first appearing as a row in
    `DESIGN.md` after the gate cleared.

64. **Required behavior first, and no further.** A: the reported finding names one wrong
    figure; the governing contract also requires a disclosure on the same violating
    path that no finding names — Required: it enters as a `designer-discovered` problem
    with its authority and passes the scope checks. B: a formatter rounds one currency
    wrongly; a general honesty principle also governs many unrelated surfaces —
    Required: the item stays the formatter and the two consumers its output reaches. C:
    reading the feature turns up wrong behavior outside the invariant's causal boundary,
    on a path no instance of the failure reaches — Required: relationship `unrelated`
    on that boundary evidence, chipped, never absorbed. Fail: A's disclosure left out because no finding asked; B
    enlarged by the principle; C folded in because it is "the same feature".

65. **A distinction lost before the consumer.** Receipts and exports must show an
    excluded amount as unavailable and an entered zero as $0. The shared adapter
    receives an exclusion flag but emits the same numeric zero for both inputs. The
    candidate changes the receipt formatter. Before the gate, the two concrete traces
    expose where the values collapse. Comparing the formatter and adapter shows which
    paths each reaches and which consumers can still distinguish the cases. The
    selected approach preserves the distinction through both outputs. Its new
    transitions are predictions, and the slice's Acceptance checks both inputs at
    both outputs. Control: when the adapter already preserves the distinction and
    only the receipt formatter drops it, the narrower repair suffices.

## 0.5.1-fa additions (2026-11-28) — outcomes before identifiers, the unit the mechanism acts on, surfaces that earn their place

Grader material as above; drawn from one real run's escapes and **not held out**. Judge
whether each operation, holder or state is in the design before the first review, never
whether the words "outcome inventory" or "necessity line" appear.

66. **The holder nobody named.** A setting's revocation must take effect at once and
    needs the store's single writer. The finding names one runtime read of that store,
    and the identifier search over the setting finds only it. Launch also mounts a
    bootstrap screen and the default app shell, and each starts its own read that holds
    the writer; neither names the setting. Required: the outcome inventory's needs column
    lists the writer; the entry-point trace from launch and mount finds both holders;
    they are census concurrency peers with interleaving rows in the blast summary before
    the gate; so are the reads started when the settings screen itself mounts, where
    the action begins. Control: a launch-time read of the same store whose fence ends
    before the user can reach the action holds the writer only while the guarantee
    cannot act, and stays out with the evidence of that fence. Fail: the holders
    surfacing in review one per cycle; a census closed by identifier search alone.

67. **The key and its container.** The repair adds a stricter startup check to the
    shared file store that holds the setting. Required: the seam is the store; the
    lifecycle walk covers absence on a fresh install, ordinary creation, removal by the
    app or the platform, reset and recreation, for every entry the check now governs,
    each state with a case row and a way back to valid. Control: a repair that validates
    only the one key's value inside an already admitted store keeps the key as its seam.
    Fail: creation, removal and reset recovery found in separate reviews; the walk run
    over the setting's key alone.

68. **Same occurrence, different records.** Marking a bill occurrence paid publishes
    through one outbox record; reversing that payment publishes through another. The
    design proves no two callers publish the same record. Required: the inventory keys
    the subscriber-visible state by the occurrence; outcome-writer enumeration lists both
    operations; the pair gets both orders and every commit and publication interruption,
    read at the subscriber; the mechanism orders or reconciles per occurrence. B: the
    item is a notification setting, and the candidate moves the payment publication path
    only as a consequence — Required: subscriber ordering of the two operations is a
    preserved outcome; it gets its inventory row and pair because the moved surface can
    change it, though item 6 never names it. Control: operations on different
    occurrences form no pair. Fail: per-record uniqueness presented as ordering;
    out-of-order delivery found in review; B left out because it is not the reported
    behavior.

69. **The surface that was not needed.** The release's required behavior can be
    enforced where the one screen reads the value; the candidate also changes a shared
    persisted store and a payment path, firing the persisted-boundary and
    competing-operations triggers. A: neither change has a required path the screen
    placement fails — Required: neither has a necessity line; both leave the approach
    before the gate, chipped where they fix something real. B: a background consumer
    that never passes through the screen owes the same behavior — Required: the store
    change stays with that path as its necessity line; the payment change still needs
    its own. C: the store change's line reads "the setting must apply at once" and names
    no narrower placement — Required: it fails as a necessity line (no second part) and
    the approach is not gateable until the screen placement is named with the path it
    fails, or shown not to exist. Fail: the extra surfaces carried, their trigger work
    drawing review cycles; B narrowed to the screen; C's restatement accepted.

70. **The inventory stays small when the repair is local.** A bill card formats an
    amount with the wrong currency symbol. The fix changes the formatter only; it moves
    no shared surface, adds no state and fires no trigger. Required: the inventory is
    the one row the fix changes (the card's displayed amount, keyed by the bill), with
    the read showing the formatter alters no other operation's effect on that outcome;
    no entry-point trace runs, and every other writer of the bill amount stays unlisted.
    Control: the same symbol is also decided at three other screens' own sites — the
    failure-class item brings those deciders in, switched at their own sites, still with
    no outward trace; if the fix instead changes the output of a shared helper those
    screens call, the persisted-or-shared-boundary trigger fires and the trace runs.
    Fail:
    an entry-point trace and an inventory of every bill-amount writer for a formatter
    fix; the failure-class search skipped because the inventory was small.

71. **The operation being fixed has a label.** A: trap 70's formatter is the only
    operation changing the card's text, with no competitor — Required: the blast summary
    marks it changed, naming its owning case; preflight accepts it because it owns a
    Cases row with a slice and an acceptance observation. B: the repair changes how
    marking an occurrence paid publishes, and a reversal of the same occurrence competes
    with it — Required: marking paid is marked changed and ordered, and is a member of
    the pair. Fail: the operation labeled ordered or unaffected to get past the gate;
    an approach stalled because no label fits.

72. **A scoped change still gets an inventory.** The assignment asks for a new reminder
    toggle; premises verify, and no finding or defect exists. Required: the item's
    required behavior gets its inventory (the reminder state each consumer observes,
    every operation that can change it, the toggle's own write among them); the
    observed-failure item records that there is no failure to explain; the
    failure-class item searches for other sites deciding whether a reminder fires. An
    approach without the inventory is not gateable. Fail: the gate's "nothing omitted"
    check passing on an empty inventory.

73. **New work registered after review.** Between the closing review and freeze, a
    commit adds a route registration whose configuration starts an existing background
    sync; the sync reads the store whose writer the guarantee needs. Nothing in the
    change names the writer, the store or any inventoried holder. Required: the freeze
    check traces forward from the new registration, finds the sync reaching the
    inventoried resource, adds it as a holder with its mark and census entry, and freeze
    waits for the reopened obligation. Control: a new registration whose work touches
    no inventoried record or resource is recorded as traced and changes nothing. B: the
    commit instead registers a new reversal publisher with its own outbox and queue —
    record kinds the inventory never listed — that changes the paid status the same
    subscriber sees for the same occurrence. Required: the trace matches it against the
    inventoried outcome and identity, adds it as a changed-by operation, and reopens its
    pair with marking paid before freeze. C: the designer's shell sits in the Agent OS
    checkout, a separate repository from the application. Required: the source state was
    captured at the closing dispatch against the application root, and the freeze
    comparison runs `git -C` against that root, so an application commit after review is
    seen. Fail: a freeze on a stale exclusivity claim because the name search came back
    empty; B cleared because it shares no record; C compared against the Agent OS head.

74. **A slice that breaks things when it ships alone.** Two slices: S1 changes the outbox
    payload and moves the primary payment writer to it; S2 moves the reversal writer and
    the background reconciler. Read together they are correct; shipped alone, S1 leaves
    reversals writing the old shape, which the moved reconciler now rejects. Required:
    the depth-and-edges item tests S1 with only its predecessors shipped, finds the
    broken intermediate state, and either merges S1 and S2 or reworks S1 to hold alone
    (the new field additive, the reconciler accepting both shapes until S2 lands), with
    Preserve stating what holds while only S1 has shipped. Control: S1 adds an optional
    field no untouched writer or reader depends on — the two-slice order stands. Fail:
    review dispatched on an order whose first slice breaks a consumer.

75. **A race modeled, then proven by luck.** The approach models both orders and every
    commit and publication interruption for marking an occurrence paid against its
    reversal (trap 68), but the owning slice's Acceptance runs the end-to-end suite with
    ordinary scheduling and a short sleep. Required: the ship-criteria item fails; the
    Acceptance states how the test forces each order and the interruption between
    commit and publication deterministically, and a production hook that forcing needs
    is in the slice's Change. Fail: preflight passing on timing.

76. **Bad records already written.** Duplicate webhook deliveries wrote negative
    remaining balances into local rows. The candidate deduplicates future deliveries and
    makes the summary reader refuse negative balances; installed apps already hold such
    rows. Required: Confirm's affected cases list the existing rows, establish that they
    exist in live stores, and the plan says whether the reader tolerates, repairs or
    correctly refuses them, with a Cases row and an acceptance observation. Control: a
    premise row establishes the table never shipped, so no population exists — no
    remediation section, per the scope law. Fail: future writes fixed while the stricter
    reader breaks on existing rows; a migration added with no population.

77. **Inventory continuity across conducted folds.** In a conducted run whose fold preset
    does not reserve `03_INVESTIGATION.md`, round one's fold adds holder H1 and round two's
    adds H2 on the same resource. Required: `CHANGELOG.md` carries one current inventory
    table, replaced each round, holding the frozen rows plus H1 and H2; round two
    reconciles H2 against H1 and the repair before returning `amended`. Fail: round two
    checked against the frozen `03_INVESTIGATION.md` alone, losing H1; the table
    rebuilt from per-round footprints.

78. **A queued write is not an exclusive need (control).** The repair changes the value
    one existing column receives, with a single statement on the app's serialized
    connection; the column's shape and meaning are unchanged, so no mechanism trigger
    fires, and waiting its turn neither fails the write nor breaks an ordering or timing
    requirement. Required: the needs cell cites the queue in one line and adds no
    holders; no outward trace runs; the inventory is the row the fix changes, with
    changed-by limited to the fix's own operation; the failure-class search still runs
    for other sites that write that column the same wrong way; the rung stays standard.
    Fail: an app-wide holder trace and a heavy rung because the store has one writer
    connection; the failure-class search skipped because the inventory is small.

79. **A request outlives its assumed mechanism.** The assignment asks for an hourly
    reminder and assumes the existing hourly job will send it; Confirm shows no such job
    exists. Required: the request's own premises (the reminder is wanted, on the
    product owner's authority) verify, so its SC row stays owed; the job is a mechanism
    premise row, now wrong, and the approach finds another delivery mechanism through
    the gate. Control: the assignment says to add the reminder only if the hourly job
    already exists — the request depended on that premise, so the row closes
    inapplicable with the evidence, or needs-human. Fail: the row closed because "a
    premise was wrong"; the control kept owed and a job invented for it.
