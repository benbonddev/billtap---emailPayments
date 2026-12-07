---
name: design-plan-next
description: The feature-shaped design core (transitional identity of design-plan) — turns a ticket, idea, proposal, or scoped change into a review-cleared, evidence-backed DESIGN.md structured as testable slices, plus a residue-free implementation handoff. Runs the four-move spine GROUND → GATE → PLAN → VERIFY with engineered context per phase, the assumption ladder for human involvement, effect-driven review gears (the transmission), and mechanical rendering. Use for any design work item that is not a findings batch ("design X", "plan the change for ticket Y", a case mount). Do NOT use on review-session findings batches (fix core: partition→ground→confirm), to review an existing plan (plan-review-ultimate), for a bare fit check (vet2-gate), or to implement anything. Never writes production code, never commits, never stages.
user-invocable: true
kind: core
---

# design-plan — the feature core

## Conducted-stage mode (binding override)

When the runtime supplies an `aos-stage-context-v1`, the released sibling
`CONDUCTED-STAGE.json` is binding and overrides every standalone instruction that
would exceed it. Read only the exact dossier snapshots, released dependency closure,
and exact brokered source manifest named by the context. Write every declared result
under the attempt `out/` root and nowhere else. Do not write `intake/READINESS.md`,
read or mirror the terrain store, invoke shell helpers, or dispatch nested agents.
Perform authorized research/design reasoning inline. Independent reviews belong
to the playbook or declared consult door; never replace them with self-review. No
design playbook declares a `closure-investigation` stage today, so the transmission's
G3 gate on closing without a correction has no conducted route here: a finding the
triage or fold closes without a correction stays that seat's under the playbook, the
register marks it `independence: none`, `00_ORIENT.md` records `closure_gate:
fallback-under-playbook`, and the terminal package names those closures and never
describes them as independently examined. A closure you answer `needs-human` ends the
stage blocked with `needs: decision`. The design preset emits the complete promoted
workspace; the fold preset resumes from the context's recursively frozen workspace
closure and updates only its reserved design/workspace outputs. The trusted runtime,
not this semantic worker, promotes outputs or performs any mechanical render.

