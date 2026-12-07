# design-fix-plan-next-deep — maintainer notes

Not loaded during runs.

## Status

`0.1.0` was built on 2026-11-30 from a design conversation that reviewed two real fa
runs. `0.2.0`, the same day, split it into two variants and added model pins.
`0.3.0`, `0.4.0` and `0.5.0` applied three review rounds, `0.5.1` a fourth's
wording fixes, `0.5.2` a pilot-readiness pass, `0.5.3` five carry-overs from fa, and
`0.5.4`–`0.5.5` their follow-ups, `0.5.6` research on a review's doubts and the
contract sweep (see *Review rounds*), and `0.6.0` the architect's scope triage, the
first change taken from a run (see *Scope triage*). `-deep` has had **one partial
run**: FM-047 resumed under 0.5.5 and parked unfinished. Neither variant has had a
complete run or a paired evaluation: nothing here shows that either one produces
better plans than fa.

New files:
- `design-fix-plan-next-deep`: the main session is the designer;
- `design-fix-plan-next-deep-team`: the main session coordinates, and a fresh
  designer is dispatched;
- `plan1-turn-into-questions-fix`;
- `plan2-research-questions-fix`;
- `plan3-design-fix`, with `references/handoff-shape.md`. It is the design method of
  both variants;
- `verify-premises-fix`;
- `_shared/fix-design-contract.md`, `_shared/fix-mission-types.md` and
  `_shared/fix-deep-orchestration.md`.

