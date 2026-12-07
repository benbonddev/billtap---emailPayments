# design-module-evolution: maintenance notes

Version 0.2.0, experimental. Written 2026-12-02; 0.1.1 to 0.1.3 on 2026-12-04; 0.1.4 and 0.2.0 on 2026-12-05.

## Where it comes from

The method was designed for billtap-financialSimulation, where later slices are designed onto a
growing engine. In stage S2 every slice file needed two or three design reads (22 passes over nine
review reports, median two, one slice at five), and that project's own diagnosis found most findings
were wrong premises about code already built. The owner asked for an agent, not a human, to stand in
the design discussion: a module architect who knows where the module is going and what is built.

The project version is that repository's `process/LOOP.md`, "Designing a slice (from 2026-12-02)",
with its briefs, roles files and context page (PR #1 there). This skill lifts the method out of that
project: the core names roles and binding keys, and the project supplies paths, context and roles
files through `MODULE-BINDING.yaml`. `examples/financialsimulation.MODULE-BINDING.yaml` binds it back.

## Decisions taken in the design

- **The main coordinates and rules; the architect advises.** `project-architect` returns
  recommendations and is not a gate, and the main is the only role that sees across units. Advice is
  part of authoring and never counts as review.
- **The designer is a dispatched role,** as in `design-fix-plan-next-deep-team`, so the main's
  context holds coordination, not drafting.
- **Missions are never written by the designer:** a designer writing its own missions would ask the
  questions its design needs answered its way. On Claude, a subagent cannot launch subagents anyway.
- **Context engineering is the core** (`references/context-rules.md`): blind facts may reach a
  reviewer, authoring opinions may not; the reviewer gets one line, per `plan-review-ultimate`'s
  handoff contract; what every reviewer applies lives in the project's checks file, never in a
  dispatch.
- **Evidence stays current with one exception,** the class sweep after a disproved contract, carried
  from `_shared/review-contract.md`.
- **Readiness routes each failure to the role that can fix it;** another research round never fixes
  missing design work.
- **Approval only on a completed, unambiguous "Good as is".**
- **Limits are cumulative per design** and survive resumption; a total dispatch cap waits for data.

## Fit with Agent OS

- `kind: core` with `CORE-CONTRACT.yaml`. The schema allows `contract_id` `design-plan` or
  `design-fix-plan` only, so it shares `design-plan` with the feature cores, as the deep fix cores
  share `design-fix-plan`.
- The schema's tier labels are `evidence` and `judge` only. `evidence` labels roles that inform and
  never decide (mission writer, researcher, verifier, architect); `judge` labels the dispatched
  designer (as deep-team does) and the reviewer. Model pins live in the roles files, never in labels.
- Binders cannot select it: the binder schema's `core` is `design-plan`, `design-fix-plan` or `auto`,
  and the validator wants a folder or `auto`. Hence the project binding file.
- **Roles files, not only the tier binding.** The owner asked for per-runtime roles files
  (`roles/claude-roles.yaml`, `roles/chatgpt-roles.yaml`). They are finer than
  `_shared/tier-binding.claude.md` and `_shared/astra-runtime.md` and agree with them: the
  never-inherit law, the evidence and judge pins, the architect's floor. A project's own roles files,
  named in its binding, win.

## Review history

On the project version, before the lift: two independent reviews of the proposal (all points taken,
two with changes: no extracts for blind workers; one coverage index for the architect and readiness)
and one review of the built branch (three P2s: the in-flight entry route, availability by kind, one
approval rule; two small fixes). Every fix is carried into this core.

## 0.1.1: lessons from the deep fix cores' scope triage

agent-os #17 came from FM-047, where valid review concerns ratcheted a two-entry repair into a
forensic audit of account histories nobody held. Four reviews of #17 then refined the remedy. This
core had the same opening:
- review findings could only be accepted or refuted;
- the fold "adds or drops no scope", so a valid finding that grows scope had no lawful route;
- the context page recorded no deployment facts.

Carried over:
- three more finding dispositions (outside this unit, another layer, not real);
- the architect's advice before the main rules on a finding that would grow scope;
- a dated "Deployment facts" section on the context page;
- the architect's eighth question;
- a stop card that offers less scope beside more budget;
- stop reports that carry the same lists as the final report.

Not carried: the scope ledger and its triggers. Here the main already rules on every point and
consults the architect, so the five-way triage would duplicate the ruling.

## 0.1.2: an external review

Fixed:
- blind workers skip the decision-log entries that rule on the current unit (listed by id in each
  dispatch), since a verifier reading "refuted with evidence" is no longer blind;
- change and gap missions are answered with `plan2-research-questions-fix`, whose typed answer
  contracts and coverage line they need;
- the verifier and designer briefs stand alone and say so; the researcher loads its skill;
- the architect and the reviewer each avoid the designer's model, or the roles file records
  `same-model` (the deep fix cores' rule);
- reviewer isolation is stated as the checks file's job;
- the advice phase's tier label says the model comes from the roles file.

Limits: the owner doubled every default, and review cycles twice (2026-12-04):
- architect consults go from 4 to 8;
- review cycles go from 4 to 16;
- research rounds after the first go from 3 to 6;
- change research goes from 2 to 4 rounds.

For change research the old cap was also structurally too low. The draft and the revise after
rulings use two rounds in the normal path, so the second cap stopped any fold that changed a
mechanism.

The first runs say more:
- financialSimulation's S2-08 used three change rounds by its second review cycle;
- S2-09 and S2-11 needed five review cycles, and S2-10 more than ten;
- the owner raised every limit twice (D-120, then D-200, by seven).

A project's binding can still set its own limits. Since 0.1.1 a limit card offers less scope beside
more budget.

Not changed: a blocked architect consult still counts. Counts are brakes, and a blocked consult
names the gap that research then settles.

## 0.1.3: a second external review

Fixed:
- the binding check stops only on missing inputs; the run creates the work and review folders, and
  the designer creates the design file;
- the researcher runs standalone: direct read-only repository access at the named commit, with no
  engine broker or manifest, and the skill's research discipline;
- reviewers may open the blind reports in the work folder, which they need to check coverage against
  the change reports. 0.1.2 had closed the whole folder. Authoring records stay closed;
- the premise verifier answers the ids its dispatch lists: every premise on the first pass, so an
  unmarked first `PREMISES.md` is no longer skipped;
- the old "third material change stops" rule is gone, and the round budget is the only brake.

## 0.1.4: the shared triage words

The finding dispositions now use the shared contract's words (`_shared/scope-triage.md`), so a ruling
reads the same here, in the fix cores, in the build and on a module workspace's board:
- accepted is `fix-now`, outside this unit is `ticket`, another layer is `other-layer`, not real is
  `unreachable`, and a narrowing is `owner`;
- `unreachable` needs both an empty population and no supported operation that produces the state;
  an empty population never excuses a producer;
- an `unreachable` ruling carries an `exposure` line with the fact's id and date, and the severity
  the finding would have, so a later change to the fact can reopen it.

The impact dispositions in `DISPOSITIONS.md` are a different record (what a change does to existing
behavior) and keep their words.

## 0.2.0: the loop becomes the deep feature core

The loop moved to `_shared/feature-deep-orchestration.md`, and its references, briefs, roles files
and templates to `_shared/feature-deep/`, so `design-plan-next-deep` can run the same loop at two
more altitudes: `architecture` and `foundation`. This skill is now the entry for the `slice` preset.
What changed for a slice run:
- nothing in the loop, the records or the limits;
- the binding accepts `not yet: <what produces it>` and `none: <reason>` for a key, and stops only
  on an input that should exist by now (`_shared/feature-deep/binding.md`);
- every input that exists is read, whatever the preset;
- a finding that would change a frozen architecture stops the run as `needs-amendment`.

Bindings written for 0.1.x keep working: the schema id and keys are unchanged.

## Check before first use

1. `python3 tools/validate_skills.py kit/skills --skills design-module-evolution`.
2. The project has a `MODULE-BINDING.yaml` whose every path exists, and roles files with a row for
   every key.
3. The project's checks file holds the module's review standards, the same for every review.
4. `_shared/tier-binding.claude.md` is still a draft pending the owner's acceptance; the Claude
   defaults here follow it.
5. The default Claude designer pin is `fable`, as the tier binding gives the deep-team designer. The
   financialSimulation project pins `opus` and records `judge-independence: same-model`; its architect
   is on opus too, so it should also record `architect_independence: same-model`.
6. The project's checks file tells reviewers to open nothing in the work folders but the blind
   reports.

## Open

- Calibrate a total dispatch cap from the first runs.
- billtap-financialSimulation keeps its own copy of the method in its process files. Decide whether
  its briefs and loop should point to this core through its binding instead, so the method lives in
  one place.
- No playbook mounts this core; no `STAGE-CONTRACT.json` until one does.
- No row in `registry/skills.yaml` yet, like the deep fix cores, so `validate_skills.py --agent-os-root`
  reports an empty dependency closure. Add a row (lifecycle `draft`) when the first run gives it
  pilot evidence.
