# transmission-contract.md — effect-driven gears for review rounds
<!-- kit/skills/_shared/ · mounted by design-plan and design-fix-plan (all moves; the gears are engageable at any time) · v1.3.0
     The stages of a design skill are not rooms in a corridor — they are gears in a
     transmission, all engageable at all times. The REVIEW VERDICT says where to
     look; the ESTABLISHED EFFECT on the current problem model — what the finding
     changes about the explanation, the owed behavior, the population, a relied-on
     contract, the mechanism, or only its expression — selects the gear. The CYCLE
     COUNT is a brake: it stops runaways; it never selects. This contract constrains
     SEQUENCE, never content — no gear limits what a model may think, flag, or
     conclude; every gear sets how much verification engages before action. Floor for
     mechanical models, permission structure for strong ones. -->

## Inputs this contract requires
Judges return **routable verdicts** (see `review-contract.md` → Routable verdicts):
every finding carries `severity` + `verdict-class` + a named `area` (seam / slice /
territory), and the cycle states its overall verdict-class. Every finding receives a
**recorded disposition** — truth, relationship, closure — per
`finding-disposition-covenant.md` before any gear executes on it; a statement that
required behavior is incorrect enters disposition whatever heading it arrives under.

## The gear table (selected by established effect; labels say where to look)

The reviewer's severity, verdict-class and area tell you where to investigate first.
Record the three covenant answers, then select the gear from what the evidence
established. Severity signals consequence and evidence needs, never patch size: a
Medium can invalidate a premise and need G5; a well-established High can need one
focused preservation check and a bounded fold.

| Established effect on the current candidate | Gear | What executes |
|---|---|---|
| Good as is | — | closing confirmation stands; freeze |
| **No required design amendment remains**, established by evidence or applicable authority: a note claiming nothing incorrect · a refuted claim · intentional behavior the assignment does not change · already-remediated · a claim shown unable to affect any owed obligation (confirmed or inconclusive) · a declined opportunity whose absence leaves every obligation addressed | **G1** | record why; the G3 gate on closing without a correction still runs where it applies; recheck that the closure leaves the candidate valid |
| **Diagnosis, ownership and governing contracts remain sound; a bounded omission and its consequences are understood** (typical signal: minor-local, no new seam, consumer class or persistence surface) | **G2 confirm + fold** | firsthand-verify every cited line · a missing case first reruns the discovery method that missed it across the boundary (method rerun, below) · ONE targeted fold · focused preflight on touched sections · closing confirmation |
| **A consequential proposition is unresolved, High/P1 preservation is not established, credible dissent stands, or an independence obligation requires examination** (typical signal: P1/High, a contested closure) | **G3 investigate** | one fresh dispatch per unresolved proposition (contract below) · the designer disposes on evidence, first · then select G1/G2/G4/G5 from the result, never from the original label |
| **Part of the boundary or dependency model is insufficiently established**: a new writer/consumer class, state, persistence surface or dependency (typical signal: needs-focused-rethink in area X, a Medium that introduces one of these) | **G4 scoped re-entry** | re-run the front moves scoped to X · reopen evidenced dependents outside X by the recorded links and the seam-inward search, adding missing links · preserve conclusions whose support remains valid · mini-gate only if direction changed · then ONE fold |
| **Evidence invalidates a basis the current mechanism or decisions rely on**: ownership, authority, identity, lifecycle, population or another load-bearing premise is false (typical signal: wrong-direction, premise-invalidated, or a method diagnosis that finds the basis invalid) | **G5 re-cut** | the re-cut test (below) · premise sweep · upstream return as the cause demands · re-synthesize concise · new lineage basis |

A verified premise failure engages G5 on the first cycle as readily as the tenth.
Repeated findings engage a method diagnosis (the brake); G5 follows only when that
diagnosis establishes an invalid basis. A "needs rethink" with no named area is
returned to the reviewer, never folded.