One existing file changed: `_shared/tier-binding.claude.md` gained a "Deep fix roles"
section (version 0.2.0, still a draft pending the owner's acceptance).

## Two variants

The owner asked for both on 2026-11-30, expecting each to suit different situations.
Everything except the designer's seat is shared: the contract, the orchestration, the
workers and the design method (`plan3-design-fix`).

| | `-deep` | `-deep-team` |
|---|---|---|
| Designer | the main session, for the whole run | `plan3-design-fix`, dispatched fresh for every move |
| Strength | continuity: what the designer learns about the system and the problem carries forward | no conversational momentum: every pass rebuilds its view from the workspace files. Whether that improves judgment is an empirical question. |
| Risk | the designer's theory leaks into what helpers receive, or hardens across passes | lost tacit context: the workspace files must carry everything. A fresh designer still reads the previous designer's written model (`DIAGNOSIS.md`, `CHANGE.md`): freshness removes the conversation, not every anchor. |
| Suits | long or subtle problems, interactive sessions, a main session that is the strongest model | runs where the main session's context is short or shared, autonomous runs, testing for anchoring |

Both keep the property that matters most: discovery and blast radius come from blind
workers, and the designer answers them.

## What it is trying to fix

The evidence is two run analyses shared as text in the design conversation. The run
records are not in this repository, so the specifics below are testimony.

| Run | What happened | What it shows |
|---|---|---|
| NBUG-001 (fa up to 0.5.1-fa) | 42 reviews. Clearances repeatedly failed to hold. Reviews discovered a Bootstrap and app-shell read holding the SQLite writer, file creation after file removal had been fixed, and different outbox records for one bill occurrence. The mechanism created new product policy (a consent witness kept in `Library/Caches`, a forced re-enable). An acceptance case listed in the ticket (enabled-to-enabled) was missed. | The designer understood the immediate fix before the operations, states and identities that could defeat it. Review became the discovery method. |
| FM-047 (fa 0.5.1-fa after a reload) | 25 review returns, converged. **All 17 preflight checks passed before both C5 and C6, which then drew High findings.** One example ("these two histories give identical bytes") was generalized to a whole family. Records were checked one at a time when they had to fit one history. A legal stopping point was missed. A generated TypeScript declaration was missed. The run stopped on "one re-gate max" while it still read as `needs-decision`. | Checks confirm the rows the designer found. They cannot show which rows are missing. |

**Thesis.** The designer certified its own completeness. Deep moves discovery to
workers who have not seen the author's reasoning, before review starts. The designer
then answers what they found.

## How deep answers it

| Mechanism | Where | Aimed at |
|---|---|---|
| Blind problem research, starting from the observed outcome and its identity, not the files a finding names | plan1 (problem), plan2 | investigating too narrow a boundary |
| An acceptance-case coverage map before research | plan1 `QUESTIONS.md` | the missed enabled-to-enabled case |
| Two designer seats: the main session (`-deep`) or a fresh dispatch (`-deep-team`) | the two cores | anchoring on the first theory, weighed against continuity |
| `CHANGE.md`, then blind impact research in five directions; the two derivations compared | plan3 diagnose, plan1 (change), plan2, plan3 settle | blast radius certified by its author |
| Coverage claims come only from research or verification | plan3 preamble | self-certified "every writer" claims |
| "Say how far a claim reaches"; an observed example never closes a class | fix-design-contract | FM-047's over-generalization |
| Mission types: G already-issued state, H producer execution model, I joint consistency, J other deciders | fix-mission-types | FM-047 checkpoints, stopping points, records checked singly |
| A raise naming something nobody listed is a missed class unless shown bounded; research covers the class | plan3 fold | patching the example (file removal, then creation) |
| An amendment's footprint goes through impact research before review | plan3 fold step 5 | amendments drawing new findings |
| A newly possible outcome no authority requires goes to the human before the gate | plan3 settle | solution-generated policy |
| The verifier judges facts only, and lists questions the set did not ask | verify-premises-fix | submitted premises are not all premises |
| No escape to `assumed` for correctness-critical facts; a pilot instead | fix-design-contract | unknowns relabelled as ready |
| Typed stops and one resource policy | orchestration | an opaque budget stop |

## Carried from fa unchanged

- the finding-disposition covenant;
- the transmission gears (named in plan3's fold table);
- `vet2-gate`;
- the `vet4-redteam` opener;
- the closer on the rendered review copy;
- freeze, with its byte comparison and source-state capture per application root;
- the approval record;
- the renderer's heading contract and the slice shape;
- the implementer note;
- the scope law and the consumer census.

## Dropped from fa on purpose (review these)

| fa element | Deep | Why |
|---|---|---|
| The 17-item preflight | Six Plan checks in plan3: ownership, discriminating proof, prefix safety, self-sufficiency, the challenge, change set complete | Run 2 passed all 17 and still missed classes. The kept checks need judgment. The dropped ones were mostly row-accounting lints. |
| The heavy-rung readiness gate (interleaving matrix both ways, crash and restart modeled, codec and version reload) | **Restored.** Competing pairs, the seam census and the interleaving matrix came back in 0.5.0. Since 0.5.3, the whole gate (`seam-closure-tables.md` §3) applies on the heavy rung, read for deep as Plan's heavy-rung check states. | The review contract treats an unclosed required row as blocking, so leaving them out moved discovery back into review. |
| `ground-territory` and the shared terrain store | plan2-fix research | Grounding was territory-first, so it was tilted toward where findings sit. Reuse across runs is lost: **open question 2**. |
| Confirm dispatches given the finding text | blind missions; the designer adjudicates | context engineering |
| The outcome-inventory and method tables written as rules | mission types and their answer contracts | each method lives in one place, and someone other than the designer executes it |
| The escape log on every accepted finding | the "why it escaped" line on each material raise accepted after the gate (0.4.0) | restored as the measurement tool it was |
| The accretion check and the ten-fold assessment trigger | **Carried in 0.5.3 as the convergence checkpoint,** without fa's numbers. Since 0.5.4 it runs once per lineage, then only on a repeated escape stage. | thresholds left for the pilot to set |
| Conducted-stage mode | none | no playbook mounts deep yet |

## Considered and declined

- **A mechanical layer**: a structured state file, scripts checking links, scripted
  progression and invalidation. The owner decided on 2026-11-29 that the process
  should not become overly mechanical. FM-047 shows such checks confirm only the rows
  already found.
- **A dispatch-renderer extension.** The skills state the one-line form, and
  `render_reviewer_message.py` stays for reviewers.
- **An independent outliner with a separate `PLAN.md`.** It adds a second author and
  another place for content to drop. The rendered `DESIGN.md` stays the handoff the
  closer reads.
- **A separate coverage-challenge skill** (a falsifier given the designer's list).
  Deferred: the blind rebuild and the comparison come first. Add it if evaluation
  shows the comparison still misses classes.
- **Executable models and probes.** Not in 0.1.0. A candidate triggered worker for
  ordering, crash-recovery and identity questions. It needs a run grant, and conducted
  stages currently forbid the shell.
- **A generic `plan2-research-questions`.** The fix answer contracts differ from the
  feature and platform ones. Revisit once all three are stable.
- **Feature-style elevation in research.** It invites the scope growth NBUG-001
  showed.

## Where the ideas came from

- **The conversation's own proposals:**
  - the split between problem research and change research, through `CHANGE.md`;
  - mission types as discovery methods;
  - the five directions;
  - the acceptance-case coverage map;
  - the missed-class default;
  - the policy question before the gate;
  - typed stops;
  - keeping the blast-radius comparison independent by withholding the designer's
    consumer list.
- **The owner:**
  - two variants rather than one;
  - the main session as designer, with subagents as its team;
  - model pins for Claude Code now.
- **Third input (a proposal):**
  - the coordinator plus a fresh designer (now the `-deep-team` variant);
  - neutral wording that keeps identifiers;
  - verifier omissions;
  - plan2 owns what answering requires;
  - roles load their own contract;
  - six consumer dispositions;
  - the platform pilot rule in place of `assumed`;
  - an evaluation set with controls.
- **Fourth input (a proposal):**
  - authority versus claim;
  - state includes returned and serialized values;
  - generated files;
  - defect adjudication stays with the designer;
  - companion changes get their own impact pass until nothing new;
  - the first candidate always gets an impact pass;
  - fresh, independent and blind as distinct properties;
  - the verifier narrowed to facts;
  - the transition-model view behind mission types H and I;
  - three status lines;
  - no empty discussion checkpoint.

## Review rounds

### Round 1 (0.2.0 → 0.3.0)

An external review of commit `1878b76` ran two fresh `plan-review-ultimate` reviews,
one per variant, through minimal dispatches. It found five gaps in the specified
workflow, none observed in a run. All five were accepted:

| Finding | Accepted as |
|---|---|
| F1 · `no-change` ended the run with no independent closure check | `no-change` is final only after the closure checks and the designer's ruling on them |
| F2 · closure checks were not bound to the candidate they examined | each check records `examined: <design digest>`; freeze needs current checks (fa's strict reuse rule); a new ruling reopens closures that rest on it |
| F3 · a changed direction could reach a closer without a gate | fold asks "still the approach the gate cleared?"; if not, `needs-gate` and a scoped gate |
| F4 · an unchanged candidate stalled after a closer's raise was refuted | freeze needs a clean closer verdict on the current digest; a contested repeat goes to the human instead of looping |
| F5 · a fresh plan retry could not see the design it was repairing | `DESIGN.md`, `REGISTER.md` and `RETURN.md` join the designer's common inputs; a re-entry keeps the candidate's meaning |

Also accepted:
- the unusual-returns routing;
- the declaration that the fix contract replaces the research contract for deep's
  roles;
- deep's own copy of the gear semantics, with its own counts;
- the fixture set below;
- the model control for the seat comparison;
- the note that a fresh designer still inherits the written model.

Declined: a general validity ledger for every clearance and premise. Closures (F2)
and the gate (F3) carry their basis explicitly. The owner had asked for no further
mechanical layer. (This note originally claimed premises were rechecked whenever
`PREMISES.json` changed and at freeze. Round 3 showed the workflow did not do that,
and 0.5.0 made it true.)

### Round 2 (0.3.0 → 0.4.0)

A second external review, also of `1878b76`, ran three fresh `plan-review-ultimate`
reviews. Most of its findings were already fixed in 0.3.0. What it added, all
accepted:

| Finding | Accepted as |
|---|---|
| fresh designers lacked `PREMISES.json` | it joins the designer's common inputs |
| a dismissed intake finding in a mixed batch | Diagnose always lists refuted, remediated and intentional findings in `CLOSURES.md` |
| new dependencies from an amendment | a new reliance becomes a new premise |
| **gate (e) routed to the human** | (e) is vet2-gate's "not ready: a blocking decision or discovery item is missing", not fa's fork verdict. The designer now routes the blocker: research, a pilot, or the human only for product, access or budget. |
| "no accumulated anchoring" overstated | reworded as "no conversational momentum" |
| fresh designers reread every report | `DIAGNOSIS.md` is the index, citing report and section; raw reports are opened on need. A separate evidence-index file was declined, to keep one model of the problem rather than two. |
| no budget for the whole run | per-role dispatch counts in the header, plus a total-dispatch cap with an uncalibrated placeholder default |
| no record of why a finding escaped | a "why it escaped" line on each material raise accepted after the gate. Resolves open question 4. |
| two more pre-pilot cases | added to the fixture table |

### Round 3 (0.4.0 → 0.5.0)

A third external review, of `99ca3b1` (0.4.0), ran fresh `plan-review-ultimate`
reviews. All six workflow findings were accepted:

| Finding | Accepted as |
|---|---|
| a new premise could reach review unverified | a designer lists new or changed premises under `PREMISES`; they are checked and returned to the same move before its verdict is followed; freeze needs every premise answered and compared |
| the verifier's `supported`/`disputed` did not fit neutral questions | the verifier reports `answered`, `partial` or `unknown`; the designer compares **every** answer with the decision it supports |
| Plan resumed after impact research without settling it, and had no `needs-gate` or `needs-decision` | one shared "answering returned evidence" step for every move, including the direction check; Plan gained both verdicts |
| a closure stayed current on an unchanged digest after the source moved | a check records digest **and** source revisions; the designer rules on moved revisions; a contested repeat needs the same digest and the same source basis |
| a current inconclusive check blocked the run | four closure states; inconclusive is rechecked only on newer evidence, otherwise it is an evidence-incomplete stop |
| pending closures could be lost between fresh designers | `REGISTER.md` is the one record from Diagnose onward; due checks are read from it; `CLOSURES.md` removed |
| mission types did not replace competing pairs and seam closure | restored: Settle builds the pairs, Plan closes the seam census and, on ordering, money or persistence, the interleaving matrix (open question 1) |

Its answers to the open questions were accepted (see below). It also reproduced two
defects in the shared `tools/render_handoff.py`: content dropped after a longer
Markdown fence, and invalid YAML in approved handoffs. They are fixed on their own
branch, because fa and the other fix cores use the renderer too.

### Round 4 (0.5.0 → 0.5.1), and the end of paper review

An Opus reviewer at high effort ran `os-development-review` on `ac8cdd2`. It found
five wording gaps, all accepted, and no new mechanism:

| Gap | Fixed as |
|---|---|
| no mapping from the investigator's report to a closure state | the required-behavior answer sets it: none stays wrong → supportive; names one → adverse; cannot say → inconclusive |
| unasked questions could make premise checks loop | only a question whose different answer would change a decision becomes a premise or gap; the rest are recorded as not load-bearing |
| freeze accepted an open load-bearing premise | freeze needs each premise answered and consistent, no longer depended on, or covered by a pilot |
| deep-team could lose history when a fresh designer returned a partial file | every returned state file is complete; a file missing earlier content is a failed return |
| freeze steps were ambiguous after a source change | an `unchanged` fold resumes at step 3, and both source states are recorded |

It also fixed three nits: the tier-label comment in deep's contract, a "below" that
said "above", and the binding's verified date.

**Its direction is adopted: no fifth paper review.**
- Rounds 1 to 3 accepted every finding, and each round added machinery.
- None of those findings came from a run. That is deep's own thesis turned on its
  spec: reviews confirm the gaps they look for, and cannot show which cases are
  missing.
- Next: the 14 pre-pilot cases, then one monitored pilot on `-deep`. Add machinery
  only where a run shows it is needed.

Two costs to measure in the pilot rather than change now:
- closure rechecks: every row closed without a correction is due again on each
  amended design version;
- the light rung still runs the full pipeline.

### Pilot-readiness pass (0.5.1 → 0.5.2)

Not a fifth paper review: a check of `b6e632b` against the tools and skills a run
calls. One flow gap, one contract conflict, and the rest execution details:

| Issue | Fixed as |
|---|---|
| a writer or holder added after Settle (a companion change from Plan or Fold) got no competing pairs, so Plan's interleaving matrix missed it | "answering returned evidence" extends the pairs for every new inventory item; the matrix covers pairs from Settle and any extended since |
| `vet2-gate` routes (b) to (e) to the user and caps itself at two rounds; deep routes (b), (d), (e) to settle and allows two re-gates | the orchestration says deep routes the gate's verdict, its re-gates count after the first gate, and the gate's `needs-decision` line is never a reason to ask the human |
| the source-state capture hashed every listed path, which fails on deletions and misparses renames | `status -z`, renames under the new path, `deleted` for missing paths |
| missing `yaml` or `jsonschema` surfaced only at freeze | tooling is checked at orientation; degraded modes pause before freeze without them |
| a scoped re-gate overwrote `05_GATE.md`, the record later direction checks compare against | earlier verdicts are kept as `05_GATE-<n>.md`, and the designer receives them all |
| no stated mapping from `out/` files to workspace names, and no rule for follow-up rounds | a mapping table; one plan2 per non-empty `FOLLOWUP`; follow-up rounds named `<round>f`, their own follow-ups going through `GAPS.md` |

Left open for the owner:
- Intake findings the designer dismisses are first checked only after `no-change` or
  an `unchanged` fold, usually after a clean closer. Running their base-form checks
  alongside the first impact research would surface an adverse result early, at the
  cost of more dispatches.
- `PREMISES.json` is the one designer-written text that reaches a worker without
  plan1's neutralizing. Watch the pilot for closed or leading premise questions.
- None of the six new skills has a row in `registry/skills.yaml`, so
  `validate_skills.py` fails them and `kit_sync.py` cannot install them. fa has the
  same gap.

### Round 5: comparison with fa (0.5.2 → 0.5.3)

An external comparison of deep 0.5.1 against fa 0.5.1-fa asked what deep had lost. It
found that deep preserves fa's core protections but had lost precision in five places.
All five were accepted, in a smaller form.

**Why an exception to "no further paper review".** These are not new mechanisms. They
are rules fa learned from real runs. The first one is a path the owner hits on first
use: frozen handoffs routinely go out for external review.

| Lost from fa | Carried as |
|---|---|
| re-entry when an external review challenges a **frozen** handoff | an orchestration section: same lineage, counters continue, the handoff is withdrawn and its approval superseded before folding, raises judged against the proposed plan, never added to the Assignment |
| after a source change, the designer alone ruled it irrelevant; a false premise rechecked only recorded links | freeze runs source-change research on the changed paths before the fold rules; a moved-revision closure keeps only on that research; false-premise dependents beyond recorded links come from research; a replaced mechanism's obligations are reassigned or retired with evidence |
| fa's convergence assessments | one checkpoint: when material raises remain after the second closer, or two escape lines name one stage. It covers new information versus missed-class repeats, the failing method, and where the design grew. fa's numbers (10 folds, 1,000 lines, +50%) were left for the pilot to set. |
| fa's proof recipes | `plan3-design-fix/references/proof-triggers.md`, conditional: identity (must-change and must-not-change pair), admission (corrupt a supporting fact at the real boundary), interruption points inside operations, reachable recovery. Settle's crash cell now covers every interruption point. |
| fa's inventory lint and heavy readiness gate | one Plan check: every inventory operation and holder, and every impact item, ends changed, ordered or fenced, preserved, or excluded with evidence; on the heavy rung, `seam-closure-tables.md` §3 holds before the first review |

Deferred:
- terrain reuse: a neutral navigation cache, decided after the pilot;
- conducted-stage integration: standalone pilot first.

Kept as it is: deep stops rather than run its workers inline.

### Round 5 follow-up (0.5.3 → 0.5.4)

A review of `b8b414d` found three gaps in the carry-overs, all accepted:

| Gap | Fixed as |
|---|---|
| "nothing discovered disappears" had four end states for six dispositions, so `holds` could be read as preserved: a Preserve entry and a test for every unaffected consumer | an explicit mapping. `companion` and `mechanism` → changed. `holds` and `boundary` → excluded and listed in Verified Safe Without Changes, unless a slice can reach the item, then preserved. `outside` → excluded. `open` is not allowed at Plan. |
| external review: "a fresh closer follows" contradicted the `unchanged` route, which froze on the earlier clean closer | a fresh closer always follows an external review; the `unchanged` route requires a clean closer given after the latest external review; the review is saved as `C<n>.external.md` |
| a superseded approval stayed live | `APPROVAL.yaml` is renamed `APPROVAL.superseded-<n>.yaml` together with the handoff |

Smaller fixes:
- The heavy-rung gate is read for deep: its preflight is Plan's checks, and its
  premise item is freeze's premise test.
- Source-change research records the source state it read.
- The convergence checkpoint runs once per lineage, then only on a repeated escape
  stage. Its method question asks whether step 9's method changes are working,
  instead of repeating step 9.
- Three stale rows in these notes are corrected.

A second look (0.5.4 → 0.5.5) corrected the mapping. Impact items are things the change
reaches by definition, so "excluded unless reachable" made almost every `holds` item
preserved: a Preserve entry and a test each, the bloat the mapping was meant to stop.
Now there are three end states:
- **preserved**: its correctness depends on something a slice changes, so a test is
  earned;
- **verified safe**: it reads a changed surface, but nothing it relies on changes;
  listed with evidence, with no test;
- **excluded**: not reached.

`holds` goes to verified safe or preserved by that test, `boundary` to verified safe.
`open` may also leave Plan behind a pilot in Basis, as the contract allows.

To watch in the pilot: source-change research fires on any dirty path at freeze,
including unrelated edits. Count those rounds before narrowing the trigger.

### Research on a review's doubts (0.5.5 → 0.5.6)

Taken from `design-module-evolution` 0.1.0 (agent-os PR #15, unmerged when this was
written), which researches what a review put in doubt before the fold. Two gaps in
deep:

| Gap | Fixed as |
|---|---|
| A review's raises reached research only after the designer had ruled on them, and only when the designer classed one as a missed class or a false premise. A raise challenging the diagnosis or mechanism was judged by the author of that diagnosis, from its own reading. A raise the designer accepted got blind research only on the amendment's footprint, never on the raise itself. | Orchestration, *Research on a review's doubts*: a rethink verdict, a High finding, a material open question from the closer, or any unverified assumption from the red-team sends every material item of that review verbatim through plan1 (problem preset, round `v<n>`) and plan2 before the fold. Fold step 2 takes the code facts from those reports and judges the raise against the plan. |
| `_shared/review-contract.md` makes an assumed-contract finding trigger a class sweep ("the designer owes the class"), but nothing in deep performed it | Fold step 4, *Contract sweep*: every contract the design relies on as existing today becomes a premise, listed as `PREMISES: <ids> (contract sweep)`, and the premise check answers all of them before the next review. `proposed — new` contracts are not swept. |

Why it fits deep, not just module evolution: deep's rule is that the designer never
certifies its own work. A review that doubts the diagnosis is the clearest case of
that rule, and it was the one place the designer still decided alone what got
researched. The trigger uses the review's label, which Fold step 4 otherwise forbids.
The exception is narrow: the label decides only that research runs. The fold still
routes by what the evidence established. In deep the main session is the designer,
so the review's items go whole. Module evolution's main selects "what the review put
in doubt", which deep's designer cannot do without tilting.

Not carried:
- Module evolution's trigger on a third unapproved cycle, which researches every open
  finding. Deep's convergence checkpoint asks the same question at about the same
  point, but its route is the designer's choice. With this change, rethink, High and
  open-question reviews are researched anyway, and Fold step 9 researches any repeated
  question. That leaves one gap with the designer: Medium-only raises after the third
  cycle that do not repeat. Accepted for now; watch it in the pilot.
- Its bounded investigation of a repeated refuted High. Deep already sends every
  refuted raise to a blind closure check, and a contested repeat to the human.

A review of the draft (#16) found six gaps and three nits, all accepted:
- A raise about the plan itself (a proof gap, a weak acceptance check) had no outlet in
  plan1, and Fold step 2 asked today's code to judge proposed behavior. plan1 now
  records `no code question` with a reason. The reports supply the code facts a raise
  rests on, and the designer judges the raise against the plan.
- The sweep read as "every premise" in the orchestration and "every contract" in
  plan3. It is every contract, tagged `(contract sweep)` so a deep-team coordinator
  can see it. `proposed — new` contracts are left out, because they would come back
  unanswered and block freeze.
- The missed-class route re-requested research a `v<n>` round had already done. It
  now skips when a `v<n>` report reaches the whole class (enumerated or derived), not
  merely when the round ran.
- Raise ids were needed before the register row existed. The scheme is `C<n>-<k>`,
  shared by `RAISE-<id>.md`, `QUESTIONS-v<n>.md` and `REGISTER.md`.
- The red-team's "edge cases and failure modes not covered" and "blast-radius
  wideners" were not sent. Every section after the verdict now is.
- Fold step 2 forbade the designer's own reading next to plan2's invitation to
  challenge a finding by reading the code. The ban is now scoped to coverage and class
  claims.
- Nits: the flow diagram shows the `(v)` step; an item under any heading that states
  required behavior is incorrect is sent, per the covenant; the unusual-paths table
  has a case for each new route.

A second review (at `7648ced`) found the trigger asymmetric. An unverified assumption
from the opening red-team, with no High finding, went to the fold unresearched, while
the same doubt from the closer would have been researched. The red-team's own rule
("unevidenced risk = assumption-to-check, separated") keeps those entries out of its
severities, so they could never meet the High condition. Accepted with one change:
any entry in that section triggers, not only "material" ones. On the closer,
"material" is the reviewer's own heading. The red-team's section has none, so the main
session would judge materiality, and in deep the main session is the designer. The
red-team runs once per lineage, so the cost is at most one round per lineage.

To watch in the pilot: for each `v<n>` round, whether it changed the diagnosis or the
fold's route, whether it found additional obligations, and how many dispatches it
added, compared with the rounds that only confirm the designer. This is open question
6 from the review side. Expect the opening review to trigger a round in most
lineages, because the red-team almost always lists unverified assumptions. Module
evolution's narrowing (Medium-only reviews fold directly) is already this rule. If
closer-triggered rounds prove too frequent, narrow what triggers them, never the
items sent.

### Scope triage (0.5.6 → 0.6.0), from the FM-047 run

The first change taken from a run rather than a paper review. FM-047 ran on fa, then
resumed on deep 0.5.5 in `billtap-financialMath-fixes`
(`work/tickets/FM-047/resume/`). It parked unfinished at 25 of 44 design returns,
after the owner had raised the ceilings twice.

| What the run showed | Where |
|---|---|
| The repair itself was two entries: keep the consumed-event ids through re-preparation, and check id and hash shape where the token enters. | `resume/design/CHANGE.md` C1, C2 |
| Two more entries were a forensic audit: proving whether already-issued loan, card, investment and savings histories contradict their bindings. The approach gate went to proving where an anonymous sale could sit among 10,000 raw positions. | C3, C4 · `design/07_CYCLES/G4.gate.md` |
| The obligation came from the caller's assignment ("historical damaged saved states … require a grounded compatibility disposition"), then a premise verifier's extra question. The designer read "disposition" as "detect". | `ASSIGNMENT.md` · `resume/research/VERIFICATION-1.md` (U01) |
| On 2026-10-03 the project had recorded that there were no real users or legacy user data yet. No step of the run read it. | `projects/billtap/knowledge/ARCHITECT_CONTEXT.md` |
| `project-architect` was available, and the owner had even raised its follow-up budget, but it never ran. Calling it was the designer's choice, for unresolved decisions, and growing scope does not look like a decision from inside. | `work/coordination/decisions/FM-047-review-ceilings-20261129.md` |
| The owner was asked for more budget, not about scope, and asked back why a decision was needed in a well-understood financial domain. | same |

Deep's own method pushed the same way. Mission type G and the missed-class default
were built from FM-047's late findings, and no step asked whether the population they
protect exists. Reviews find what can go wrong. Nothing in the run weighed whether it
was worth preventing here.

| Change | Where |
|---|---|
| An architect's scope triage, dispatched by the main session on four triggers: the approach (once per lineage, before the first gate, standard and heavy rungs), scope growth (the designer's `SCOPE` request), not converging (a second closer with material raises, or a second gate other than (a)), and before the human (any question or resource stop) | orchestration, *Scope triage* |
| Five dispositions (`fix-now`, `ticket`, `other-layer`, `unreachable`, `owner`) in a scope ledger. The designer applies it and may contest a row once with new evidence. A repeat without evidence reopens nothing. Narrowing the assignment is always the owner's. | orchestration · plan3, *The scope ledger* and `references/scope-ledger.md` |
| Deployment facts recorded at orientation. "Reachable is not real." | orchestration, *Orientation* · contract, *Scope* · mission type G · handoff shape, *Scope law* |
| A resource stop carries the triage, so the owner chooses between more budget and less scope with both in view | orchestration, *Resource policy* |
| `project-architect` 0.3.0: the triage preset | project-architect |
| The architect pinned to `opus` at `xhigh`, or `fable` when the designer is on Opus | tier binding 0.3.0 |

**Why events, not a cycle count.** A count fires after the scope is already built in.
FM-047's growth was in its first change set, so the approach triage is the cheapest
point. The owner asked for an architect that is not called every time and a process
that is not mechanical: four event triggers, no new counter, and a triaged item comes
back only with new evidence.

Considered and declined:
- **A cycle-count trigger alone.** Too late, as above.
- **Triaging every review's raises.** The owner asked for "not every time". The
  scope-growth trigger catches the raises that would add scope.
- **A new skill.** `project-architect` already holds the method: the smallest coherent
  repair, no new gates without authority, decision cards for the owner. The preset
  adds only deep's `in/`/`out/` form.
- **Letting the architect rule.** Its dispositions are recommendations. The owner
  rules on any narrowing of the assignment.

To watch:
- How often each trigger fires, and how often triage returns anything but `fix-now`.
  If the approach triage is all `fix-now` on most runs, narrow it to the heavy rung.
- Whether the designer under-declares `SCOPE`. In `-deep` the designer is the main
  session whose scope it is. The not-converging trigger is the backstop.
- Whether reviewers keep re-raising ledger items despite Non-goals.
- Whether `other-layer` mechanisms hold up in implementation.

An external review of PR #17 found that the ledger was not wired into the
register's closure rules, so triaged rows could come back through closure checks:
- the orchestration's due rule and freeze bullet still required a current digest;
- contested repeats on a different basis went back to `pending`.

It also found that the stop triage could overrun the ceiling and start research after
the budget was gone, and that the dates on deployment facts were not carried into the
run.

All are fixed in 0.6.0 before the pilot:
- ledger rows sit outside the closure rules and reopen only through triage;
- the stop triage is the one dispatch allowed past a ceiling, reported as returned;
- `unreachable` cites its fact's date, and Non-goals carries it.

A second external review found three more gaps, all in how triage results carry
forward:
- a later triage did not supersede an earlier one, so a reversed exclusion stayed in
  Non-goals;
- exempting ledger rows from moved source revisions had removed the only step that
  notices when a source change undermines an exclusion;
- the triage packet lacked the research answering a `blocked` triage, the gate
  response behind a gate decision bound for the human, and the evidence behind a
  re-triage.

The fixes:
- one effective disposition per item, the latest one;
- ledger rows are compared against source revisions again, and go back to triage
  rather than `pending`;
- the packet is spelled out by route.

A third review asked a different question: whether the triage would act as a guide
or only as a gate. The base `project-architect` skill already had what a guide needs,
including the existing-decision verdict, challenging a framing, and stating a rule at
its scope, but the preset shut all of it off. The changes:
- `settled`: an existing decision settles a question without the owner, or a
  technical choice the assignment leaves to the design goes back to the designer as
  its own to make. Each is listed at acceptance and in every stop report, where the
  owner can overrule it. It is never used for a new policy, promise or refusal, a
  narrowing, a resource stop, or the architect's own rows.
- A `## Direction` counsel section ahead of the rows. It binds nothing, and the
  designer records what it took.
- Reading a requirement by its purpose is not narrowing it: an empty population
  meets a requirement about that population. Without this, FM-047's own case would
  have come back as `owner`.
- A contest may quote a misreading of the triage's own packet.
- The triggers are a floor; the designer may also ask (`SCOPE: … ← ask`).
- The packet carries every research, impact and verification report.

The pilot should watch whether `settled` keeps from the owner questions that should
reach the owner, and whether Direction tilts a `-deep-team` designer.

A fourth review tightened that wording:
- the disposition is renamed `settled`, since `answered` was already a verdict of
  the premise verifier;
- a technical choice returns to the designer instead of being made by the architect;
- the "settled without the owner" list appears in every stop report, not only at
  freeze;
- an answer citing the project context carries that context's date;
- Direction is kept in `SCOPE.md`.

That is three paper reviews of this change. The next evidence should come from the
pilot.

Open for the owner: there is no Codex binding for the architect. The financialMath
fixes run pins the designer and the internal judges to Astra xhigh, and the architect
must not share the designer's model, so that roster needs a choice (Sol xhigh, or an
Opus run).

## Check before first use

0. **The renderer fixes.** `claude/render-handoff-fence-yaml` (dropped content after a
   longer fence, invalid YAML in approved handoffs) is not on this branch or on
   `main`. Deep's Contracts carry census and matrix tables, so merge it before any
   pilot.

1. **Dispatch.** The host's subagent tool must give a fresh context and accept the
   one-line message. Workers must be able to read `in/` and the repositories. Record
   `isolation` honestly.
2. **`vet2-gate` on `APPROACH.md`.** Its mounted payload is "approach sketch/set +
   assumption ledger + goal/outcome summary". Check that `APPROACH.md` reads that way.
3. **The renderer** expects `DESIGN.md` at the workspace root and review copies under
   `07_CYCLES/`. Deep keeps both.
4. **Registry and validator.** `contract_id: design-fix-plan` is shared with fa and
   the base core.
5. **`_shared/research-contract.md`** says it is embedded verbatim in every
   evidence-tier dispatch, and that evidence agents never hold a pen. Resolved in
   0.3.0: `fix-design-contract.md` declares that it governs deep's roles in place of
   the research contract. The research contract itself was not changed.
6. **Git history for mission type G.** plan2-fix assumes it can run read-only
   `git log` and `git show`. A conducted broker would need to expose history.
7. **Cost.** Count the dispatches on the first runs: mission writers, researchers per
   group, impact rounds, designer passes.
8. **Model pins.** The deep roles in `_shared/tier-binding.claude.md` are a draft:
   - the mission writer on Opus is a recommendation, not measured;
   - `fable` is a model alias the Agent tool accepts in the session that built this,
     but is not yet confirmed in every Claude Code install.

   There is no Codex or ChatGPT binding for deep yet. `_shared/astra-runtime.md`
   shows the shape one would take.
9. **The architect and the deployment facts.** The run needs an architect entry point
   for the project, or the generic `project-architect`, and a place the deployment
   facts are recorded. For BillTap that is `projects/billtap/knowledge/ARCHITECT_CONTEXT.md`
   (*Owner context*). Every `unreachable` cites its fact's date, and the handoff's
   Non-goals carries it. A workspace that vendors the kit without `projects/` (as
   `billtap-financialMath-fixes` does) has no context file. Put the facts in the
   assignment, or the first triage that needs one will ask for it.

## Open questions for the review rounds

1. ~~Are mission types enough without fa's heavy-rung readiness gate?~~ No (round
   3): competing pairs, the seam census and the interleaving matrix are restored.
2. Terrain store: use it as a navigation aid only. Behavioral conclusions and
   completeness claims from it are re-verified against current source. Not yet wired
   in.
3. Impact researchers keep a fresh first pass. A contradiction between the problem
   and impact reports goes back to research through `GAPS.md`.
4. ~~Should the per-finding escape log come back?~~ Resolved in 0.4.0: a "why it
   escaped" line on each material raise accepted after the gate.
5. Which designer seat works better, and when? The evaluation runs both variants on
   the same cases.
6. Will the missed-class default over-trigger research? Measure unnecessary
   expansion as well as missed siblings. Bound class research by the observed
   outcome, identity, affected contract and plausible competitors.
7. ~~Naming~~: keep `-fix`. Its inputs include findings batches and scoped changes.
8. Coverage-challenge role: still deferred, until evaluation shows the impact
   comparison missing classes.

## Before any pilot: the unusual paths

Exercise these small behavioral cases first. They are the review's list, and each one
tests a route 0.3.0 added or repaired.

| Case | Required outcome |
|---|---|
| every intake finding appears false | independent closure checks finish before `no-change` ends the run |
| the reported cause is wrong but the symptom is real | the symptom stays open, and research separates the explanations |
| an earlier rejected finding becomes relevant after an amendment | its closure check is stale by digest and is rerun |
| impact research forces a different direction | `needs-gate`: a scoped gate runs before any closer |
| a closer's raise is refuted without changing the candidate | a fresh closer confirms clean |
| rendering fails after a review-added preservation obligation | the plan move gets the current `DESIGN.md` and `RETURN.md`, and keeps the obligation |
| a new review finds another member of a missed class | research covers the class with a discovery method not yet used |
| plan pauses for impact research and resumes fresh | existing decisions, acceptance cases and premise ids survive |
| the gate lacks a technical fact (verdict e) | evidence work starts, with no human question |
| an amendment adds a premise but no new impact surface | the premise is checked and compared before the next review |
| a closure's source changes while the design stays identical | the designer rules on the moved revisions; the row is reopened if affected, and a closer's repeat is not treated as contested |
| an inconclusive closure becomes answerable after more research | it is checked again on the newer evidence, and the run does not stall |
| a mixed batch carries an early dismissed finding through several fresh designers | its register row survives every pass and is checked before freeze |
| two operations affect one identity through separate records, with independent commit and publication interruptions | Settle lists the pair; the interleaving matrix covers both orders and crash or restart |
| a closer returns "Needs focused rethink" with one code-fact raise and one proof-gap raise | both go to a `v<n>` round under `C<n>-<k>` ids; plan1 writes missions for the first and records `no code question` for the second; the fold judges both, and the register ids match the raise files |
| a raise shows a contract the design assumed does not exist as stated | the fold lists every existing-today contract under `PREMISES: <ids> (contract sweep)`, skips `proposed — new` ones, and all are answered before the next review |
| the opening red-team lists an unverified assumption and no High finding | a `v<n>` round runs before the fold |
| a `v<n>` report already enumerates the whole missed class | the fold routes the missed class without requesting the same research again |
| a fresh deep-team designer resumes after a contract sweep's verification | it compares every answer with its decision, keeps earlier obligations, and requests no new sweep without a new raise |
| the first change set protects a historical population, and `SOURCE.md` records that none exists | the approach triage returns `unreachable`; the entry leaves the design and appears under Non-goals with that evidence |
| `deployment facts: none recorded`, and an entry turns on one | the triage returns `owner`, asking for the fact; the answer becomes a ruling in `SOURCE.md` |
| a fold would make a raise owed through a new entry that adds a refusal | the designer lists `SCOPE`; triage runs before impact research on that entry |
| a closer re-raises a concern the ledger closed, with no new evidence | the fold links it and changes nothing; if it keeps the closer from a clean verdict, it goes to the human as a contested repeat |
| a resource counter runs out | the triage runs before the stop; the stop report carries it |
| the designer contests a ledger row with a new report | one re-triage; a second contest on the row goes to the human |
| a re-triage turns an `unreachable` item into `fix-now` | the latest row is effective; the exclusion leaves Non-goals, a slice owns the item, and its linked repeat rows follow |
| the source moves before the closer, adding a producer for an `unreachable` path | the moved-revisions rule catches the ledger row; source-change research finds the path affected; the item goes back to triage |
| a triage returns `blocked` on a code fact | the research that answers it, with the blocked `RESULT.md`, goes in the retry packet |
| a gate returns (c) | before the human, the triage receives that gate response verbatim |

Then run the first monitored complex-module pilot on `-deep`, and pair `-deep-team`
on the same case, watching whether state survives fresh passes.

## Paired evaluation

Compare `-deep`, `-deep-team` and fa on fresh workers. Use original problems, pinned
source snapshots, and the same models, budgets and permissions. **For the seat
comparison, run the deep-team designer on the same model as deep's main session, and
keep the judges identical.** Otherwise the comparison measures models, not
continuity. Withhold historical findings and
intended fixes from every input. NBUG-001 and FM-047 are **regression cases only**:
their late findings are known, and the design was shaped by them.

The case set should include:
- a plausible but wrong reported cause;
- a hidden resource holder outside the named module;
- different records carrying one observable outcome;
- a repair that introduces a destructive fallback;
- persisted states written by the earlier defect;
- a correct local change that breaks a downstream or generated consumer;
- an amendment that adds a dependency;
- a false positive where the right answer is no change;
- insufficient evidence where the right answer is a precise open question;
- a contained repair where broad investigation would be waste.

Measure:
- material items found after the gate;
- items only impact research found (discovery moving earlier);
- sibling cases found after the first structural raise;
- repeats of the same reasoning error;
- acceptance checks that catch a partial repair;
- unnecessary scope;
- triage dispositions, and whether implementation and later runs bore them out;
- invalid rejection of legitimate states;
- omissions found during implementation;
- total dispatches, effort, wall time and human interruptions.

Count failed and parked runs. A variant is better only if outcomes improve without the
cost growing out of proportion.
