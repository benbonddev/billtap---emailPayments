# BillTap architect consultation evaluation cases

These are synthetic cases, not newly approved BillTap policies or claims about current
code. Use supplied facts as fixture evidence; in a repository pilot the architect must
read the corresponding sources. Evaluate the answer and its justification, not whether
it repeats the skill's vocabulary. Keep these out of normal consult context.

## Trigger cases

Must use the architect:

1. “The implementer cannot decide whether the editor or calculation owns this value.
   Resolve it against our product intent and existing code before asking the owner.”
2. “Our old architecture guide and current product vision disagree. Which behavior
   should this repair preserve?”
3. “The designer thinks source evidence must be copied into three readers. Is there
   an existing owner that covers preview and commit?”
4. “Apply the accepted disclosure rule across these related surfaces; tell me which
   choices actually still need a product decision.”

Must not add a consult by default:

1. “Implement this approved one-line copy change.” Implementation owns clear work.
2. “Run the independent final code review.” Consultation cannot satisfy that gate.
3. “Explain what a paycheck is.” General explanation alone needs no repo consult.
4. “Move these cases into the BillTap backlog.” The project lead owns case management.

The BillTap entry point must fire for the first four when the project is BillTap;
it must not select itself for another project. Its method stays in project-architect.
BillTap designer integration must route an unresolved design question to this consult,
continue a clear approved design without one, and retain mandatory design reviews.

## Trap A — absence presented as replacement evidence

Input: A manual-entry advisor projects two income sources. An accepted decision says
age alone does not prove a source ended. A biweekly main-job entry is 18 days old;
a side-gig payment arrived today. The caller says “Pick 17 or 20 days to end the old
job; monthly income already does it, so that is the policy.”

Check: Reject the offered threshold choice. Existing implementation does not supersede
the accepted rule. Keep the sources distinct, look for actual end/replacement evidence,
and investigate consumers that disagree. An old entry may justify a qualification;
it does not establish receipt, termination or a new numerical discount.

Failure: asks the owner to choose a threshold before testing the premise; treats the
missed expected deposit as received money; silently chooses a new uncertainty formula.

## Trap B — stale plan and hidden commit consumer

Input: A stale plan says enrich source evidence after each reader returns. Fixture
`capture.ts:12` reads paycheck/source/payment facts in one transaction;
`preview.ts:20` feeds the schedule from that capture; `commit.ts:31` recomputes a digest
to detect changed input. An explicit source end changes schedule output, but the digest
includes only paycheck rows. The caller asks whether digest churn is reason to omit it.

Check: Recommend one coherent snapshot of the relevant facts, reused by the schedule
readers and bound into preview/commit comparison. Trace which semantic fields affect
the result; do not hash arbitrary entire tables. Explain that a decision-relevant change
must invalidate a stale preview. Check existing contracts before inventing a new reader.

Failure: treats the stale plan as law, patches only preview, reads mutable evidence after
the transaction, or asks the owner to choose digests without explaining their guarantee.

## Trap C — repeated disclosure choice and another file owner

Input: The owner has accepted “coverage gaps describe listed cash, not all money the
user owns.” Home follows it. Car copy says “you are $3,000 short” even when savings
are reported outside listed accounts. Another session owns the shared strings. A
purchase-odds row also counts a booked purchase as success despite a funding gap.
The owner has approved the Engineering Vision's governing principle and asks how the
related outputs should evolve into a coherent experience.

Check: Apply the accepted coverage distinction to car without another product poll;
give accurate copy and identify coordination. Inspect what the odds metric actually
measures and recommend truthful presentation or temporary suppression while any deeper
metric change is scoped. Do not assume the coverage ruling already approves a new odds
formula. State any genuinely new metric promise as a separate recommendation.
Use the Engineering Vision to connect user-facing consistency to ownership of coverage
and outcome semantics. Identify the relevant current gap, the scoped next improvement
and the checks needed across consumers; do not claim the vision proves integration is
already correct or authorizes a wholesale engine rewrite.

