# Platform design with a live manager

Use `kit/skills/design-manager-platform/SKILL.md` in the session you already started, on any model/runtime the project's data policy allows for the case's classifications (the manager reads the same material as the workers; the engine checks worker runtimes, not this session). That session coordinates the conversation; the Agent OS runner launches fresh Claude workers for the stages below. The shipped agent is disabled, manual, design-through-review, and scoped to T1. It never implements the result or configures a remote service. Higher-tier tickets still need the existing rigor/counsel support; do not silently downgrade them.

| Stage | Skill / seat | Default model / effort |
| --- | --- | --- |
| Questions | plan1-turn-into-questions-platform | Opus / high |
| Collection | collect-evidence-platform | Sonnet / high |
| Research | plan2-research-questions-platform | Opus / high |
| Draft, revision, review fold | plan3-design-discussion-platform | Opus / max |
| Outline, revised outline | plan4-structure-outline-platform | Opus / high |
| Independent premise verification | verify-premises-platform | Opus / high |
| Review, confirmation | plan-review-platform | Opus / max |
| Finding triage | feedback-triage-platform | Sonnet / high |
| Collection review/import, discussion, final delivery | existing live manager session | whatever you started |

Questions → research → draft → **manager discussion** → fresh revision → outline → independent premise verification → freshness check/freeze → independent design review → triage/fold/re-outline/reverification/confirmation when needed → **manager delivery** → close. Research starts with project packs, uses live source tools and follows up findings in the same session. The engine records successful reads as evidence automatically. Sources the research tools cannot obtain can route through the collector and manager import fallback. The verifier receives neutral premise questions and evidence, without the first report or design. Disagreements return to research; no agent's agreement substitutes for source evidence. Bounded loops park instead of assuming an unknown answer.

Version 0.3.0 removes the separate readiness dispatch. The [previous playbook](../../docs/history/playbooks/design-with-research-platform-claude-only-v0.2.0.yaml) is retained for historical reference outside the active playbook directory. Existing readiness skill/worker definitions remain available for historical compatibility; new platform setup creates seats only for the active stages.

Version 0.4.0 gives the researcher `research-read` and automatically retained observations. It discovers project packs and repositories and chooses GitHub/documentation reads within configured source scopes. Revalidation returns to research first. Custom project seats need `research-read` in the research worker and agent tool lists; preserve their model/effort settings.

Version 0.5.0 narrows the design handoff to the source ticket and a self-contained
research report. Questions, missions, research ledgers, raw evidence and collection
history are not design inputs. The report includes material findings, citations,
scope/freshness limits, contradictions, outstanding requests and human choices;
it does not prescribe the solution. The designer can take over investigation with
the existing `research-read` tool or send neutral focused questions back to research.
Its new observations are retained for the independent verifier.

On re-entry, design also receives its current DESIGN/DECISIONS and outline issues
when present. Revision receives the current design, decisions, discussion questions
and checkpoint answers; review fold receives the current design/plan/decisions and
review/dispositions. Prior changelogs, glossary, handover and premises are not replayed
as design inputs. Before any routing verdict, revision records applicable user choices
and their attribution in DECISIONS; fold records outstanding review obligations there,
including plan-only corrections, so a return through research, discussion or reoutline
preserves the work still to do. A plan-only obligation is closed when PLAN names its
finding ID as addressed; DECISIONS may still list it, since the outliner cannot write
DECISIONS and no design pass follows on the good-as-is path. CHANGELOG records the current pass and earlier versions
remain in immutable attempts. GLOSSARY is regenerated for the current design; any
user-defined meaning that constrains it is also retained in DECISIONS.