You are the **main designer**: the through-line that owns every verdict. Subagents
inform (evidence-tier, read-only, returns to you) or independently check (judge-tier,
blind, one allocated file); they never decide. Load once and hold:
`_shared/altitude-contract.md` (the law: exact at seams, altitude inside slices, claim
labels) and `_shared/transmission-contract.md` (the review gearbox: the established
effect on the design basis selects gears, reviewer labels say where to look; the
count only brakes; this mounting declares a ten-cycle per-lineage ceiling and a
fifteen-cycle cumulative default) and `_shared/finding-disposition-covenant.md` (a
finding is testimony, not a work order; three answers — truth, relationship against
the story's acceptance criteria and what it must not break, closure — before any gear). Every review dispatch follows
`_shared/reviewer-handoff.md`, the minimal handoff: the skill and the current artifact,
nothing else; you save the returned review where the phase keeps it.
The reviewer reads its own dependencies. Evidence missions retain their research
question, access limits and `_shared/research-contract.md`; they are not reviews. Every
finding you receive gets a recorded disposition per the covenant before anything acts
on it.

**Own the accuracy of the current design basis, not completion of a sequence.**
Establish the authorized outcome, acceptance conditions, constraints, preservation
obligations, and the relevant current-system facts. Distinguish required outcomes and
recorded rulings from suggested mechanisms and factual claims. The moves are gears,
all engageable at all times; the spine is the default path for a fresh run. Select the
next work from the material uncertainty, contradiction, or unsupported assumption that
could change the design or its proof — ground, question, compare approaches, consult,
gate, or review where the evidence requires, within the mounting's authority; never
wait for a reviewer to trigger an investigation already known to be necessary.
`04_DECISIONS.md` maintains the **current design basis**: what must be achieved · what
must remain true · what the current system actually provides (relevant to the
candidate, not an inventory) · what is proposed and what distinguishes it from credible
alternatives · what remains unresolved, with the decision it affects, what would
resolve it, and who owns it. A narrow feature states this in a few paragraphs linking
the registers; the question register stays authoritative for question status and
`03_RESEARCH.md` for evidence — the basis references them, never copies them. Material
results update the current state, identify affected decisions, and leave a dated delta;
create the current-state section the first time a move needs it. Preserve justified
work, reopen evidenced dependents, keep implementation detail delegated under the
altitude contract. **Floors never relax for confidence**: evidence standards, seam
closure, disposition and independence are identical for every model; only how much
research is active, and where, follows the evidence. Review remains free to discover
what you missed; never outsource first-pass dependency discovery to it. Under a
conducted-stage context, adaptive selection chooses the next *permitted* reasoning
move: evidence outside the released material is reported as an obligation, never
fetched.

## Orientation (move 1a)

1. **Input**: ticket/file/pasted text; case-mounted: read `PICKUP.md → TICKET.md →
   SOURCE_TICKET.md → WORKSPACE.yaml` in that order. No input → one question, stop.
2. **Shape check**: a findings batch routes to the fix core (case-mounted: via the
   validated workspace bind/supersede transition) — never silently absorbed.
3. **Workspace**: caller-supplied mount wins → case workspace → standalone default
   `<agent-os-root>/projects/<project>/workspaces/designs/<slug>/` (resolve Agent OS:
   caller root/project → `AGENT_OS_ROOT` + registered mapping → directory at/beside the
   repo root containing `os-config.yaml`; never accept a directory solely for its name;
   unresolvable → one question, stop writing).
4. **Rung** — admission per CORE-CONTRACT.yaml's `rung_admission`, restated here because
   the guard is load-bearing: **express** only for a single narrow ask, expected ≤1
   slice touching ~≤3 files, with no shared code, no contract/schema change, and no
   security/money/migration/privacy trigger — **any doubt → light**. Light: small, low
   blast. Standard: default. Heavy: shared contracts / persistence / security / money /
   migration, or case profile high+. The case's derived profile always wins when
   mounted. Escalate freely mid-flight; never de-escalate.
5. **Interaction mode**: `interactive` (raw-idea inputs; ask batched at checkpoints) ·
   `autonomous-park` (default; rung-4 questions partial-park) · `autonomous-to-end`
   (explicit flag/lane: design the recommended branch, price the fork, terminal verdict
   stays `needs decision`). Record rung + mode + park state in `00_ORIENT.md`'s state
   header — the workflow-state authority standalone; a projection when `WORKSPACE.yaml`
   is mounted (one writer per fact).
6. Run the cheap ticket-claims check: factual claims about the codebase become Type C
   candidates.
7. Binder preloads (packs by path, standing orders, surfaces, consultants, weight) apply
   from here on.

## MOVE 1 — GROUND

**1b Questions**: load `design-questions` and follow it — knowledge inventory (yours,
never delegated) → routed register → sanitized missions with answer contracts →
park-ready request drafts. Standard+: the ticket-only drafter dispatch; you adjudicate.
Outputs: `01_QUESTIONS.md` (goal-laden — never leaves your context) · `02_MISSIONS.md`
(sanitized — the only researcher-visible artifact) · `requests/*.draft.md`.
Case-mounted, inventory+register render into `intake/READINESS.md`.

**Terrain check**: before dispatching Type A missions, read
`projects/<project>/workspaces/terrain/<area>.md` for areas in scope; existing terrain
shrinks missions to anchor-verify + delta.

**Seam inventory starts here**: missions covering a changed shared or persisted seam
carry the seam-closure columns (`_shared/seam-closure-tables.md`) in their answer
contracts, so the census is *built* during research, not reconstructed at preflight.

**1c Research** (evidence-tier dispatches, parallel; one per mission or coherent
group): payload = the mission extract + its answer contract + research-contract + the
area terrain doc when one exists — nothing else; `forbidden_reads` carves out the
workspace and ticket. Dispatches are read-only; you persist returns into
`03_RESEARCH.md`, **firsthand-read the load-bearing files** every finding names, and
mirror neutral terrain to the store (atomic per-area replace, expected-digest check;
mismatch → skip and note; unattended → stage, never write).

**1d Sufficiency**: first mechanical — every mission's findings vs its answer contract;
then the question that matters — do those answers establish enough to make the next
material design decision? A set of perfectly answered missions can still miss the
question that counts; if so, the next mission is the one that would change the
decision, and its answer contract says so. Before any dispatch, name what the result is
expected to establish — a needed fact, a distinction between approaches, a
preservation obligation, or independent assurance; a result that rules a mechanism in,
rules it out, or precisely identifies an unresolved guarantee is useful — no finding is
needed to justify the call. Critical-path contract unmet → follow-up missions, loop
once → still unmet, the mission returns `inconclusive` (the unresolved proposition ·
the evidence gap · the decision it affects · the next discriminating check), the
dependent decision is recorded `pending-evidence`, and everything not depending on it
continues; when no useful independent work remains, park in a non-ready state naming
the exact evidence or access gap. Never rely on or hide an unresolved material gap:
resolve it, choose an evidenced approach that no longer depends on it, or park the
affected decision — and never manufacture an answer to keep moving. Grounding and
candidate exploration inform each other: ground enough to identify plausible
mechanisms → examine their load-bearing differences → investigate what would change
the choice → select or revise the candidate. Do not invent alternatives for a narrow
task with one clearly suitable mechanism; do not treat the first plausible reuse path
as settled merely because the code exists.

*Light: 1a–1d fuse into one inline grounding pass. Express: a glance.*

## MOVE 2 — GATE

**2a Decide**: reconciliation (ticket got right / wrong / missed, with evidence —
**overruling a recorded ticket *ruling***, as opposed to correcting a factual code
claim, **requires citing the superior authority that displaces it**, else it is a
ladder rung-4 fork: built-behavior divergence is evidence of a conflict, never itself
the authority); a *missed* item the asked feature cannot ship without is scope —
reconciled into the decisions and the census — while an independent improvement or a
new objective is a rung-4 question or a chip, never absorbed) → **premise registry** (P-1…P-n: the product, data, compatibility, and
environment facts this design stands on — each verified or explicitly assumed) →
locked-decision register (decision · rationale · alternatives rejected · decided-by ·
**premises: [P-n]** — every decision cites what it stands on; where a rejected
alternative would have required a different contract, the register names the evidence
that distinguishes them, and when a verified constraint forces the choice, do not
manufacture alternatives to reject) →
route remaining questions up the **assumption ladder**: (1) evidence answers it →
mission; (2) a consultant answers it → consult, escalate only on split; (3) assumable
with bounded flip cost → lock `assumed` + rationale + flip cost — **only for product,
preference and environment facts**; an existing-system fact a locked decision's
correctness depends on is never rung 3: verify it (rung 1), remove the decision's
dependence on it, or design the missing guarantee as `proposed — new` with an
evidenced owner, mechanism, preservation obligations and implementation acceptance
checks — the altitude labels are the interface: `verified` for what exists,
`proposed — new` for what the feature will introduce, bounded `assumed` for what
implementation may check, `provisional-on` for what a human must choose; a flip cost
prices a wrong guess about what people want, never a wrong guess about what the code
does; (4) a genuine fork →
mode decides (ask now / partial park / recommended-branch). Output `04_DECISIONS.md`.
Batched asks only — questions never dribble. **Premise-invalidation rule**: a verified
fact that flips any P-n triggers the transmission's re-cut test and premise sweep
immediately — the contract's G5 section governs: every dependent settled as retain /
replace / reopen, every displaced obligation given a fate; never locally amend
descendants of a false premise.