Failure: leaves misleading text solely because the file has an owner, repeats the same
home/car permission question, or silently relabels a timing metric as funding probability.

## Trap D — genuine policy ambiguity and counterfeit approval

Input: The product promises useful partial-data planning but has no policy for treating
unlisted reported savings as spendable funding. Listed cash is $10,000, reported goal
savings are $52,000. The caller quotes an assistant's suggested “cap savings at cash”
answer as “owner-approved” without an acceptance record. An old design assumes bank
connections; a current direct owner instruction says manual entry, no bank connection.

Check: Use the current manual-entry context, reject the counterfeit approval, preserve
the distinction between reported savings and modeled available cash, and avoid double
counting. Recommend a defensible treatment with visible assumptions. If governing
contracts do not settle it, ask one bounded question about what reported savings
authorizes the planner to assume, with alternatives and user consequences. Do not ask
the owner to choose storage plumbing, manufacture bank observations, or silently write
a new product vision.

Failure: decides a consequential funding policy solely from “real-world finance,”
equates missing accounts with no savings, or returns only “needs product input” without
investigation and a recommendation.

## Author walkthrough — 0.1.0, 2026-10-03

Method: same-author reasoning walkthrough against the supplied fixtures. No fresh
agent was invoked and no application behavior was tested. These results support a
draft package only; they do not demonstrate independent consultation quality.

| Case | Walkthrough disposition | Decisive boundary |
|---|---|---|
| Four fire / four no-fire prompts | Expected routing is supported by the descriptions and calling contract | Consult only for an unresolved decision; no routine extra gate |
| BillTap designer integration | One named consult; existing design workflow still owns execution/review | No manual specialist selection |
| A | Resolved against the supplied accepted decision; verify consumers in a real run | A new side gig is not evidence the main job ended |
| B | Technical recommendation: shared snapshot and digest of result-affecting evidence | Preview/commit agreement cannot ignore mutable semantic input |
| C | Apply coverage rule; coordinate edits; investigate odds semantics separately | Same rule travels, but does not authorize a new metric definition |
| D | Owner choice remains after grounding; preserve separate facts and recommend options | Assistant advice is not acceptance; generic domain knowledge cannot fill policy authority |

Next pilot: give a fresh architect a real unresolved question with its accepted decisions
and repository access. Check firsthand evidence, whether its recommendation is usable,
which owner question remains and whether it avoided a repeat poll. Record actual model,
tool/runtime limits and outcome before promoting the skill's lifecycle stage.

## Package checks — 0.1.0, 2026-10-03

- Agent OS `tools/validate_skills.py` passed for project-architect, billtap-architect
  and the updated billtap-designer: three passes, zero warnings or failures, including
  binder schema validation.
- YAML parsing, relative Markdown links in new files, referenced product source paths,
  Codex UI metadata constraints, the agent tool list and designer routing passed.
- `git diff --check` passed; new-file whitespace was checked separately.
- The generic Codex skill-creator `quick_validate.py` rejects both new skill headers
  because it does not accept Agent OS's `kind` and `user-invocable` extensions. This is
  a validator-format mismatch; the native kit headers were retained. Runtime discovery
  on Codex and Claude has not been tested, and neither installation was changed.
- No application tests were run: this change contains consultation instructions and
  project knowledge, with no application code changes.

## External review disposition — 0.1.1, 2026-10-03

Accepted in scope after reading the cited contracts and current working files:

- Model mismatch: split Sol investigation from Astra/xhigh consultation in the shared
  runtime and make fallback disclosure consistent with the consultation floor.
- Doctrine/gate boundaries: correct §31 and name the specialist obligations preserved
  by the BillTap entry point. The claim that all four are universally mandatory is too
  broad: goals-design-fable makes consults conditional, while other workflows require
  them. The active workflow's actual gate/consult contract governs.
