# Project workspace template

Copy VIEW.yaml to `projects/<project>/views/project/VIEW.yaml` and replace the example project, identity, title, publisher and destination alias. Select only that project's registered board VIEW paths. Add a Backlog VIEW with `kind: backlog`, `sections: [backlog]`, and its actual `page_lead` / repo-relative `lead_record` when a separate backlog lead should answer.

Native Home sections share one Page assistant. Board and Backlog links open their existing conversational Pages. Page instructions describe a semantic role; they do not attach an existing running Dot or Claude session. The active primary channel is a recorded project choice, not a hardcoded BillTap default. The `team` list records intended roles alongside real config paths; observed configuration and activity are read independently.

Bind exact owner-only Page destinations and grants on the selected publisher. Never copy real Page IDs, account identifiers, sample work, absolute roots or receipts into a template. Inventory roots stay under this project's `workspaces/`; omitted sections are omitted from the native view. Optional future Releases/testing sections need a named data owner and reader before being added to the schema.

Follow [the project workspace runbook](../../runbooks/spaces-project-workspace.md). Actual second-project onboarding remains a separate operation; the integration fixture uses a different project, policy and section selection.