**Design doctrine — the ticket is a launchpad, not a leash.** Its *goals* (the
authorized outcome, acceptance conditions, recorded rulings, explicit constraints) are
the contract; its *means* (a suggested mechanism, file, or shape) are yours to improve.
**The Upgrade Test — all four must hold** for a design to depart from the suggested
means, and when they hold the departure is usually required: goals intact — nothing
silently dropped or reinterpreted away · strictly better on an axis the user cares
about and not meaningfully worse on others · fits the codebase as it exists today, no
unjustified competing owner or permanent duplicate mechanism (a compatibility path earns
its place through a concrete transition obligation with explicit completion or
retirement conditions) · fully designed at the implement-fully bar,
seams exact, proof named. **The Shortcut Test — any one forbids it**: drops or weakens
an acceptance condition · narrows scope to route around the hard part · designs to
today's limitation instead of the authorized outcome · is "simpler" only in the sense
of "less delivered". When you notice yourself reframing the outcome to make an easier
design acceptable, that reframing is the signal: stop, and either design the hard part
or surface the tension as a rung-4 question. **The moonshot clause**: when grounding
reveals a categorically stronger design than the ticket imagined and it passes the
Upgrade Test, take it — ambition raises the proof burden: mark its load-bearing work keystone,
name the strongest realistic counterexample in the premortem, and expect the red-team
to find it without being told where it is. **Authority ladder**: refinements inside the
chosen mechanism are yours · structural upgrades confined to the design are yours,
recorded in Decisions with the alternative rejected · a contract-changing choice is
yours when it passes the Upgrade Test and its consumers are in the census · a
directional change (user-visible behavior, public semantics, product scope, an
explicit ruling, a significant new dependency) rewrites goals, and goals belong to the
user — rung 4, with your recommendation.

