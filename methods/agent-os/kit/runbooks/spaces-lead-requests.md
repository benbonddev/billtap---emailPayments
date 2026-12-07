# Spaces: questions and follow-ups for a lead

Use this path when Ben explicitly asks to send a scoped question or follow-up to the
project, Backlog or board lead. It files an ordinary Agent OS request on the connected
backend. It does not send an app message, start a worker, answer a case decision or publish
a Page. A Page visit, status question or copied informational prompt files nothing by itself.

Verify the actual instruction, including one recorded through Dot, Front Desk or another
connected conversation. Preserve its source and exclusions. Request text is attribution,
not proof of permission. Do not require Ben to repeat an unchanged authorized instruction.
Without local tools, provide the scoped handoff and say filing is pending.

## Inspect the scope

Resolve the canonical Agent OS backend on the connected computer. Run:

```sh
.venv/bin/python -m tools.spaces.lead_request inspect --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --work-id MON-T19 --output .local/spaces/lead-question-context.json
```

Omit `--work-id` for a whole board. Home and Backlog use their own VIEW paths under
`projects/billtap/views/`. Inspection is read-only. It returns `context`, an advisory
current owner, and the effect of filing. Home uses existing project routing, a board
uses existing board/area/project routing, and Backlog uses its declared semantic lead.
No owner is silently invented when registration is missing.

## File once

Create a local JSON file with exactly these fields:

- `schema`: `aos-spaces-lead-request-v1`.
- `request_id`: a new canonical UUID for this question. Keep it and the whole request for retries.
- `context`: the unchanged `context` object returned by inspection.
- `sender`: the registered relaying agent or semantic lead for this project, never `ben`.
- `source`: the actual instruction's conversation/message or durable request reference, up to 1,000 characters.
- `text`: the exact requested question or follow-up, up to 4,000 characters.
- `exclusions`: any explicit boundaries as text entries, or `[]`.

Keep the transport file under ignored `.local/spaces/`; do not interpolate user text
into shell commands. Then record and retain the result:

```sh
.venv/bin/python -m tools.spaces.lead_request record --request .local/spaces/lead-question.json --output .local/spaces/lead-question-receipt.json
```

A native request record holds the question, sender, source, original address, owning work
identity, portable VIEW/ticket/case references, and scope digest together. Its engine key
is `spaces-question:<UUID>`. No separate request registry is created. The writer rechecks
scope and sender registration immediately before a new capture and resolves the current
owner. Harmless title/publisher edits or a different lead for the same board address do
not require another instruction. Changed work binding requires reconciling the existing
instruction against fresh scope before making a new capture.

The stored exclusions always state that this question does not authorize execution,
case resumption, patch acceptance or ownership transfer. Existing independent work
authorizations remain valid; this question adds none. Filing is not proof that a lead
has started handling it. An unowned request remains `received` and visible for routing.

## Recover and follow the outcome

```sh
.venv/bin/python -m tools.spaces.lead_request receipt --request .local/spaces/lead-question.json
```

Lookup is read-only. Exact `record` retries also recover the saved request before reading
current VIEW or sender registration, including after handling or closure. Preserve the
original request after a lost result. Reusing its UUID for different arguments is refused.
`receipt_output_error` means the request was recorded but the optional output file could
not be saved; it does not mean the question was lost. Output paths resolving to the
authoritative request file are rejected before recording or lookup; choose a separate
receipt location. A missing/unreadable receipt leaves
recording unconfirmed. Across computers, use the canonical backend containing that request;
this adapter does not synchronize request authority.

The addressed lead uses the existing request take/answer/decline commands and handling
session protections. The receipt returns the current state, handler session and recorded
outcome. After a separately authorized Home refresh, Runs → Requests shows open requests
and recently closed requests from the existing status reader window, with their recorded
answers/reasons and sanitized document references. Older closed requests remain accessible
through direct receipt lookup. A refresh explicitly bound with `--lead-request` also includes
that request after it ages out, with its original date; unrelated history stays bounded.
Source messages and private request context are not added to the Page projection.

Recording and publication remain separate. If Ben also asked to update Home, use the
existing [refresh-run flow](spaces-refresh-runs.md) for that Home VIEW with
`--lead-request .local/spaces/lead-question.json` and retain its own publication receipts.
This verifies that Home includes the recorded request or its current answer before
releasing calls; recording success remains independent of publication failure. There is no need to refresh every board for a request-only change.

This local adapter and fixture tests do not prove a Page conversation can reach the
computer, deliver a request, publish, or work in the native iPhone client. Confirm those
capabilities in the actual conversation when performing a genuine requested operation.