**Mixed cycles:** group findings by the proposition or obligation they share — the
same ownership, identity, authority or population question — not by territory or
reviewer bucket; investigate a shared question once where evidence supports the
relationship, and keep each finding's own disposition. Per group the heaviest
structural gear sets the work; **structural routing may subsume a proposed fold, it
never cancels an outstanding evidence or independence obligation** — every required
G3 dispatch runs, then exactly **one consolidated fold** lands when changes are required
(an investigation that changes nothing records its disposition and moves on), one
focused preflight, one closing confirmation. Gears select the work — the fold stays
singular; frozen-digest discipline never fragments into per-gear micro-revisions.

**Method rerun.** When a finding disproves a coverage claim — a missing consumer, case
or closed-set member — name the discovery method that should have produced it, rerun
that method across the relevant changed boundary before the next review, state what
the rerun covered, and fold every case it finds, not only the reported one. Preserve
valid evidence; do not restart unrelated investigation. A genuinely single mistyped
mapping needs only its correction, but the rerun is what establishes that no siblings
exist.

## Opportunities (from any judge, per the review contract)
An opportunity is not a finding. Unadopted, it never blocks an otherwise ready
candidate — record the disposition (`opportunity — adopted | declined (one reason)`)
and continue. Adopted, it is a design change, not an approval: route it by its actual
impact — G2, G4 or G5 as the change warrants — and confirm the resulting candidate
before freeze; never a lightweight fold because it arrived under an optional heading.

## G3 — the investigate dispatch (existing machinery, re-mounted)
Fresh evidence-tier dispatch, one proposition each. Payload: the finding verbatim + the
paths it cites + the area's terrain doc when one exists. When the dispatch must assess
a particular repair rather than establish the reported behavior, add a bounded neutral
brief: the precise unresolved proposition or preservation question, the relevant
candidate excerpt or exact location, labeled as the subject of investigation and which
candidate it belongs to, and the authoritative requirement the question is judged
against (the contract, doc or test that defines the required behavior) — the
investigator tests the candidate against authority, not against the designer's
reading, and reports counterevidence; repair details never enter the shared terrain
store. Forbidden: designer reasoning narrative, other findings' verdicts, prior cycle
files, the workspace. Answer contract — exactly one:
`confirmed-as-reported · confirmed-but-smaller (state actual size) ·
confirmed-and-expanded (state actual scope) · refuted-with-evidence ·
intentional-by-design (cite the intent evidence) · already-remediated (cite the fix) ·
inconclusive (the precise unresolved proposition · the evidence gap · the decision it
affects · the next discriminating check — never a manufactured verdict; a material
unresolved proposition cannot support clearance)`
— with `path:line` evidence, a coverage line, and separately any obligation the repair
leaves unresolved. These are the investigator's **truth** answer; they map onto the
covenant's truth values (`confirmed-but-smaller` and `confirmed-and-expanded` land as
`confirmed-in-different-form` with the size stated). The **designer** renders the final
disposition; the dispatch informs, never decides. The dispatch focuses on what remains
unresolved after the designer has read the cited evidence, reusing established
locations and verified propositions rather than rediscovering them; the investigator
reports counterevidence that changes the diagnosis or repair whether or not the premise
was disputed. The result updates the problem model and never authorizes a fold by
itself: the designer disposes of the finding first — a closed finding never authorizes
keeping work whose basis has changed — then reassesses the required work from it.

**G3 is also the gate on closing without a correction.** Before a reviewer
claim of incorrect behavior (materiality is the review contract's admission test on the reviewer's side; once raised, every such claim is gated) — the intake findings included — closes with no design
amendment, by refutation, intentional, already-remediated, unrelated, chipped,
residual acceptance or narrowing, one fresh dispatch on that claim runs and its report
is recorded beside the disposition. This dispatch is a **closure investigation**, not a
terrain mission: it uses `_shared/investigator-handoff.md` (the finding and the
assignment verbatim, the complete current candidate for a plan-review finding) so the
investigator can judge the relationship axis — whether the assignment owes the
behavior — rather than inherit the designer's reading; the research contract's
ticket-blindness governs terrain missions, not this one. The designer still decides; a
closure against the report records the deciding evidence that answers the disputed
proposition (Discrimination rule). A prior investigation covers a later closure only
when the raise identity, the claim text, the disputed proposition and the candidate are
unchanged (a standalone designer may also hold the cited sources unchanged by the
digests the broker gave it; a conducted gate reuses nothing across a changed
candidate); a repeat raise, a changed candidate or new counterevidence gets its own
dispatch, and a
further dispatch on the same raise carries conflicting evidence as neutral
counterevidence, never a search for a more permissive answer. A suggestion that claims
nothing is incorrect is exempt: adopted or declined with a reason. **Conducted-stage
mode:** this worker dispatches nothing; the investigation runs through a playbook stage
declared for it. Where the playbook declares none, the closure stays the designer's
under the recorded fold ruling, is marked `independence: none` in the register, and the
register's count of such closures is reported with the stage result — never recorded
as an independent dispatch.
*(Fix core: this IS your Confirm move mounted mid-cycle. Feature core: same dispatch
shape as a Type-C mission.)*