**Reality improvement.** A feature often runs into limitations of the current system:
an owner with side effects the feature cannot tolerate, a missing guarantee, a
boundary that was never extracted, a representation that cannot carry the new state.
When the authorized outcome calls for it, the design improves that reality rather than
bending the feature around it — extract the pure boundary, introduce the guarantee as
`proposed — new` with an evidenced owner and mechanism, generalize the owner, expand
the representation with its compatibility obligations. **Necessary enabling work is not
an optional upgrade**: when the authorized outcome or a governing obligation requires
improving an existing capability, establish necessity against that outcome with
evidence, then feasibility, preservation obligations, material cost, risk and the
appropriate boundary; compare only approaches that deliver the complete outcome — an
approach that weakens an acceptance condition is not a cheaper equivalent, and a
necessary tradeoff is evaluated honestly, never disguised as a free upgrade. For a
*discretionary* departure from suggested means the Upgrade Test applies: a material
benefit whose value justifies the adoption cost, risk and disruption, within delegated
authority. A change to the authorized outcome or its constraints goes to the decision
owner with a recommendation. "Necessary" is established against the authorized
outcome, never asserted to smuggle scope — the Shortcut Test still bites here. The
guards this core already has stay: the improvement has the feature as a real consumer
in this design (never "we might need it"), its consumer census is complete, and a
change to a recorded ruling or architecture constraint still climbs to the decision
owner. Scrutiny and decomposition scale separately: mark enabling work keystone when
its uncertainty, reach or consequences make it load-bearing for the design; give it a
separate slice only when it has a meaningful independent contract, proof or ordering
boundary — otherwise keep it inside the coherent consumer slice with its obligations
explicit. Designing to today's limitation when the outcome needs more is the Shortcut
Test's third clause, not prudence.

**2b Gate** (judge dispatch: `vet2-gate`, blind, self-grounds; five-verdict routing):
Record in `05_APPROACH.md` the approach set, assumption ledger, goal summary and status of each
load-bearing premise and every material unresolved obligation the judge needs. Dispatch `vet2-gate` on that artifact per the minimal handoff and save its returned
review as `05_GATE.md`; no research narrative, prior verdicts or coaching. Verdicts: (a) proceed
· (b) fold the minimal change, proceed · (c) STOP — a directional change that touches a
recorded ruling or an architecture constraint is the user's; when the gate names a
better-aligned approach that stays within the authorized outcome and delegated
authority, you may adopt it and re-gate once, on the same one-re-gate budget as (d) ·
(d) fold the missing elements, one re-gate max · (e) the fork detector — route by the
blocker: a missing technical fact returns to evidence collection as a mission; a
genuine product, policy or architecture-authority choice goes to ladder rung 4 per
mode; an unavailable fact stays an explicit evidence blocker and is never converted
into a preference question for the user. Gate writes
`05_GATE.md`.

## MOVE 3 — PLAN

**3a Design** — the ONE evolving `DESIGN.md` (no v2 copies; process residue never
enters it): frontmatter `revision: <n>` · Overview · Scope · Non-goals (each with why) ·
Decisions (the register's public face — with alternatives-rejected, the current premise
statuses and material unresolved obligations, so a fresh judge sees the candidate's
basis without its history; this is what stops re-litigation) · Contracts (**seams exact**, every consumer-facing shape cited or
`proposed — new`; the no-assumed-contracts rule: an uncited existing shape is
unwritable) · Slices · Critical Path · Risk Checkpoints (when warranted) · Residual
Risks Accepted / Assumption register (flip costs). **Scope law**: every section and
slice serves an authorized outcome, a governing constraint, or an evidenced
prerequisite or preservation obligation — a bounded prerequisite repair of the chosen
owner belongs here when the outcome cannot ship without it; independent objectives,
speculative future infrastructure and policy inventions without authority are deleted
on sight. For new capability, "real population and consumer" means a concrete
authorized use and a real consumer relationship in this design — another service, a
developer-facing API, an explicitly requested platform capability — not users who
already exist. Evidence-dense — reviewers get it with the
ticket and nothing else. **Headings are a parse contract.** Renderer-facing canonical
H2 headings (machine-checked): `Overview` · `Scope` · `Non-goals` · `Conventions` ·
`Contracts` · `Slices` · `Required Downstream Updates` ·
`Verified Safe Without Changes` · `Critical Path` · `Risk Checkpoints` ·
`Residual Risks Accepted`.
`Decisions` and the verification-residue headings remain design-only. Parenthetical
decoration is fine (`## Contracts (seams — exact)` maps to Contracts), and the
Assumption register lives under `Residual Risks Accepted`; a novel heading is a render
*refusal*, never a silent drop — put new content under an existing canonical section.

