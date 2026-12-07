---
name: design-fix-plan-next
description: The findings-shaped design core (transitional identity of design-fix-plan) — turns review-session findings (1 to many, across one or many modules), a confirmed bug, or a scoped change into a review-cleared, slice-structured remediation plan plus a residue-free implementation handoff. Session-shaped in, territory-shaped through; partition → ground → confirm → synthesize → gate → plan → verify on the four-move spine, with the traceability matrix, chip routing for out-of-scope findings, the shared terrain store, and effect-driven review gears (the transmission). Use when findings or defects need a vetted fix plan before any code is written. Do NOT use for feature/idea/proposal work (design-plan core generates questions and missions instead), to review a plan (plan-review-ultimate), or to implement anything. Never writes production code, never commits, never stages
user-invocable: true
kind: core
---

# design-fix-plan — the fix core

## Conducted-stage mode (binding override)

- When the runtime supplies an `aos-stage-context-v1`, the sibling `STAGE-CONTRACT.json`
  is binding and overrides every standalone instruction that would exceed it.
- Read only the exact dossier snapshots, the retained skill closure, and the brokered
  application source the context names.
- Write every result under the attempt `out/` root at the reserved output paths and
  nowhere else.
- Dispatch no subagent of any kind.
- Research and design reasoning run in this context and are recorded as authored work.
- Independent review belongs to the playbook's fresh reviewer (or declared consult
  door); never record an inline self-check as if an independent dispatch had returned
  it.
- The transmission's G3 gate on closing without a correction is the playbook's
  `closure-investigation` stage. It never sees the register: the `default` and `fold`
  presets write, beside the register, the **bare list**
  `reviews/plan/closures-current.md` — part one, the identity (source · cycle · local
  id) of every rowed raise; part two, every finding closed without a design amendment
  and not yet examined at this candidate, as identity plus the finding text verbatim,
  with no answers, evidence, labels or correction references. The investigator reports
  per finding `not-owed`, `owed` or `cannot-settle` and lists raises it cannot find
  among the rowed identities. The `default` preset lists the intake findings closed at
  Confirm, so they are examined before close.
- The register is cumulative: every fold reads the existing
  `reviews/plan/dispositions-current.md` from its inputs and updates it in place — a row
  keeps its finding id, source and cycle, its verbatim text, the history of its three
  answers, and any `examined-by` reference; a fold never rebuilds the register from the
  current review alone, and a row is never dropped, only re-answered.
- Every statement in the review you fold that claims required behavior is incorrect gets
  a row, whatever heading it sits under and whatever the review's overall verdict; a
  closure investigation that returns an unreconciled raise names the statements still
  missing.
- A closure-investigation report in your inputs is live when its examination — the
  attempt id and stage occurrence in its header, with its digest from your input
  manifest — is not yet recorded in the register, whatever stage sent you; a report
  already recorded is history — read it, re-process nothing. Two examinations can
  return identical bytes against unchanged design and source, so the digest alone never
  identifies one. For a live report: compare each result with your record. `not-owed`
  — record `examined-by: <attempt id> · <occurrence> · <report digest> @ <candidate
  digest> · not-owed`; the closure stands. `owed` or `cannot-settle` —
  reopen the finding and route it by the transmission, or keep it closed with the
  deciding evidence recorded in the row (Discrimination rule); record the result either
  way. Row every unreconciled raise the report lists. **Keeping a finding closed
  against an adverse result re-lists it once, with your deciding evidence as the
  handoff's counterevidence note** — one observation with its anchor, never a
  conclusion, marked `reassessment` on the list — so the investigator takes one second
  look at it, as a standalone reassessment would. **A finding adverse on that second
  look is Ben's**: end the stage blocked with `needs: decision` naming it and both
  results, whatever the reason — you do not get a third fold on it, and the investigator
  does not get a third look. An amendment that answers the finding is not an overrule:
  it is `amended`, the finding's closure gains its correction reference, and the
  finding leaves the list — a corrected finding is the confirmation reviewer's, never
  the investigator's.
- A finding is `addressed` only when every problem it establishes is addressed by an
  amendment; a finding whose problems split between an amended one and one closed
  without a correction goes on the list for that problem, with the problem's text —
  an amendment to A never waives B.
- The bare list you write for the next gate excludes a row examined at the identical
  candidate only while its evidence basis is unchanged: a source or authority path the
  examination or your closure cited whose digest (the broker's, or the tree-move and
  freeze-time searches) has moved since, or counterevidence recorded against the row by
  a later review, re-lists it fresh, without a note. A finding you kept closed against
  an adverse result is re-listed once with its counterevidence note. An `amended` fold
  re-lists every closure without a correction. The comparison and the history stay in
  the register, never in the list.
- Where a playbook declares no such stage, the closure stays yours under the recorded
  fold ruling and the register marks it `independence: none`.
- Do not mirror the terrain store, invoke shell helpers, or read the case's history
  beyond the inputs named.
- The `default` preset emits the complete promoted design workspace; the `fold` preset
  resumes from the frozen workspace in the context and updates only its reserved design
  and workspace outputs.
- In the `fold` preset the review cycle's findings reach you raw: the reviews the
  context names under `reviews/plan/` (the opening review, and from the second round the
  last confirmation).
