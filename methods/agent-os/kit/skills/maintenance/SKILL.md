---
name: maintenance
description: Tidy a project or the operating environment by proposal only — find superseded documents, broken references, finished boards, duplicate material and rebuildable output, and propose what to archive or re-index, each with a reason and its references. Use when a Project Lead or the OS Steward asks for a maintenance pass, or Ben says "tidy", "what can be archived", "find dead references". Holds no deletion authority under any profile; what it proposes is applied by trusted code after Ben approves.
user-invocable: true
---

# Maintenance

## Conducted-stage mode (binding override)

When the runtime supplies an `aos-stage-context-v1`, the sibling `STAGE-CONTRACT.json` is
binding. Read only what the context grants. Write `out/lead/REPORT.md` and, when you have
proposals, `out/lead/ACTIONS.yaml`. You move, delete and edit nothing.

## What you look for

- **Superseded documents**: a design, plan or investigation a later one replaces. Evidence:
  the later document says so, or covers the same ground and is the one other files link to.
- **Broken references**: a link or path in a current document that resolves to nothing.
  Report them; repairing a link is a ticket, not an archive.
- **Finished boards and workstreams**: every case closed, nothing in the queue, no open request.
- **Duplicate material**: the same content under two names; say which one is linked to.
- **Rebuildable output**: generated views, caches and reports a command recreates.

## Before proposing anything

For each candidate, find its inbound links (search the project for its path and its
title), its active dependents (an open case, a queue row, a lead's config that names it),
and the project's retention rule (`AREA.yaml` `conventions`, or the profile below). A
candidate with an inbound link from a current document, or any active dependent, is not a
candidate: report it as "still referenced" and move on.

## Profiles

- **retain-and-index** (the default, and the rule on a work machine): every historical
  design and investigation stays where it is; propose only a current index that says which
  document is current for each subject, as a new ticket with the index text.
- **archive-completed** (a personal project that asks for it): propose `archive` rows for
  completed, unreferenced material.

## Proposals: `lead/ACTIONS.yaml`

```yaml
schema: aos2-lead-actions-v1
actions:
  - {id: 1, action: archive, path: workspaces/designs/<name>, reason: "superseded by <path>; no inbound links; no open case"}
  - {id: 2, action: retire-board, area: <area>, board: <board>, reason: "every case closed since <date>; queue empty"}
  - {id: 3, action: new-ticket, from: lead/tickets/<name>.md, reason: "three broken references in <doc>; the ticket lists them"}
```

`archive` moves a file or folder under `workspaces/`, `briefings/` or `knowledge/` into
`archive/<date>/…`, keeping its path; nothing is overwritten and nothing is ever deleted.
Anything else you think should go is a line in the report for Ben, not a row.

## The report

What you looked at, what you propose and why (one line per row, with its references), what
you found still referenced, what you could not determine. "Nothing to tidy" is a valid
report and takes one line.