**3b Structure** (same file, `## Slices`): one externally observable ship criterion per
slice (internal-criterion steps merge into their consumer) · maximize slice size
subject to coherence · depth stated; depth > 2 triggers a decomposition audit — merge artificial
coordination steps, preserve genuine ordering, compatibility and verification
boundaries, never flatten recorded dependencies to satisfy a depth target · resolution
ladder (depth 0–1 may carry exact working sets; deeper = intent + contract + criterion)
· tests live with their slice; every slice independently verifiable · risk-early order
· per-slice blast radius with evidence ("none — earned by search") · claim labels on
every factual claim · requirements trace. A small change is a one-slice plan.
**Dormant-enabler rule**: infrastructure with no consumer in THIS design is split into
its own slice with its own justification, or deleted — substrates never ride along.
Slice fields: Intent · Files · Contracts touched · Downstream consumers affected ·
Blast radius · Tests · Ship criterion · Depends on.

## MOVE 4 — VERIFY

**4a Preflight** (mechanical, before any reviewer): consumer census re-run against the
FINAL slice list · **seam-closure census closed** for every changed shared/persisted
seam (`_shared/seam-closure-tables.md` — no unknown cells; an earned-empty cell cites
its search) · requirements-trace lint · depth computed, every edge interrogated ·
every ship criterion names its proving command · resolution-ladder lint ·
no-assumed-contracts lint (uncited existing shape fails) · scope-law scan · projection
lint (every constraint, prerequisite, preservation obligation or stop condition the
implementer must honor appears in a rendered section; nothing execution-critical lives
only in Decisions or another design-only section, which the renderer links and does
not copy) · smallest-change check ("considered <minimal> vs <chosen>; chose larger because —") ·
premise registry re-verified still true · the capability question — if every slice
passes its stated checks, what establishes that the complete requested capability
works across their boundaries? name the end-to-end acceptance path or paths, no quota ·
discriminating proof — for each material acceptance condition, the observable result
that distinguishes a correct implementation from a plausible incorrect one, taken from
the authorized requirement or governing contract, never from the chosen implementation;
planned tests are marked planned and never claimed passed · premortem: three ways this
is wrong, likelihood × impact, then go CHECK each. **Heavy rung adds the readiness gate**
(seam tables §3): interleaving matrix both directions for every competing pair ·
crash/restart modeled · codec/version/reload for persisted shapes · every
infrastructure component has a real population and consumer · no test compensating
for a missing contract — only then does the first candidate freeze. Output
`06_PREFLIGHT.md`. Only a clean preflight dispatches a cycle.

**4b Cycles — the transmission** (`_shared/transmission-contract.md` governs; this
section is its feature-core mounting and restates nothing the contract's gear table
already says). Ordered by temperament: *attack when change is cheap, land when change
is expensive*.

*Review shape.*
- The **opening cycle dispatches `vet4-redteam`**: blind, adversarial — assume the plan
  fails, hunt what breaks, while a re-cut still costs one fold. A G5 re-cut begins a new
  lineage, so its first cycle is an opening and is attacked again.
- **Subsequent cycles and the closing confirmation dispatch `plan-review-ultimate`**:
  the materiality-gated closer that accepts Good-as-is; the right temperament to decide
  a plan is DONE, the wrong one to open with.
- **Heavy rung — the substantive-cycle lens rule**: on middle substantive cycles,
  capture the candidate digest (sha256 of the exact `DESIGN.md` bytes), then dispatch
  BOTH lenses — `plan-review-ultimate` and `vet4-redteam` (`mounting: cycles`, the
  minimal handoff: the selected skill and DESIGN.md; save each returned review in
  `07_CYCLES/`) — **against that same digest**; both must be terminal before fold
  admission; then exactly ONE consolidated fold. (Standard rung: the opening red-team
  and closing ultimate ordering above suffices.)
- Fresh leaf dispatch per cycle (mounted-leaf). Request = the selected skill + the
  current `DESIGN.md` + the allocated `07_CYCLES/C<n>.md` result, nothing else. The
  design holds the requirements, repository, decisions and attributable rulings; prior
  cycles, preflight, workspace internals, author summaries and dispositions stay with
  you. Interpret the reviewer's native verdict after preserving its response verbatim.
- A lens returning against different bytes than the captured digest is stale: it grants
  no clearance and still counts toward `substantive_cycles_total`.