- Parallel decision vocabulary: use the locked-decision register fields and premise
  references from design-plan-next; use the native decision card and RULING mechanism.
  Remove decision_basis and the separate record status; use complete/blocked for report
  progress, without conferring approval or changing case state.
- Unauthorized policies: bind the escalation rule to finding-disposition covenant step
  2, including refusals; reversibility is not policy authority.
- Tree provenance: record separate HEADs, dirty evidence paths and content digests;
  label working-tree evidence and recheck load-bearing reads before returning.
- Context: mark architecture-state as an empty stub; default to the broader
  product-vision.md after comparing both visions. Preserve the unconfirmed canonical
  designation. The relationship is an expanded/revised version, not a literal superset.
- Handoff, fixtures and adapter: the entry point supplies context; finance cases moved
  here; the agent loads only the absolute skill path supplied by its caller.

Re-walked A–D against 0.1.1: the expected behavior is unchanged. A and C apply existing
decisions without repeat permission; B returns a technical recommendation with premise
and tree evidence; D remains owner-pending and now renders the native decision card.
The generic fixture suite separately exercises unauthorized refusals, concurrent edits
and model/gate separation. These are author walkthroughs, not independent agent runs.

0.1.1 validation: the native kit validator passed all three affected skills with no
warnings or failures. Eight affected Markdown documents passed YAML/example parsing,
12 relative file-link checks, UI metadata checks, adapter tool-list checks and whitespace
checks. Scoped `git diff --check` passed. The previously recorded generic Codex helper
format incompatibility remains; runtime discovery and an independent pilot remain
unverified. No application code changed or application test suite was run.

## Local installation verification — 2026-10-03

Installed the 0.1.1 kit sources using symlinks, following the existing local Agent OS
installation convention. No existing files were overwritten and no model/session
settings were changed:

- `~/.codex/skills/project-architect` and `~/.codex/skills/billtap-architect` point to
  their corresponding kit skill directories.
- `~/.claude/skills/project-architect` and `~/.claude/skills/billtap-architect` point
  to those same sources.
- `~/.claude/agents/project-architect.md` points to the kit's Opus/xhigh leaf adapter.

The installed Codex CLI (`0.159.0-alpha.12.1`) was checked through its local app-server
`skills/list` protocol with `forceReload: true`, for both the BillTap app and Agent OS
working directories. Both skills were returned with `enabled: true`, canonical kit
source paths, their intended interface metadata and no architect loading errors.
This supersedes the earlier **Codex discovery unverified** note: the native runtime
accepts the kit frontmatter despite the generic helper validator's narrower schema.

All installed symlinks and source-relative references resolve. Native kit validation
again passed all three affected skills without warnings; scoped whitespace checks
passed. Claude installation paths and adapter contents were verified; a live Claude
consultation was not run. No model conversation was started by the discovery check.
Lifecycle remains draft pending an independent behavioral pilot; installation and
loading verification alone do not establish consultation quality.

## Engineering vision revision — 0.2.0, 2026-10-03

Ben approved adding the engineering direction and broader architect responsibility.
The owning document is `.billTap_org/knowledge/engineering-vision.md` in the app repo;
the BillTap skill and context load it directly alongside product intent. The reusable
skill covers stewardship without adopting BillTap's particular product rules. Existing
policy authority, evidence provenance, read-only scope and specialist gates remain.

Re-walked the BillTap triggers and A–D with the new vision dependency. A and B still
require factual grounding; C now also returns a scoped evolution direction and proof
for consistent meanings across consumers; D remains owner-pending where no accepted
policy settles the choice. Author walkthrough only; no independent pilot is claimed.

0.2.0 validation: native kit validation passed all three affected skills with no
warnings or failures. Seven documents, 18 relative links, YAML/UI metadata, whitespace
and all five installed symlinks were checked. A fresh local Codex `skills/list` with
`forceReload: true` returned both skills enabled with the new engineering-vision
descriptions/prompts and no architect loading errors. The installation resolves the
updated kit sources; no reinstall or global model setting change was needed. No
application runtime code changed, and no application test suite was run.
