# feature-walk-polish

The planner for **walking, testing, fixing and enhancing an existing feature** — the
program the What-If walk-and-polish plan
(`workspaces/features/goals/whatif-walk-and-polish/design.md`, Sep 2026) ran by hand.
It produces the plan; `/implement-slices-fable-walk` executes it, so there is exactly one
executor loop in the kit.

What it adds over a plain audit:

- **Product brief** — what the app and the feature are for, from the vision corpus, so
  every design judgment cites a clause.
- **Domain benchmark** — an Opus researcher (web allowed) answers what a financial expert
  needs at this decision and what the best companies and apps show; the gaps become
  candidate slices, never silent scope.
- **Slice 0 recon + fingerprint + DB copy**, a **parity persona** slice when figures are
  derived, and a **Preview-menu** slice when the feature has no dev switch.
- **Walk-first audit slices** sized to one walk round, with seed scenarios for the
  long-lived Opus `scenario-author`.
- The **fix lane** (build-only, never remove, Upgrade Test, mockups bind), a **decision
  ledger** for Ben, a **gap ledger**, and a **status board**.

Lane law: `kit/skills/_shared/walk-lane.md`. Companion skills: `/walk-scenarios`,
`/device-walk-plan`, `/device-walk-run`, `/device-walk-adjudicate`.