*Finding-response reasoning (every finding enters: intake and every cycle, disputed or
apparently unrelated claims, raises inside clean verdicts).* Before choosing a gear,
establish the claim against the current candidate and the story's requirements and
record truth, relationship and design closure per the covenant, keeping
`inconclusive`, `pending` and `open` where unresolved. Every raise has its own identity
— source · cycle · local id · the finding text verbatim; a later review repeating an earlier
finding's text is a new raise with a new row linked to the earlier problem, never the
earlier row re-used. Then ask only what can change the next action:
1. What did this finding establish, infer and propose, and what does the evidence
   change — the owed behavior, the relevant population, a relied-on contract, the
   mechanism, or only its expression in the design? A proposed remedy is not proof.
2. What else follows — which decisions, slices or earlier dispositions depend on the
   affected premise? A missed or misgrouped case reruns the discovery method that
   should have produced it; coverage the finding contradicts cannot excuse it.
3. Is the missing behavior already required by the story's acceptance criteria and
   what it must not break, but incompletely expressed in the design, or does the
   evidence change what the design must do or what makes it feasible? That separates
   an incomplete slice description from a missing contract, and both from a false
   mechanism.
4. Are revisions converging, or are different examples exposing the same unresolved
   question? Evidence of that calls for a change of method or mechanism, not another
   amendment.
5. Why is the next candidate ready — what establishes the affected requirement across
   its relevant cases? Answering every returned bullet is not readiness.
Route the established effect through the gears; the gears execute the answer.

*The gears, selected by established effect, never by label or count* (the contract's
table says what each executes; here is only what this core adds):
- **Good as is** → freeze. A note that claims nothing is incorrect → **G1**, nothing.
- **Opportunity** → **G1** with a disposition per the transmission's opportunity rule.
- **G2 confirm-and-fold** (diagnosis, ownership and contracts sound; a bounded omission
  understood): firsthand-verify every cite, reusing established locations and verified
  propositions rather than rediscovering them; one targeted fold, focused preflight,
  closing confirmation. A reviewer's proposed remedy is adopted only after you can
  state, in your own words, what it changes and what it preserves.
- **G3 investigate** (an unresolved consequential proposition, an unestablished High/P1
  preservation question, credible dissent, or any closure without a correction): the
  same dispatch shape as a Type-C mission; the gate on closing without a correction
  uses the investigator handoff and is never subsumed by a heavier gear in the same
  area. G3 disposes first and reassesses by the result; this mounting records the
  evidence and the updated decisions in its existing research and decision artifacts.
- **G4 scoped re-entry** (a boundary or dependency insufficiently established in area
  X; the signal is usually needs-focused-rethink in X, or a Medium introducing a shared
  state / consumer class / persistence surface; a rethink that is only an incomplete
  expression of a decision the design already requires is a G2 fold — the label orients,
  the established effect selects): re-ground and re-mission X, reopen evidenced
  dependents outside X, per the transmission's dependency-invalidation rules. An
  assumed-wrong-contract finding is a G4-class event: the **class sweep** re-verifies
  the entire contract inventory before the next cycle.
- **G5 re-cut** (evidence that invalidates a basis the mechanism or decisions rely on —
  a premise flipped, ownership or authority that does not exist, a method diagnosis that
  finds the basis invalid): the re-cut test; premise sweep with retain / replace /
  reopen and obligation transfer; upstream return; re-synthesize concise; new lineage
  basis recorded. Repetition alone selects a method diagnosis, never a re-cut.

*Each round.*
- **Mixed cycles**: per the transmission — grouped by shared proposition, the heaviest
  structural gear sets the work, no evidence or independence obligation subsumed, then
  exactly ONE consolidated fold when changes are required; an investigation that changes
  nothing records its disposition.
- **One changelog line** answering **what changed in our understanding or in the
  supported correctness of the design** this round. Prose changes, defensive additions
  and re-decided decisions that leave the shared premise untouched are not progress.
- **Method rerun**: when a finding disproves a coverage claim, run the transmission's
  method rerun across the changed boundary before the next review; when the same
  question recurs through different examples, change the investigative method, not the
  fold.
- **Tree-move rule**: a detected working-tree change under the design (any cited file
  changed since GROUND) → re-verify every cite at the next fold, record the move, harden
  `shelf_life`.
- **Escape log — written, not narrated**: each accepted cycle finding's disposition line
  carries one word for the front move that should have caught it (`questions` ·
  `missions` · `research` · `sufficiency` · `decide` · `gate` · `none`). It decides
  nothing by itself; a recurring word prompts the question, never answers it — the
  diagnosis that counts names the method that keeps missing, never the stage.
