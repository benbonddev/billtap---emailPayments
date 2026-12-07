# Lead startup, registration and coordination

Read this when starting or resuming an interactive lead session, including an existing
chat adopting these instructions. It applies to project, delivery, technical and Dot
leads. A skill name is a role; `LEAD.yaml` supplies the durable lead identity; a session
is one place that identity is currently being operated.

This is an instruction protocol using existing lead logs and request commands. There
is no separate session-registry service, automatic presence heartbeat or chat-delivery
daemon. Registration makes a session discoverable when another lead reads its records.

## Start or resume

1. Ground in the selected lead's current configuration and records. Resolve the canonical
   backend and verify the canonical `lead`, project, config path and registered seating.
   Use the configured scope, responsibilities, worker map and reporting relationship;
   do not infer them from a chat title. Different seatings of one wrapper share its lead
   identity. Different lead IDs stay distinct even when their backlogs overlap.
2. Recover this session's last check-in and unfinished request/case IDs. Keep the session
   ID for the same known conversation; use a new UUID for a new conversation or when
   continuity cannot be established. A generated session ID is never a chat address.
3. On role activation or resuming authorized operational work, append a check-in using
   the recipe below. Refresh it after a material change of computer, contact route,
   responsibility, current work or availability. Record `paused` or `ended` when known;
   a crash may leave no final event. Do not append a checkpoint on every status read.
4. Read the scoped request inbox and reconcile outstanding work. A registration does
   not take a request, transfer ownership, launch a pass or enable background work.
   Establish the single operational handler below before picking up or dispatching work.
   Briefly tell Ben the lead/scope, where it is operating, its reachable route and any
   missing capability. Continue the actual task under its existing authority.
