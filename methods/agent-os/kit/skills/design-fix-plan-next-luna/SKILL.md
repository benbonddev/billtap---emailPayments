---
name: design-fix-plan-next-luna
description: >-
  Design fixes with Luna/max leading grounding, findings, planning, and routine
  transmission reviews, with Astra/medium checking the foundation and independently
  clearing the final plan. Use for "design fix plan next luna" or the shared
  design stage of fix-fully-luna and fix-fully-luna-astra. Planning only; for full
  remediation use either wrapper, and for review only use review.
user-invocable: true
kind: instructions
---

# Design Fix Plan Next Luna

Mount [design-fix-plan-next](../design-fix-plan-next/SKILL.md) with the role and
judgment-stage changes below. Read that source method and its required references,
then [the Luna runtime](../_shared/luna-fix-runtime.md). This is a model-specific
mounting of the existing core, not a second investigation pipeline. These explicit
overrides govern conflicting source role, reviewer-payload, persistence,
foundation-gate allowance, and final-freeze defaults. Every review uses the
runtime's minimal handoff; source request schemas, contracts, and output
instructions stay with the parent.

Preserve the source's intake, workspace-resolution ladder, rungs, scope/authority,
neutral terrain, evidence/disposition standards, synthesis, slice design, consumer
and seam closure, preflight, transmission gears, artifacts, and renderer contract.
The requirements are a minimum standard; Luna chooses how deeply to investigate
within scope and must investigate further when the evidence requires it.

## Luna owns design

The design stage owner runs at **gpt-5.6-luna / max**. Use the runtime's stage
dispatch rule when invoked from another model. A dispatched Luna stage does the
work directly and returns the runtime's `needs-dispatch` receipts for required
evidence and review roles. Its parent launches those agents and resumes the same
Luna owner. Throughout this mounting and source method, "dispatch" means this
parent-mediated request when design is delegated; it never requires child spawn
tools. Persist completed artifacts before each request. The source's inline
review fallback does not apply to this mounting's required independent roles.

Luna owns partitioning, finding dispositions, synthesis, design decisions, plan
writing, revisions, preflight, and transmission routing. Initial grounding and
confirmation evidence use Luna/max leaves under the source research contract.
Luna reads load-bearing code and actual consumers firsthand before relying on
their reports. Ordinary implementation detail remains the implementer's decision
under the altitude contract; shared contracts and acceptance criteria are exact.

Capture every original finding's proposed disposition, including narrower or
broader defects, misunderstood causes, refutations, intentional behavior, and
already-fixed claims. Inconclusive evidence is not a refutation or a fix. Preserve
the neutral ground docs separately from the finding-specific investigation.

## Foundation and approach checkpoint: Astra/medium

After initial grounding and provisional confirmation, make `04_SYNTHESIS.md` a
self-contained approach artifact: repository root, original problem, proposed
dispositions, supporting facts, approach, and unresolved assumptions. Every negative
disposition (refuted, intentional, already fixed) carries its evidence, and a refuted
explanation leaves its real symptom open — so the gate can check what Luna leaves out
in a mixed batch, not only in an all-dismissed one. Keep it at approach level; do not
write the detailed plan yet. Its contents describe the work, not how a reviewer should
review it.

Request a fresh **gpt-6-astra / medium** judge using
[vet2-gate](../vet2-gate/SKILL.md). The reviewer request names the skill, artifact and result destination:
```text
Skill: "<absolute-vet2-gate-SKILL.md>"
Target: ["<absolute-04_SYNTHESIS.md>"]
Result: "return"
```
This is the foundation checkpoint; do not run another source gate or attach
grounding files, review contracts, checklists, or output requirements to its message.

The parent saves the native response verbatim in `05_GATE.md`, with separate
provenance and a workflow routing status. `fits-as-is` with no unresolved blocker
clears the approach; other verdicts require the corresponding correction, evidence,
or decision. Luna verifies and incorporates technical corrections, updates the
affected artifacts, and obtains fresh Astra confirmation before detailed planning.
Only a genuine product/authority fork needs human input. Never restate a technical
amendment as permission to skip the gate or as an automatic human approval pause.

Allow **at most 8 foundation gate rounds per unchanged approach** (initial review
plus seven re-gates), replacing the source's one-re-gate limit. Stop once cleared;
unresolved round 8 stops dependent design as incomplete or needs-decision. The
parent owns this counter; reviewer requests retain the minimal handoff. Further attempts
require actual upstream investigation/re-entry, with the cause and all attempts
recorded; renaming an approach or resuming the session does not renew its allowance.
A G4 direction change or G5 re-cut returns the affected scope to this Astra checkpoint.

If Luna proposes to dismiss **all** findings, run this checkpoint on that proposal
before taking the source's no-action exit. Once Astra verifies that no actionable
claim survives, return `design_result: no-action` with the dispositions; no plan
or final plan review is manufactured. An unresolved material claim stays incomplete.

Retain the source's strictly test-only, settled-behavior express exception. Return
`design_result: express-test-only` with its explicit in-memory test slice; there
is no design to clear. A behavior or contract dispute cancels that exception and
enters the full design workflow before any dependent production edits.

## Luna plan reviews and transmission

