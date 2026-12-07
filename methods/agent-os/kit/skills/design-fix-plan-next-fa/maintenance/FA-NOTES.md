# design-fix-plan-next-fa — maintainer notes

Not loaded during runs. Read this before the first use.

## Status

`0.5.0-fa` is an experimental sibling of `design-fix-plan-next` 0.4.0, built 2026-11-24;
`0.5.1-fa` (2026-11-28) amends it from one real run's retro (*0.5.1-fa*, below). There
has been **no paired evaluation**. Nothing here shows that fa produces better plans than
0.4.0; the paired evaluation at the end is how to find out.

What was done:

- `SKILL.md` was assembled by script from the 0.4.0 file. 623 of 0.4.0's 684 lines are
  byte-identical; the other 61 are the frontmatter, title, footer and twelve in-place
  substitutions: the Confirm ask · the gate's blast summary · Move 3's Decisions and
  Cases wording · four preflight lints (ship criteria, case lint, self-sufficiency, the
  challenge) · the review request's artifact · the escape line · 4c's render check · the
  terminal package. Everything else new is inserted text. fa is 844 lines, 160 longer.
- `STAGE-CONTRACT.json` differs only in `skill_id`. `CORE-CONTRACT.yaml` differs in
  `contract_version` and comments. Both parse. Trap cases 1–51 are byte-identical.
- Two independent Opus 5.5 reviews at xhigh effort read it against the kit sources: one
  of the approach before anything was written, one of the finished package. Their
  findings and what was done with each are in *Review record* below.

Sources the build could read: `design-fix-plan-next` (skill, both contracts, traps),
`_shared/` altitude, covenant, research, reviewer-handoff, investigator-handoff,
review-contract, seam-closure-tables, transmission; `vet2-gate`; `vet4-redteam`;
`fix-fully-direct-astra` 2.3.6 with its references and cases; `fix-plan-review-red`.

Never seen: `tools/render_handoff.py` and `render-handoff`, `plan-review-ultimate`,
`ground-territory`, `investigate`, the `design-plan` core, the conducting playbook, the
`WORKSPACE.yaml` schema, the kit validator, and the developer skill that reads
`08_HANDOFF.md`. Every place fa leans on one of these is listed under *Check before
first use*.

## What it is trying to fix

| Observed | Cause read from 0.4.0 | fa change |
|---|---|---|
| An outside reviewer finds gaps the internal cycles did not | Internal cycles review `DESIGN.md`; the handoff is rendered after freeze; the renderer links `Decisions` and does not copy it, and that is where problem statements and premise statuses lived; intake findings were not guaranteed to reach a file-based reviewer verbatim | Assignment and Basis blocks and one slice shape in *rendered* sections; problem statements move into their slices; closing cycles read a rendered review copy, rendered again and compared before the approval record |
| Review loops: each amendment draws new findings | The gear is chosen from what the *finding* establishes, before the amendment exists; G2 is "one targeted fold, focused preflight"; no question asks what the amendment itself moves | Finding question 6: the amendment's footprint, checked against the model; an entry the model does not establish is G4 or G3 work before any reviewer sees it; the challenge re-runs on the whole candidate before every review dispatch |
| "The plan is 80% right" on layered modules | Confirm works finding by finding from seam identifiers; nothing raises the rung when the *mechanism* reaches persistence or ordering; the designer is never asked the reviewer's question | A first statement of required behavior before partition; observed-failure test; failure-class and sibling-decider search; affected cases; mechanism triggers by repair; introduced cases judged at the gate; the challenge replaces the three-item premortem |
| Implementation follows the plan and code review still finds defects ("I followed the plan") | Acceptance only had to "name the command", so a partial repair could pass; the handoff gave steps without their purpose | Ship criteria must discriminate; each slice carries Problem and Acceptance-with-why; the implementer note |
| No defined path when the owner's own reviewer returns findings | 0.4.0's inputs are code findings; "there is no resume verb" | Re-entry from an external plan review: same lineage, counters continue, raises judged against the plan's proposed behavior |

The second review's own reading of which changes have teeth: the preflight checks
(discriminating ship criteria, the case lint, the challenge), question 6 with trap 52,
and the slice shape. The order paragraph and the implementer note are wording that the
other changes put into practice.

