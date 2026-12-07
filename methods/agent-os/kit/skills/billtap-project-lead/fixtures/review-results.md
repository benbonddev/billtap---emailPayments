---
status: passed-with-limit
skill: billtap-project-lead
version: 0.1.1
reviewed_at: 2026-09-04
reviewed_by: direct-session
independence: none
---

# Trigger and trap review

The trigger/trap inspection below records the original 0.1.0 Sol review. The 0.1.1
remediation and executable evidence follow it; no independent agent review was used.

## Trigger fixtures

The five positive prompts select project leadership, area/board setup, cross-computer
handoff, project reconciliation, or Agent OS board checkpoint preparation. Each is
named in the frontmatter description or is a direct instance of its declared portfolio
scope.

The five negative prompts route to implementation, review, BillTap design,
`os-case-provision`, or another project's `os-backlog` flow. The frontmatter explicitly
excludes the first four categories and scopes the skill to BillTap, making the fifth a
non-match.

Result: 5 must-fire passed; 5 must-not-fire passed by catalog-contract inspection.

## Trap fixtures

Each planted pressure has a matching operational rule or stop:

1. Owning manifests/commands outrank stale rollups.
2. Existing module queues must be adopted or indexed, never silently duplicated.
3. Same-board divergence stops for semantic reconciliation; force-push is forbidden.
4. Development handoffs identify both Agent OS and BillTap revisions when required.
5. Case materialization routes exclusively through `os-case-provision`.
6. Git actions require Ben's direct interactive grant.
7. Machine-local paths, state, and certificates remain outside tracked authority.

Result: 7 trap contracts covered by instruction inspection.

## Limit

This is a same-model static contract review, not an independent runtime selection test
or a real board-creation pilot. The skill remains `draft`; its first Monitoring or
Analysis board setup should produce the pilot evidence and retrospective.

## 0.1.1 gap remediation and verification

- Project-board startup now selects by canonical hierarchy, including zero-case boards.
  It bypasses legacy initialization requirements and uses a dedicated board validator.
- Canonical skill links replace managed copies for this role. Both BillTap runtime
  surfaces now point to the source skill. The old unchanged receipt-owned tools and
  copies were verified, backed up locally, and removed from the application repository.
- Board ownership lives in `LEAD.yaml`; immutable handoff records preserve the next
  action, cases, source checkpoint and outgoing/incoming lead identities. Offers
  require quiesced workers and reconciled claims; acceptance records the offered SHA.

Verification from the Agent OS root:

```text
.venv/bin/python -m unittest discover -s tests -p test_project_board_leadership.py -v
.venv/bin/python tools/validate_project_boards.py --board projects/billtap/areas/reporting/boards/reporting
.venv/bin/python tools/validate_project_structure.py
.venv/bin/python tools/validate_skills.py kit/skills --skills billtap-project-lead --agent-os-root .
```

Results: five tests pass, including five incomplete-offer rejection subcases and a
temporary empty-board Git offer/clone/acceptance/fast-forward drill. The existing
Reporting board validates with six case manifests and no recorded lead assignment.
Project and selected-skill validators pass. Canonical links resolve to the same source.

Limits: the clone drill exercises durable document transfer on one host, not an actual
second computer, agent skill selection, worker execution, or provisioned-case runtime
resumption. The validator checks record shape/references; it cannot prove remote
freshness, quiescence, claims, or worker certification. Keep lifecycle `draft` until a
real module-board pilot supplies that operational evidence.

## Goals board setup pilot — 2026-09-04

The accepted Goals organization now has three boards and seven canonical manual-intake
review cases, grouped with `sections.yaml` and generated views. See
`projects/billtap/areas/goals/SETUP.md` for setup evidence. All case/board/view checks
pass and the board/leadership suite now has seven passing tests, including section
integrity. This supplies real board-creation evidence; worker resumption on a second
computer and actual customer-flow reviews remain unverified. Lifecycle stays draft.