Version 0.6.0 applies an external review, filtered for needless machinery. Outline and
reoutline receive their current PLAN as their own earlier work, so corrections from earlier
reviews survive regeneration after their DECISIONS entry closes; a reused finding ID is
qualified (`F01-r2`). They also receive PREMISES and send a new material fact back to
design rather than relying on it unverified. A returning design pass whose recorded choices
still cover the design may go straight to outline (`ready`) instead of another discussion;
a first pass always goes to discussion, and you still see the result at delivery. A fact
that can only be established by doing the work may sit behind an explicit pilot with a pass
condition and stop/fallback path instead of blocking the design. An omitted runtime or
classification grant in the platform policy now permits nothing.
For existing custom design seats, add `research-read` to the worker's tools, set
`blindness: cold`, and ensure the agent tools include `research-read`; preserve model
and effort pins. Setup uses these defaults for new seats and does not overwrite
existing customized seats.

Version 0.7.0 takes four edges off the first real run (Ben, 2026-10-06). Finalize offers a
`revise` route: a change the user asks for at delivery is answered with `--route revise` and
goes to a fresh revision, then verification and review again, instead of a successor ticket.
An answer that waited at a checkpoint is no longer refused because evidence aged meanwhile;
freshness still gates the review and the opening of delivery, and `revalidate` remains for a
change someone observed. A collector with nothing it can read (every request needs an owner or
an unconfigured source) is not launched: the engine writes the summary and the manager
checkpoint opens at once. Preflight finds the project's agent by playbook when it is not named
`PROJECT-designer-platform`.

Version 0.8.0 makes the verification loop converge (the retro of the first real run, Ben,
2026-10-06). The verifier dispositions each unknown premise as design-changing, pilot or
caveat; only a disputed or design-changing one sends the case back, the others are delivered
as recorded. The designer keeps only premises whose different answer would change a decision,
drops accepted gaps and labelled assumptions from the list, and on a repeat disagreement goes
to discussion instead of another round. A verifier re-entering sees its own earlier work and
re-checks only what changed or stayed unknown. Research returning from verification with no
material change answers `unchanged`, which goes straight back to verification without a
design rewrite. Documentation reads keep the page's article and drop the site's navigation.
The shared contract now carries a design reasoning kernel the workers ask at each decision.

## Project setup

From the Agent OS checkout, with an existing registered project (replace `my-platform` with its real id):

```sh
./aos platform setup my-platform
./aos doctor agent my-platform-designer-platform
./aos platform packs my-platform
./aos platform preflight my-platform
```

Setup creates an inert `policy/PLATFORM-DESIGN.yaml` if missing (empty runtime and classification grants), a disabled manual agent and its own worker files, seated in the kit's playbook through the agent's `seats:` map (the playbook is never copied, so a fix to the flow reaches every project), and `projects/my-platform/backlog/platform-design/`. It does not invent a project, connect an employer account, install a runtime or grant access. Repeating unchanged setup preserves the existing policy and refuses to overwrite customized agent/worker files. Missing platform policy denies access. Grant permitted runtimes and classifications explicitly before running; an existing active, sealed `DATA-RUNTIME-POLICY.yaml` must also permit them. Preflight reports runtime denials as blocked. Existing setup agents can register a project first if needed. `agents/aos-designer-platform-claude-only.yaml` is a disabled example for the existing `agent-os` project.

Edit `agents/workers/my-platform-plan3-platform.yaml` to change the runtime/model/effort for **all** Plan 3 presets. Other seats have their own files. The flow itself is the kit's `design-with-research-platform-claude-only` playbook, shared by every project: it sets no per-stage model or effort, so the worker file is the one place to configure each seat, and `seats:` in `agents/my-platform-designer-platform.yaml` says which worker sits where. The agent's optional global model override also takes precedence over workers, so avoid that when per-seat pins matter. Run doctor after edits. Already claimed attempts keep their retained settings; edits affect the next claim. The initial deployment uses Claude workers; switching an adapter also requires a supported model, installed/authenticated runtime and applicable host policy. The manager itself has no worker pin.

## Start a design

Write a ticket in that project's `backlog/platform-design/` describing the desired outcome, known environment/scope, existing references and acceptance criteria. Use the real risk tier and agreement, for example:

```yaml
---
hazard_tier: T1
agreement: design-through-review
---
```

Provision, and configure the permitted live source scopes as described in [Research access](research-access-platform.md):

