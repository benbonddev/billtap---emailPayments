# Delivery-lead conducted traversal

This runbook describes the current live-tree stage path. Historical release- and
certificate-bound records are inert evidence only and cannot be dispatched, resumed,
sealed, promoted, or repaired into current authority.

## Before dispatch

1. Confirm the case is current shape, its cursor is active, and no unresolved
   transaction journal exists.
2. Resolve the playbook from `kit/playbooks/<id>.yaml` and census every
   `engine-dispatch` skill against `registry/skills.yaml`.
3. Resolve each logical skill from its registered `kit/skills/<id>` source. The
   cycle-safe in-memory closure may include `_shared/`, `tools/`, `kit/templates/`,
   and `autonomy/schemas/` dependencies. Missing, escaping, or symlinked inputs refuse.
4. Derive an unclaimed current baton from the live playbook. Claim under the case lock.
   The owning claim freezes output/effect routing; later playbook edits affect only a
   later claim.

## Claim, compile, execute

Use the `os case` surface; never edit authority files by hand.

```text
./os case dispatch <case>
./os case claim <case> <baton> --token <claim-token>
./os case stage-context <case> <baton> --token <claim-token>
```

Compile reads current tracked application files and the selected live Agent OS closure.
It does not create `application-source/`, `SOURCE-MANIFEST.json`, `.semantic`, or any
per-attempt source copy. The worker receives read access to those confined inputs and
write access only to its reserved output root.

The runtime descriptor supplies command discovery, supported capability profiles,
supervisor-loss timeout, and turn-enforcement mode. Missing commands or unsupported
profiles are ordinary current-operation failures. There is no executable digest,
expiry, assessment lineage, or admission certificate.

## Seal and promote

Seal and promotion require the owning claim token and current case revision. Trusted
code validates reserved outputs and promotes only the destinations captured by the
claim-bound baton/context. A competing or stale claimant refuses. Source writes,
`.git` mutation, commit, merge, push, and external publication are outside the worker
capability surface; Ben integrates candidates separately.

```text
./os case stage-seal <case> --token <claim-token>
./os case stage-promote <case> --token <claim-token>
```

HALT, deadline, or supervisor loss terminates the complete worker process group and
records a terminal reason. Reconciliation may finish an already journaled trusted
transition but may not create a second execution.

## Live edits

A live skill or helper edit is used on the next resolution. A playbook edit before
claim affects that claim; an edit after claim cannot redirect its output/effect routing.
There is no recut or recert step. Repair malformed live bytes or the local environment,
then retry the ordinary operation.

Avoid live behavior edits during an important run when cross-read consistency matters:
the system deliberately accepts that a completed read and a later read can observe
different Git-tree generations.

## Managed copies

To distribute selected live skills to Claude/Codex surfaces:

```text
.venv/bin/python tools/kit_sync.py install <consumer-root> --skills <id,...>
.venv/bin/python tools/kit_sync.py check <consumer-root> --skills <id,...>
```

Install validates and stages the whole selected closure before replacement. Existing
unreceipted workshop skills or unmanaged support files refuse unless `--adopt` or
`--replace` is explicit. `check` is a diagnostic and has no autonomy caller.

## Legacy and cutover checks

Run the complete classifier to obtain a fresh read-only cutover observation:

```text
.venv/bin/python -m tools.autonomy.drain --root "$PWD" --json
```

Green means only that this observation found no executable/incomplete historical state
and no partial journal. It is necessary cutover evidence, never permission to remove or
delete an estate. Any removal requires a separate fence-bound, recoverable design.
Terminal historical records remain byte-preserved evidence and are readable without
dereferencing their retired runtime metadata.