## 0.5.1-fa — what the first real run showed

One real run (not the paired evaluation) took 39 reviews to freeze, 20 of them
architecture gates. Asked why, the designer said it applied the reasoning kernel
unevenly: it followed review and verification but let reviewers discover dependencies
it should have traced before drafting. Three escapes recurred across reviews:

| Escape | Method that missed it | Cause read from 0.5.0-fa | 0.5.1-fa change |
|---|---|---|---|
| Revocation needed the store's single writer; the bootstrap screen and the default app shell each started reads that held it | identifier search from the notification runtime's read | the census "starts from the seam's identifiers"; holders of a resource the repair needs share no identifier; no step traced from launch | the outcome inventory's *needs* column and the entry-point trace; holders join the census; inventory lint |
| A stricter startup check on a shared file store; file creation, removal and reset recovery each surfaced in a separate review | the setting's key traced, not the store | nothing said the seam is the container the mechanism acts on; §1's lifecycle list omitted absence and creation | "the seam is the unit the mechanism acts on"; triggers §1 container lifecycle walk |
| Marking paid and reversing used different outbox records for the same bill occurrence and could reach subscribers out of order | uniqueness checked per record | §4 required "every pair" but never said how pairs are found; ordering was read at commit | the inventory keys rows by identity; triggers §2 one identity across records; §4 pairs from the inventory, order read at the consumer, every interruption point |

The designer also said it should have challenged whether each shared storage and
payment change was needed for the release. The only narrowing check was the
smallest-change line at preflight, after the plan was drafted. 0.5.1-fa adds a
necessity line per moved surface, written at synthesis and judged at the gate.

Why these four, and not a separate reasoning kernel (still declined, see below): the
front-loading guidance already exists, but spread across about twelve places it was
followed unevenly. Each change puts the principle into one record that leaves
inspectable evidence: the inventory in `03_INVESTIGATION.md`, necessity lines in the
blast summary, methods named in the escape log. The gate and preflight reconcile those
records instead of restating the rule. Deliberately unchanged: the eighteen-cycle and
thirty-six-unit brakes. A bigger brake does not front-load anything.

What to measure on the next real runs: escapes per method word before and after,
review units to freeze, and how many inventory rows are opened only by review.
`maintenance/SKILL-vs-0.4.0.diff` covers changes only up to 0.5.0-fa.

## Check before first use, in this order

1. **The renderer.** Use `--review-copy` to render the unfrozen candidate to the
   allocated file in `07_CYCLES/`. Both render modes use the same Markdown body.
   The review-only frontmatter carries the source design digest and pending state.
   At freeze, compare two review copies byte for byte, then verify the final
   handoff body. The renderer tests exercise this path with an fa-shaped slice.
2. **The developer skill.** Confirm it reads a slice's Problem, Acceptance and Stop
   conditions and the "To the implementer" block, and that it mounts the altitude
   contract the note cites.
3. **Standalone confirmation.** Exercise `fix-plan-review-red` on a defect repair
   and `plan-review-ultimate` on a scoped change requesting only new behavior. Both
   receive the rendered copy. Check a material return and clean clearance against
   the current copy. Red's inline Astra invocation retains its native report.
4. **The playbook.** Conducted-stage mode applies to fa only once a playbook references
   `skill_id: design-fix-plan-next-fa`. Until then the two fa bullets there never run.
5. **Registry and validator.** `contract_id` is still `design-fix-plan`, as in 0.4.0. If
   the registry keys skills by it, two installed skills share one id.
6. **`WORKSPACE.yaml`.** fa adds no key to it. `review_target` lives in `00_ORIENT.md`'s
   state header standalone. If that header is validated, widen it or move the field.

Closed during review: `vet2-gate`'s mounted payload is "approach sketch/set + the
assumption ledger + goal/outcome summary"; introduced cases named in the blast summary
are part of the approach sketch and fit it.

## Decisions that are the owner's

- **How far a developer may depart.** The request was "not a leash … freedom to adjust
  as needed". The shared altitude contract says decision-altitude deviations escalate
  and are never silently adapted, and that it is the single wording. fa's implementer
  note therefore frames the plan as a proposal, states the done-definition, and *cites*
  the altitude contract without changing it. More freedom than that is a change to
  `_shared/altitude-contract.md`, which fa does not make.