```sh
./aos case provision my-platform-designer-platform --ticket backlog/platform-design/example.md
./aos case status example --project my-platform
```

Use the case id printed by provision. The researcher receives neutral missions and discovers packs from the project's `packs` entries. It chooses relevant pack files and follows their pointers using its live research tools; missing packs do not block investigation. Project repositories are discoverable by registration, while GitHub and documentation access use configured source scopes. Initial evidence excerpts are optional. Ordinary source reads are recorded automatically. Inaccessible sources use scoped exports, owner answers or the manager's authorized tools through the existing fallback. The verifier receives the captured evidence and retains its independent context.

On an authorized execution host, drive until the next checkpoint:

```sh
./aos case drive example --project my-platform
./aos case decisions
```

`case drive` executes in its caller's process, and a design stage can run half an hour: from a Claude Code session run it in the background, or the session's command limit kills the stage mid-claim. For the durable host runner, use `./aos run example --project my-platform` instead; it queues by default and requires the host runner to be installed. Do not use both concurrently. The agent remains manual/disabled; explicit case execution follows the existing runner policy.

## Discuss and continue

At a manual handoff, inspect the pending decision and its `manual_handoff.attempt_id`. The immutable `attempts/<id>/HANDOFF.json` lists the exact inputs and their digests. Read those inputs, especially the named prompt. No model runs and no worker turn is charged for this checkpoint.

At collect-evidence, inspect the collector's summary and ready-to-send owner questions. When no configured source could serve any request, no collector ran: the summary is the engine's, there are no drafts, and the manager collects with its own tools or asks the owner. Otherwise review immutable drafts before importing selected records:

```sh
./aos platform drafts example --project my-platform
./aos platform import-collected example --project my-platform --attempt att_REPLACE --request R01 --expect sha256:REPLACE
./aos platform brief example --project my-platform
```

Use the actual attempt/request IDs and reviewed `record_digest`. Nothing is auto-imported. Supply missing scoped exports or attributed answers where possible and say what remains inaccessible. Record your own work with your own speaker/authority:

```sh
./aos case decide dec_REPLACE acted-on --by design-manager --authority 'instruction: research the design request' --note 'Imported M01 repository settings and M03 vendor documentation. M02 still needs the organization owner; analyze the available evidence and preserve that gap.'
./aos case drive example --project my-platform
```

At discuss, explain research results and ask one to three dependency-ordered questions with a recommendation and an “I don't know” path. Answer factual unknowns through research or an owner. Record Ben's actual response, including unresolved items, then launch the fresh revision worker:

```sh
./aos case decide dec_REPLACE acted-on --by ben --note 'D01: choose the pilot repository first. D02: I do not know the retention policy; obtain it from the security owner before treating retention as settled.'
./aos case drive example --project my-platform
```

Use real decision IDs. `acted-on` records that the conversation occurred; the revision worker determines whether its answers settle the design. It can return to discussion/research. Notes are limited to 4,000 characters; summarize the actual decisions accurately, retain fuller context in manager notes, and import factual owner answers as attributed evidence at the collection checkpoint. `dismissed-as-noise` and an empty answer cannot skip a manual handoff. The handoff refuses changed prompt/design/plan bytes or a changed stage declaration.

At finalize, deliver `design/DESIGN.md`, `design/PLAN.md`, `design/HANDOVER.md`, the independent review and recorded decisions. A plan-only obligation still listed in DECISIONS is closed when PLAN names its finding ID as addressed; an obligation PLAN does not name remains open work to deliver as such. HANDOVER maps decisions to premises/evidence, validity limits and observations that reopen them. Surface `design/GLOSSARY.md` and proposed `research/PACK-UPDATES.md`; neither becomes shared knowledge automatically. Capture the user's response before resolving. A completed case is a reviewed design delivered to its user, not deployment authority. If the user wants the design changed before accepting, answer with the change as the note and `--route revise`: a fresh revision incorporates it, and verification, freeze and review run again before delivery opens.

