---
name: os-jira-provision
description: Normalize an already-permitted Jira ticket reference or capture and delegate its dossier creation to os-case-provision. Use when the user or another skill wants to initialize an Agent OS work case from a Jira key, URL, exported file, or pasted ticket content. This version performs no Jira network access or write-back.
user-invocable: true
---

# OS Jira Provision

Provide the Jira-specific front door while keeping one provisioning core.

```text
Jira key/URL plus admitted capture
    → normalize Jira identity and provenance
    → invoke os-case-provision with source kind jira
    → return the canonical case
```

## Inputs

Require:

- Jira connection/instance ID, project key, and issue key;
- explicit Agent OS project path, area ID, and board ID;
- ticket content already captured as a policy-permitted local file or supplied by the
  caller after content-free policy preflight;
- active project data/runtime policy; and
- requested case ID, normally the Jira issue key.

Accept a Jira URL only to parse its host/instance and issue key. This skill does not open
the URL, call Jira, download attachments, or infer missing ticket content.

## Delegation contract

Read and follow `../os-case-provision/SKILL.md`. Supply:

- `source_kind: jira`;
- `{connection_or_instance_id, project_key, issue_key}`;
- exact captured bytes and their digest;
- the resolved policy path and repository identity; and
- the explicit project/area/board target.

Then invoke the same `tools/case_provision.py` core used by every source. This skill owns
no dossier templates, transaction code, case identity store, or board renderer.

## Jira-specific rules

- Jira stable source identity excludes mutable description/version fields.
- A repeated unchanged capture adopts the same case.
- Changed bytes under the same Jira identity collision-park for the later immutable
  source-update transition; never rewrite `SOURCE_TICKET.md`.
- A different Jira identity targeting an existing case collision-parks.
- Jira status is observed external state, not Agent OS lifecycle authority.
- All Jira/Git/PR output is draft-only until a later human-owned operation.

## Output

Return the generic provisioner's disposition and paths, plus the normalized Jira
identity. State clearly that no Jira API, Jira mutation, scheduling, commit, or push
occurred.
