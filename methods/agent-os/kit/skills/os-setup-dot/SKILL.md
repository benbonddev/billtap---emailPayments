---
name: os-setup-dot
description: Prepare reusable Agent OS Dot profiles, per-computer backend bindings and onboarding messages for a combined front door and project lead, on Codex (cloud Dot plus local task) or on Claude (the Front Desk bound to the profile, reached from the phone). Use to set up or rebind Dots for selected projects; this prepares files and does not create a cloud Dot.
user-invocable: true
---

# Set up a project Dot Lead

Assign the Dot to the user's product/work project, such as BillTap. Agent OS supplies
the coordination tools and records; its checkout location does not make Agent OS the
Dot's project. Managing Agent OS itself requires an explicit assignment to that project.

Use `kit/templates/setup/dot/DEFINITION.yaml` and these templates:
`kit/templates/setup/dot/PROFILE.yaml` (both runtimes), and for Codex only
`kit/templates/setup/dot/HOST.yaml`, `kit/templates/setup/dot/BOOTSTRAP.md`,
`kit/templates/setup/dot/CLOUD.md`, `kit/templates/setup/dot/LOCAL.md`. On Claude, see
"On Claude, without Codex" below and skip the cloud hand-over. Resolve these paths from the explicit Agent OS
checkout root, not from the skill directory. An installed package carries copies at
the same paths under its consumer root; those files alone do not establish a live backend.
These explicit dependencies must travel with an installed setup skill. This setup
specializes the usual setup pattern: it creates no business request, sends no
notification, and uses the readiness states below. It does not activate the role on
the user's behalf. The output is a concrete profile, binding, separate cloud/local briefs and pasteable
onboarding messages.

## Discover the intended setup

Take the requested project(s), profile and backend from the user or an existing
explicit binding. If absent, infer the user's work project where unambiguous; ask only
for a missing project or authoritative backend that cannot be established. A checkout
path alone establishes neither the managed project nor the live backend. Default general questions to
the first selected project; keep updates in the same Dot conversation.

Read each project's PROJECT.yaml, AREA.yaml and existing lead wrapper. Map to the
existing canonical lead ID, verify its registration through `tools.aos.leads.find_lead`
or the registered agent/config, and retain the project-relative LEAD.yaml path.
If a project has no appropriate lead, report the missing setup; do not create an
owner, agent, worker map, grant or execution right as a side effect of Dot setup.
The mapped lead is the local coordination route, not the Dot's entire responsibility.
Discover the project's other delivery/technical leads and current owners before routing;
separate variants stay separate, and a lead's scope or authority is not widened by setup.

The portable profile is `agents/dots/<profile>.yaml`; it is a kit document, not an
engine agent. If no profile is named, derive a readable slug from the selected project
names; reuse an existing profile only when its scope matches the request. Profile IDs
use lowercase letters, digits and hyphens. It may contain
several explicitly selected project mappings, without duplicate project IDs; the
default must be one of them. Resolve paths inside their project; refuse absolute or
parent-escaping lead-config paths. Never expand a scope on a rerun without instruction.

## Prepare this computer

Record the observed hostname and absolute local checkout in
`.local/dots/<profile>/HOST.yaml`. Bind the canonical backend explicitly:

- Local: absolute root, `transport: local`, `ssh_host: null`. Verify selected project
  and lead mappings at that root.
- SSH: `transport: ssh`, remote absolute root, existing SSH alias. Verify with batch
  mode and normal host-key checking; do not add keys, copy credentials or approve a
  new host key. Use a safely quoted remote command or structured process arguments.
  Read the backend's project/lead files and role availability; don't inspect a local
  clone instead. Report `backend: unverified` if unavailable and keep setup prepared.

Before writing, reject symlinks at target files/directories and verify paths stay
inside the selected checkout's `agents/dots/` or `.local/dots/`. Read existing files:
preserve profile choices, host identity and verification evidence on an unchanged
rerun. A different host, root, backend or profile digest is a rebind, not an automatic
refresh. Use existing explicit user authorization or ask for the unresolved selection.
Keep the previous binding/packet as a local backup when rebinding and reset its
connection/read evidence; do not claim old tasks migrated. On a new computer create
fresh local files, never copy `.local` from another host.

Create missing profile/binding files from the templates. Calculate SHA-256 from the
exact saved profile bytes and put it in `profile_digest` with the `sha256:` prefix.
Render all Markdown templates with their binding placeholders resolved. Include the
exact computer, local paths, canonical backend, mappings and default project. Fill
`project_mappings` with each project, canonical lead ID and backend LEAD.yaml path.
Build CLOUD.md by embedding the full text of
[cloud coordinator](../dot-lead/references/cloud-coordinator.md) as `cloud_instructions`
and [handoff](../dot-lead/references/handoff.md) as `handoff_instructions`. Embed the
full [text-response standard](../_shared/text-response-standard.md) as
`text_response_standard` too. Embed the resolved CLOUD.md as `cloud_operating_brief`
in BOOTSTRAP.md; a local path alone does
not deliver cloud instructions. LOCAL.md names the separate local role and handoff.
Preserve the bootstrap's read-only onboarding scope and admission checks.

Retain the actual Dot conversation and supported task/result-return reference in
HOST.yaml `coordination_return` when observed, with the policy `destination` and the
project content's `data_class`. Never invent a native task ID. Preserve existing
project policy. No new capability report or synthetic exercise is generated.

Do not silently overwrite user-edited packets. Refresh only as requested, preserving
custom instructions within scope. When adding the role split to an existing setup,
create the missing CLOUD/LOCAL files; preserve its prior bootstrap and
verification evidence unless the user asked to refresh them.

