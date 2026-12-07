# Fix Fully Direct Astra — v2 candidate

A direct bug-remediation skill with stronger investigation and evidence-driven recovery.
Astra retains diagnosis, design, implementation and adjudication; optional scouts supply
evidence and fresh Sol agents independently review the inline plan and final code.

## Start here

The runtime entry is `SKILL.md`. Keep `references/` beside it. Normal fix runs do not
load this README, the maintenance notes or fixtures, and create no plan/workspace/
review-cycle files. Ordinary source/tests and necessary source baselines remain allowed.

This directory is installed in the kit as `fix-fully-direct-astra`; the skill name must
match the folder name. The previous 0.x line is kept beside it as
`fix-fully-direct-astra-v1`. Preserve the folder structure so sibling references stay
valid, and use the kit's existing registration/discovery process; no registry command is
invented or executed by this package. Claude Code runs it through the
`fix-fully-direct-fable` mounting.

Explicit invocation after discovery:

```text
$fix-fully-direct-astra
Investigate these findings and fix the supported defects fully in the current repository.
```

## Required installed-kit dependencies

The package intentionally reuses—not replaces—the existing:

```text
../fix-plan-review-red/SKILL.md
../review/SKILL.md
../_shared/reviewer-handoff.md
../_shared/investigator-handoff.md
../investigate/SKILL.md
../../guardrails/INTERACTIVE-GIT-GRANTS.md
```

The plan reviewer is the kit `fix-plan-review-red` skill, on every cycle; it accepts the
inline delegated invocation described in SKILL.md.
Code-review orientation remains the invocation line plus brief implementation-file lines
only. Before a reviewer-raised finding closes without correction, an investigator
receives the investigator handoff and runs the kit `investigate` skill. The leaf skills and formatter are present in this kit; their semantic
compatibility is established by use, not by this package.

Model identifiers in SKILL.md preserve your configured kit preferences. Runtime support
and the actual active main model must be checked honestly; they are not guaranteed by
this package. Missing required independent review does not authorize self-clearance.

## Package contents

| File | Role |
|---|---|
| `SKILL.md` | Main runtime skill |
| `references/investigation.md` | Conditional boundary, identity, admission and concurrency lenses |
| `references/recovery.md` | Recovery guidance; two paragraphs sharpened in 2.1.0 |
| `fixtures/baseline-v0.3.1-traps.md` | Archived 37 baseline cases and historical records |
| `fixtures/v2-cases.md` | 44 behavioral evaluation specifications and an experimental arm |
| `maintenance/DESIGN-NOTES.md` | Decisions, source attribution, preservation map and pilot guidance |
| `maintenance/CHANGELOG.md` | Revision record |
| `maintenance/VALIDATION.md` | Actual validation performed and limitations |
| `maintenance/validate_package.py` | Optional maintainer-only structural checker |

## Optional package check

With Python 3 and PyYAML installed:

```bash
python3 maintenance/validate_package.py
```

From a real kit installation, also require linked dependencies to exist:

```bash
python3 maintenance/validate_package.py --require-kit
```

The checker writes only stdout. A pass checks packaging and accounting, not model
behavior or the semantics of external reviewer skills. It is not part of any normal
fix run. See VALIDATION.md before treating this candidate as proven.