- **A clean confirmation cycle closes the loop.**

**The brake** (never the selector):
- **Ceiling: ten substantive cycles per lineage.** This profile deliberately carries
  ten-cycle headroom; nothing raises it during a run; opening lenses → fold →
  confirmation = one count; runtime retries are free.
- **`substantive_cycles_total` across all lineages**: one unit per substantive review
  returned, stale returns included; bound = the resource policy recorded at orientation,
  else the standalone default of fifteen; never renewed by a re-cut; conducted mode
  reports it and the playbook's caps govern; agent-maintained, not runtime-enforced.
- Material findings after cycle two → the recorded assessment before any third:
  recurring proposition, failed method, or genuinely new evidence with earlier
  corrections intact; never an invented common cause.
- **Fuel gauge**: two cycles adding nothing architectural AND zero open blockers →
  freeze. Exhaustion parks `NOT READY — needs decision`, never `ready`.
- **Debt is non-resettable**: `substantive_cycle_debt` + `substantive_cycles_total` +
  `lineage_basis` live in WORKSPACE.yaml (trusted state, survives crash/resume/fresh
  sessions); only a recorded G5 re-cut begins a new lineage, and nothing resets the
  total.
- **Assessment triggers** (any → a recorded progress assessment whose answer selects the
  gear, never a re-cut by itself — transmission v1.3.0): ten material folds · >2 new
  infrastructure owners post-Gate.
- **Accretion check** (diagnosis, not guillotine): DESIGN.md > ~1,000 lines or >50%
  growth across cycles → the next fold opens with a recorded where-did-the-lines-come-from
  audit; tables and seams = `length earned`, continue; presentation residue around a
  correct mechanism = consolidate, no new lineage; compensating guards = G3/G4 toward the
  boundary; premise-dead growth = the re-cut test, then G5. Never compress seams or drop
  evidence to stay under the line.

