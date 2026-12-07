# Case Conventions v2 — the file bus protocol

Every artifact in `cases/<TICKET>/` follows this. The conductor routes on it; humans
scan it; cross-model engines interoperate through it. **Frontmatter is the state;
filenames are the index.**

## Filename grammar
`<TICKET>[.<surface>].<artifact>[.NN][.<actor|engine>].md`
Examples: `PLEN-778.workflow.design.md` · `PLEN-778.workflow.design.review.01.architect.md`
· `PLEN-778.exit.01.codex-cold.md` · `PLEN-770.triage.02.md`
Surfaces appear when one ticket touches multiple projects (your five-repo Veracode
case): each surface gets its own design + review chain. The folder listing should read
like a conversation transcript.

## Status header (required, every artifact)
```yaml
---
phase: <pipeline phase>
status: drafting | complete | approved | changes-requested | blocked | superseded
handoff_to: <role|skill|human|none>      # the baton — who acts next
mode: conducted | orchestrated
updated: <ISO timestamp>
# individual review testimony additionally requires:
# artifact_kind: review-testimony
# artifact_id, review_lineage_id, round_id, candidate_digest, cycle, effective_cycle_max
# lens, verdict, engine, independence, open_high, open_med
---
```
CLOSED vocabulary — no synonyms, no new statuses without a foundry change. The
conductor infers NOTHING from file ordering or recency; the baton is explicit.

`open_high` and `open_med` on individual testimony describe only that review. They do
not authorize continuation. Each substantive cycle also has exactly one canonical
`<TICKET>.<surface>.review-cycle.NN.summary.md` with this routing header:

```yaml
---
artifact_kind: review-cycle-summary
artifact_id: <stable ID>
phase: review
mode: conducted | orchestrated
updated: <ISO timestamp>
review_lineage_id: <stable ID>
round_id: <stable ID>
opening_candidate_digest: <sha256 or immutable snapshot reference>
cycle: 1..8
effective_cycle_max: 1..8
required_lenses: [diff, system, falsification]
completed_lenses: [diff, system, falsification]
accepted_testimony_refs: [<artifact-id>@<content-digest>]
triage_ref: <artifact-id>@<content-digest>
finding_set_digest: <sha256>
prior_finding_set_digest: <sha256 | none>
findings_delta: {opened: N, resolved: N, repeated: N}
opening_open_high: N
opening_open_med: N
cleared_areas_digest: <sha256 | none>
new_high_in_cleared_area: false
fold_candidate_digest: <sha256>
fold_checkpoint_ref: <artifact-id>@<content-digest>
confirmation_ref: <artifact-id>@<content-digest>
confirmation_candidate_digest: <sha256>
confirmation_finding_set_digest: <sha256>
confirmation_cleared_areas_digest: <sha256 | none>
confirmation_new_high_in_cleared_area: false
admission_ref: <artifact-id>@<content-digest> | none
admission_basis: opening | strict-shrink | corrected-premise | human-decision
limiting_budget_source: os-config | lane | profile | gate | time | model | cost | dispatch
budget_inputs_digest: <sha256>
prior_round_id: <ID | none>
panel_state: complete | incomplete
confirmation: pass | blocking | not-run
open_high: N                  # terminal confirmation set; 0 on pass
open_med: N                   # terminal confirmation set; 0 on pass
stop_reason: none | pass | thrash | budget-exhausted | gate-limit | needs-decision
stop_rule_evidence_ref: <validator/convergence evidence ref>
status: complete | blocked
handoff_to: <role|skill|human|none>
---
```

The conductor routes from this summary, never from a single reviewer. Cycle numbering
is monotonic for the lineage across runtime/session changes; one implementation's
rolling `5-of-8` failure window is a different loop kind and never shares this counter.
The mounting coordinator is the sole summary writer: `conductor` in conducted mode,
`orchestrate` in vibe mode, and `vet-proposal` in its integrated workflow. It derives
the header mechanically from immutable testimony, triage, checkpoint, and confirmation
artifacts. It MUST verify that every accepted opening testimony names the opening digest,
required and completed lenses match, confirmation names the fold digest, referenced
artifact/content digests resolve, findings deltas and opening counts exactly match the
triage header, terminal counts/finding identity/cleared-territory signal exactly match
the confirmation header, and the stop reason follows the budget/pass/thrash rules. The
conductor reads only those headers;
feedback triage owns semantic consolidation. Target `os review` assumes this writer at
cutover. A summary written without these checks is invalid and cannot move the baton.

Before cycle 2–8 may dispatch, feedback triage or an explicit human decision writes one
immutable `<TICKET>.<surface>.review-cycle.NN.admission.md` after the prior cycle is
terminal and the proposed successor digest is checkpointed:

```yaml
---
artifact_kind: review-cycle-admission
artifact_id: <stable ID>
phase: review
status: complete
handoff_to: review
mode: conducted | orchestrated
updated: <ISO timestamp>
review_lineage_id: <stable ID>
cycle: 2..8
prior_round_id: <stable ID>
prior_summary_ref: <artifact-id>@<content-digest>
successor_candidate_digest: <sha256>
prior_terminal_open_high: N
prior_terminal_open_med: N
post_correction_open_high: N
post_correction_open_med: N
prior_findings_dispositioned: true
continuation_basis: strict-shrink | corrected-premise | human-decision
continuation_evidence_ref: <artifact-id>@<content-digest>
premise_change_falsifiable: true | false
new_high_in_cleared_area: false
---
```

The conductor validates admission before the first successor dispatch. `strict-shrink`
requires both post-correction counts to be non-increasing and their sum to be strictly
lower than the prior terminal sum. `corrected-premise` requires an immutable triage
evidence reference and `premise_change_falsifiable: true`. `human-decision` requires an
authenticated Ben decision artifact. Every basis requires complete prior dispositions,
a new successor digest, no cleared-territory HIGH/thrash/HALT, remaining budget, and the
same monotonic lineage. Cycle 1 uses `admission_ref: none`, `admission_basis: opening`.

## Lifecycle rules
- **Append-only past `complete`:** corrections are NEW files that mark the old one
  `superseded` — never edits. The trail must explain itself six months later.
- **Orphans:** `drafting` + mtime older than the board threshold = flagged, never
  silently resumed or overwritten.
- **Reviews number forever:** `.review.01`, `.review.02` — each names its actor or
  engine. Independence is declared in the header, honestly, every time.

## Split-audience design artifacts (the anchoring fix)
The design file carries REVIEWER-FACING sections only:
Problem & reported evidence → Approach → Downstream impact map → **Deliberate
non-changes** (prevents false-positive findings) → The design.
The author's self-review log lives at `<TICKET>.design.selfreview.md`:
- The **verifying reviewer** receives it as *claims to audit* ("author says X was
  checked — check X yourself").
- The **cold reviewer never sees it** — pre-cleared areas are exactly where fresh eyes
  are most needed.

## Transition rules (what "upstream permits" means)
intake→validity→questions→(approach gate)→design→plan→review cycles→triage→
(exit gate)→integration moment→write-back. That moment parks for the human by default;
only a directly granted interactive lead may perform ordinary Git or draft-PR effects.
A phase is dispatchable when its input
artifacts are `complete|approved` and the baton names it. Human gates and budgets per
LANE.yaml; conductor enforces, orchestrate honors.

---
## v4 additions

## case.yaml — the folder's passport (generated at provisioning; read FIRST by every session)
```yaml
ticket: PLEN-778
board: veracode            # owning board (registry name)
packs: [veracode, github-actions]
tier: T2
mode: conducted            # conducted | orchestrated
weight: heavy              # per-area pipeline default (pack/LANE sets)
crew: sessions.yaml        # the crew registry, same folder
gates: [approach, design-freeze, exit, merge]
standing_gates: []         # e.g. [analysis-engine-architect] — approval required pre-freeze
corpus_tags: [veracode-consumer]
created: <ISO>
```
The passport makes cases PORTABLE: copied to another machine, the folder still
introduces itself. Router, conductor, deck generator, and init rituals all key off it.

## sessions.yaml — the crew registry
```yaml
sessions:
  - name: plen778-designer
    role: designer
    engine: claude
    tmux: plen778-designer      # tmux target when live
    dir: <pinned working directory>
    status: live | resumable | closed
    independence: standing       # standing crew; gates always spawn fresh+blind
    started: <ISO>
```
Written by spawn/despawn helpers; read by the four-tier router, deck keys, and briefings.

## Counsel & colloquy artifacts (second-opinion slot — post-panel, pre-approval)
`<TICKET>.counsel.01.<engine>.md` — shaped dispatch: "Assess the APPROACH of this
finalized plan. Is there a materially better way? At most your top 3 material
concerns. Do NOT produce a findings sweep." → designer's disposition register
(concur/partial/dissent, evidenced) appended → ONE counsel reply (concede/maintain)
→ hard stop (2 rounds). Maintained dissents ride into the human's decision package
VERBATIM, both positions cited.

## Claimed fields (can be answered "none/’as chosen’ — never skipped)
On parking notes + phase artifacts + session close: `Surprises: none | → routed to <path>`
On implementation/test authoring: `Utilities check: reused <X,Y> · created <Z> because <reason>`
On design pre-flight: `Smallest-change check: considered <minimal option> vs <chosen>; chose larger because <reason>`