## G4 — scoped re-entry (downshifting is not going backward)
The lineage does not rewind: cycle debt stands · decisions outside X stay locked unless
they are evidenced dependents of the changed premise, contract or fact (start from the
recorded links, add the missing ones you find; proximity never reopens, a missing
citation never proves independence) · the frozen candidate remains the candidate until the one fold lands ·
`provisional-on:` markers may fence X during the re-entry. Re-entry artifacts append
to the existing workspace files (a `## Re-entry: <area> (cycle N)` section), never
new parallel copies. If X's re-decided direction changed, the mini-gate is a fresh
blind `vet2-gate` dispatch on X's approach alone. A rethink that turns out to be an
incomplete expression of a decision the design already requires is a G2 fold, not a
re-entry; the label orients, the established effect selects.

## G5 — the re-cut test, then the premise sweep
Before recording G5, answer in the synthesis delta: **which material proposition or
mechanism no longer supports the required outcome, what evidence establishes that, and
which decisions would be unjustified if we continued amending the current approach?**
Then: **what is the corrected basis, or what investigation must establish it before a
replacement can be designed?** A new digest is the identity of the resulting artifact;
it is not evidence that a new semantic basis exists. If the second question has no
answer yet, the gear is G3 or G4 toward it, not G5 — but a basis already shown false
is invalidated and its dependent conclusions suspended immediately, whatever gear the
replacement still needs; investigation may precede the synthesis of a corrected basis
and the recording of a new lineage, it never preserves a disproved premise.

