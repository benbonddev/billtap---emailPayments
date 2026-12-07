---
name: os-setup-tech-lead
description: Set up one technical lead for a scope — an area of a project ("setup tech lead for the analysis module") or a technology ("setup tech lead for veracode"). Finds the knowledge and paths the lead needs, creates the lead's folder with its config and its records, registers it, and reports what it could not find. Use when Ben asks to create, configure, re-point or inspect a technical lead. Never creates knowledge, never runs the lead, never enables anything scheduled.
user-invocable: true
---

# OS Setup: Technical Lead

Create one technical lead and leave it ready to be invoked. The role is carried by
`kit/skills/lead/SKILL.md`; templates are in `kit/templates/setup/tech-lead/`.
Give it a scope, starting knowledge and durable records. Its focused consultation
seating is the architect door: one question, researched findings and a recommendation.
The broader technical-lead seating also reviews the backlog. Both share one identity.

## Inputs

`setup tech lead for <scope> [in <project>]`. A scope is an area of a project
(`analysis`, `goals`) or a technology (`veracode`, `apigee`). Also: `show <lead>`,
`repoint <lead>` (re-run discovery, keep records), `retire <lead>` (mark retired, keep
everything).

## What to do

1. **Resolve the scope.** A lead always belongs to a project, or to an area of a project:
   `projects/<p>/` or `projects/<p>/areas/<area>/`. A technology lead (Veracode) is the
   lead of the technology's own project, or of its area inside a larger project; the
   project is where its cases, designs and boards live, exactly as for any other work.
   `packs/` is knowledge only: a lead points at a pack and never lives in one. If the
   project or area does not exist yet, say so and stop; creating it is `init`'s job.
2. **Discover, do not invent.** Collect what already exists and record each as a path:
   - knowledge to start from: the area's `CONTEXT.md`, `README.md`; the technology's
     `PACK.md`; any other knowledge file Ben names;
   - the source it is lead of: the area's `area_ownership` paths in `backlog.yaml`; for a
     technology project, every repository the technology is added to, each with the paths
     that carry it (the pack's examples and sources are where to start looking);
   - backlogs and boards: `backlog/inbox/`, `backlog/<area>/`, `backlog/needs-you/`, the
     area's boards; for a technology, its own backlog folder and the projects whose tickets
     touch it;
   - who it reports to: the scope's delivery lead if one exists, else the project lead,
     else Ben.
3. **Create the lead's folder** (below) with `LEAD.yaml` filled from the discovery, and the
   empty record files. Create nothing that already exists; never overwrite records.
4. **Register it**: write the agent file `agents/tech-lead-<scope>.yaml`, `enabled: false`,
   `trigger: manual`, pointing at the folder. Cadence is added later by Ben, not here.
   Also create `agents/tech-lead-<scope>-consult.yaml` from `consult-agent.yaml`, pointing
   at the same requests folder and sharing its day budget. Use `technical-consult`
   for Claude or `technical-consult-codex` for Codex; use the corresponding runtime's
   full technical-lead playbook for the broader seating. Preserve existing model pins.
5. **Make it known.** Add or refresh this lead's entry in the scope's `AREA.yaml` (created
   from discovery if absent): its id, role, config path, what it can be asked for, how to
   reach it (its `requests/` folder and focused consultation agent), and its say on
   tickets. The delivery lead and every worker in the area load that file first, so
   nobody has to be told the lead exists. Touch only this lead's entry and the discovered
   `capabilities`; never `summary` or `conventions`.
   Wire the responsible delivery lead's `agents.architect` to the focused seating when
   that mapping is absent or still points at this lead's broad pass. Preserve an explicit
   alternative. `consult_on_blocker: true` permits bounded research within assigned work
   when `runs_work` allows it; it grants no case-resumption or product-decision authority.
6. **Report**: the config as written; every path that did not resolve; every knowledge
   gap worth a line (no pack, no Direction section, a guide older than ninety days). Gaps
   never block the setup: knowledge is a starting point, and the lead researches.
   Include the resolved startup/resume prompt from
   [lead registration](../_shared/lead-registration.md), with this lead's ID and canonical
   backend. Explain its inbox, contact fallback and update expectations. Setup does not
   register a live session; interactive activation supplies actual session details, and
   conducted consultations keep using their existing reserved checkpoints.

## The folder

The lead lives in its project, or in its area of a project. Never under `packs/`:

```
projects/<p>/tech-lead/        or        projects/<p>/areas/<area>/tech-lead/
  LEAD.yaml            the config: where everything is
  RECOMMENDATIONS.md   append-only: what it recommended, when, to whom, why, and what came of it
  FINDINGS/            one file per investigation or answer worth keeping
  NOTES.md             append-only: what it learned that its knowledge files did not say
  requests/            requests addressed to it, and their outcomes
  consultations/       retained question artifacts and returned findings
```

`RECOMMENDATIONS.md` is the lead's memory of its own judgement: each entry has the date,
who asked, the recommendation, the evidence it rested on, and later the outcome (taken,
overruled and why, superseded). The lead reads it first on every invocation, so it does
not contradict itself silently and can say when it has changed its mind.

## The config

```yaml
schema: aos2-tech-lead-v1
lead: tech-lead-analysis
role: technical-lead
kind: area                      # area | project  (a technology lead is the lead of the technology's project or area)
project: billtap
scope: analysis                 # the area; absent when the lead is of the whole project
knowledge:                      # starting points, never limits
  - areas/analysis/CONTEXT.md
  - areas/analysis/README.md
source:                         # what it is the lead of; a technology project lists every repository it is added to
  repositories:
    - {id: billtap-local, paths: [src/services/brain/analysis/, __tests__/services/brain/analysis/]}
  # a Veracode project:  - {id: payments-api, paths: [.github/workflows/, veracode/]}
  #                      - {id: orders-service, paths: [.github/workflows/]}
backlogs: [backlog/inbox, backlog/analysis, backlog/needs-you]
boards: [areas/analysis/boards/analysis]
records: areas/analysis/tech-lead
reports_to: ben                 # a delivery lead id, the project lead, or ben
research: {source: yes, project_docs: yes, web: by-environment}   # a pack or guide is where it starts, not where it stops
say_on_other_tickets: recommendation      # recommendation | required-check (a security or compliance technology)
cadence: null
# optional, only when the project needs it: focus, first_reads, vocabulary, channels, autonomy
```

## Boundaries

Operates on the lead's folder, its seating files, its own entry in the scope's `AREA.yaml`,
and that delivery lead's architect mapping as described above. Never writes a
pack, a guide, a ticket, a board or a case. Never enables an agent or installs a schedule.
Re-running is safe: discovery refreshes `LEAD.yaml`'s paths and leaves every record alone.