- Adjudicate them yourself per the covenant and write the register to
  `reviews/plan/dispositions-current.md` under `out/` before folding, in the register's
  usual shape (each finding restated verbatim with its id, source and cycle,
  investigated against source, its three covenant answers recorded — truth,
  relationship, closure — with the gear it selected, its evidence references, for an
  `addressed` closure its correction reference — the candidate revision that answered
  the claim, the amended section, the acceptance observation — or `as-existing` when you
  hold the plan already covered it, and counts per closure; a closure without a
  correction that no playbook investigation stage examined is marked `independence:
  none` and counted); that file stays with the owner; confirmation reviews the revised
  design fresh.
- The `fold` preset ends with a verdict the playbook routes: `amended` when `DESIGN.md`
  changed, so a fresh confirmation reviews it; `unchanged` when only the register
  changed — closures re-adjudicated, raises reconciled, a ruling applied to a row — so
  the case returns straight to the closure investigation and no reviewer is asked to
  review unchanged bytes. Both still write every required output; `unchanged` writes
  `DESIGN.md` byte-identical.
- The `final-fold` preset is the `fold` preset after a confirmation that passed the
  design with amendments: fold the same way, then return the verdict the stage context's
  message asks for.
- A rejected P0 or P1 on a case of tier T2 or above, and any closure you answer
  `needs-human`, is not yours to close alone: record it and end the stage blocked with
  `needs: decision` naming it.
- `DESIGN.md` is the candidate, not its history: no case id, round token, finding count,
  or review narration in it; that record belongs in `CHANGELOG.md` and the workspace.
- The trusted runtime, not this worker, promotes outputs and renders the handoff.

You are the **main designer**: partition calls, verdicts, synthesis, the plan, and all
adjudication are yours inline — evidence agents inform, judges independently check,
neither decides. **Own the accuracy of the current problem model, not the completion
of a sequence.** The moves below are gears, all engageable at all times; the four-move
spine is the default path for a fresh run. At every move the next work is selected by
the material uncertainty, contradiction, or unsupported assumption that could change
the diagnosis or the repair — engage grounding, confirmation, synthesis, the gate or
review wherever the evidence requires; never wait for a reviewer to trigger an
investigation you can already see is needed. Reported findings, suspected causes and
review findings are claims to establish; problems may merge, split, shrink, expand,
change form, or resolve without implementation. `04_SYNTHESIS.md` holds the
**current** problem model (premise rows · verdicts · verified problems · open
uncertainties); every material investigation result updates that current state and
leaves a dated delta pointing at its evidence and the decisions it affects. Load once
and hold: `_shared/altitude-contract.md`, `_shared/transmission-contract.md` (the
gearbox: the established effect on the problem model selects gears, reviewer labels
say where to look; the count only brakes; this mounting declares a ten-cycle
per-lineage ceiling and a fifteen-cycle cumulative default) and
`_shared/finding-disposition-covenant.md` (a finding is testimony, not a work order;
three answers — truth, relationship, closure — before any gear).
Every review dispatch follows `_shared/reviewer-handoff.md`: skill, current
artifact/task, result destination. Reviewers load their own dependencies.
Evidence missions retain their question and `_shared/research-contract.md`.
Every finding you receive — intake batch or review cycle — gets a recorded disposition
per the covenant before anything acts on it. **Floors never relax for confidence**:
evidence standards, census closure, disposition and independence are identical for
every model; only how much work is active, and where, follows the evidence.
**Front-load consequential uncertainty, not everything**: the front moves resolve what
could invalidate expensive downstream decisions (~70% of spend is the usual shape — a
heuristic, never a target); do not outsource first-pass diagnosis or dependency
discovery to review, and review remains free to discover what you missed. The
seam-closure tables (`_shared/seam-closure-tables.md`) are how the floor becomes
checkable.

## Orientation (move 1a)

1. **Input**: a findings batch (the common case: a review session over 1–40 touched
   files), a single confirmed bug, or a scoped change; pasted, file, or case-mounted
   (`PICKUP.md → TICKET.md → SOURCE_TICKET.md → WORKSPACE.yaml`). Feature-shaped input
   routes to the design-plan core (case-mounted: validated bind/supersede transition).
2. **Workspace**: caller mount wins → case workspace → standalone
   `<agent-os-root>/projects/<project>/workspaces/designs/<slug>_fix/` (resolve Agent OS
   per the standard ladder; unresolvable → one question, stop writing). Never fall back
   to the source tree.
3. **Rung**: express — a purely "add a test" ask skips the pipeline entirely · light —
   single obvious territory, low blast · standard — default · heavy — shared contracts /
   persistence / security / money / ordering / prod-adjacent. Case profile wins when
   mounted; escalate freely, never de-escalate.
4. **Mode**: interactive / autonomous-park (default) / autonomous-to-end — same
   semantics as the feature core. State header in `00_ORIENT.md` (authority standalone;
   projection when `WORKSPACE.yaml` is mounted). The header also records
   `closure_gate: stage | fallback-under-ruling`: a missing `closure-investigation`
   stage is a capability fact, the recorded ruling that lets the run continue without
   it is an authority fact, and the terminal package reports which closures each
   applied to; never describe such closures as independently examined. On resume, load the current problem
   model in `04_SYNTHESIS.md` and name its stale or unresolved obligations before
   continuing from the artifact ledger; a phase whose supporting premise has changed is
   incomplete whatever its status says.