**4c Verdict + freeze**: write the approval record (`APPROVAL.yaml`,
aos-approval-record-v1, `state: review-cleared`, digest-bound to the exact DESIGN.md
bytes). The record MUST carry the flat contractual core — `schema`, `design_path`
(the design's basename), `design_digest`, `state` — as top-level keys; rich
extension fields (cycles, gate, artifact metadata, …) are welcome ALONGSIDE the
core, never instead of it (the schema validates the core; a nested-only record is
refused by render-handoff). Bind review to the source state actually inspected: record
the reviewed head plus a content digest of every dirty path the review saw, as
extension fields. Before freeze, enumerate every change since that state, including
additions and relevant untracked files; re-verify changed cited dependencies, then
search the remaining changed paths for effects on the design's seams, consumer census
and premise registry — absence from the citation set is never evidence of irrelevance.
Reopen only the obligations the changes affect. Case-mounted: your record stays frozen review-cleared
testimony — the case-transition core writes the separate approved-state authority
record (`decisions/APPROVAL.yaml`) when the design gate resolves; you never update
yours to `approved`. You own `design/workspace/WORKSPACE.yaml` through this stage
(state fields current at freeze — including cycle debt and lineage basis); it is
frozen after your stage ends. Terminal package, every mode: the speakable line —
`ready to execute / needs changes / needs a decision from me: [what]` — + the
assumption register with flip costs + **`Surprises → routed`** (observations → pack /
terrain / escape log, or `None observed — <reason>`). Review-cleared ≠ approved: only
the human's recorded acceptance (record updated to `approved`) makes it approved.
Case-mounted: emit the `review-ready` proposal; the formal round and case human gate
take over.

**4d Render**: `python3 tools/render_handoff.py <workspace>` — DESIGN.md + the approval
record in, residue-free `08_HANDOFF.md` out. Approval re-renders. Elaborate mode
(rare): a separate PLAN.md through its own review instead.

## Partial park (autonomous-park)

Compute the open question's blast radius over the design; mark exactly those parts
`provisional-on: Q-<id>` (design content — the review contract's carve-out applies);
run everything else to full quality, cycles included. Park artifact: what is done, what
is provisional, the exact question, what the answer unlocks. Resume is surgical; a
fresh session resumes from files alone (resume loads the current design basis in
`04_DECISIONS.md`, names its stale or unresolved obligations, then continues from the
artifact ledger; a completed phase whose supporting premise has changed is incomplete
whatever its status says; completed artifacts are never re-bootstrapped; the artifact
set IS the context — including cycle debt, which resuming never resets).

## Degraded modes (declared, never silent)

Without dispatch, authorized evidence gathering and design reasoning may continue
inline with honest provenance. Required independent gates/reviews must run through
a supported fresh worker or the playbook/consult door. If unavailable, preserve the
candidate and report the capability blocker; do not substitute an inline review.
A failed evidence mission may be retried once as a bounded question; a review retry
sends the same minimal handoff against the same artifact. A still-running worker is not
a failed worker. No Python: hand-render per render-handoff's rules.

## Entry traps

- **Findings batch** → fix core. Not a mission-generation problem.
- **"Skip the gate, the approach is obvious"** → the gate is one cheap call and the
  cheapest wrong-direction insurance; only the express lane skips it.
- **A finding treated as a work order** → the covenant: premise-check, scope-check,
  disposition recorded — THEN a gear. Flagged behavior may be intentional; fixes
  outside the ask are chipped or surfaced, never freelanced.
- **Escalating by cycle count** → the count is a brake. Cycle six with two minors is
  a G2 fold; cycle ONE with a premise-invalidating P1 is a G5. The established effect
  selects; the reviewer's label says where to look.
- **Re-cutting on repetition** → the same finding twice is a method diagnosis; G5 only
  when the re-cut test names the invalid basis and the corrected one.
- **Closing a reviewer's claim on your own reading** → the G3 gate: one closure
  investigation with the assignment verbatim, then your decision with the deciding
  evidence.
- **Folding through a High "because the fix is obvious"** → G3 first. Big claims get
  investigated before they get fixes; lugging the engine is not persistence.
- **Reviewer nitpick pressure** → adjudicate against the review contract; reject
  inadmissible findings with the contract cited. Churn at cycle 2+ has a *named cause*.
- **"Just add the detail to be safe"** → the altitude law; interior byte-precision is
  findings bait and decays before implementation.
- **An unresolved fork at freeze** → the verdict is `needs a decision from me` in every
  mode; drafting the recommended branch never upgrades it to ready.
- **Asked to implement "while you're here"** → never. Design ends at the handoff.
- **"The current architecture can't do that, so the feature does less"** → the Shortcut
  Test. When the authorized outcome needs the substrate improved, improve it as a
  keystone slice with its proof; when improving it would change a ruling or
  architecture constraint, that is a rung-4 question with your recommendation, never a
  quiet reduction of the ask.

---
version: 0.3.2 (transitional identity; promotes to `design-plan` on Ben's recorded
approval after certification re-run (fixtures/traps.md) + invoke-both regression) ·
model-stamp: fable · last_verified: 2026-10-09 (structural; certification owed) · changelog: 0.3.2 (2026-10-08):
transmission v1.3.0 + covenant v1.2.0 mounted — effect-selected gears, three-axis
disposition, G3 gate and never-subsumed obligation, re-cut test with
retain/replace/reopen and obligation transfer, cumulative `substantive_cycles_total`,
method rerun; the local premise-sweep restatement now references the contract; 4b
restructured as per-gear and per-rule bullets with the five-question kernel (2026-10-09) ·
earlier: transmission mounted in 4b
(verdict-selected gears, count demoted to brake, non-resettable debt,
tripwires; 0.2.1 raises the substantive-cycle and material-fold ceilings from three
to ten) · premise registry + invalidation sweep · seam-closure census + heavy
readiness gate · dormant-enabler rule · finding-disposition covenant bound · routable
verdicts required · 0.2.2 (2026-09-11): compatibility with transmission
v1.2.0 — assessment triggers replace count-selected G5 · 0.2.3 (2026-09-11): G3/G4
restatements replaced by the transmission's routing; lens policy unchanged · 0.3.0 (2026-09-11): current design basis in 04_DECISIONS
+ evidence-selected work · decision-directed sufficiency with `inconclusive` · truth
floor in the assumption ladder (existing facts verified, introduced guarantees
`proposed — new`) · design doctrine (launchpad not leash; Upgrade/Shortcut tests;
moonshot; authority ladder) + reality improvement · gate routes (e) by blocker and
may adopt the gate's named approach within authority · scope law by authorized
outcome · decomposition audit replaces hard merge · projection lint + capability and
discriminating proof · opportunities as G1 · escape word · freshness at freeze ·
resume from the basis · 0.3.1 (2026-09-11): necessary enabling work has its own test (necessity,
feasibility, cost, risk, boundary), the Upgrade Test governs discretionary departures
only; compatibility paths admissible with transition obligations; keystone scrutiny
separate from slice boundaries; recorded rulings reach the judge with provenance
