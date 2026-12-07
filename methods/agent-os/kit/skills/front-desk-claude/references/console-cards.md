# Console cards from the phone

Use the [shared text-response standard](../../_shared/text-response-standard.md).
These are native text cards, not visualization attachments. Preserve the grounded
Front Desk answer and label console interpretation separately. Keep IDs, observation
times, caveats and outcomes intact; a one-line question need not receive every card.
Use an admitted mobile Page link when known; otherwise retain the portable reference
and label Open on Mac as desktop navigation. Suggested commands are not phone buttons.

When Ben asks from the Claude app what needs him, what changed, how a board stands, or how a
release is doing, render the console cards instead of reconstructing the answer:

```bash
./aos console cards --project <project>                 # needs you · what changed · one board · releases
./aos console cards --project <project> --card needs
./aos console cards --project <project> --card board --board <view-id>
./aos console cards --project <project> --card releases   # projects with releases/<version>/RELEASE.yaml
```

The cards read the same records the Mac console shows, carry their own observation time, and
are short enough for a phone. Paste the card; do not restate it from memory.

Each card ends with two actions. **Open on Mac** is the console route. **Ask the lead** files a
scoped question for that board's lead through the existing request writer:

```bash
./aos console ask --board <view-id> [--work-id <id>] --question "<Ben's words>" --source "Ben in the Claude app, <message reference>"
```

The question is attributed to this project's Front Desk relay seat, `agents/front-desk-<project>.yaml`,
which must exist (disabled, manual) for the project. It is a question only: it authorizes no dispatch,
acceptance or record change. The lead answers in its own session; the answer appears on the board and
in `./aos request list --project <project>`. A project without a relay seat gets the card and the
Open-on-Mac action, and "ask" reports what to register.
