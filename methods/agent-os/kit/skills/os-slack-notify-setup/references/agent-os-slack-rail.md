# Agent OS Slack rail reference

Use this reference only while configuring or troubleshooting a Slack notification
destination.

## Channel topology

Choose one destination per organizational trust boundary by default:

| Environment | Suggested channel | Logical destination | Keychain service | Keychain account |
| --- | --- | --- | --- | --- |
| Personal | `#agent-os-gates` | `slack:personal-gates` | `agent-os-slack-personal` | `<installation>-gates` |
| Work | `#agent-os-gates` | `slack:work-gates` or `slack:<org>-gates` | `agent-os-slack-work` | `<installation>-gates` |

The names are examples, not authority. Preserve established identifiers when updating
an installation. A shared work channel is appropriate only when everyone in the
channel may see every participating project's case/stage names. Use separate channels
and logical destinations for restricted projects or independently owned teams.

## Create the webhook

1. Open <https://api.slack.com/apps> while signed into the intended workspace.
2. Select **Create New App** → **From scratch**.
3. Name the app and choose the workspace.
4. Open **Incoming Webhooks** and activate them.
5. Select **Add New Webhook to Workspace**, choose the destination channel, and
   authorize it. For a private channel, the installing user must already be a member.
6. Keep the generated `https://hooks.slack.com/services/...` URL private.

Official guide: <https://api.slack.com/messaging/webhooks>.

If the workspace requires administrator approval, stop and request it. Do not switch to
a personal workspace or reuse a personal webhook as a workaround.

## Store the secret on macOS

Use installation-specific values. Put `-w` last so `security` prompts without exposing
the webhook in shell history:

```zsh
security add-generic-password \
  -U \
  -a '<keychain-account>' \
  -s '<keychain-service>' \
  -w
```

Paste the complete webhook at the hidden prompt and press Return. Verify metadata only:

```zsh
security find-generic-password \
  -a '<keychain-account>' \
  -s '<keychain-service>' \
  >/dev/null
```

The production rail may read the value transiently to POST, but diagnostic commands
must never echo it. Do not use `security dump-keychain`, `set -x`, command-line `-w
<secret>`, environment dumps, or clipboard-to-command substitutions.

## Configuration shapes

Adapt field names to the target repository rather than copying these snippets blindly.

Tracked global config should name logical state only:

```yaml
notify:
  slack:
    channel: "#agent-os-gates"
    destination: "slack:work-gates"
    direction: bus-to-room
    drill: pending
```

Each participating project policy should grant only what is required:

```yaml
egress:
  notify:
    posture: allow
    destination_ids:
      - slack:work-gates
    content_profiles:
      - gate-waiting
```

Do not broaden `synced_read`, add run/daily counts, or authorize other destinations
unless the user asks for those outcomes. Bump the policy revision/effective timestamp
and recompute its canonical record digest with the repository's own helper.

The ignored local overlay contains references, not secrets:

```yaml
schema: aos-rails-local-v1
destinations:
  slack:work-gates:
    kind: slack-keychain
    service: agent-os-slack-work
    account: work-agent-os-gates
```

Require a regular, non-symlink file owned by the current user with mode `0600`.

## Live drill and evidence

Send through the production notification function or CLI. A safe drill message is:

```text
Agent OS · Slack notification drill · no action required · pending gates 0
```

Use the actual pending count if it is nonzero, but do not include candidate prose,
decisions, secrets, or unrestricted dossier content. A successful receipt should bind:

- project and closed content profile;
- logical destination;
- immutable source path and digest;
- project policy path and digest;
- attempt, record, and record digest;
- timestamp, `delivered` outcome, and null failure code.

The evidence record may name the channel label and Keychain service/account, but never
the webhook. Mark configuration `live` only after delivery and user confirmation.

## Failure handling

- **Policy refused:** correct only the exact missing destination/profile grant; do not
  broaden the policy.
- **Credential unavailable:** verify service/account spelling and Keychain access; do
  not print the value.
- **Failed:** inspect the bounded transport error and Slack app/channel authorization.
  Do not overwrite the receipt.
- **Ambiguous:** assume it may have delivered and do not retry automatically.
- **Wrong channel:** disable the destination until the channel label and webhook binding
  agree; create a new webhook when Slack cannot retarget the existing one safely.

## Rollback

Set the configured destination to null/disabled and restore each project notification
grant to deny. Preserve append-only receipts and immutable evidence. Removing the
Keychain item or Slack app is a separate destructive action requiring explicit user
authorization.
