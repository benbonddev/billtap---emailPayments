# Validation record — v2 candidate

Authoring date: 2026-09-22. Maturity: **candidate**, not native-agent validated.

Version 2.0.1 update (2026-09-23): the plan-review ceiling is now 17. The installed-kit
package check and Agent OS skill validator pass for both the Astra skill and its Fable
mounting. No native behavioral run was added; the baseline fixture remains historical.

Version 2.1.0 update (2026-09-26): thirteen evaluation cases and an experimental arm
were added, and the checker's expected version label and case count moved to 2.1.0 and
37. `validate_package.py --require-kit` passes (it needs PyYAML, available in the Agent
OS virtualenv). `tools/validate_skills.py` passes the Astra skill with its size warning
(over the 500-line guidance) and the Fable mounting 0.1.6. Three blind Opus reviews
returned "good with targeted amendments"; all three sets were folded, and at the owner's
direction the third fold was not reviewed again. A later external review found two
contradictions in the result, both corrected. No paired 2.0.1/2.1.0 behavioral run or
incident replay was executed.

Version 2.2.0 update (2026-09-28): the checker's expected version label and case count
moved to 2.2.0 and 40, and `../_shared/investigator-handoff.md` and
`../investigate/SKILL.md` joined the declared kit dependencies.
`validate_package.py --require-kit` passes (Agent OS `.venv`): description 761
characters, preserved hashes unchanged, 37 baseline cases, 37 map rows, 40 v2 cases,
and all six kit dependencies present. `tools/validate_skills.py` passes
`fix-fully-direct-astra` (with its size warning) and the Fable mounting 0.1.7.
Validating `investigate` or `review` as selected skills fails only because neither has
a row in `projects/billtap/registry/skills.yaml`. For `review` that predates this
revision; for the new `investigate` it awaits the kit's registration process, which this
package does not perform. The registry rows for this skill (2.0.1) and the mounting
(0.1.5) were already behind before this revision. The proposal went through nine rounds,
five folding external reviews. One external review of the applied changes found one
gap: plan-review findings reached the investigator without the plan. That was fixed
by adding a plan block to the handoff. No native behavioral run or incident replay was
executed.

Version 2.3.0 update (2026-09-28): the plan gate's declared dependency moved from
`../plan-review-ultimate/SKILL.md` to `../fix-plan-review-red/SKILL.md`, and the
checker's version label moved to 2.3.0. `validate_package.py --require-kit` passes with
all six kit dependencies present (831 lines). `tools/validate_skills.py` passes the
source (size warning only), the Fable mounting 0.1.8 and `fix-plan-review-red` 0.1.1.
The registry rows for all three were brought current in the same change. No behavioral
run or incident replay was executed; the new plan reviewer has no pilot.

Version 2.3.1 update (2026-09-28): corrections from an external review of 2.3.0 (see
CHANGELOG). The checker's version label and case count moved to 2.3.1 and 42.
`validate_package.py --require-kit` passes: 42 v2 cases, all six kit dependencies
present, 838 lines. `tools/validate_skills.py` passes the source (size warning only),
the Fable mounting 0.1.9 and `fix-plan-review-red` 0.1.2. The registry rows still name
2.3.0 and 0.1.8, and `investigate` and `review` still have no row. No behavioral run was
executed.

Version 2.3.2 update (2026-09-29): rules extended after a field run (see CHANGELOG);
checker label and case count moved to 2.3.2 and 43. No behavioral run was executed.

Version 2.3.3 update (2026-09-29): wording qualifications after an external review (see
CHANGELOG); checker label moved to 2.3.3. No behavioral run was executed.

Version 2.3.4 update (2026-09-29): rule tightening after a field run (see CHANGELOG);
checker label and case count moved to 2.3.4 and 44. No behavioral run was executed.

Intermediate draft 2.3.5 (2026-09-30; superseded by the unreleased 2.3.6 candidate,
not preserved as a versioned baseline): added the then-named review-response kernel and
wired it into the opening questions and plan-review return. `validate_package.py --require-kit`
passes with all six dependencies and preserved hashes intact; the 44 behavioral case
specifications are unchanged. `tools/validate_skills.py` passes the selected Astra skill
with its existing size warning. The generic skill-creator `quick_validate.py` rejects
the unchanged kit frontmatter extensions `kind` and `user-invocable`; the kit validators
accept those fields. `git diff --check` passes. The new wording was checked against the
existing transmission, Discovery rule and review gates; no independent behavioral replay
was run, and no reduction in review cycles or execution time has been demonstrated.