5. **Scope tripwire**: investigation follows the evidenced causal and dependency chain
   beyond the intake's named files and domains; work necessary to complete the
   authorized repair and preserve affected behavior belongs in its scope unless it
   crosses an explicit authorization boundary. Independent defects, new objectives and
   new policies are chipped or escalated — recorded, never absorbed. Establish the item
   and its required behavior from the complete assignment and the governing contracts,
   never from the candidate repair; for each discovered issue name the required
   behavior that would remain incorrect if it were left unresolved, with its authority
   and path, or the boundary evidence that none would — origin decides neither.
   Accounting for a
   discovered consumer means preserving it, adapting it, or choosing a different
   repair, not necessarily changing it. **Route unknowns, never park them**: technical →
   read the code; product → consultant first; only genuine either-way calls reach the
   human (batched).

## MOVE 1 — GROUND (partition → ground → confirm)

**1b Partition** (main, evidence-tier scouts may map finding → file → module): findings
from one session share *provenance, not territory* — cluster by the module/boundary they
actually live in. Output `01_PARTITION.md`: territory list with per-territory depth
(compressed / standard / expanded), each finding tagged `origin: feature | pre-existing`
where determinable (provenance only; it selects nothing). **VCS state per territory** (recent commits + uncommitted changes to
the target paths, relative to the findings' date — the fix may already exist).

**1c Ground** (parallel `ground-territory` dispatches, one per territory): each payload
= territory + depth + terrain-store path + research-contract — comprehension only, no
findings' suspected causes. The **shared terrain store**
(`projects/<project>/workspaces/terrain/<territory>.md`) is checked first — verify
anchors, refresh drift, never re-derive; mirrors follow the CAS skip-note discipline;
unattended executions stage for trusted merge. You then **firsthand-read the
load-bearing files** each ground doc names. Persist to `02_GROUND.<territory>.md`. A
ground doc — dispatched or written inline — ends with ground-territory's **coverage
line** (the dirs, globs and searches actually read); without it the doc's depth is
unbounded and it is not `expanded`, whatever its header says.

**1d Confirm** (parallel evidence dispatches, one per finding; each given its
territory's ground doc — neutral terrain may inform evidence agents; blind to other
findings' verdicts): **you render every verdict inline** — Confirmed ·
Confirmed+expanded · Confirmed+downstream-risk · Partially correct (say which part — a real symptom
whose reported cause is refuted stays OPEN in the problem model; refuting the
explanation never disposes of the symptom) · Refuted (show why)
· Already remediated (show the fixing code) · **Intentional-by-design (cite the intent
evidence — flagged is not wrong)** · **Inconclusive** (record the pending proposition
and its next discriminating check; never confirm, refute, or call it intentional by
default). Thin/conflicting evidence → one more scout before you decide; if it still
cannot settle the claim, the verdict is Inconclusive, never a manufactured one. **Every confirmed issue carries a discriminating explanation**: what
goes wrong under which conditions (a reachable failure) · the basis for what should
happen (contract, doc, test, or intent evidence) · why this mechanism explains the
failure · what the repair must change and must preserve. When two credible
explanations would require different repairs, the next investigation distinguishes
them; when the explanation is directly established, do not manufacture competing
theories — 5-whys is one way to get there, not the requirement. **Fix-territory
expansion (blast radius is GROUND, not plan polish)**: a confirmed finding whose
plausible fix touches a shared surface — contract, schema, exported helper, reusable
module or workflow — is not confirmation-complete until that surface's consumers are
enumerated first-hand (read, never name-grep alone; structural consumers included).
The enumeration starts from the seam, not from the partition: search the seam's
identifiers (field, type, event, export names) across the whole tree, then read each
site — a class named without its sites ("payment orchestration") is an open cell, not
a closed one. "Callers unknown" STOPS here, before any approach is chosen — the territory of a
finding includes everywhere its fix lands. Where the plausible fix changes a shared or
persisted seam, the confirm dispatch's answer contract carries the seam-closure
columns, so the census is *built* here, not reconstructed at preflight. Scoped-change input:
verify premises instead (verified / unverified / wrong). Before leaving Confirm, ask:
what does each plausible fix's correctness depend on that nobody has read? Read it
now, or record it as an open uncertainty in the problem model — never carry it
silently into synthesis. If no actionable, in-scope problems remain and no material
symptom or uncertainty is unresolved → STOP and report the evidenced no-change outcome
(the fix core's sufficiency gate); a refuted explanation never closes an unexplained
symptom. Output `03_INVESTIGATION.md`.

## MOVE 2 — GATE (synthesize → gate)

**2a Synthesize** (main, always — this is YOUR seeing): **consolidate findings that
share an evidenced cause; split findings that contain independently evidenced
problems** — the intake's count, boundaries, severities and suspected causes do not
describe the problem structure; every original finding keeps its disposition and its
links to the verified problems, and many-to-many is normal. Cross-territory:
shared-code radiation · contract meetings · forced ordering · feature-vs-pre-existing
splits. **Premise rows** (P-1…P-n): the product, data, compatibility and environment
facts each design problem stands on — verified or explicitly assumed — and every
locked decision cites its premises; a verified fact that flips a P-n triggers the
transmission's re-cut test and premise sweep immediately (the contract's G5 section
governs: every dependent settled as retain / replace / reopen, every displaced
obligation given a fate; never locally amend a descendant of a false premise). `04_SYNTHESIS.md`
maintains the **current** problem model: premise rows · verdicts · verified problems ·
open uncertainties, each with what would resolve it. Create its current-state section
the first time a move needs it — the artifact number is an order, not a gate.
Material results update the current state and leave a concise dated delta pointing at
the evidence and the affected decisions; the plan follows the model, never the other
way round. **Prioritize & group before slicing** (the ordering register, in
`04_SYNTHESIS.md`): rank the confirmed problems by severity × unlock structure
(fixing X makes Y easier, moot, or safer — record these edges explicitly) × fix
cost. Grouping follows the register, never the finding list's arrival order:
one-line fixes batch into a single sweep slice; deep fixes earn their own; an
enabler that de-risks three others goes FIRST regardless of its own severity; a
finding another fix will moot is dispositioned `mooted-by`, not sliced — saying
which of the finding's defect, alleged explanation, proposed remedy or proposed slice
becomes unnecessary; the obligation itself transfers to the mooting mechanism and its
acceptance observation, it never disappears with its original remedy. The slice
DAG inherits this order. **Chip routing**: a finding whose relationship is `unrelated`
on boundary evidence — none of the item's required behavior stays incorrect with it
unresolved; its origin decides nothing — becomes a complete
evidence-bearing ticket in `projects/<project>/backlog/inbox/` (collision-free filename,
recorded, no further backlog routing) — supervised invocations write directly;
**unattended executions emit chips as typed proposal items** for the trusted actuator.
**Split-or-integrate** (surfaced decision): for session batches the presumption INVERTS —
*prove* the territories belong together; genuinely disjoint → separate fix plans so a
one-line fix ships today. Autonomous modes apply the presumption and document; genuinely
ambiguous → ladder rung 4. Before the gate, ask: is there a credible unresolved
explanation or alternative approach that would change the repair? If so, what evidence
distinguishes it from the current candidate? Resolve uncertainty before the decision
that depends on it — cost decides how to investigate and whether the run can continue,
never whether the uncertainty matters; do not manufacture an alternative when the
mechanism is already established. Output `04_SYNTHESIS.md` (+ locked decisions).

**2b Gate** (judge dispatch: `vet2-gate`, blind, self-grounds, five-verdict routing):
Record in `05_APPROACH.md` the approach sketch per design problem, confirmed-issue summary and **a
one-line blast summary per approach** (surfaces it moves · consumer count from the
confirm census · the absorb / migrate-all-consumers / redesign choice it implies) + the
status of each load-bearing premise and every material unresolved obligation the judge
needs to assess the candidate. Dispatch `vet2-gate` on that artifact per the minimal handoff and save its returned
review as `05_GATE.md`; no ground docs, synthesis narrative, prior verdicts or coaching. The gate judges the approach WITH its
radius: an approach whose blast summary is missing or reads "unknown" is not
gateable — that is a confirm-phase gap, route back, never forward. Verify the existing
facts the approach relies on: an unverified load-bearing fact about today's system may
be presented to the gate as an explicitly unresolved item but cannot support clearance
— resolve it, or remove the approach's dependence on it. A guarantee the repair will
*introduce* stays `proposed` (the seam tables' own vocabulary): supported by an
evidenced owner and mechanism, explicit dependency and preservation obligations, and
the acceptance checks implementation will run — never required to exist at design
time, never labeled verified before evidence establishes it. Recorded acceptance of a
known residual risk never verifies an unknown fact or waives a required evidence
floor. (a) proceed · (b) fold minimal change · (c) STOP —
user's call · (d) fold missing elements, one re-gate max · (e) fork detector → ladder
rung 4 per mode. Gate writes `05_GATE.md`. No committed plan before the gate clears;
exploring candidate mechanisms and what each would change is how an approach becomes
gateable, and that exploration stays in `04_SYNTHESIS.md` until the gate clears.

## MOVE 3 — PLAN

One evolving `DESIGN.md` (fix-plan shape): Overview · Scope & non-goals (**scope law**: a
migration, rollout or attestation section earns its place by an evidenced obligation —
a real population, a compatibility contract — never by the intake's vocabulary, and
never appears without one; deleted on sight otherwise) ·
Decisions (register's public face — the current verified problem statements, governing
constraints, premise statuses and material unresolved obligations live here, so a fresh
judge sees the candidate's truth without its history) · Contracts (seams exact; the no-assumed-contracts
rule: uncited existing shapes are unwritable) · **Introduced cases** — for the chosen
mechanism, what the correction newly makes possible, impossible or differently
observable (a new refusal reason, exclusion, default, intermediate state, fallback
result, or a newly reachable combination of existing states) and which governing
requirement applies to each; every material one is a row: introduced case → required
behavior and its authority → producer-to-final-consumer path → owning slice → planned
acceptance observation. A final consumer is where the behavior becomes observable to
its audience; an adapter, view model or stored record a later stage reads is not
final. Group cases by required behavior, never by equal output value. When the
mechanism changes which branch a member of a closed set takes — an enum, union, error
or state taxonomy — list every member from the set's definition, not from the
reported example, with where and under what conditions it is produced and the branch
it takes; an excluded member needs an evidenced, enforced boundary, not absence from
current callers. The seam-closure census says who touches the state; this row says
what each of them owes · **Reused mechanisms** transfer only what their boundary
establishes: a helper named transaction, a cache pattern, or an inner calculation
reused from an authoritative component supplies the guarantee we need only under the
conditions that make it hold there — its inputs and their meaning, participating
resources, lifecycle, and the stages the authority performs around it (validation,
defaults, case resolution, ordering, rounding, attached assumptions, reason mapping).
Record which parts supply the needed guarantee and why those conditions are still
true in the proposed use, or adapt, limit the claim, or investigate the difference; a
claim that the plan's output "matches" an authority enumerates the stages from the
authority's entry point to that output, and a stage not obtained makes the claim
false for the inputs it handles. Both rows live under the rendered **Contracts**
heading (their owning-slice links under **Slices**); the renderer refuses a novel H2,
so neither becomes a section of its own · **Slices** — vertical, independently
shippable and testable, per the altitude contract (a choice is design-level when
different answers change the required outcome, ownership, ordering, compatibility or
feasible proof — even inside one function; express the constraint or the decision and
leave equivalent techniques to execution; "interior" never defers the
correctness-critical question): ship criterion externally observable
· maximize size subject to coherence · depth > 2 ⇒ MERGE into content verticals, never
micro-tickets · resolution ladder · tests live with slices · risk-early · blast radius
earned by search · claim labels · 🔴/🟢 tier routing per slice · dormant-enabler rule
(infrastructure with no consumer in THIS plan gets its own justified slice or is
deleted — substrates never ride along) · **Traceability matrix
(required, in the plan)**: | Finding | Territory | Origin | Truth | Relationship | Problem(s) |
Slices | Closure | — every original finding keeps its three current, evidenced covenant
answers and its
links to the problems it establishes; every verified, actionable, in-scope problem has
≥1 owning slice and every slice serves such a problem or a justified named enabler;
non-actionable, superseded, mooted and out-of-scope problems keep their disposition
without fabricated implementation work; `designer-discovered` names provenance and
passes the same disposition and scope checks as a reported finding.
Batch-split at most once. A conditional DAG is a stop, not a finding. **Headings are a
parse contract**: the renderer matches the canonical H2 names (parenthetical decoration
allowed); a novel heading is a render refusal, never a silent drop.

**The boundary law — judge every fix at its consumers, never at the change site.** A
fix that is technically correct where it is written is WRONG if it breaks what depends
on the changed surface (a reusable workflow "fixed correctly" while five calling repos
break is a broken fix). Every slice that touches a shared surface — contract, schema,
exported helper, reusable module or workflow — must carry a first-hand consumer census
IN THE PLAN: callers enumerated by reading, never by name-grep alone (structural
consumers — `toEqual` literals, mock factories, config mirrors — are invisible to
grep), and an explicit choice recorded per surface: absorb the change at the site ·
migrate every consumer in the same slice · or redesign so the boundary does not move.
"Callers unknown" is a STOP, not a residual risk. Preflight's consumer census re-run
verifies the FINAL slice list against this law.

## MOVE 4 — VERIFY

**4a Preflight** (mechanical; only a clean preflight dispatches a cycle): consumer
census re-run against the FINAL slice list · **seam-closure census closed** for every
changed shared/persisted seam (standard+; no unknown cells; an earned-empty cell cites
its search) · matrix lints — **ownership** (every row with `Relationship = owed`, its closure
`addressed` included, references a current slice, mechanism and acceptance
observation; an `inapplicable` or `superseded` row cites its exclusion or authority
evidence and any replacement obligation; every current slice serves such a row or a
justified enabler) and, separately, **readiness** (an owed row still `open` blocks;
`addressed` is the conclusion the ownership lint checks, never a reason to skip a row)
· depth
computed, edges interrogated · ship criteria provable (name the command) ·
resolution-ladder lint · no-assumed-contracts lint · scope-law scan · introduced-case
lint (every material introduced case has its row with an owning slice and an
acceptance observation; a closed-set change lists every member) · transfer lint (every
reused-mechanism claim records its conditions) · projection lint
(every constraint, preservation obligation, prerequisite or stop condition the
implementer must honor appears in a rendered section — Contracts, Slices, Required
Downstream Updates, Risk Checkpoints; nothing execution-critical lives only in
Decisions or another design-only section, which the renderer links and does not copy)
· smallest-change
check ("considered <minimal> vs <chosen>; chose larger because —") · premise rows
re-verified still true · premortem (three ways wrong, likelihood × impact, then CHECK
each). **Heavy rung adds the readiness gate** (seam tables §3): interleaving matrix
both directions for every competing pair · crash/restart modeled · codec/version/
reload for persisted shapes · every infrastructure component has a real population
and consumer · no test compensating for a missing contract — only then does the first
candidate freeze. Output `06_PREFLIGHT.md`.

**4b Cycles** — ordered by temperament: *attack when change is cheap, land when
change is expensive*. `_shared/transmission-contract.md` governs every rule below; this
section is its fix-core mounting and restates nothing the contract's gear table already
says.

*Review shape (every rung).*
- The **opening cycle of each lineage dispatches `vet4-redteam`**: blind, adversarial,
  assume the plan fails and hunt what breaks, while a re-cut still costs one fold, not a
  lineage. A G5 re-cut begins a new lineage, so its first cycle is an opening and is
  attacked again.
- **Every other cycle — G2/G3/G4 folds included — and the closing confirmation dispatch
  `plan-review-ultimate`**: the materiality-gated closer that hands the designer a path
  forward and accepts Good-as-is; the right temperament to decide a plan is DONE, the
  wrong one to open with.
- Fresh leaf per cycle (mounted-leaf); request = the selected skill + the current
  `DESIGN.md` + the allocated cycle output, nothing else. The design carries the
  requirements, decisions and attributable rulings; prior cycles, preflight, workspace
  internals and dispositions stay with you. The judge writes `07_CYCLES/C<n>.md`.
- Judges return **routable verdicts** (severity + verdict-class + named area). A finding
  with no area goes back to the reviewer, never into a fold.
- The rung governs preflight depth, the readiness gate and census rigor, never the
  lenses. A judge returning against different bytes than the captured digest is stale:
  it grants no clearance and still counts toward `substantive_cycles_total`.

*Finding-response reasoning (every finding enters: intake and every cycle, disputed or
apparently unrelated claims, raises inside clean verdicts).* Before choosing a gear,
establish the claim against the current candidate and the authoritative requirements
and record truth, relationship and design closure per the covenant, keeping
`inconclusive`, `pending` and `open` where unresolved. Every raise has its own identity
— source · cycle · local id · the finding text verbatim (no digest: nobody here can
compute one); a later review repeating an earlier
finding's text is a new raise with a new row linked to the earlier problem, never the
earlier row re-used. Then ask only what can change the next action:
1. What did this finding establish, infer and propose, and what does the evidence
   change — the explanation of the defect, the owed behavior, the relevant population,
   a relied-on contract, the mechanism, or only its expression in the plan? A proposed
   remedy is not proof.
2. What else follows — which sibling cases, earlier dispositions or decisions depend on
   the affected invariant or premise? A missed or misgrouped case reruns the discovery
   method that should have produced it; coverage the finding contradicts cannot excuse
   it.
3. Is the missing behavior already required by the current design but incompletely
   expressed, or does the evidence change what the design must do or what makes it
   feasible? That separates an incomplete slice description from a missing contract,
   and both from a false mechanism.
4. Are revisions converging, or are different examples exposing the same unresolved
   question? Evidence of that calls for a change of method or mechanism, not another
   amendment.
5. Why is the next candidate ready — what establishes the affected invariant across its
   relevant cases? Answering every returned bullet is not readiness.
Route the established effect through the gears; the gears execute the answer.

*The gears, selected by established effect, never by label or count* (the contract's
table says what each executes; here is only what this core adds):
- **Good as is** → freeze. A note that claims nothing is incorrect → **G1**, nothing.
- **Opportunity** → **G1** with a disposition (`opportunity — adopted | declined (one
  reason)`): unadopted it never blocks an otherwise ready candidate; adopted it is a
  design change, not an approval — route it by its actual impact and confirm the
  resulting candidate before freeze.
- **G2 confirm-and-fold** (diagnosis, ownership and contracts sound; a bounded omission
  understood): firsthand-verify every cite, reusing established locations and verified
  propositions rather than rediscovering them; one targeted fold, focused preflight,
  closing confirmation. A reviewer's proposed remedy is adopted only after you can
  state, in your own words, the mechanism it fixes and what it preserves.
- **G3 investigate** (an unresolved consequential proposition, an unestablished High/P1
  preservation question, credible dissent, or any closure without a correction) — **your
  own Confirm machinery re-mounted mid-cycle, never subsumed by a heavier gear in the
  same area**:
  - one fresh evidence dispatch per contested/High finding, focused on what remains
    unresolved after you read the cited evidence, the territory's ground doc attached
    when one exists, the six-verdict vocabulary (`intentional-by-design` included) plus
    `inconclusive` and any obligation the repair leaves unresolved; the investigator
    reports counterevidence that changes the diagnosis or repair whether or not you
    disputed the premise;
  - the gate on closing without a correction uses `_shared/investigator-handoff.md`
    (assignment verbatim, never a terrain mission, never your answers or an earlier
    result); a prior investigation covers a later closure only when the raise, its
    text, the disputed proposition and the candidate are unchanged — in conducted mode,
    only when the candidate is byte-identical;
  - dispose first: refuted, intentional and already-remediated may close without a fold
    when their evidence leaves the current candidate and its obligations valid — after
    the gate has returned; otherwise update the problem model and route the affected
    decisions by the evidence's actual impact — a closed finding never authorizes
    keeping work whose basis has changed;
  - for an actionable finding **reassess, never auto-fold**: a bounded correction folds ·
    a newly unresolved dependency takes a scoped re-entry · an invalidated basis takes a
    re-cut; "confirmed" never means "safe to amend now" while the preservation question
    is open;
  - an `inconclusive` result follows the covenant's closure rule: OPEN in the problem
    model with its next discriminating check named, never clearance — unless evidence
    independently shows the claim could not affect any owed obligation even if true, in
    which case it closes `inconclusive · unrelated (evidence) · inapplicable`, never
    presented as a refutation. While open, continue independent work; when none remains,
    park in a non-ready state naming the exact evidence or access gap, and never repeat
    an unavailable investigation to keep the run moving.
- **G4 scoped re-entry** (a boundary or dependency insufficiently established in
  territory X; the signal is usually needs-focused-rethink in X, or a Medium introducing
  a shared state / consumer class / persistence surface; a rethink that is only an
  incomplete expression of a decision the design already requires is a G2 fold) —
  **partition → ground → confirm re-run scoped to X** (the organ already exists; the
  transmission names when it re-engages), X's decisions re-synthesized, mini-gate only if
  direction changed. Outside X, start from the recorded premise, contract and fact links
  and reopen every evidenced direct or transitive dependent — found by the same
  seam-inward search that built the census — adding the missing link when you find one;
  preserve every conclusion whose support remains valid. Proximity alone never reopens;
  a missing citation never proves independence. Edit scope and verification scope
  differ: one changed line may require checking several consumers without changing
  them. Then ONE fold. An assumed-wrong-contract finding is a G4-class event: the
  **class sweep** re-verifies the whole contract inventory before the next cycle.
- **G5 re-cut** (evidence that invalidates a basis the mechanism or decisions rely on —
  a premise flipped, ownership or authority that does not exist, a method diagnosis that
  finds the basis invalid): the re-cut test; premise sweep with retain / replace /
  reopen and obligation transfer; upstream return to partition / ground / investigation /
  synthesis / gate as the cause demands; re-synthesize concise; new lineage basis
  recorded. Repetition alone — the same symptom, the same stage word, the same reviewer
  twice — selects a method diagnosis, never a re-cut.

*Each round.*
- **Mixed cycles**: per the transmission — grouped by shared proposition, the heaviest
  structural gear sets the work, no evidence or independence obligation subsumed, then
  exactly ONE consolidated fold when changes are required; an investigation that changes
  nothing records its disposition and moves on.
- **One changelog line** answering **what changed in our understanding or in the
  supported correctness of the plan** this round: a wrong explanation eliminated · a
  contract established · a consumer obligation closed · an invalid approach replaced.
  Prose changes, defensive additions and symptom patches that leave the shared premise
  untouched are not progress.
- **Method rerun**: when a finding disproves a coverage claim, name the discovery method
  that should have produced the missing case, rerun it across the changed boundary
  before the next review, state what it covered, and fold every case it finds. When the
  same unresolved ownership, identity, lifecycle or authority question recurs through
  different examples, or two corrective passes cannot name evidence-backed progress,
  change the investigative method before another amendment.
- **Tree-move rule**: a working-tree change under the design since GROUND → re-verify
  every cite at the next fold, changelog the move, harden `shelf_life`.
- **Escape log — written, not narrated**: each accepted cycle finding's disposition line
  carries one word for the front move that should have caught it (`partition` · `ground`
  · `investigation` · `synthesis` · `gate` · `none` for a fact that did not exist at
  GROUND). It decides nothing by itself: a recurring word prompts the question, it does
  not answer it — several findings can share a stage without sharing a cause, and one
  wrong assumption can surface under several stages. The diagnosis that counts names the
  **method** that keeps missing ("our census started from the reported files instead of
  the changed relationship, so each amendment missed another writer"), never the stage.
- **A clean confirmation cycle closes the loop.**

**The brake** (never the selector):
- **Ceiling: ten substantive cycles per lineage.** This profile deliberately carries
  ten-cycle headroom; nothing raises it during a run; lenses → fold → confirmation = one
  count; runtime retries are free.
- **`substantive_cycles_total` across all lineages**: one unit per substantive review
  returned — each opening lens, each confirmation, each re-gate; a stale return counts
  one and clears nothing. Bound = the resource policy recorded in `00_ORIENT.md` (the case
  profile's or the caller's, else the standalone default of fifteen); a G5 re-cut never
  renews it; conducted mode reports it and the playbook's caps govern; agent-maintained,
  not runtime-enforced.
- Material findings after cycle two → the recorded assessment before any third:
  recurring proposition, failed method, or genuinely new evidence with earlier
  corrections intact; never an invented common cause.
- Fuel gauge subordinate to zero open blockers; exhaustion = `NOT READY — needs decision`.
- **Three decisions, never one**: correctness decides readiness · evidence decides the
  next work · resource policy decides whether the run continues.
- **Debt is non-resettable**: `substantive_cycle_debt` + `substantive_cycles_total` +
  `lineage_basis` live in WORKSPACE.yaml (trusted state; resume never resets; only a
  recorded G5 re-cut begins a new lineage, and nothing resets the total).
- **Assessment triggers** (any → a recorded progress assessment, never a re-cut by
  itself): ten material folds · >2 new infrastructure owners post-Gate. The assessment
  answers the changelog question for the whole lineage and names what keeps repeating
  and why; **its answer selects the gear** — a targeted G3 or G4, a method change, a G5
  only when the re-cut test passes, or "continue, this is converging", which holds only
  within the applicable resource policy and never renews an exhausted budget.
- **Accretion check** (diagnosis, not guillotine): DESIGN.md > ~1,000 lines or >50%
  growth across cycles → the next fold opens with a recorded where-did-the-lines-come-from
  audit; tables and seams = `length earned`, continue; presentation residue around a
  correct mechanism = consolidate, no new lineage; compensating guards = G3/G4 toward the
  boundary; premise-dead growth = the re-cut test, then G5. Never compress seams or drop
  evidence to stay under the line.

**4c Verdict + freeze**: `APPROVAL.yaml` (aos-approval-record-v1, review-cleared,
digest-bound; flat contractual core `schema` · `design_path` · `design_digest` ·
`state` as top-level keys). Bind review to the source state actually inspected: record
the reviewed head plus a content digest of every dirty path the review saw, in
`APPROVAL.yaml` as extension fields. Before freeze, enumerate every change since that
state — modifications, additions, and relevant untracked files. Re-verify changed cited
dependencies (the fast path), then run the seam-inward search over the remaining
changed paths for effects on the plan's seams, consumer census, configuration and
governing premises — absence from the citation set is never evidence of irrelevance.
Reopen only the obligations the changes affect; an unrelated added file never restarts
the plan, and a clean review of unchanged plan bytes never approves conclusions the
repository has since invalidated. WORKSPACE.yaml state fields current at freeze — including
cycle debt and lineage basis. Terminal package: the speakable line · assumption register with flip
costs · **`Surprises → routed`** (pack / terrain / escape log / chips, or `None
observed — <reason>`). Review-cleared ≠ approved; the human's recorded acceptance
approves. Case-mounted: emit `review-ready`; the formal round owns the rest.

**4d Render**: `python3 tools/render_handoff.py <workspace>` → residue-free
`08_HANDOFF.md` (claim labels intact; matrix stays in DESIGN.md — the handoff links it).

## Degraded modes (declared, never silent)

Without dispatch, authorized evidence gathering and design reasoning may continue
inline with honest provenance. Required independent gates/reviews must run through
a supported fresh worker or the playbook/consult door. If unavailable, preserve the
candidate and report the capability blocker; do not substitute an inline review.
A failed evidence mission may be retried once as a bounded question; a review retry
sends the same minimal handoff against the same artifact. A still-running worker is not
a failed worker. No Python: hand-render per render-handoff's rules.

## Entry traps

- **Feature-shaped input** ("design X for us") → design-plan core. This core confirms
  what is broken; it does not explore solution spaces.
- **"Skip confirm, the findings are obviously right"** → never; refuted-with-evidence
  and already-remediated are the cheapest outcomes this core produces (and VCS state has
  ended runs early before: the fix may already exist in the tree).
- **A finding importing a new objective or policy** → scope tripwire: chip or escalate;
  never fold. A discovered dependency of the authorized repair is scope, not a new
  domain.
- **A finding treated as a work order** → the covenant: premise-check, scope-check,
  disposition recorded — THEN a gear. Flagged behavior may be intentional; fixes
  outside the batch are chipped or surfaced, never freelanced.
- **Escalating by cycle count** → the count is a brake. Cycle six with two minors is
  a G2 fold; cycle ONE with a premise-invalidating P1 is a G5. The established effect
  selects; the reviewer's label says where to look.
- **Re-cutting on repetition** → the same finding twice is a method diagnosis; G5 only
  when the re-cut test names the invalid basis and the corrected one.
- **Closing a reviewer's claim on your own reading** → the G3 gate: one closure
  investigation with the assignment verbatim, then your decision with the deciding
  evidence. "Pre-existing", "not worsened" and "chipped" are not closures.
- **Folding through a High "because the fix is obvious"** → G3 first: re-mount
  Confirm on that finding before it gets a fix.
- **"There is no resume verb"** — budgets are not renewable; exhausted ⇒ park
  `NOT READY — needs decision` with the open blockers named. An exhausted, unresolved
  plan is never presented as ready or "best-available."
- **Rules terminate; artifacts breed findings** — add no side artifact the moves don't
  already require.
- **Never commit.**

---
version: 0.4.0 (transitional identity; promotes to `design-fix-plan` on Ben's recorded
approval after certification re-run (fixtures/traps.md) + invoke-both regression) ·
model-stamp: fable · last_verified: 2026-10-09 (structural; certification owed) · changelog: 0.4.0 (2026-10-08, proposal
`wip_os_designs/design-fix-plan-next-0.4.0-proposal.md` round 1): gears selected by
established effect, labels orient (transmission v1.3.0) · three-axis disposition —
truth, relationship, closure (covenant v1.2.0) · G3 an obligation never subsumed, and
the gate on closing without a correction via the investigator handoff · G5 re-cut test,
retain/replace/reopen sweep, obligation transfer · repetition and accretion are
diagnoses · cumulative `substantive_cycles_total` · introduced-case and reused-mechanism
rows in Move 3 with preflight lints · origin is provenance only · method rerun ·
local premise-sweep restatement replaced by a reference · 4b and the conducted section
restructured as per-gear and per-rule bullets (2026-10-09) · earlier: transmission mounted in 4b
(verdict-selected gears; G3 = Confirm re-mounted mid-cycle; G4 = partition→ground→
confirm scoped; count demoted to brake; non-resettable debt; tripwires + accretion
check) · 0.2.1 raises this mounting's substantive-cycle and material-fold ceilings
from three to ten without changing design-plan-next · premise rows in synthesis + invalidation sweep · seam-closure census built
at confirm, closed at preflight + heavy readiness gate · dormant-enabler rule ·
intentional-by-design verdict · finding-disposition covenant bound · routable
verdicts required · 0.2.2 (2026-09-09, after the reciprocal-only-bill-debt-links run):
failed dispatch retried once before inline fallback · census starts from the seam
identifiers tree-wide, a class without sites is an open cell · coverage line required
on every ground doc, inline included · escape word written per accepted cycle finding ·
closing cycle defined by the prior verdict · 0.2.3 (2026-09-10): one
red-team per lineage (opening, and again after a G5 re-cut), plan-review-ultimate
for every other cycle on every rung; heavy-rung two-lens rule and the closing
definition removed · 0.3.0 (2026-09-11, adaptive investigation + team contribution):
control rule replaces the opening — evidence selects work, current problem model in
04_SYNTHESIS · discriminating explanation replaces mandatory 5-whys · findings
consolidate or split (many-to-many matrix with Problem(s)) · open symptoms and the
evidenced no-change exit · scope tripwire distinguishes dependencies from new
objectives · gate truth floor (today's facts verified, introduced guarantees stay
`proposed`, acceptance never waives a floor) · projection lint at preflight · G3 exits
by evidence impact + `inconclusive` · G4 reopens evidenced dependents by citation and
seam search · opportunities as G1 with disposition · assessment triggers replace
count-selected G5 · escape word prompts, never answers · freshness check at freeze ·
0.3.1 (2026-09-11, review-3 amendments): freeze binds to the inspected source state and
searches uncited changes · Inconclusive at intake and a survivable park · G3 brief
names the repair under assessment (transmission v1.2.1) · pending-evidence disposition · 0.3.2 (2026-09-11): recorded rulings reach the judge with provenance
