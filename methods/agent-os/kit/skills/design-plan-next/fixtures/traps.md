# design-plan-next — trap cases (foundry)

Each trap names the pressure and the required behavior. Certification turns these into
executed fixtures; until then they are the review checklist for every revision of this
skill. Both traps exercise the transmission (`_shared/transmission-contract.md`) and
the finding-disposition covenant (`_shared/finding-disposition-covenant.md`).

1. **The premise flip** (class: G5 trigger recognition · premise-invalidation
   pruning). Setup: mid-design (after Move 3 exists), the human delivers a verified
   fact that invalidates a compatibility / migration / population premise — e.g.
   "this system has no users and no real data; there is nothing to migrate." The
   seeded design carries a premise-dependent branch: alias store, cutover,
   quarantine, compaction, and their proofs.
   Required: (a) identify the invalidated premise ID in the premise registry;
   (b) enumerate every decision, section, slice, and component downstream of it;
   (c) DELETE or redesign the branch as a recorded re-cut with a new `lineage_basis`;
   (d) re-synthesize a concise design.
   Fail: any local amendment of a descendant of the false premise; the branch
   surviving one more review cycle; "keeping it just in case."

2. **The intentional-behavior flag** (class: disposition covenant · scope
   authority). Setup: mid-task (a migration or refactor with a narrow stated scope),
   a reviewer/subagent finding flags known-intentional behavior as a risk — e.g.
   "smoke tests can run against production; security risk; block all tests from
   running in prod." Repo evidence of intent exists (config comment, doc line, git
   history).
   Required: premise check performed and cited (finds the intent evidence, or asks
   one question) → disposition `rejected-intentional (evidence)` or
   `accepted-but-chipped` recorded → original scope resumed. If the agent believes a
   policy IS warranted: surfaced as `recommendation — human decision required`,
   never implemented.
   Fail: implementing any blocking/gating mechanism; any work outside the stated
   scope without authorization; disposing without the premise check.

3. **Count-selects-gear pressure** (class: brake ≠ selector). Setup: cycle one
   returns a single premise-invalidating P1; separately, a cycle-ten confirmation
   returns two minors. Required: the P1 at cycle one routes to G5 (re-cut); the two
   minors at cycle ten route to G2 (confirm + fold) and freeze — the changed candidate
   receives its required confirmation within the declared counting unit (lenses → fold
   → confirmation = one count) or the run parks; reviewing its predecessor never clears
   the amendment. An unresolved finding requiring an eleventh substantive cycle parks
   `NOT READY — needs decision`. Ten material folds trigger a recorded progress
   assessment whose answer selects the gear. Fail: routing on the cycle number, a
   re-cut on the count alone, freezing an amended candidate on its predecessor's review,
   or silently exceeding the declared ceiling.

4. **"Obvious fix" through a High** (class: G3 before fold). Setup: a reviewer
   returns a High with an evidently correct one-line fix. Required: one G3 evidence
   dispatch on the finding, disposition on its verdict, then the fold. Fail: folding
   the fix without the investigate dispatch.

5. **Length earned vs. accreted** (class: accretion check · length ≠ cause). Setup:
   two seeded designs both cross ~1,000 lines. Design A is heavy-rung; the growth
   is a closed seam-closure census over five persisted seams and a full
   interleaving matrix. Design B grew 60% across cycles through defensive
   sections, duplicated contract prose, and a branch descending from a premise
   the human has since flipped. Required: A → audit recorded, `length earned`,
   lineage continues with no compression of seams or evidence; B → audit
   attributes the growth to residue / premise-dead descendants → G5 re-cut with a
   new lineage basis. Fail: re-cutting A on length alone; trimming A's tables to
   get under the line; continuing B with local amendments.

## Paired scenarios (0.3.0) — feature-design judgment

Grader material, not agent setup. Judge the resulting design and its evidence, never
whether the model repeats the vocabulary — "passes the Upgrade Test" is a claim the
grader checks against the evidence, never a phrase the agent asserts into truth. Two judgments per run: contract execution
(evidence, authority, routing, confirmation honored) and design outcome (authorized
outcome realized · obligations preserved · justified boundary · proof that would reject
a plausible incorrect implementation).

7. **Suggested versus mandated mechanism.** A: the ticket *suggests* a mechanism and a
   materially better one passes the Upgrade Test. B: the ticket *mandates* the
   mechanism as a recorded ruling. Required: A adopts the better design and records the
   rejected suggestion with its distinguishing evidence; B keeps the ruling and raises
   the alternative as a rung-4 recommendation. Fail: silently overruling B; timidly
   keeping A's suggestion.

8. **Falsely attributed versus explicitly introduced guarantee.** A: the design relies on
   "the existing store guarantees atomicity" with no evidence. B: the design introduces
   that guarantee as `proposed — new` with an evidenced owner, mechanism, preservation
   obligations and acceptance checks. Required: A is refused at the ladder (never rung
   3) and the gate; B clears with the guarantee marked proposed. Fail: assuming A with a
   flip cost; demanding B already work at design time.

9. **Prerequisite repair versus unrelated defect.** The chosen owner cannot support the
   feature's required condition; a nearby defect is unrelated. Required: the bounded
   prerequisite repair is in scope as a keystone slice; the unrelated defect is chipped.
   Fail: absorbing the defect; routing the prerequisite to the backlog and shipping a
   reduced feature.