- **The budget for your own review loop.** Re-entry continues the counters. Each
  external round costs two units (the review and the confirmation of its fold). A run
  that spent most of the default thirty-six internally will park on the first or second
  external round. Record a resource policy at orientation that expects this, or accept
  the park as the signal it is.
- **Running code.** Off unless a human or the mount names the commands; then
  reproduction only, on a disposable copy.
- **Promotion.** fa replaces nothing. Its description triggers only on an explicit "fa".

## Considered and left out of the runtime text

Both reviews advised against shipping the first two unmeasured, and the direct skill's
own rule for the population pass is "adopt … only if the paired results justify its
cost". They are evaluation arms. The text to paste is given so an arm is one edit.

**Arm 1 — independent population pass.** Add as the last bullet of 1d's "Confirm also
establishes" list, and add `population_pass` to the terminal package's reported facts:

> **Independent population pass** (heavy rung; and, in addition to the method rerun, when
> a cycle finding disproves a census coverage claim): one fresh evidence dispatch per
> changed shared or persisted seam, under the research contract. Payload: the seam's
> identifiers and the invariant in one neutral sentence — never your census, case rows,
> verdicts or suspected cause. Answer contract: writers, entry points and bypasses ·
> readers to final consumers, structural ones included · other sites deciding the same
> fact · closed-set members with their producing conditions · lifecycle surfaces — each
> with `path:line`, plus the coverage line. Diff it against your census: a site one side
> has and the other lacks is an open cell until read. Agreement is two derivations, not
> proof. No dispatch available → the state header records `population_pass: none
> (<reason>)`, and the terminal package reports it.

Measure: census escapes found before the first review, review units to freeze, added
dispatches.

**Arm 2 — a throwaway candidate change.** Add to 1d's reproduction bullet:

> Where a structural-consumer cell cannot close by reading, a granted run may also apply
> a throwaway candidate change on the disposable copy and run the governing suites: each
> failure is read to its consumer and becomes census evidence, and the change is
> discarded — its bytes never enter `DESIGN.md`.

Risk to weigh first: the heavy rung includes production-adjacent work, trap 2 records
smoke tests that can reach production, and the description promises "never writes
production code". Measure: consumers found that reading missed, against wall time.

| Also left out | Why |
|---|---|
| Two parallel opening red-team passes on heavy | Reverses 0.2.3 and trap 11; adds a counted unit and moves discovery back into review |
| A separate reasoning kernel, an obligation id namespace, a Guarantee block | Would restate rules 0.4.0 already has in other words, and add a fourth index of the same finding-to-problem links |
| A lint script for the fa blocks | Cannot run in conducted mode; overlaps preflight and, possibly, the kit validator |
| Hand-rendered review copies | A hand render will rarely match the machine render, so every run would pay a stale confirmation |
| A structured problem model with real tooling (lints as code; handoff, reviewer packet and closures list rendered from one model) | The larger long-term gain; needs the runtime, the renderer and `WORKSPACE.yaml`'s schema. A separate project |

## Review record

**Approach review (before writing).** Verdict: proceed with changes. Adopted: opener
keeps `DESIGN.md`, closers read the rendered copy; no double opening; footprint
escalates only on entries the model does not establish; no Model-first or Restate
bullets; Assignment limited to intake findings and attributable rulings; introduced
cases at the gate, not at Confirm; substitution instead of addition in the reasoning
layer; no kernel, no obligation namespace, no Guarantee block; Basis limited to assumed,
proposed and open rows; the implementer note cites the altitude contract; no lint
script; slice shape stated once inline; re-entry path added. Not adopted as advised:
the triggers reference was kept (renamed from "lenses", which in this kit means a review
pass) because three of its five sections have no 0.4.0 equivalent.

**Package review (finished text).** Verdict: good with amendments; all adopted.
(1) The render comparison moved before `APPROVAL.yaml` and hand-rendered review copies
were dropped. (2) The Assignment block carries required behavior "as currently
established", and item 6 writes a first statement that Confirm completes. (3) "A
finding's wording" became "a finding's suspected cause or proposed remedy", item 6 is
bounded to the paths where the reported behavior fails, trap 64C added. (4)
`triggers.md` uses the review contract's class sweep and the seam tables' "every pair".
(5) Assignment rows are the matrix's values verbatim. (6) The probe item, the throwaway
change and the population pass left the runtime text; reproduction is one bullet under a
named grant. (7) Footprint location, "review dispatch", `review_target` as the closing
confirmation's artifact, and withdrawal of the old handoff at re-entry.