Unreleased candidate 2.3.6 (2026-09-30): applied accepted review feedback, universal
finding entry and the repeated-underlying-question trigger. The final fixture organization
extends V2-11 with lifecycle coverage and V2-13 with finding-disposition variants, reusing
V2-44 for clean-verdict raises. Paired-evaluation guidance compares committed source 2.3.4
at `d8727051cfc2fcb7e54cc5ad2742222a52d9f998` with a preserved, digest-recorded 2.3.6
candidate at evaluation time. There are still 44 case specifications.
`validate_package.py --require-kit` passes with all six dependencies and preserved
hashes intact. `tools/validate_skills.py` passes Astra 2.3.6 and Fable 0.1.13, with
only Astra's existing size warning; `git diff --check` passes. A textual consistency
check covered G1 and investigation exemptions, pending dispositions, both review-return
paths, missed-case tracing and the Discovery rule. No native behavioral replay or
independent agent evaluation was executed; the new fixture expectations are not results.

## Checks actually performed

The optional maintainer checker was executed against the package. It parsed the YAML
frontmatter, validated the name/description and retained kit extensions, checked the
candidate version label, verified package-file presence and active internal links,
checked Markdown fences outside the historical archive, and verified scenario accounting.

The recovery reference and baseline maintenance fixture are pinned by SHA-256:

| Preserved file | SHA-256 | Result |
|---|---|---|
| `references/recovery.md` | `0bbc94887cccef04f6f9f3bd6719d87a0c3a7f31badf6ef4dd54721047d889ed` | Re-pinned in 2.1.0 after two sharpened paragraphs and renamed section references; 2.0.x bytes (`733ae130…`) matched the supplied recovery.md |
| `fixtures/baseline-v0.3.1-traps.md` | `3f7386626c3c7c8eb450593eb0cd16e74cc71dcc1c2c538c5328222fc6c4158e` | Identical to supplied traps(1).md |

There are 37 archived baseline cases, 37 corresponding preservation-map rows and 37 v2
scenario specifications (24 from 2.0.0, 13 from 2.1.0), with unique expected
identifiers. The map was also considered in the authoring session's consistency pass.
That is self-assessment, not independent adjudication and not an execution of the
scenarios.

The checker itself received eight smoke checks: unchanged package success; strict-mode
detection of the four absent kit dependencies; and detection of a missing package file,
changed preserved bytes, duplicate scenario ID, malformed YAML, non-string description
and broken active internal link. All eight produced the expected outcomes. Mutation
checks ran in temporary copies, not the delivered package. These test the structural
checker, not the repair skill.

The version 2.1.0 runtime entry has 729 physical lines and 7,657 whitespace-delimited
words (2.0.1: 436 and 4,219), compared with 522 lines and 5,031 words in the supplied
raw v0.3.1 file. This is a core size measurement, not a token benchmark or proof of
better runtime performance. The conditional investigation reference adds specialist
guidance when its triggers apply.

## Installed-kit dependencies

```text
../fix-plan-review-red/SKILL.md
../review/SKILL.md
../_shared/reviewer-handoff.md
../../guardrails/INTERACTIVE-GIT-GRANTS.md
```

These are declared external dependencies. At 2.0.0 authoring they were absent and
`--require-kit` failed as expected; in the installed kit they are present and
`--require-kit` passes. Presence does not prove semantic compatibility of the leaf
skills/formatter or availability of the requested models and fresh subagents.

The immutable baseline fixture contains historical references and validation records;
its links were not certified or rewritten as active v2 dependencies. See the historical
case-18 handoff note in DESIGN-NOTES.md. Current SKILL.md remains authoritative.

## Not performed

No native Astra/Sol remediation session, paired 2.0.1/2.1.0 behavioral benchmark,
incident replay, live Agent OS registry/discovery check, reviewer-handoff integration
test or real project repair was executed with this version. The skill text itself had three blind Opus reviews, the last fold unreviewed. No production reliability, first-review clearance rate or
review-cycle reduction has been measured.

At 2.0.0 the deliverable was a separate candidate package and nothing installed was
modified; the package has since been installed in the kit as `fix-fully-direct-astra`
(see README). Its evidence supports that the package was authored, reviewed and
structurally checked, not that its intended behavioral gains are proven.

## Reproduction

With Python 3 and PyYAML available, from the package directory:

```bash
python3 maintenance/validate_package.py
python3 maintenance/validate_package.py --require-kit
```

The second command is expected to fail outside a kit containing the declared files.
The checker reads local files and prints JSON; it does not create workflow artifacts.
Behavioral promotion requires the paired native runs described in DESIGN-NOTES.md and
fixtures/v2-cases.md, with expected decisions withheld from the fixing agent.
