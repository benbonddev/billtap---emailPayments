---
name: design-fix-plan-next-fa
description: The findings-shaped design core, fa variant (experimental sibling of design-fix-plan-next, selected explicitly) — turns review-session findings (1 to many, across one or many modules), a confirmed bug, or a scoped change into a review-cleared, slice-structured remediation plan plus an implementation handoff that carries every reported issue, the problem each slice fixes and how its fix is proven. Same spine, matrix, chip routing, terrain store and review gears as design-fix-plan-next; fa starts investigation from the behavior the repair must guarantee, examines every amendment as a change to the repair, and has its closing reviewers read the handoff as the developer will get it. Use when "design fix plan fa" or the fa variant is named and findings or defects need a vetted fix plan before any code is written. Do NOT use for feature/idea/proposal work (design-plan core), to review a plan (plan-review-ultimate), or to implement anything. Never writes production code, never commits, never stages
user-invocable: true
kind: core
---

# design-fix-plan (fa) — the fix core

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
  look is the human's to decide**: end the stage blocked with `needs: decision` naming it and both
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
- The 2b gate is the playbook's gate stage when it declares one and the stage contract
  gives the `default` preset a boundary after `05_APPROACH.md`; until then `plan_gate:
  stage` is unavailable, because `default` must emit `DESIGN.md`. Otherwise the
  `default` preset still writes `05_APPROACH.md` in full and runs its gateability
  checks, and goes on to `DESIGN.md` only under a recorded ruling that names this
  fallback: it writes no `05_GATE.md`, and the state header records `plan_gate:
  fallback-under-ruling`. Without that ruling, end the stage blocked with `needs:
  decision` before writing a candidate.
- Do not mirror the terrain store, invoke shell helpers, or read the case's history
  beyond the inputs named; every digest you record comes from the broker's manifest.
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
- fa adds no output, no `WORKSPACE.yaml` key and no register or bare-list content to this
  mode. The amendment footprint (4b, question 6) is authored work here: write it in
  `CHANGELOG.md` beside the round's line, never in the register row, the bare list or
  `DESIGN.md`. In the `fold` presets the current outcome inventory is one table in
  `CHANGELOG.md`, headed as current state and replaced in place each round — the frozen `03_INVESTIGATION.md` rows
  plus every row a fold has added since — while the footprint records only the round's
  change; when the stage reserves `03_INVESTIGATION.md`, update its table there instead.
- A playbook mounting fa must provide the rendered review copy as the only plan input
  for closing review. The trusted runtime prepares that copy under the playbook's
  contract; the design worker does not invoke the renderer in conducted mode.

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
say where to look; the count only brakes; this mounting declares an eighteen-cycle
per-lineage ceiling and a thirty-six-unit cumulative default) and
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
outcome inventory (1d) and the seam-closure tables (`_shared/seam-closure-tables.md`)
are how the floor becomes checkable: the inventory says which operations and resource
holders the guarantee must account for, the tables record that each one was.

**Investigation starts from the behavior the repair must guarantee** — read from the
assignment and its governing contracts, never from a finding's suspected cause or
proposed remedy, nor from a candidate patch. It establishes where and why that behavior
fails today. Then, for the candidate repair, it examines three things: what the repair
relies on, what depends on what it changes, and what it newly makes possible. Those
three are examined again whenever the repair changes: an amendment after review is a
change to the repair, and it gets the questions the original repair got.

## Orientation (move 1a)

1. **Input**: a findings batch (the common case: a review session over 1–40 touched
   files), a single confirmed bug, or a scoped change; pasted, file, or case-mounted
   (`PICKUP.md → TICKET.md → SOURCE_TICKET.md → WORKSPACE.yaml`). Feature-shaped input
   routes to the design-plan core (case-mounted: validated bind/supersede transition).
   Keep the original wording of the user's request and scope constraints, including
   instructions outside the findings. Preserve each intake finding verbatim under its id
   and each attributable ruling (excerpt · who · when · where).
   A plan review returned against this core's own frozen handoff is a
   further input with its own path: *Re-entry from an external plan review*, below.
2. **Workspace**: caller mount wins → case workspace → standalone
   `<agent-os-root>/projects/<project>/workspaces/designs/<slug>_fix/` (resolve Agent OS
   per the standard ladder; unresolvable → one question, stop writing). Never fall back
   to the source tree.
3. **Rung**: express — a purely "add a test" ask skips the pipeline entirely · light —
   single obvious territory, low blast · standard — default · heavy — shared contracts /
   persistence / security / money / ordering / prod-adjacent. Case profile wins when
   mounted; escalate freely, never de-escalate.
   A mechanism trigger (1d) that reaches a shared contract, persistence, ordering or
   competing operations is this rung's heavy condition met by the repair instead of by
   the intake: escalate then.
