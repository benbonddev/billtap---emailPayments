---
name: os-slack-notify-setup
description: Configure or audit one-way Slack gate notifications for an Agent OS installation. Use for personal or work repositories that need trust-boundary channel choice, macOS Keychain storage, least-privilege rail policy, a live delivery drill, and deployment/health verification; not for Slack decision ingress, interactive bots, or general Slack app development.
---

# Agent OS Slack notification setup

Configure a Slack notification rail that tells people a gate is waiting without making
Slack an authority surface. Ground every change in the target Agent OS repository's
actual contracts; installations may differ.

Read [references/agent-os-slack-rail.md](references/agent-os-slack-rail.md) when creating
the Slack app, choosing identifiers, storing the webhook, or rendering configuration.

## Preserve these boundaries

- Slack is one-way notification only. A Slack message or reply must never write a
  decision event, resolve/apply a gate, move a case, or become authoritative state.
- Treat each organization or Agent OS installation as a separate trust boundary.
  Never reuse a personal webhook or Keychain item for work.
- Default to one gate-alert channel per installation. Share it across projects only
  when the same audience may see every project's alerts. Split channels when access
  control, confidentiality, ownership, or alert volume differs.
- Never request that the user paste a webhook into chat. Never print, log, inspect, or
  store webhook bytes in the repository. The secret belongs only in the local
  credential store.
- Require user authorization immediately before the first real external POST. Send at
  most one drill attempt. An ambiguous result is not automatically retried.

## Workflow

1. Locate the Agent OS root and read applicable repository instructions. Inspect the
   actual notification config, project data-runtime policy, local-overlay loader, rail
   implementation, schemas, tests, live registry entries, explicit diagnostics,
   schedules, and job manager. Do not assume BillTap paths or identifiers.
2. Confirm the installation has a production notification rail and a closed
   `gate-waiting`-style profile. If support is absent, report the missing prerequisite;
   do not copy another repository's implementation or invent an incompatible config.
3. Choose the trust boundary and topology. Prefer one work channel for all work
   projects with the same audience. Use per-project channels only when visibility or
   noise requires it. Record the channel label, logical destination ID, Keychain
   service, and Keychain account independently of personal values.
4. Help the user create an Incoming Webhook if needed. Keep the webhook in their hands.
   Have them store it with an interactive hidden Keychain prompt, then verify only that
   the declared item exists and has the expected Slack URL shape without emitting it.
5. Apply the least-privilege configuration using the repository's normal editing and
   sealing tools:
   - tracked global config names only the channel and logical destination;
   - each participating project policy grants the exact destination and only the gate
     notification profile unless the user explicitly asks for other count profiles;
   - the machine-local ignored overlay maps the logical destination to Keychain service
     and account names only, is owned by the current user, is not a symlink, and is
     mode `0600`;
   - unrelated egress, synced-read policy, and project grants remain unchanged; and
   - policy revisions, effective timestamps, and canonical record digests are updated
     according to the target repository's contract.
6. Before sending, run the focused rail/policy tests and the repository's autonomy
   validator. Verify fail-closed behavior for missing config, disallowed destination,
   disallowed profile, unsafe overlay permissions, and unavailable credential. Search
   the scoped configuration/evidence paths for accidental `hooks.slack.com` material.
7. After explicit authorization, send one clearly labeled drill through the production
   rail API or CLI so the ordinary immutable receipt is written. State `no action
   required` and the real pending-gate count. Do not use raw `curl` as a substitute for
   the rail path.
8. Accept the drill only when the transport reports delivered and the user confirms it
   appeared in the intended channel. Preserve the receipt and create immutable evidence
   containing identifiers and digests, never the webhook. Leave ambiguous/failed
   attempts in the ledger and stop for diagnosis.
9. In Agent OS, apply approved tracked policy/config changes directly to the stable live
   Git tree and preserve prior receipts/evidence as immutable history. Validate the
   current schedules/lanes that consume the changed configuration.
10. Run the focused policy checks, autonomy doctor, and fixed-job manager
    status/plan/verify. Report the authorized projects, actual channel, receipt outcome,
    remaining limitations, and rollback path.

## Rollback

Disable the logical destination and restore project notification posture to deny. Leave
receipts and evidence intact. Remove the Keychain item or Slack app only when the user
explicitly asks, since either may serve other installations or audits.