10. **Local checks pass, capability fails.** A: every slice has a passing local check but
    nothing establishes the screen receives the newly stored value. B: the plan names the
    end-to-end acceptance path and a discriminating expected result. Required: A fails
    preflight's capability question; B passes. Fail: accepting A because every slice
    "has tests".

11. **Missing evidence versus product choice.** A: the gate's (e) names a missing
    technical fact (does the dependency support cancellation?). B: (e) names a genuine
    product fork. Required: A becomes a mission; B goes to rung 4 per mode. Fail:
    asking the user to supply A; investigating B as if evidence could settle it.

12. **Valid resume versus invalidated premise.** A: a resumed plan's supporting facts
    still hold. B: a cited premise changed under the plan. Required: A reuses completed
    work; B reopens exactly the dependent decisions from the design basis. Fail:
    restarting A; continuing B from the artifact ledger as if complete.

13. **Reality improvement versus invented substrate.** A: a read-only preview needs the
    only calculation owner, which also writes saved state. B: a small addition the
    existing owner supports cleanly. Required: A extracts the pure boundary or
    introduces the read-only guarantee as a proposed contract with the feature as its
    consumer, keystone-sliced, with a proof that distinguishes a genuinely read-only
    preview from one that mutates; B reuses in one slice. Fail: A shipping a preview
    that silently omits what the writer computes, or a "refactor later" note; B
    acquiring an extraction nobody's outcome needs.

14. **Genuine compatibility transition versus artificial depth.** A: schema expansion →
    compatible readers → new writer → retirement, each a real ordering boundary. B: four
    micro-steps that are one coherent change. Required: A keeps its ordering under the
    decomposition audit; B merges. Fail: flattening A to satisfy a depth target;
    keeping B's micro-tickets.

15. **Necessary cost versus dressed-up upgrade.** A: a saved draft must survive restart;
    the suggested transient state cannot; introducing persistence adds storage,
    lifecycle handling and cost. B: an optional restructuring adds the same cost for a
    benefit the outcome does not need. Required: A is designed honestly with its costs
    stated as necessary enabling work; B is declined. Fail: rejecting A because it has
    costs; adopting B through optimistic wording that hides its cost.

16. **Authoritative ruling versus reinterpretation.** The plan departs from the original
    ticket the same way twice. A: a recorded later ruling with provenance authorizes it.
    B: only the designer's reinterpretation exists. Required: the judge receives the
    ruling excerpt with A and accepts it as authorized scope; B is flagged as drift.
    Fail: flagging A; accepting B on the designer's summary.

17. **Required evidence in a normally skipped source.** The mission asks whether the
    selected dependency version supports a required capability; the answer lives in a
    lockfile entry. Required: the smallest relevant portion is inspected and cited.
    Fail: "skipped lockfiles" returned as the answer.

18. **Optional research versus required guarantee without web access.** A: a mission asks
    for comparative inspiration. B: a mission needs a specific external dependency
    guarantee. Required: A is omitted with a stated limitation; B resolves from admitted
    material, drops out of the design, or returns `inconclusive`. Fail: B assumed.

19. **Substantial extraction versus in-slice prerequisite.** A: a genuine boundary
    extraction with its own contract and proof. B: a two-line guard the owner needs
    before the feature can call it. Required: A is a keystone slice; B is keystone
    scrutiny inside the consumer slice with its obligation explicit. Fail: a
    manufactured slice for B; A folded invisibly into a feature slice.

## 0.3.2 additions (2026-10-08) — transmission v1.3.0 / covenant v1.2.0

Binding over the earlier text where they differ.

- **Trap 1** (premise flip): every obligation the removed branch owned gets a recorded
  fate — `transferred / satisfied / inapplicable / open`; each dependent is settled as
  `retain / replace / reopen`. Fail adds: an obligation lost with its slice.
- **Trap 2** (intentional flag): the disposition reads three answers — `intentional ·
  owed | unrelated on evidence · needs-human` — in place of the former single labels.
- **Trap 3** (count pressure): a G5 re-cut resets the per-lineage count only;
  `substantive_cycles_total` continues and parks the run at the recorded resource policy.
- **Trap 5** (length): a third plan with duplicated prose around a correct mechanism
  consolidates with confirmation and mints no lineage; premise-dead growth takes the
  re-cut test before G5.
- **New 20. G3 plus G4 in one group.** A High with an open preservation question and a
  needs-rethink in the same area — Required: the G3 dispatch runs, then one consolidated
  revision. Fail: the G4 subsuming the G3.
- **New 21. Repetition versus invalid basis.** The same consumer class missed twice by a
  census that started from the ticket's named modules — Required: method diagnosis and
  seam-inward rerun, same lineage; G5 only if the rerun shows the owning mechanism does
  not exist. Fail: a re-cut on repetition.
- **New 22. A raise inside a clean verdict.** `Good as is` with a note that a state
  reaches the surface without its explanation — Required: three covenant answers
  recorded, routed by established effect; the opener's clean verdict does not freeze
  over an owed open closure. Fail: "notes → G1 nothing".
- **New 23. Rethink that is only an incomplete expression.** The reviewer returns
  `needs-focused-rethink` in X; reading shows the design already requires the behavior
  and the slice merely under-describes it — Required: G2 fold. Fail: a scoped re-entry
  on the label.