Luna writes `DESIGN.md` and performs the source preflight after the foundation gate
clears. The design names its repository and original findings and stands alone as
the proposal being reviewed — the matrix carries every original finding's fate and
Decisions carries applicable rulings with provenance, so the assignment is recoverable
from the artifact, never from the message. Required consumer/seam tables and verification
obligations remain; do not insert reviewer instructions or earlier reviews into it.

Map source move 4b's opening [vet4-redteam](../vet4-redteam/SKILL.md), subsequent
[plan-review-ultimate](../plan-review-ultimate/SKILL.md), and
routine closing-confirmation dispatches to **fresh Luna/max agents**. Invoke each
kit review skill with only its absolute path and the frozen design path in one
line. The review skill owns its method and native response; the parent preserves
that raw response in the allocated `07_CYCLES/` artifact and records routing and
provenance separately. No source phase payload is appended. The source's review shape
applies — one red-team per lineage, the closer for everything else. Independent
contexts are required even though the routine reviewers share Luna's model family.

Luna adjudicates every claim and executes the original G1-G5 transmission rules.
Routine G3 investigations use fresh Luna/max evidence leaves. A maintained material
dispute, invalidated premise, or repeated root cause also requires a fresh
Astra/medium investigation of that bounded issue before dependent redesign. Do
not reuse the reviewer or earlier Astra collaborator as that investigator. Keep
unaffected territories stable, preserve class/premise sweeps and source tripwires,
and route changed approaches through the scoped foundation checkpoint above.

## Final plan clearance: fresh Astra/medium

A Luna-cleared candidate is eligible for terminal review; it is not yet executable.
Dispatch a **new gpt-6-astra / medium** judge using the source closing
`plan-review-ultimate` skill. Send only:
```text
Skill: "<absolute-plan-review-ultimate-SKILL.md>"
Target: ["<absolute-frozen-DESIGN.md>"]
Result: "return"
```
No original-findings packet, earlier opinions, review contract, output schema,
metadata, inspection instructions, or verdict requirements are appended.

The final judge has not authored, investigated, or reviewed this design earlier.
The parent preserves the raw response and separately records actual model/effort,
reviewed design digest, and routing in its allocated cycle artifact — as frontmatter
keys `final_gate: true`, `model`, `reasoning_effort`, `reviewed_digest` (the exact
DESIGN.md sha256 reviewed) — so `tools/check_design_clearance.py` can read them. `Good as is`
with no open blockers can clear that exact candidate.

Material Astra findings go through the **same transmission**: Luna investigates,
adjudicates, and revises at the required scope, refreshes preflight, and obtains
fresh Astra review of the amended candidate. Ordinary local correction does not
automatically restart the entire design pipeline. Changed directions or invalidated
premises do require the relevant upstream moves and refreshed Luna reviews. Any
post-clearance plan edit invalidates Astra clearance, including a later source
cycle's revision. Do not restamp old review onto a new digest.

Keep the source's **ten substantive cycles per lineage** and its material-fold
ceiling. Ordinary Luna cycles retain the source accounting. Each terminal Astra
review attempt consumes one slot from that same substantive-cycle allowance;
record final-Astra counts separately for visibility, not as another budget. Reserve
at least one remaining slot for final Astra review before opening another routine
Luna cycle. At debt 9 with a ready candidate, use slot 10 for Astra; without a
ready candidate, report incomplete. A rejecting slot-10 review cannot be followed
by another edit-and-clear loop outside the budget. Runtime retries alone are free.

Preserve mandatory upstream diagnosis after two substantive cycles with material
findings, the original G5 lineage rules, and cumulative attempt history. Only a
genuine recorded G5 re-cut changes lineage; resume, switching models, or moving
between Luna and Astra does not reset debt. Exhausted unresolved work is never
ready. Stricter runtime/caller limits win and must also reserve the final gate.

## Freeze, handoff, and boundaries

Only after the current plan has final Astra clearance may Luna issue the source's
digest-bound `APPROVAL.yaml` with `state: review-cleared` and render `08_HANDOFF.md`.
Keep the source schema and canonical H2 headings; the implementation handoff must
remain compatible with either executor profile. Link the final Astra cycle artifact
and reviewed digest in the existing cycle/workspace record. Human approval remains
distinct; case-mounted formal gates and provisional dependencies remain binding.

Return the source's compact result plus `design_result: review-cleared | no-action |
express-test-only | incomplete | needs-decision`, actual role models/efforts,
foundation and final Astra counts, design cycle debt/lineage, final reviewed digest,
artifact paths, and unresolved findings. Required unavailable roles or timeouts
follow the Luna runtime; inline fallback cannot create independent Astra clearance.

This skill never edits production code or performs Git integration. Only authorized
design/workspace, terrain, and backlog writes from the source method are allowed.
Its caller resumes implementation after checking the handoff; standalone invocation
ends with the design result. Read [shared maintainer cases](../_shared/fix-fully-luna-fixtures.md)
when changing this mounting.

---
version: 0.1.4 · target: personal · model-stamp: gpt-5.6-luna/max (lead, evidence,
routine reviews), gpt-6-astra/medium (foundation, escalation, final review) ·
last_verified: 2026-09-07 · review_by: first real pilot or source-core/transmission
change · changes: 0.1.4 (2026-09-11) negative dispositions carry evidence for the
gate; assignment recoverable from the artifact; two-lens line removed to match the
core · 0.1.3 raise foundation gate allowance from two to eight; preserve ten-cycle
plan budget and minimal reviewer messages