4. **Mode**: interactive / autonomous-park (default) / autonomous-to-end — same
   semantics as the feature core. State header in `00_ORIENT.md` (authority standalone;
   projection when `WORKSPACE.yaml` is mounted). The header also records
   `closure_gate: stage | fallback-under-ruling`: a missing `closure-investigation`
   stage is a capability fact, the recorded ruling that lets the run continue without
   it is an authority fact, and the terminal package reports which closures each
   applied to; never describe such closures as independently examined. It records
   `plan_gate: dispatch | stage | fallback-under-ruling` the same way for the 2b gate
   (conducted mode says when the fallback applies); never describe an approach under the
   fallback as gated. `closure_gate`, `plan_gate` and `review_target` stay in
   `00_ORIENT.md`'s header and are never projected into `WORKSPACE.yaml`. On resume,
   load the current problem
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
6. **Required behavior first**: before partition, write in `00_ORIENT.md` a first
   statement of the item under repair and the behavior it must guarantee, established
   the way the tripwire says — from the complete assignment and the governing contracts.
   Findings are then testimony about where that behavior fails. Confirm completes the
   statement's authority, and it is revised with the problem model, never left as first
   written. Behavior the assignment owes *on the paths where the reported behavior
   fails*, that no finding names, enters as a `designer-discovered` problem under the
   same scope checks. Behavior on a path outside the invariant's causal boundary (1d,
   failure class) is outside the item: relationship `unrelated` on that boundary
   evidence, chipped. A broader principle that also governs unrelated behavior never
   enlarges the item.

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
a closed one. Identifiers find only the sites that name the seam: add every operation
and holder the outcome inventory (below) lists for the outcomes the seam carries — an
operation that writes a different record for the same outcome, or holds a resource the
repair needs, shares no identifier with it. **The seam is the unit the mechanism acts
on**: a check, guard, migration, cleanup or recovery that depends on a container's
presence, readability, version or admission as a whole — a store, file, table,
database, cache or queue — makes the container the seam, its population every entry in
it and its lifecycle every state it can be in (`references/triggers.md` §1), never only
the entry a finding names. A mechanism that addresses one entry inside an already
admitted container keeps that entry as its seam. "Callers unknown" STOPS here, before any
approach is chosen — the territory of a finding includes everywhere its fix lands. Where the plausible fix changes a shared or
persisted seam, the confirm dispatch's answer contract carries the seam-closure
columns, so the census is *built* here, not reconstructed at preflight. Scoped-change input:
verify premises in place of verdicts (verified / unverified / wrong); the items below
still run for the change itself. Before leaving Confirm, ask of
each plausible fix: what does it rely on that nobody has read · what depends on what it
changes · what would it newly make possible? Read it
now, or record it as an open uncertainty in the problem model — never carry it
silently into synthesis. If no actionable, in-scope problem or verified scoped change
remains and no material
symptom or uncertainty is unresolved → STOP and report the evidenced no-change outcome
(the fix core's sufficiency gate); a refuted explanation never closes an unexplained
symptom. Output `03_INVESTIGATION.md`.

*Confirm also establishes, for every confirmed issue, and for a scoped change's item
whether or not any finding came with it* (all of it lands in `03_INVESTIGATION.md`;
the observed-failure, outcome-inventory and failure-class items always run — a scoped
change with no reported failure records that it has none to explain, and its
failure-class item is the search for other sites deciding a fact it introduces or
redefines — and for the rest depth follows the repair — a local fix that moves no shared
surface and adds no state answers the affected-cases and trigger items in a line citing
the read that shows it):

- **The failure actually observed.** The explanation predicts the wrong value, order or
  state seen under the observed conditions, not merely that something could go wrong
  there. Trace backward from the bad output to its producer and authority and forward
  from the plausible owner to the final consumers, and reconcile the two. A correction
  that hides the symptom at a later stage while an earlier stage still emits the wrong
  intermediate has masked the defect, unless that intermediate lies outside the required
  behavior. When two defects are each necessary for the symptom, fixing one leaves the
  other latent: establish whether it still defeats the required behavior.
- **The outcome inventory.** One per item, owned by you; confirm dispatches return its
  changed-by and needs cells for their finding in their answer contract. It is
  written before any approach is sketched, extended when synthesis chooses the mechanism
  and whenever a fold's footprint adds an operation or resource. One row per outcome a
  final consumer observes that the required behavior (item 6) governs, or that a
  surface the candidate moves can change — preserved and introduced outcomes included;
  a census cell or competing pair found first adds its row:
  - the outcome and its final consumers;
  - **keyed by** the identity the outcome is about — the occurrence, account or subject
    its audience sees — never the record, key or file a finding names; when one
    identity's outcome is carried by several records, every record kind is listed;
  - **changed by** every operation that can change that outcome for that identity,
    whatever record, queue or path it writes, each with the entry points that start it;
  - **needs** — for each changed-by operation, the repair's own included once chosen,
    every shared resource it acquires (a writer, connection, lock, transaction, file,
    in-memory authority) where the guarantee depends on getting it without waiting,
    within a bound, or exclusively across several steps — where contention would fail
    the call, push a revocation past its bound, deadlock, or let a stale reader or
    writer act — with every holder that can be running when the guarantee acts: work
    from each entry point still live then, including the context where the action
    starts and the parent contexts still active beneath it (in a UI, the screen where
    the action starts and the screens still mounted beneath it). An ordinary write that
    waits its turn on a serialized connection, where the wait neither fails it nor
    breaks an ordering or timing requirement, cites that queue in one line and adds no
    holders.

  Build it from both ends and reconcile them: inward, every write site of every listed
  record; outward, the entry-point trace (discovery methods, below) from every place
  the runtime starts or keeps work alive — process or app start, the startup and
  default contexts it activates (in a UI, the root and default screens), activation of
  the context where the action starts and of the parent contexts still active beneath
  it, resume, background and scheduled tasks, request, queue, notification and push
  handlers, migrations, reset — following what each starts until it reaches a listed
  record or resource. An operation or holder one end finds and the other lacks
  is an open row until read. The seam census, the competing pairs and the Cases rows are
  reconciled against this inventory. Depth follows the repair: the outward trace runs
  when the plausible fix or the chosen mechanism fires `references/triggers.md` §1, §4
  or §5, or names in its needs cell a resource whose acquisition can break the guarantee
  (a queue citation is evidence that waiting is safe and names none), and a resource
  added at
  synthesis or by a fold reruns it for that resource before the gate or the next review;
  otherwise the inventory is the rows the fix changes, changed-by limited to the fix's
  own operation and the inward end skipped, each with the read showing it alters no
  other operation's effect on the outcome.
- **The failure class, not the reported syntax.** Search for other instances of the
  evidenced mechanism inside this invariant's causal boundary — another writer, bypass,
  representation, lifecycle phase or fallback — by what the code does, not by the
  reported identifiers: a reverse claimant under a different field name is the same
  failure; an unrelated selector with the same shape is not. When a plausible fix
  introduces or redefines the test for a fact, every other site that decides that fact
  is in its territory: switched to the canonical test, or shown equivalent for every
  input its contract accepts. This is how related defects enter the repair; it is never
  a license for a module-wide cleanup (scope tripwire).
- **Affected cases.** The existing cases on a violating path, or whose output a
  plausible fix would alter: each with its required behavior and authority and its path
  to the final consumer, grouped by required behavior, never by equal output value.
  Records the defect already wrote are existing cases: establish whether they can exist
  in live stores (the population, `references/triggers.md` §1) and whether the repaired
  path tolerates, repairs or correctly refuses them; the scope law still requires a real
  population before any migration or remediation section. (Cases the repair would
  *introduce* belong to an approach, not to Confirm: 2b.)
- **Mechanism triggers** (`references/triggers.md`; read a section when its trigger
  appears — here for a plausible fix, at synthesis for the chosen mechanism, at a fold
  for its footprint): shared or persisted boundary · identity, equality, selector or
  progression · validation, admission or certification · competing operations or partial
  failure · fallible dependency, durable evidence, recovery or a gate. A trigger fires on
  what the repair touches, whatever rung the intake earned. Each fired trigger leaves
  rows in the census, the cases or the problem model, or the evidence that nothing is
  owed.
- **Reproduction needs a grant.** Running code is never self-issued. When a human or the
  mount grants it and names the commands, reproduce each confirmed failure on a
  disposable copy outside the working tree, without touching Git state, and cite the
  command and revision; a failed
  reproduction, an empty search or a missing test refutes nothing. Without a grant
  every claim about runtime behavior is a read, and says so.

**Discovery methods.** Each finds what the others structurally miss; the inventory, the
census and the case list record which methods built them, so a miss can be attributed
to a method and a rerun can change it:

| Method | Finds | Structurally misses |
|---|---|---|
| **identifier search** | every site naming the seam's fields, types, events, exports | operations on other records for the same outcome · resource holders · structural consumers |
| **entry-point trace** | what each place the runtime starts work reads, writes and holds | work started by a registration it never enumerated (string keys, configuration, platform callbacks) |
| **outcome-writer enumeration** | every operation changing one outcome for one identity, whatever it writes | holders that change no outcome |
| **container lifecycle walk** | every state of the unit the mechanism acts on (triggers §1) | other containers |
| **closed-set walk** | every member from the set's definition (Cases) | sets the mechanism never branches on |
| **interleaving at the consumer** | both orders and every interruption point of each competing pair, read where the result is observed (triggers §4) | pairs nobody listed |
| **backward–forward reconcile** | the bad output's producer and the owner's final consumers (the observed-failure item) | failures that do not pass through the observed output |

Identifier search alone never closes a cell that an inventory operation or holder
could fill.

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
mechanism is already established.

When a repair depends on a distinction that could disappear between layers, walk the
failing input and its closest valid counterpart through the candidate before the gate.
In `04_SYNTHESIS.md`, record each input's value or state at the boundaries where it
can change and at the final consumer. Cite the existing transformations and label
transitions the repair would introduce `proposed — new`. If the inputs become
indistinguishable where different outcomes are required, revise the approach. Carry
the distinguishing observation into the owning slice's **Acceptance**.

When the code supports two plausible owners for a fix, compare them against the
affected paths. Which required paths reach each owner? What failure could still reach a
consumer with the fix there? Choose the smallest placement that enforces the
requirement across its scope and record why in the approach sketch.

**Every surface an approach moves earns its place.** For each shared or persisted
surface the approach changes, write a **necessity line** with two parts: the required
behavior, within the assignment's scope, that stays incorrect without this change, or
that becomes incorrect because another change in the approach needs it (cite that
change's line), with its authority; **and** the narrowest placement that leaves the
surface unmoved, with the required path it fails, or why no such placement exists. A
line that only restates the requirement has no second part and is not a necessity
line. The trigger work a moved surface brings — census rows, competing
pairs, lifecycle states, recovery sequences — is its cost; a narrower placement that
enforces the requirement across its scope wins. A change with no necessity line leaves
the approach before the gate; when it fixes something real outside the item, chip it.
Output `04_SYNTHESIS.md` (+ locked decisions).

**2b Gate** (judge dispatch: `vet2-gate`, blind, self-grounds, five-verdict routing):
Record in `05_APPROACH.md` the approach sketch per design problem, confirmed-issue summary and **a
one-line blast summary per approach** (surfaces it moves, each with its necessity line ·
consumer count from the confirm census · the absorb / migrate-all-consumers / redesign
choice it implies · the cases it would introduce, each with the requirement that
governs it · every outcome-inventory operation and holder, each marked changed (the
repair alters this operation's effect on the outcome; name the owning case) · ordered ·
fenced (by a fence the repair adds; a holder kept out by an existing fence is excluded
with evidence) · excluded · unaffected with its evidence, or explicitly unresolved with
its next check, which cannot support clearance — changed combines with ordered or
fenced when the changed operation also competes; when its mechanism fires the
competing-operations trigger, the interleaving rows for its pairs follow in a table
beneath the line: both orders and every interruption point, read at the final
consumer) + the
status of each load-bearing premise and every material unresolved obligation the judge
needs to assess the candidate. Dispatch `vet2-gate` on that artifact per the minimal handoff and save its returned
review as `05_GATE.md`; no ground docs, synthesis narrative, prior verdicts or coaching. The gate judges the approach WITH its
radius: an approach whose blast summary is missing or reads "unknown", that has no
outcome inventory, moves a surface without a necessity line, or omits an inventory
operation or holder (one marked unresolved is not omitted) is not gateable — that is a confirm-phase gap, route back,
never forward. Verify the existing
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
Decisions (register's public face — governing constraints, the decision behind each
mechanism with the alternative it displaced, and premise statuses, so a fresh judge sees
the candidate's truth without its history; verified problem statements live with the
slice that fixes them and open obligations in Basis, because the renderer links this
section and does not copy it) · Contracts (seams exact; the no-assumed-contracts
rule: uncited existing shapes are unwritable) · **Cases** — the affected cases from
Confirm take the row shape below, and so do the introduced ones: for the chosen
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
passes the same disposition and scope checks as a reported finding. A scoped change gets
one row per requested behavior, id `SC-<n>`: Origin `request`; Truth the verdict on the
request's own premises — what it assumes about today's product and on whose authority
it asks. A premise about how the behavior would be delivered belongs to the mechanism:
it is a premise row, and a wrong one reopens the mechanism, never the request.
Relationship `owed`, unless evidence shows the request itself depended on a premise
that proved wrong; then the matrix closure `inapplicable`, or the covenant's
`needs-human`, with that evidence. Then its problems, slices and closure like any row; a
request that arrives with findings keeps its SC rows beside theirs.
Batch-split at most once. A conditional DAG is a stop, not a finding. **Headings are a
parse contract** (`tools/render_handoff.py`). The renderer **copies**, in this order and
under these canonical names (its aliases and parenthetical decoration allowed): Overview
· Scope (alias `Scope & non-goals`) · Non-goals · Conventions · Contracts · Slices ·
Required Downstream Updates · Verified Safe Without Changes · Critical Path · Risk
Checkpoints · Residual Risks Accepted. Contracts and Slices are required; the others
appear only when earned. It **links and never copies** Decisions · Current State · Target
State · Changelog · Requirements Trace · Traceability matrix · Open Questions. Any other
H2 is a render refusal, never a silent drop.

**The rendered sections carry the issue, the purpose and the proof.** These are labeled
blocks under the canonical H2s, never new H2s; a reviewer or developer holding only what
the renderer copies must lack nothing (4a, self-sufficiency lint).

- **Assignment** (first block under **Contracts**; `length earned` in any accretion
  audit): the repository · the user's request and scope constraints in their original
  wording, including for a scoped change with no findings (quote text already present
  in a finding or ruling just once) · every *intake* finding verbatim under its id, and
  every `SC-<n>` row with the request text it stands for, each followed by its matrix
  row's values copied as they stand (Truth · Relationship · Problem(s) · Slices ·
  Closure) — this block is the matrix's rendered projection for intake findings and SC
  rows, never a paraphrase of it · every attributable ruling (excerpt · who · when ·
  where) · the item's required behavior with its authority as currently established.
  Never a cycle raise, a review verdict or any other history.
- **Basis** (under **Contracts**): only what the implementer must verify or must not
  mistake for fact — every `assumed` row with its flip cost, every guarantee the repair
  introduces (`proposed — new`) with its owner, every material open obligation with its
  next check. Verified facts stay cited where they are used.
- **To the implementer** (first block under **Slices**, in this wording):

  > These slices are a proposed route, not a leash. Each slice states the problem it
  > fixes, and that problem is the slice's purpose. A slice is done when its Acceptance
  > observation holds at the final consumer, not when its steps are complete. A defect
  > that following this plan would produce is a plan defect to report, never a defence.
  > How far you may depart from the route is the developer leg of
  > `_shared/altitude-contract.md`, which this handoff does not change.

- **Every slice carries these fields, labeled, in this order** (the one statement of the
  slice shape; the slice law above still governs their content):

  | Field | Carries |
  |---|---|
  | **Problem** | the verified problem and its finding or SC ids · what goes wrong and under which conditions · what should happen and on whose authority · why this mechanism explains the observed failure. Stated once; a second owning slice cites it. |
  | **Change** | intent and constraints at altitude · the seams touched, by reference to **Contracts** · what must change. |
  | **Preserve** | each consumer and behavior that must stay true, by census reference, with the absorb / migrate / redesign choice · for a slice that ships before another, what stays true while only it and its predecessors have shipped. |
  | **Acceptance** | the ship criterion: per case, trigger → the observation at the final consumer → the command · the reproduction recipe where one was observed · for a competing pair or interruption point the slice owns, how the test forces each order and each interruption deterministically, never by timing (a production hook the forcing needs belongs in **Change**) · one line on why this check fails under a wrong or partial repair. |
  | **Stop conditions** | the discoveries that send this slice back to design. |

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

**4a Preflight** (mechanical; only a clean preflight dispatches a cycle). Before a
lineage's first review dispatch, run every item below. Before a later dispatch, a
focused preflight re-runs each item whose anchor the fold touched, whose rows its
footprint names, or whose cited paths have changed since its recorded anchor (tree-move
rule), plus items 3, 4, 12, 14 and 17, and carries the rest forward with their
recorded anchors. Record each item in `06_PREFLIGHT.md` as pass, fail or carried, with
its anchor (the section, row or cite that shows it); one fail blocks the dispatch.

1. **Consumer census** re-run against the FINAL slice list.
2. **Seam-closure census closed** for every changed shared/persisted seam (standard+; no
   unknown cells; an earned-empty cell cites its search).
3. **Matrix ownership**: every row with `Relationship = owed`, its closure `addressed`
   and SC rows included, references a current slice, mechanism and acceptance
   observation; an `inapplicable` or `superseded` row cites its exclusion or authority
   evidence and any replacement obligation; every current slice serves such a row or a
   justified enabler.
4. **Matrix readiness**, separately: an owed row still `open` blocks; `addressed` is the
   conclusion the ownership lint checks, never a reason to skip a row.
5. **Depth and edges**: depth computed, edges interrogated. Every prefix of the slice
   order — each slice shipped with only its predecessors — keeps every consumer contract
   and required behavior; a prefix that breaks one is merged with the slice that
   completes it, or reworked so it holds alone (additive first, for example).
6. **Ship criteria provable and discriminating**: name the command; then ask whether the
   problem could still be present, or a preserved behavior broken, while that
   observation stays true — a check that passes under a wrong or partial repair is
   replaced or complemented, and a test double standing in for a producer emits the
   producer's real states. A slice owning a competing pair or interruption point forces
   each order and each interruption deterministically, never by timing.
7. **Resolution-ladder lint.**
8. **No-assumed-contracts lint.**
9. **Scope-law scan.**
10. **Case lint**: every affected case and every material introduced case has its row
    with an owning slice and an acceptance observation; a closed-set change lists every
    member; a container the mechanism acts on has a row per lifecycle state in triggers
    §1, or the evidence that the state is unreachable.
11. **Trigger check**: every fired mechanism trigger left its rows or its nothing-owed
    evidence.
12. **Inventory lint**: every operation and holder in the outcome inventory is a census
    writer or concurrency peer, a member of a competing pair, the owner of a Cases row,
    excluded with evidence, or shown unaffected by the repair with its read; no census
    cell rests on identifier search alone where the inventory could fill it; no
    operation or holder is still marked unresolved; every one marked ordered or fenced
    is a pair member; every one marked changed owns a Cases row with an owning slice and
    an acceptance observation.
13. **Transfer lint**: every reused-mechanism claim records its conditions.
14. **Self-sufficiency lint** — the projection lint, widened: delete every section the
    renderer does not copy; from what remains and the repository alone a reviewer can
    establish what was reported, what is owed, which problem each slice fixes and how
    its fix is proven, and a developer can build the right thing and know when to stop;
    the Assignment's row values are the matrix's, verbatim, and its required behavior is
    the problem model's current one. Every constraint, preservation obligation,
    prerequisite or stop condition the implementer must honor appears in a section the
    renderer copies (Move 3's list); nothing execution-critical lives only in Decisions
    or another section the renderer links and does not copy.
15. **Smallest-change check**: every shared or persisted surface the final slices move
    carries its necessity line, still true; "considered <minimal> vs <chosen>; chose
    larger because —".
16. **Premise rows** re-verified still true.
17. **The challenge**, last, before this and every later review dispatch, on the whole
    candidate: implemented exactly as written, could a reported failure remain, another
    owed case stay wrong, or required behavior break — and which observation would
    expose it? One risk-directed pass at the strongest realistic counterexample the
    mechanism warrants (another writer, an input distinction, a failure sequence, a
    consumer, a slice shipped before its successor), never a count; a source trace or an
    observation settles a concern, a plausibility story does not, and a concern that
    survives is an open uncertainty in the problem model, never a note.

**Heavy rung adds the readiness gate** (seam tables §3): interleaving matrix both
directions for every competing pair · crash/restart modeled · codec/version/reload for
persisted shapes · every infrastructure component has a real population and consumer ·
no test compensating for a missing contract — only then does the first candidate freeze.
Output `06_PREFLIGHT.md`.

**4b Cycles** — ordered by temperament: *attack when change is cheap, land when
change is expensive*. `_shared/transmission-contract.md` governs every rule below; this
section is its fix-core mounting and restates nothing the contract's gear table already
says.

*Standalone review (every rung). In conducted mode the playbook selects the reviewer.*
- The **opening cycle of each lineage dispatches `vet4-redteam`**: blind, adversarial,
  assume the plan fails and hunt what breaks, while a re-cut still costs one fold, not a
  lineage. A G5 re-cut begins a new lineage, so its first cycle is an opening and is
  attacked again.
- **Choose one closer from the work the candidate must deliver.** If it repairs a
  defect in existing behavior, use [fix-plan-review-red](../fix-plan-review-red/SKILL.md).
  This includes a repair that also requires a scoped change. If the assignment only
  requests new behavior, use [plan-review-ultimate](../plan-review-ultimate/SKILL.md).
  Use that closer for every post-opening cycle, including amendments and the closing
  confirmation. Even a clean opening still needs confirmation on the handoff.
- **Both closers read what the developer will get.** From the
  Agent OS root, run the review-copy mode before clearance, with absolute workspace
  and output paths. `<n>` is a running cycle number that keeps counting across
  lineages — a G5 re-cut resets the lineage's cycle debt, never `<n>` — so no lineage
  overwrites another's files.

  ```bash
  python3 tools/render_handoff.py "$workspace" --review-copy --out "$workspace/07_CYCLES/C<n>.handoff.md"
  ```

  The copy carries the current design digest and the same Markdown body as the final
  handoff. Fix a structural render refusal in the candidate and rerun preflight. If
  the renderer is unavailable, keep the candidate pending and report the blocker.
  The opening red-team uses `DESIGN.md`; retain its response in
  `07_CYCLES/C<n>.redteam.md`.
- Dispatch the selected closer fresh with the one-line file-based request in
  `_shared/reviewer-handoff.md`. Name only the rendered
  review copy as the artifact. Its Assignment and Slices carry the original problems,
  rulings, remediation and acceptance; the reviewer can verify claims against the
  repository. Keep the original intake files, linked design, preflight and prior
  reviews out of the review. Retain the returned response in `07_CYCLES/C<n>.md` and
  record the reviewed copy's digest (SHA-256 of its bytes: `shasum -a 256 <file>`), the
  design digest it carries, and the source state the review saw: for each application
  repository the Assignment names (never the Agent OS root), its root path, `git -C
  "$app_root" rev-parse HEAD`, and a SHA-256 of every dirty or untracked path that `git
  -C "$app_root" status --porcelain=v1 -uall` lists. Record
  `review_target: handoff` for the closing confirmation and report it in the terminal
  package.
- Judges return **routable verdicts** (severity + verdict-class + named area). The
  review-copy stamp selects this output on Red. Preserve its native verdict and
  routing fields together. Return an incomplete routing report to the reviewer.
- The rung governs preflight depth, the readiness gate and census rigor, never the
  lenses. A judge returning against different bytes than the captured digest is stale:
  it grants no clearance and still counts toward `substantive_cycles_total`.

*Finding-response reasoning (every finding enters: intake and every cycle, disputed or
apparently unrelated claims, raises inside clean verdicts).* Before choosing a gear,
establish the claim against the current candidate and the authoritative requirements
and record truth, relationship and design closure per the covenant, keeping
`inconclusive`, `pending` and `open` where unresolved. Every raise has its own identity
— source · cycle · local id · the finding text verbatim (no digest: the verbatim text
is the identity); a later review repeating an earlier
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
6. What does my amendment itself change? Before a fold lands, write its **footprint** in
   `CHANGELOG.md` beside the round's line (never in `DESIGN.md`): the seams it moves or
   adds · what it newly makes possible · what it relies on that nobody has read · which
   consumers, cases, proofs and closed dispositions read what it changes · the
   outcome-inventory operations and resources it adds. Check each entry against the
   census, the cases, the inventory and the premises. An entry those rows already
   establish is re-verified and the fold stays bounded: narrow is correct. An entry they
   do not establish is itself the G4 effect (a boundary or dependency insufficiently
   established) or a G3 proposition, whatever the finding looked like: it gets what the
   original repair got at Confirm before any reviewer sees it. A footprint you cannot
   state means the amendment is not yet understood.
Route the established effect through the gears; the gears execute the answer.

*The gears, selected by established effect, never by label or count* (the contract's
table says what each executes; here is only what this core adds):
- **Good as is** from the closer on the current copy → freeze after all material
  issues and closure investigations are settled. An adverse verdict or material proof
  gap requires fresh clean confirmation even if the designer disputes it. A note
  that claims nothing is incorrect → **G1**, nothing.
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
  methods that built the census, the seam-inward identifier search and the outcome
  inventory — adding the missing link when you find one;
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
- **Method rerun**: when a finding disproves a coverage claim, name from the discovery
  methods (1d) the method that built the claim and the one that would have produced the
  missing case; rerun the second across the whole changed boundary — every outcome,
  container or competing pair it holds, not only the finding's example — before the next
  review, state what it covered, and fold every case it finds. When the same unresolved
  ownership, identity, lifecycle or authority question recurs through different
  examples, or two corrective passes cannot name evidence-backed progress, switch to a
  discovery method not yet run on that question before another amendment.
- **Tree-move rule**: a working-tree change under the design since GROUND, checked with
  `git -C "$app_root"` against each application root as 4b captures it → re-verify
  every cite at the next fold and trace every added or changed entry point as freeze
  does (4c), changelog the move, harden `shelf_life`.
- **Escape log — written, not narrated**: each accepted cycle finding's disposition line
  carries one word for the front move that should have caught it (`partition` · `ground`
  · `investigation` · `synthesis` · `gate` · `none` for a fact that did not exist at
  GROUND) and the discovery method that missed it with the one that would have caught
  it, named from the 1d table (a phrase where none fits).
  It decides nothing by itself: a recurring word prompts the question, it does
  not answer it — several findings can share a stage without sharing a cause, and one
  wrong assumption can surface under several stages. The diagnosis that counts names the
  **method** that keeps missing ("our census started from the reported files instead of
  the changed relationship, so each amendment missed another writer"), never the stage.
- **The challenge re-runs on the whole candidate before every review dispatch** (4a),
  not on the touched sections alone.
- **A clean confirmation cycle closes the loop.**

**The brake** (never the selector):
- **Ceiling: eighteen substantive cycles per lineage.** This profile deliberately carries
  eighteen-cycle headroom; nothing raises it during a run. A cycle is one count: the
  opening cycle is red-team → fold → closer confirmation, and every later cycle is
  fold → closer confirmation. Runtime retries are free.
- **`substantive_cycles_total` across all lineages**: one unit per substantive review
  returned — each opening lens, each confirmation, each re-gate; a stale return counts
  one and clears nothing. Bound = the resource policy recorded in `00_ORIENT.md` (the case
  profile's or the caller's, else the standalone default of thirty-six: the opening
  cycle costs two units and each later cycle one, so a full eighteen-cycle lineage costs
  nineteen, re-gates extra); a G5 re-cut never
  renews it; conducted mode reports it and the playbook's caps govern; agent-maintained,
  not runtime-enforced.
- Material findings after the lineage's cycle two → the recorded assessment before any
  third:
  recurring proposition, failed method (named from the 1d table, with the method that
  replaces it), or genuinely new evidence with earlier corrections intact; never an
  invented common cause.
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
`state` as top-level keys). Before writing the record, run `--review-copy` again to a
new file beside the reviewed copy, such as `07_CYCLES/C<n>.freeze.handoff.md`. Compare
the new copy byte for byte against the one the closing reviewer read, including the
design digest. If they differ, the confirmation is stale and a fresh reviewer reads the
current copy before freeze. Write the approval record with the matching design digest.
Bind review to the source state actually inspected: record the state captured at the
closing dispatch (each application repository's root, reviewed head and dirty-path
digests, 4b) in `APPROVAL.yaml` as extension fields. Before freeze, enumerate every
change since that state — modifications, additions, and relevant untracked files — with
the same commands against the same roots (`git -C "$app_root"`), never against whatever
directory the shell is in. Re-verify changed cited
dependencies (the fast path), then run the seam-inward search, with the outcome
inventory's operations and holders, over the remaining changed paths for effects on the
plan's seams, consumer census, outcome inventory, configuration and governing premises — absence from the citation set is never evidence of irrelevance.
Names cannot reveal new work that starts on its own. When the inventory ran its outward
trace, every changed path that adds or changes a place where work starts (a route,
screen or task registration, a handler, a scheduled job, or configuration that starts
work) gets the entry-point trace forward from it, far enough to show whether it reaches
an inventoried record or resource, or changes an inventoried outcome for an inventoried
identity whatever record, queue or outbox it uses. Work that does is a new operation or
holder, and every competing pair it forms with an existing operation reopens: its row,
mark, census entry and interleaving rows are owed before freeze, as a fold with its
footprint, a focused preflight and a fresh confirmation on the re-rendered review copy.
Reopen only the obligations the changes affect; an unrelated added file never restarts
the plan, and a clean review of unchanged plan bytes never approves conclusions the
repository has since invalidated. WORKSPACE.yaml state fields current at freeze — including
cycle debt and lineage basis. Terminal package: the speakable line · assumption register with flip
costs · **`Surprises → routed`** (pack / terrain / escape log / chips, or `None
observed — <reason>`) · the closing confirmation's artifact (`review_target`) · every
escape with its word and method. Review-cleared ≠ approved; the human's recorded acceptance
approves. Case-mounted: emit `review-ready`; the formal round owns the rest.

**4d Render**: `python3 tools/render_handoff.py <workspace>` writes `08_HANDOFF.md` from
the digest-bound design. Check that its Markdown body equals the reviewed copy's body.
The final frontmatter identifies the implementation handoff and projects its approval
state. Any material approval-time scope change needs a new reviewed candidate.

## Re-entry from an external plan review (standalone)

A reviewer outside this run returns raises against a frozen handoff of this core. That
is neither a new findings batch nor a new run:

- Reopen the same workspace and lineage. The counters continue (`substantive_cycle_debt`,
  `substantive_cycles_total`); the external review is one substantive review returned.
  An exhausted policy parks `NOT READY — needs decision` naming the raises, exactly as
  it would mid-run.
- Every raise gets its own row and its three covenant answers. It is a claim about the
  behavior the plan *proposes*, judged against the plan and repository evidence — never
  re-confirmed against today's code as if it were an intake finding. A closure without a
  correction uses the investigator handoff's plan-review form.
- Before the first fold lands, withdraw the frozen `08_HANDOFF.md` and record in
  `CHANGELOG.md` that the earlier approval is superseded; the next freeze replaces
  `APPROVAL.yaml`.
- Then 4b as for any cycle: established effect, footprint, one consolidated fold,
  focused preflight with the challenge, a fresh closing confirmation on the re-rendered
  review copy, freeze, render.
- These raises are review history. They never enter the Assignment block.

## Degraded modes (declared, never silent)

Without dispatch, authorized evidence gathering and design reasoning may continue
inline with honest provenance. Required independent gates/reviews must run through
a supported fresh worker or the playbook/consult door. If unavailable, preserve the
candidate and report the capability blocker; do not substitute an inline review.
A failed evidence mission may be retried once as a bounded question; a review retry
sends the same minimal handoff against the same artifact. A still-running worker is not
a failed worker. If Python is unavailable, pause handoff review until a review copy can
be rendered.

## Entry traps

- **Feature-shaped input** ("design X for us") → design-plan core. This core confirms
  what is broken; it does not explore solution spaces.
- **"Skip confirm, the findings are obviously right"** → never; refuted-with-evidence
  and already-remediated are the cheapest outcomes this core produces, and the fix may
  already exist in the tree: partition's VCS state per territory checks for it.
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
- **"The reviewer named the gap, so fix the gap"** → the amendment is a repair: its
  footprint first (4b, question 6), then the challenge on the whole candidate. A fold
  sized to the finding's wording is how a clean plan becomes an eight-cycle one.
- **"I followed the plan"** → the plan carries each slice's problem and a discriminating
  Acceptance observation so that this is never a complete answer; a slice without them
  fails the self-sufficiency lint before any reviewer sees it.

---
version: 0.5.1-fa (experimental sibling of `design-fix-plan-next` 0.4.0; replaces nothing
until the paired evaluation in `maintenance/FA-NOTES.md` has run) · model-stamp: fable ·
last_verified: 2026-11-24 (structural only; no behavioral run, renderer and playbook
unseen) · changelog: 0.5.0-fa (2026-11-24): investigation ordered from required behavior
(orientation item 6) · Confirm adds the observed-failure test, failure-class and
sibling-decider search, affected cases and mechanism triggers by repair, not rung ·
reproduction only under a named grant · introduced cases judged at the gate ·
Assignment, Basis, implementer note and one slice shape in rendered sections · problem
statements move from Decisions to their slices · preflight's premortem replaced by the
challenge, ship criteria must discriminate, projection lint widened to self-sufficiency ·
closing cycles read a rendered review copy, compared again before the approval record ·
finding question 6, the amendment footprint · re-entry from an external plan review ·
everything else, including conducted-stage mode, the gears, the brake and freeze,
carried from 0.4.0, whose footer holds the earlier history · 2026-11-28: per-lineage
ceiling raised ten → eighteen, cumulative default fifteen → thirty-six (the cycle-two
diagnosis and the ten-material-fold assessment trigger unchanged) · 0.5.1-fa
(2026-11-28): the outcome inventory at Confirm (outcomes keyed by identity, every
operation that changes them, every holder of a resource the guarantee needs, built
inward and by entry-point trace; rows for outcomes the required behavior governs and
for preserved outcomes a moved surface can change) · named discovery methods, used by the escape log, the
method rerun and the cycle-two assessment · the seam is the unit the mechanism acts on ·
a two-part necessity line per moved surface (the behavior that needs it and the
narrower placement it beats), judged at the gate and re-checked at preflight · the
gate sees every inventory operation and holder with its mark · inventory lint and
container-lifecycle case lint · G4 and the freeze search use the inventory · triggers: container lifecycle, one identity across records, pairs from
the inventory, order read at the consumer, every interruption point · traps 66–70 · runtime text names no person and the entry
trap tells no origin story · a changed mark for the operation the repair alters · the
Confirm items and the inventory cover a scoped change with no findings · freeze and
tree-move trace added or changed entry points forward · traps 71–73 · a cycle defined
for fa (opening two units, later cycles one) and trap 3 re-pinned · red-team kept in
`C<n>.redteam.md`, `<n>` counting across lineages · `plan_gate` and its conducted
fallback under a ruling · one current inventory table in `CHANGELOG.md` for fold
presets · SHA-256 digests named · the renderer's copied and linked headings listed ·
`SC-<n>` rows for scoped changes · preflight as a numbered checklist with recorded
results · neutral entry-point wording · needs limited to non-waiting, bounded or
multi-step exclusive resources · prefix safety in Preserve and preflight · forced
orders in Acceptance · records the defect already wrote as affected cases · traps
use "the human" · traps 74–78 · source state captured against each application root
with `git -C` · the freeze trace also matches inventoried outcomes and reopens pairs ·
SC rows separate the request's premises from the mechanism's · a queue citation never
starts the outward trace · traps 73B–C, 79.