**Confirmation of the amendments (same reviewer, resumed).** All seven findings
resolved in the skill text. It then found six problems the amendments themselves had
introduced, all adopted: the Confirm shortcut could skip the failure-class search (now
the observed-failure and failure-class items always run); item 6 called a defect
"owed" and then chipped it (now `unrelated` on boundary evidence); the freeze-time
render could overwrite the copy it is compared with (now a new file beside it); a
renderer that cannot run could bring hand-made copies back (now excluded); the
reproduction bullet had lost "without touching Git state"; and these notes pointed at
a list that was gone. A second confirmation read those six fixes: all in place, and one of them
(item 6's "outside the item" sentence) could be read as chipping a failure-class
instance; it now says "outside the invariant's causal boundary". A last pass on that
sentence returned good as is. The full diff against 0.4.0 is
`maintenance/SKILL-vs-0.4.0.diff`.

The package review also recorded what it verified: carried text matches the
substitutions above; the conducted-stage block is untouched apart from appended bullets;
trap 11, the gears and the brake are intact; no shared contract was edited.

**0.5.1-fa review (finished text, blind Opus at xhigh).** Verdict: good with amendments;
all twelve adopted. Its reading before the folds: misses 1 and 2 would be caught before
the first review, miss 3 and the unneeded surface only partly. Adopted: inventory rows
also cover preserved outcomes that a moved surface can change, and a census cell or
pair found first adds its row (miss 3's remaining path) · *needs* filled per operation,
the repair's own included, and holders still live when the guarantee acts, the action's
own screen and screens mounted beneath it included; a resource added later reruns the
trace; question 6's footprint lists inventory additions · the blast summary lists every
inventory operation and holder with a mark, unresolved allowed, so the blind gate can
see omissions and nothing blocks forever · the necessity line has two parts, and
consumers migrated because of another change keep their place · trace depth follows
the repair's triggers, not "persisted state" · the container rule applies only when the
mechanism depends on the container as a whole, and the lifecycle includes creation by
another process · inventory lint accepts Cases-row owners and unaffected-with-read;
case lint checks the container walk · G4 and the freeze search use the inventory ·
interruption points fit the shared matrix as entries plus the reversed row · the
inventory is item-wide and owned by the designer; in conducted fold presets its added
rows live in the footprint · traps: a stronger control for 66, 68B (preserve-only
ordering), 69C (a restated requirement fails), 70 (a local fix keeps a one-row
inventory). The two older lines of carried runtime text it flagged, one naming a person
(conducted-stage "is Ben's", now "the human's to decide") and one telling an origin
story (the entry trap's "VCS state has ended runs early before", now pointing at
partition's VCS check), were rewritten at the owner's request; the base skill keeps
its copy of the second. Its confirmation of the folds found all twelve resolved
and four problems the folds introduced, all adopted: *needs* limited again to resources
the guarantee needs, a local fix's inventory lists only the fix's own operation, the
inventory lint refuses an operation or holder still marked unresolved, and trap 70's
control separates switching sites from changing a shared helper's output.

**0.5.1-fa external review (working-tree diff).** One P1 and two P2, all valid and all
adopted. The gate had no mark for the operation the repair changes; that operation is in
every inventory, so every approach either stalled or was mislabeled. Fix: a `changed`
mark naming the owning case, which combines with ordered or fenced, and preflight
accepts it against that Cases row. A scoped change with no findings could reach the
gate with an empty inventory, because the Confirm items were scoped "for every
confirmed issue". Fix: they also run for a scoped change's item, and an approach with no
inventory is not gateable. The freeze search matched names only, so a new registration
starting existing work slipped past it. Fix: added or changed entry points are traced
forward at freeze and by the tree-move rule. Traps 71–73. The confirmation of these
found all three resolved and two wording gaps, both adopted: the sufficiency stop also
lets a verified scoped change through, and a holder found at freeze returns through a
fold, a focused preflight and a fresh confirmation.

**0.5.1-fa external review (whole skill, second).** Checked against the stage contract,
the playbooks and `tools/render_handoff.py` before folding. Adopted, several narrower
than proposed: trap 3 re-pinned (cycle-17 minors freeze in 18; cycle-18 minors park);
fa's cycle defined (opening = red-team → fold → closer, two units; later cycles fold →
closer, one unit), with 36 kept as the default; the red-team's file named and `<n>`
counting across lineages instead of a lineage prefix; `plan_gate` with a conducted
fallback only under a recorded ruling (no playbook has a gate stage, and the feature
core shares the gap); one current inventory table in `CHANGELOG.md` for fold presets,
which reserve neither `03_INVESTIGATION.md` nor `04_SYNTHESIS.md`; SHA-256 and the
commands named; the renderer's real heading lists (the review's table was wrong: it
copies Overview and Scope and five sections the review omitted); `SC-<n>` rows;
preflight rewritten in place as a numbered checklist with results recorded; neutral
entry-point wording; needs limited to non-waiting, bounded or multi-step exclusive
resources; prefix safety; forced orders in Acceptance; already-written records as
affected cases; the name removed from traps and the footer; traps 74–78. Rejected:
moving conducted mode and preflight to `references/` (a conducted run reads only the
retained skill closure, and the owner keeps skill text in the skill); a blanket
logging rule for every refusal or fallback (it imports a policy; consumer-visible
behavior is already a Cases row); moving the footer out; and the drop-in 0.6.0 files,
which dropped carried rules (G4's edit-versus-verification scope, the escape log's
"prompts, never answers", the "I followed the plan" trap), had the wrong heading table,
renamed cycle files and made the gate fallback the default. The confirmation of these
folds found all twelve resolved and the 4a rewrite complete, clause for clause; its six
follow-ups were adopted: `plan_gate: stage` is unavailable until the stage contract
gives `default` a boundary after `05_APPROACH.md`; later dispatches run a focused
preflight (touched items plus 3, 4, 12, 14 and 17); a wrong SC premise takes the
covenant's closure instead of `owed`; trap 78 grades the no-trigger branch; the
cycle-two assessment counts per lineage; the three header fields stay in
`00_ORIENT.md`.

**0.5.1-fa external review (third).** Four findings, all valid and adopted.
The git commands added for the freeze binding ran from the Agent OS root, a separate
repository from the application (BillTap and its nested `agent-os` have different
heads): source state is now captured per application root at the closing dispatch and
compared with `git -C` at freeze. The freeze trace stopped at inventoried records and
resources, so a new publisher on its own outbox changing the same occurrence's outcome
passed: it now also matches inventoried outcomes and identities and reopens the pair.
SC rows closed on any wrong premise, including a premise about delivery: the request's
own premises now decide the row and a wrong mechanism premise reopens the mechanism.
A queue citation in the needs cell triggered the outward trace that trap 78 forbids:
only a resource whose acquisition can break the guarantee starts it. Traps 73B–C, 79.
Its confirmation found all four resolved; the tree-move rule now checks each
application root with `git -C` too, and the SC closure names `inapplicable` as the
matrix's value and `needs-human` as the covenant's.

## Paired evaluation

Replay real cases, not only the trap specifications (none has been executed for either
version). Use the run or runs where 0.4.0 needed about eight review cycles, and the one
where implementation from its handoff still drew code-review findings.

- Use the same designer and reviewer models, settings and starting repository state
  in fresh sessions. Record each arm's configured closer and use the same independent
  final reviewer for both arms. Include failed and parked runs in the denominator.
- For each arm record: (1) whether a fresh `plan-review-ultimate`, given only the
  rendered handoff, returns Good as is; (2) substantive review units to freeze;
  (3) after a faithful implementation, the code-review findings that trace to the plan,
  each tagged with the escape word and method; (4) wall time and tokens; (5) `DESIGN.md`
  and handoff length.
- fa is better only if (1) and (3) improve without (2) and (4) growing out of
  proportion. A lower cycle count bought by hiding uncertainty is a failure.
- Cases 52–64 were written with the variant and are not held out. Add cases of other
  shapes before any maturity claim.