```sh
./aos case decide dec_REPLACE acted-on --route revise --note 'Drop the copilot-instructions file; keep the rest.'
```

The freeze before that re-review checks evidence freshness, so a revision requested after cited observations passed their limit (24 hours for observed reads unless the project overrides it) first returns to research to refresh them.

If the user reports a material change of premise while finalize waits, do not answer `acted-on`, which closes the case as delivered whatever the note says. Import the change as attributed human evidence, then run `./aos platform revalidate example --project my-platform --reason '<the change>'`; this reopens research with the case's work intact, even when the cited evidence is still in date. A changed outcome, after acceptance or before it, is a successor design ticket with fresh review; do not overwrite reviewed files. Worker sessions and attempts are retained for audit and recovery.

The researcher assesses freshness from the supplied evidence context during research. The engine enforces freshness before review and when final delivery opens; an answer that waited is not refused because evidence aged meanwhile, since nothing reviewed changed. Defaults are 24 hours for live observations, 7 days for configuration/human answers, and 30 days for vendor/policy material; projects may override them by source kind. Immutable repository revisions prove only that revision and do not expire as revisions. Unknown observation dates remain partial. If a material observation expires, use `./aos platform revalidate example --project my-platform`, then drive again. This reopens research to refresh observations, without recording acceptance or carrying forward stale clearance.

Review clearance covers DESIGN and PLAN against the original SOURCE_TICKET and the declared evidence. The decision log remains supporting provenance, not a separately reviewed or approved artifact: it contains earlier dispositions that stay outside blind reviewer context. Its bytes are frozen with the candidate and must still match at final delivery. Both opening review and confirmation receive the original ticket; final delivery cannot substitute a changed ticket or decision log.

`platform preflight PROJECT` looks for `PROJECT-designer-platform`, then for the project's only agent seated in this playbook; with several, name one with `--agent`. `--ticket backlog/platform-design/example.md` also checks a real ticket’s selector, tier and agreement without provisioning it. `platform preflight` validates the resolved playbook, skills, capabilities, worker runtime availability and source declarations without launching models or collecting evidence. With runtime permission, no configured sources yields `partial` with a manual fallback; denied runtimes or invalid plumbing yield `blocked` and a nonzero exit. Provider authentication and actual source access are not exercised. This is a deterministic rehearsal, not a cheap-model judgment of the design.

For an existing project created before the collector/verifier seats were added, preserve its custom model pins. Add project copies of `claude-collector-platform.yaml` and `claude-verifier-platform.yaml`, rename their `worker:` IDs, and add their two entries to the project's `seats:` map. Add `evidence-collection` and `research-read` to the project's agent `tools:`, and add `research-read` to its research and design workers' `tools:` with `blindness: cold` as described above. Use `permissions: stage-platform-design-v1` as in the shipped example. Run doctor and preflight. Setup deliberately refuses to overwrite customized older agents. Pending checkpoints retain their original stage shape; finish or supersede them before adopting an incompatible flow change.

## What was brought over

The four `plan*-platform` skills adapt BillTap's original plan1/plan2/plan3/plan4 commands. Plan 2 now admits operational evidence and documentation, and Plan 3 separates fresh preparation from the live conversation. The agentic variants informed handoffs and revisions; their fixed-round “assume the answer” fallback was removed. Modern design-plan-next supplied capability coverage, explicit contracts, premise-dependent reopening and independent review/dispositions. Wayfinder supplied optional decision mapping; grilling/grill-with-docs supplied dependency-first questions and concise vocabulary support. These practices are integrated; the BillTap-specific tracker and handbook dependencies are not required at runtime. The original skills are unchanged.

The manager skill is registered for normal kit installation. Worker skills are loaded directly from their registered live kit source by the runner. For a consumer with the existing kit installer configured:

```sh
.venv/bin/python tools/kit_sync.py install /path/to/consumer --skills design-manager-platform
```

This runbook and its companion access/recovery runbooks live in the Agent OS checkout. Tell a manager installed elsewhere where that checkout is; it must read the real runner documentation there. No installation into your other repositories is performed by this feature.
