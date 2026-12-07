---
name: os-launchd
description: Manage the macOS launchd LaunchAgents that ignite Agent OS autonomous lanes. Use when the user asks to list or inspect scheduled Agent OS jobs, install a new lane schedule, preview or repair plist drift, pause or resume a schedule, remove an installed LaunchAgent, verify host scheduling, or maintain launchd bindings. Operates only the host ignition layer; never changes lane policy, skill behavior, permissions, run evidence, or application source.
user-invocable: true
---

# OS Launchd

Manage Agent OS LaunchAgents through the deterministic manager. Treat `LANE.yaml` as
semantic-lane schedule policy, `autonomy/schedules/*.yaml` as fixed deterministic-job
policy, and the installed plist plus `launchctl` state as host reality.

## Command surface

Run from the Agent OS root with its managed Python runtime:

```text
.venv/bin/python tools/autonomy/launchd_manager.py list
.venv/bin/python tools/autonomy/launchd_manager.py status <lane-id>
.venv/bin/python tools/autonomy/launchd_manager.py plan <lane-id>
.venv/bin/python tools/autonomy/launchd_manager.py verify <lane-id>
.venv/bin/python tools/autonomy/launchd_manager.py install <lane-id> --apply
.venv/bin/python tools/autonomy/launchd_manager.py pause <lane-id> --reason "<reason>" --apply
.venv/bin/python tools/autonomy/launchd_manager.py resume <lane-id> --apply
.venv/bin/python tools/autonomy/launchd_manager.py reconcile <lane-id> --apply
.venv/bin/python tools/autonomy/launchd_manager.py remove <lane-id> --confirm <lane-id>
```

The same commands accept the fixed schedule ID `autonomy-facts-daily`; it is not a model
lane and therefore has no synthetic lane identity. Its tracked authority is
`autonomy/schedules/facts-daily.yaml`.

Use `--root <agent-os-root>` before the command only when operating a separately
registered Agent OS installation.

## Workflow

1. Resolve the explicit Agent OS root and lane. Never guess a project or lane.
2. Run `status` and `plan` before any mutation. Report lane policy, installed/loaded
   state, host pause, binding validity, and proposed action.
3. For `install`, `pause`, `resume`, `reconcile --apply`, or `remove`, obtain explicit
   user authorization for that exact lane and action in the current conversation.
4. Invoke only the deterministic manager. Do not write plists manually or call
   `launchctl` directly while the manager is available.
5. Run `verify` and `list` after a mutation. Also run `./os doctor autonomy` when the
   lane is expected to execute.
6. Report the resulting host state and any archived plist path. Never claim lane policy
   changed unless a separate authorized policy edit actually occurred.

## Operation rules

### Install

- Require `lane.enabled: true`, `lane.armed: true`, `ignition: launchd-v1`, an eligible
  lane preflight, the Agent OS virtual-environment Python, and a valid mode-bound plist.
- For `autonomy-facts-daily`, require `enabled: true`, a valid current schedule shape,
  current command/host-path preflight, the managed Python runtime, and a valid model-free
  plist. Never invent an adapter or lane identity for this job.
- Preview `install | replace | resume | none` before applying.
- Archive a differing installed plist before replacement.
- Treat an already matching, loaded job as an idempotent no-op.

### Pause and resume

- Pause unloads the LaunchAgent but preserves its plist, lane, logs, receipts, and run
  history.
- Pause writes a host-private `.local/launchd/<label>/PAUSED.json` marker so intentional
  suspension is distinguishable from ignition failure.
- Resume requires the lane to remain enabled, armed, eligible, and byte-matched to the
  desired plist. It archives and clears the pause marker only after successful loading.
- Never use pause as a substitute for changing canonical lane policy.

### Remove

- Require the lane ID repeated exactly through `--confirm` after the user explicitly
  approves removal.
- Unload the job, archive its plist and pause marker under the lane's host-private
  `.local/launchd/` archive, then remove only the installed plist.
- Never delete `LANE.yaml`, tracked schedule policy, diagnostic records, logs, receipts,
  briefings, ledgers, or other run evidence.

### Verify and reconcile

- `verify` is read-only. A deliberate host pause is valid; an unreadable pause marker,
  drifted plist, missing/loaded mismatch, or policy-inactive loaded job is not.
- `reconcile` is preview-only without `--apply`. With authorization, it performs only
  the action derived from current lane policy and host state.
- A schedule/time/permission/model change belongs to its owning Agent OS artifact. Make
  that change separately, validate it, then use this skill to reconcile the host plist.

## Refusals

Refuse rather than improvise when:

- the root or lane is ambiguous;
- the lane does not declare `launchd-v1`;
- installation/resume preflight is ineligible;
- the installed plist or pause marker is a symbolic link, malformed, or bound to a
  different root/lane/mode;
- the requested mutation lacks explicit authorization;
- resume would hide drift; or
- removal confirmation does not exactly equal the lane ID.

Do not install semantic prompts in a plist, modify schedules to make a command pass,
clear HALT or inhibition, run the model, or publish Git.

## Output

Return the lane ID, label, schedule, plist path, installed/loaded/paused state, health
codes, applied action, archived paths when any, and the smallest safe next command.