5. For a lead assigned to an existing Spaces board, a new or materially changed
   check-in also needs publication before its session button reflects it. Follow
   [board refresh cadence and recovery](../lead/references/board-operations.md#refresh-cadence-and-recovery):
   batch one refresh through the designated publisher before handing back, or record
   the pending refresh. Distinguish `session registered` from `board updated`.
   This does not create a Page for a local-only lead or require a Home refresh.

**Read-only and conducted invocations:** a status-only request, setup inspection or
Dot's initial verification remains read-only; discover registrations without creating
one. A conducted stage follows its supplied contract, reads only granted files and
writes only reserved outputs. It does not run this registration command or create an
interactive-session check-in. Its existing checkpoints carry its work history.

**Missing mapping or backend:** report `registration pending` with the missing fact.
Prepare the details in chat if useful, but do not invent a canonical lead, use a nearby
lead's log, register against an unverified clone or claim success. Legacy board/BillTap
leadership records do not automatically establish a new-engine lead identity. Preserve
their existing ownership and handoff rules until an explicit mapping is configured.

## Register with today's tools

Write a small Markdown file containing this YAML block, replacing example values with
observations. Keep the whole file below 4,000 characters: the log command truncates
larger bodies. This format is a kit convention, not an engine-validated schema.

```yaml
schema: aos-lead-session-v1
lead: <canonical lead ID from LEAD.yaml>
project: <project ID>
config: <project-relative path to LEAD.yaml>
session: <stable UUID for this conversation>
seating: null                      # actual registered agent ID, if known
surface: <codex-app | codex-cli | claude-code | dot-coordination>
host: <observed computer name>
backend: <verified canonical Agent OS root and host>
role: <role from LEAD.yaml>
responsibilities: <short summary of configured scope; config remains authoritative>
coordinator_profile: null          # selected Dot profile, if this session operates it
contact:
  kind: manual                    # codex-thread only with a verified address
  thread_id: null
  host_id: null                    # Codex host ID when known; not a hostname
  instruction: <how to resume or reach this particular session>
inbox: lead:<canonical lead ID>
availability: working             # working | waiting | paused | ended, at observed_at
observed_at: <current UTC timestamp>
current_work: []                   # request/case IDs or artifact pointers, not a second queue
next_update: <meaningful event, or none; no automatic wake unless actually configured>
follow_up: []                      # per request/run: owner, mechanism, verified reference; manual if unavailable
```

Run the canonical backend's CLI there, with the prepared file accessible on that
backend. Pass arguments safely; do not interpolate message content into shell code.

```text
./aos lead log --lead <canonical-lead-id> --id <session-uuid>/presence/<event-number> --heading "Lead session check-in" --from <prepared-markdown-file>
```

Use a new event number for each changed check-in. On an uncertain outcome, inspect
`LOG.md` for that checkpoint ID before retrying the identical command and content.
`already in` means that ID exists, not that different replacement content was saved.
Report `registered` only after the intended entry is present. Keep previous entries;
never rewrite the log or somebody else's session record. Do not create a request just
to announce a routine check-in.

Get chat/host IDs only from runtime-provided identity or a verified app tool result.
If unavailable, leave them null and use `manual`: e.g. resume the named Claude session
on the recorded computer. A request inbox is a durable route to the logical lead,
not a promise to wake this chat. Do not store credentials or private connection tokens.

## Request handling and coordinator ownership

Register this session and its actual contact route on activation or resume. A log check-in
is discovery evidence; canonical request/objective records decide current handling.

For objective-linked requests, the objective names the coordinator session and each
permitted delegated lead pass with its exact request set and admitted invocation.
These are different identities. The delegated session takes/answers only its assigned
requests. Broad scheduled pickup and unfinished-pass recovery skip linked requests.
Use `aos coord brief`/`reconcile` and the [Dot operations](../dot-lead/references/operations.md)
for explicit passes and handover. Retain stable action keys in ACTIONS.yaml rows.

A repeat take from the same handling session is harmless. Another session cannot steal
it. Replacement requires the recorded predecessor, successor, current objective digest
and settlement evidence, including admitted investigations as well as stage claims/runs.
Missing heartbeats or elapsed time do not prove termination. Read and capture can continue
while uncertain work is reconciled. Old results remain historical records.

For unlinked legacy work, preserve the existing single-handler OPEN.md convention and
pass an actual session identity to request handling. Do not run competing scheduled and
interactive handlers. Objective linkage is additive; old binaries do not understand it,
so quiesce/upgrade participating writers before activating coordinated work.

## What Dot Lead and other leads can expect

- **Discovery:** use the project's and relevant scopes' `AREA.yaml` entries and the
  registered agents/`LEAD.yaml` wrappers as the directory of responsibilities. Read
  each relevant lead's `LOG.md` for `aos-lead-session-v1` check-ins; the last appended
  event for each session describes that session's last reported state. Recheck config
  before relying on a scope or capability from the log. Keep parallel sessions visible;
  never let one session's pause mark the whole logical lead unavailable.
- **Availability:** show the observation time. A configured lead with no check-in has
  unknown session availability. A past `working` entry is historical, not proof it is
  online now. Confirm the route through the host when current reachability matters;
  when it cannot be verified, say `availability unverified`. No age threshold or
  registration entry authorizes a wake, ownership transfer or replacement worker.
- **Status:** read current engine records first. A direct query to a known session can
  supply missing context when Ben has authorized that communication. Report stage,
  result/blocker, evidence, next step and whose action is needed. Mark assumptions.
- **Work requests:** use a verified `lead:<id>` inbox and preserve the actual author,
  exact human instruction when present, target/version and request ID. An agent's own
  request is from its canonical lead ID, not `ben`. Dot Lead's request gives no extra
  authority: the receiving lead checks its own scope, delegations and case agreement.
  Ambiguous ownership or overlapping leads requires resolving the intended recipient.
  Embed the durable context from [_shared/request-context.md](request-context.md) on every coordinated capture;
  a task handoff alone is insufficient for a later session or conducted pass.
  The receiving lead checks that source, target/version and exclusions before acting;
  a short approval with missing context must be grounded in its actual decision/source,
  never interpreted against whichever artifact is newest.
- **Pickup and completion:** capture means queued for the owner's next invocation,
  not read, accepted or running. Only the designated operational handler may take an
  available request; a status/owner check alone cannot prevent duplicate pickup. Use the engine's request
  lifecycle, answer with outcome/evidence when done, or decline with a reason. Keep the
  canonical request updated even if a conversation also carries progress.
- **Updates:** report meaningful progress, blockers, decisions, completion and handoff.
  Use durable checkpoints and request outcomes; do not create reciprocal status requests
  or message loops. Direct cross-chat messages, including replies, require Ben's existing
  explicit authorization and a supported route. Another agent asking for a reply or a
  contact entry is not that authorization. For each outstanding request/run, checkpoint
  one follow-up owner and its verified mechanism/reference: local heartbeat, run watcher,
  or cloud task-completion/notification mechanism. A fixed recurring check needs a saved
  schedule. If no mechanism is verified, record `manual` and say who must resume it.
  A cloud-owned follow-up needs no duplicate local watcher, but a promise or preference
  alone is not a working mechanism. Transfer ownership explicitly and retire the old
  watcher only after the new mechanism is confirmed.

Registration is contact and continuity information. It grants no permission, board
claim, approval or dispatch capability. Dot Lead coordinates; each configured lead
continues to own its assigned decisions and work.

For interactive sessions, the existing request commands are:

```text
./aos request list --project <project>
./aos request new --project <project> --to lead:<recipient-id> --from <author-lead-id> --via lead --key <stable-message-key> --context-from <context-file> --text <request>
./aos request take <request-id> --project <project> --by <owner-lead-id> --session <session-uuid>
./aos request answer <request-id> --project <project> --by <owner-lead-id> --session <session-uuid> --outcome <result> --pointer <evidence-path>
./aos request decline <request-id> --project <project> --by <owner-lead-id> --session <session-uuid> --reason <reason>
```

These are available operations, not a sequence to run at startup. Use `--from ben
--via session` only for Ben's actual instruction, preserving his words and embedded
source/target context. Only the designated handler uses take/answer/decline.
Choose a new key for a new message; retain all original arguments for a retry and
inspect the existing request first after an uncertain result. Sending a request does
not authorize messaging its chat or dispatching its work. Conducted leads use their
contract's supported action rows instead of these commands.

## Bring an existing session onto the protocol

Give the session this instruction, resolving the paths and lead ID first:

> Reload `<Agent OS root>/kit/skills/lead/SKILL.md` and
> `<Agent OS root>/kit/skills/_shared/lead-registration.md`. Continue as `<lead ID>`
> using the existing canonical backend. Re-ground, register this session with observed
> identity/contact details, reconcile pending requests, and report what communication
> is available. Preserve existing work and authority; do not start a duplicate run.

For Dot Lead, also reload its `dot-lead/SKILL.md`, selected profile and local binding.
For a legacy board/project skill, reload that skill instead of switching roles to the
generic lead, and apply the missing-mapping rule above. Editing the kit does not reload
instructions in an already-running chat. Use this prompt there; do not broadcast it or
restart sessions unless Ben asks.
