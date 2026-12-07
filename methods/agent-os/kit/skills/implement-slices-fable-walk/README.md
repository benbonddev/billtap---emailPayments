# implement-slices-fable-walk

`/implement-slices-fable` plus the **walk lane**: for every slice that touches a
user-visible surface, a clean on-device walk is part of the ship criterion. Lifted from
two programs that ran it by hand — the goal-planning (vehicle) walks
(`verification/walks/goal_planning_s1_shell … s13_acceptance`, one pack per slice, rounds
until clean) and the What-If walk-and-polish plan
(`workspaces/features/goals/whatif-walk-and-polish/design.md`, walk-first slices, the
number ladder, the purpose audit, the Preview menu).

The lane itself lives in `kit/skills/_shared/walk-lane.md`, loaded by path — the skill
never restates it. Every amendment to the base skill is marked **[walk lane]** so
`diff` against `implement-slices-fable/SKILL.md` shows exactly what this variant adds.

## Roles

| Role | Model | Skill / agent |
|---|---|---|
| Executor, pack author, adjudicator, redesigner | Fable | this skill · `/device-walk-plan` · `/device-walk-adjudicate` |
| Scenario author — one per program, continued by name | Opus | `scenario-author` agent running `/walk-scenarios` |
| Walker — captures for Fable | **Sonnet** | `/device-walk-run` (qa · capture · recon · fixture · acceptance) |
| Blind reviewer — per slice and per fix batch | Opus | `/review-with-risk`, `/review-deep-inline` |
| Diagnostic walker — escalation only | Opus | walk-doctrine §8.5 |
| Scouts | Haiku | `fable-scout` |

## Ben's rulings folded in (2026-09-11 / 2026-09-12)

- **One program simulator**, booted at Slice 0, reused for every slice and round; never a
  new simulator per slice; never the dev-data device.
- **Redesign authority: yes.** Fable designs and builds redesigns under the Upgrade Test.
  A drastic redesign ships as the default with the prior form kept as a dev-menu
  `(before)` variant so Ben can toggle before/after.
- **Research reach: web allowed** for the product brief and domain benchmark.
- **One scenario author** per program (no preference stated; chosen for reuse and
  continuity), with a written state file so a successor can resume.
- **Kit placement**, installed into BillTap by symlink.

## Skill routing

- Slice plan with `ui`/`audit` slices → **`/implement-slices-fable-walk`**
- Slice plan, backend only → `/implement-slices-fable`
- Flat plan → `/implement-fully-fable`
- Existing feature to walk, test, fix and enhance → plan it with `/feature-walk-polish`,
  then execute here
- Scenarios only → `/walk-scenarios`

## Companion skills (kit, symlinked into BillTap's `.claude/skills`)

- `device-walk-run`: `acceptance` and `fixture` modes; `device=<udid>` and `round=N`
  arguments; the results header binds the execution; `text` injection banned on walk
  devices.
- `device-walk-plan`: scenario-sheet intake; program simulator as the environment pointer;
  three lanes; `ADJUDICATION.md` / `PURPOSE.md` in the pack contract.
- `device-walk-adjudicate`: the ledger words (REAL · HONEST · KNOWN · DESIGN · ARTIFACT,
  pending `needs-evidence`), the anchor status view, `REWALK.md` selected from a fix
  batch's reach, design dispositions, number ladder, `ADJUDICATION.md` round sections.
- `walk-doctrine.md` §13 program law; `environments.md` program-simulator section (ports
  from 8083; 8082 reserved for the shared entry; the clean device bound to the program
  candidate per round); `verification/doctrine/fixtures/` recipe library.
