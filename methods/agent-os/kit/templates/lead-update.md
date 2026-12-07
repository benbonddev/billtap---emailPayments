# Lead updates

Shared communication style for project, delivery and technical leads. Use it for
user-facing updates in chat and reports; keep the stage contract's required evidence,
output paths and structured schemas intact. This is a presentation template, not a
dispatcher or an approval record.

For mobile and unknown-capability destinations, apply the
[shared text-response standard](../skills/_shared/text-response-standard.md).
This template supplies the lead-specific Stage/Status and action semantics; the
shared standard supplies native text, source freshness and phone navigation.
Simple answers need no forced card. Use a verified mobile artifact Page link when
available on a phone; otherwise give the useful evidence and portable path, with
host-qualified local links only where useful. Do not replace a required full decision
artifact with its short summary or imply that a file link opens on the phone.

## Default shape

```markdown
**<Work item>**

**Stage: <actual step> — <complete / running / paused>**

**Status: <result or condition>**

<For an initial phone briefing: one key sentence about this item's outcome or blocker.
Otherwise one or two sentences; preserve material caveats and link evidence.>

**Recommended: <next action>**

[Plan](<current plan path>) · **Review** · **Architect** · **Implement**
```

Adapt the menu to the work. It is not a fixed set of four choices. Prefer one-word
labels, keep the useful choices and accept ordinary language too. A simple answer
does not need the whole shape. A project overview without a single workflow stage
names its scope instead of inventing a stage.

Separate item blocks with blank lines, use clear bold labels and short descriptive
links, and make **Next action** or **Recommended** stand out. Keep details available
on request; the compact briefing does not shorten required full decision artifacts.

For design runs, include `[Design](<absolute design path>) · [Handoff](<absolute handoff path>)`
before the recommendation. Use the actual artifacts; omit Handoff when none exists.
If no design has been produced, say so instead of adding a placeholder link. These
artifact links can replace Plan in the menu, keeping navigation separate from actions.

**Stage** tells Ben where the work reached or stopped. **Status** tells him the result
or condition there. Use the actual review verdict, including `Good as is`; it does
not mean Ben approved the plan or implementation happened. Do not call queued work
running, or an unfinished review complete.

When the design changed after its last independent review (a final fold that finished
on its own judgment), say so on its own line, from the `review` line of
`aos case status`:

```markdown
**Stage: Final fold — complete**

**Status: Amendments applied**

Independent review: rev 3 · Current design: rev 4
```

This is information, not a block: finishing after targeted amendments is a normal
success. Name what changed since the review in a sentence when it bears on the next
choice.

## Example: independent review complete

Illustrative wording, for a scope with these actions configured:

```markdown
**Rehearsal shelf accessibility**

**Stage: Independent plan review — complete**

**Status: Good as is**

The plan distinguishes each card's actions without changing visible labels or behavior.
The [independent review](<review path>) found no material issues.

[Design](<absolute design path>) · [Handoff](<absolute handoff path>)

**Recommended: Implement**

**Review** · **Architect** · **Implement**
```

Include a material caveat when it changes the next decision. Full findings, ship
criteria and test details belong in the linked artifacts. Skip routine recaps such as
"no duplicate case was created" unless that is the question Ben asked.

## Example: a decision is needed

```markdown
**<Work item>**

**Stage: Implementation — paused**

**Status: Decision needed**

<What was established, what remains unresolved and why it matters. Link findings.>
<The specific choice Ben needs to make; state what stays paused if relevant.>

**Recommended: <choice> — <brief reason>**

**<Choice>** · **Review** · **Architect**
```

Investigate within existing authority before bringing a blocker to Ben. Present the
remaining decision, not a request to repeat instructions or diagnose the engine.
Use the [decision-card variant](decision-card.md) when choices need explicit consequences.

## What the menu means

- **Plan:** open the current plan. Link directly to the artifact.
- **Design / Handoff:** open the design or its existing handoff; these are artifact
  links, not requests to start design or dispatch work.
- **Review:** request another independent review of the current artifact. Keep this
  choice in review and completion menus even after `Good as is`. Opening an existing
  review uses a separate evidence link, not this label.
- **Architect:** request architectural consultation or review through the configured
  technical lead or worker. Say which when it affects what Ben will receive.
- **Implement:** approve the displayed plan version for implementation and request the
  configured implementation flow. It does not approve unrelated changes, commits or
  publication, or silently extend a design-only case.

A clear selection is an instruction to the lead. Do not demand an exact phrase or
ask for the same approval again. Bind it to the displayed item and version, check that
they are still current, and record the instruction through the supported engine path.
Clarify only a real ambiguity or a changed version. Preserve decision addressing for
relayed answers; a captured Front Desk note is not proof of dispatch or execution.

Use only the lead's configured workers, authority and agreement. If a route is missing,
label that setup need briefly before implying the action can run. Review remains a
request Ben can make even when its worker needs setup. A lead with `runs_work: no`
provides a handoff; one with `on-request` dispatches an authorized selection through
the engine. A conducted pass proposes actions for trusted code to apply.

Use actual file links for artifacts and plain labels for actions unless the host has
a supported action control. Markdown itself does not start workers. After a selection,
give a brief factual acknowledgment, for example: `Queued an independent review of
<plan/version>.` Say `Running` only after the engine shows it started.

## Style

Lead with the useful information, use plain words and keep each update readable on a
phone. Include enough context to recognize the work after time away. Put the result
before the history; make the recommendation visible. Offer useful choices without a
rigid numerical limit or implying the menu excludes other requests.

Based on Ben's communication preferences, 2026-09-19, with readability ideas from
[i-have-adhd](https://github.com/ayghri/i-have-adhd/blob/main/skills/i-have-adhd/SKILL.md).
Ben's preferences govern this format.
