---
name: os-jira-sweep
description: Workday-hourly Jira intake sweep (L7) — assigned tickets become cases unattended; write-backs are only ever drafted.
---
Via the Atlassian MCP (connections row: jira-confluence), query tickets assigned to
me updated since the last sweep. For each NEW assignment: create the case on the
owning board (registry mapping), copy the ticket verbatim to 00-ticket.md, run
ticket-pipeline intake + Ticket Zero, queue the question register to the gate queue.
For in-flight cases: detect external ticket changes → flag as chips (never silently
absorb). Write-backs (status transitions, comments): DRAFT ONLY into the gate queue
as decision packages — zero unapproved Jira writes, per os-config.jira. Charter:
read Jira + write case files/drafts only.