Premises are first-class rows (P-1…P-n) in the decisions artifact; every locked
decision cites the premises it stands on. When a verified fact invalidates one:
1. Enumerate everything that depends on P-n — decisions, sections, slices and
   components, and also closed dispositions (refuted, unrelated, "already
   compatible"), scope exclusions, planned proofs, slice ordering, rollback conditions
   and handoff obligations. Follow actual dependency and semantic searches as well as
   recorded links — search the removed guarantee's own words, not only slice ids: a
   missing link never establishes independence, proximity never establishes dependence.
2. **Settle each dependent, now, as one of three:** `retain` — justified
   independently of the false premise, its support re-anchored explicitly ·
   `replace or remove` — its mechanism or necessity depended on the premise · `reopen`
   — its validity under the corrected facts is not yet established. No unsupported
   descendant survives as justified; "keeping it just in case" is the named failure,
   and so is deleting every artifact reachable by a graph edge. Never locally amend a
   descendant of a false premise.
3. **Preserve obligations when replacing their owners.** For every obligation
   previously assigned to removed or replaced work — intake findings and accepted
   review-derived obligations alike — record one of: `transferred` to a replacement
   mechanism and slice · `satisfied` by an independently established existing
   capability · `inapplicable` under the corrected facts or superseding authority ·
   `open`. A re-cut changes how the plan delivers its obligations; it never privately
   redefines which obligations count.
4. Re-synthesize the design concisely from the surviving and re-anchored decisions.
5. Record the re-cut: new `lineage_basis` digest in workspace state — this, and only
   this, begins a new lineage.

## The brake (count never selects; it only stops)
- **Ceiling: ten substantive cycles per lineage.** Nothing may raise it during a run.
  Target shape remains opening attack → one consolidated fold → closing confirmation;
  the additional headroom is a brake, not a target. A G5 re-cut begins a new lineage
  with a fresh per-lineage count and its own opening red-team; it never renews the
  run's cumulative resources.
- **Cumulative resources.** `substantive_cycles_total` counts every substantive review
  returned across all lineages — each opening lens, each fold's confirmation, each
  re-gate, one unit each; a review returned against bytes other than the captured
  digest grants no clearance and still counts one. Its bound is the resource policy
  recorded at orientation: the case profile's or the caller's where one is set,
  otherwise the standalone default of **fifteen**. Nothing raises it during a run.
  In conducted-stage mode the playbook's loop caps govern and this field is reported,
  not enforced. The field is agent-maintained in WORKSPACE.yaml, not runtime-enforced,
  until the runtime reads workspace state.
- Material findings still present after cycle two → a **recorded assessment** before
  any third cycle, with one of three honest outcomes: a recurring unresolved
  proposition (name it), a failed discovery method (name the method, never only the
  stage, and change it before another amendment), or genuinely new independent
  evidence with the earlier corrections still valid (record what each cycle resolved
  and continue within the resource policy). The checkpoint never presupposes a leak:
  two unrelated findings resolved in turn are not a common cause, and inventing one
  to satisfy the trigger is the failure. From cycle four on, every cycle re-states
  the assessment's current conclusion and which gear is addressing it. When the same
  unresolved ownership, identity, lifecycle or authority question recurs through
  different examples, or two corrective passes cannot name evidence-backed progress,
  the method is failing: change it before another amendment.
- Exhaustion parks `NOT READY — needs decision`, never `ready`.
- **Debt is non-resettable.** `substantive_cycle_debt`, `substantive_cycles_total` and
  `lineage_basis` live in WORKSPACE.yaml (trusted state, surviving crash/resume/fresh
  sessions). Resume, recovery, or a fresh session never resets them; only a recorded G5
  re-cut begins a new per-lineage count, and nothing resets the total.
- **Assessment triggers (any one → a recorded progress assessment, regardless of
  verdicts):** ten material folds accumulated · more than two new infrastructure owners
  added after the Gate. The assessment states what changed in understanding or
  supported correctness across the lineage and what keeps repeating; its answer selects
  the gear — a targeted G3 or G4, a method change, a G5 only when the re-cut test
  passes — and "continue" holds only within the applicable resource policy. A count
  never re-cuts by itself.
- **Three decisions, never one:** correctness decides readiness · evidence decides the
  next work · resource policy decides whether the run continues.
- **Accretion check (a diagnosis trigger, not a guillotine).** When DESIGN.md
  crosses ~1,000 lines, or grows more than 50% across review cycles (measured
  against the lineage-basis digest), the next fold opens with a mandatory
  one-paragraph audit recorded in the changelog: *where did the lines come from?*
  Attribute the growth to one of — locked decisions and exact seam contracts /
  required census and interleaving tables / residue, duplication, defensive or
  nobody-asked sections / compensating guards around an incompletely established
  boundary / descendants of a premise now in doubt. Growth that is tables and seams is
  recorded `length earned` and the lineage continues. Growth that is presentation
  residue around a mechanism and contracts that remain correct is **consolidated
  without changing the semantic basis** — that fold is substantive and takes its
  confirmation, but it mints no lineage. Growth that is compensating guards → **G3 or
  G4** toward the boundary. Growth that is descendants of a doubted premise → the
  **re-cut test**, then G5 if it passes. A 200-line plan resting on a false atomicity
  guarantee is a G5; a 1,400-line plan with duplicated prose is not. Length is a
  symptom: never compress seam exactness or drop evidence to stay under the line —
  that is the scope law and the altitude contract working backwards.

## The driving rule
Flat road (minors): stay in high gear — confirm and fold. Grade pitches under one
wheel (rethink-in-X): drop to second **for that territory** while the rest cruises.
Road gone (premise dead, by the re-cut test): first gear, re-cut. Struggling in fifth —
folding repeatedly against a High that wanted investigation — is not persistence; it is
lugging the engine. Hearing the same noise twice is a reason to open the hood, not to
replace the engine. **Downshift early: one G3 investigation is cheaper than three
more review cycles.**