Do not install global skills or change Claude's configuration. The bootstrap names
the role by path, so it works without assuming automatic local-skill discovery. If
installation is separately requested, install all three companion skills from the
canonical Agent OS checkout; the installer does not follow cross-skill Markdown links:

```text
python3 -m tools.kit_sync install <consumer-root> --skills dot-lead,lead,os-setup-dot --root <agent-os-root>
```

`os-setup-dot` needs the Dot role references to compose the cloud brief; `dot-lead`
needs the generic lead instructions for operational passes. A single-skill install
is incomplete unless those companions are already present. The registered `codex` and
`claude` adapters supply the local skill surfaces; `dots` is not an installer adapter.
An installed skill provides instructions/templates, not the Agent OS engine, project
records or a canonical backend. Resolve and verify the actual Agent OS checkout before
operating; never treat the consumer installation directory as live state by default.

## On Claude, without Codex

When the runtime is `claude`, the Dot is the Claude Front Desk: one supervised Claude Code
session on this computer, reached from the phone through Remote Control, bound to the
profile as its assignment. There is no cloud half and nothing reads a HOST binding on this
path, so write only the profile; HOST, BOOTSTRAP, CLOUD and LOCAL are not created. The
desk's own binding is `.local/front-desk-claude/host.json`, written by its setup. In order:

1. Grants first, because the desk's setup refuses without them. Propose, then apply when
   Ben says so (or when his request already named them), in whatever shape he wants: a
   connection row in `communications/front-desk/config.yaml` and, for each selected
   project, an `approved_runtimes` entry plus a `front_desk` grant in its
   `policy/DATA-RUNTIME-POLICY.yaml`. Copy the shape of the existing `mba-claude-personal`
   row and BillTap's Claude grant: the row needs `connection_id`, `enabled`, `runtime_id:
   claude-code`, `provider_id: anthropic`, the tenant of the Claude account the desk runs
   under, `data_class`, `machine_id`, `hostname`, a `front-desk:<connection>` destination,
   `rung`, the projects and the verbs including `note`; the policy needs the same
   `data_class` under the runtime's `data_classes`, `egress.front_desk.posture: allow` when
   the project has no front-desk block yet, the content profiles he chooses, and
   `storage.mobile_projection: scoped-content`. Preserve every other setting, bump the
   policy's revision and time, and recompute its record digest through
   `tools.autonomy_contracts.record_digest`, as `os-setup-board` does for synced-read grants.
   What stays off limits is widening on your own initiative.
2. The desk on this computer: `aos agent setup front-desk` with the explicit root and
   connection, if `.local/front-desk-claude/host.json` is missing. Say what it writes.
3. Bind the assignment: `./os front-desk-claude prepare --profile <profile>` (the `./os`
   front door chooses the checkout's venv). It appends **Your assignment** to the desk's
   persona and saves the profile with the conversation. Ben runs
   `./os front-desk-claude install` and `start` himself; `status` shows the profile.
4. Report **prepared**. Record **verified** only after Ben's own phone message reaches the
   desk and the desk answers from the admitted project with the profile's lead named. The
   console cards are the phone view; `kit/runbooks/console-transfer.md` step 8 is the proof.
   Skip the cloud hand-over below; validate the profile YAML and its lead mapping instead.

## Validate and hand over

Parse the YAML; confirm identity/path mappings, exact profile digest, host, references,
and resolved packet fields. Confirm the cloud text and complete handoff are actually
included, not merely linked from a local task. Use the repo's skill validator when modifying these skills
and the existing setup-definition test when modifying their templates. Report the
live lead's `runs_work` and worker-map capabilities separately from onboarding readiness.
Do not run a business operation, lead pass or real capture as a setup test.

Report **prepared** when the files exist, listing any unresolved backend facts. Open
the resolved bootstrap and tell the user to create/open their Dot in ChatGPT, connect
the intended computer and paste the message. Those product actions require actual
account/UI capability; no `aos agent` command creates a Dot. Onboard the project
responsibility through the complete cloud brief. The first task confirms its assigned
project and backend. Existing authorized project reads and work do not wait on a native
capability experiment.

Record **verified** only after an actual Dot/local task confirms the intended backend
and scoped operational read. Keep task/result reference and timestamp in the local
binding. A read performed by the setup agent verifies backend access only, not the
Dot connection. Keep `dot_connection` and `operational_read` unverified until observed.
Verification is historical evidence; the role rechecks current availability each time.
Neither state enables background work, a schedule, a worker or work dispatch.

Use one actual already-authorized project request for integration acceptance: route it
through the existing workflow, retain scope and receipts, and return the relevant result
to the configured Dot. Do not fabricate a business assignment or approval as a test.
Native wake, notifications, deliberate offline recovery and synthetic-stop exercises
are outside this setup. Preserve old PILOT/CAPABILITIES reports as historical evidence.

Include [lead registration guidance](../_shared/lead-registration.md) in the handover.
Explain that operational activation/resume checks the local coordination session into
the mapped lead's log, and that Dot Lead discovers other leads through their existing
configs and check-ins. Setup and the first status verification register no live session.
Provide the resolved resume prompt for an existing chat when relevant; kit edits alone
do not update instructions already loaded there.

For a text-response update to an existing setup, preserve its binding, authority,
project choices and custom instructions. Supply the complete shared standard as an
additive update to the existing cloud brief/bootstrap and a pasteable adoption message.
Distinguish prepared packets from a Dot that has actually adopted and demonstrated
the style. A requested phone readability check is read-only and starts no business work;
follow the shared standard's acceptance steps. The repository runbook
`kit/runbooks/mobile-text-responses.md` adds detail when available.

Current product limits and guide: `agents/dots/README.md`. Recheck official OpenAI
documentation when those capabilities change. As checked 2026-09-30, one Dot connects
one personal computer at a time; multiple Dot creation and an API are unverified.
