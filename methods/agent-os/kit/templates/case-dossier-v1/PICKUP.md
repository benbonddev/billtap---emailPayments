# Pickup — {{DISPLAY_TICKET_ID}}

State: ready / intake / unclaimed  
Next capability: designer  
Operation: {{NEXT_OPERATION}}

Read in order:

1. `SOURCE_TICKET.md`
2. `TICKET.md`
3. `CASE.yaml`
4. `design/workspace/WORKSPACE.yaml`
5. `intake/READINESS.md` when required

Write only to `intake/READINESS.md`, `design/DESIGN.md`, and the allocated
`design/workspace/` paths until a trusted transition changes the baton.

`CASE.yaml` is current authority. This initial pickup is rendered by the deterministic
provisioner; it does not claim the general `os pickup` transition system is implemented.
