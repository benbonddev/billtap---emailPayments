# Decision card

A variant of the shared [lead update](lead-update.md) for a genuine decision whose
choices need their consequences spelled out. Routine status and successful reviews
use the shorter update. This template governs presentation, not approval authority or
engine resolution values.

## Template

```markdown
**<Work item>**

**Stage: <actual step> — <state>**

**Status: Decision needed**

<The question, with enough context to decide.>
<What remains paused or happens by default, when material.>

- **<Choice>:** <what happens next; material cost or consequence>.
- **<Choice>:** <what happens next; material cost or consequence>.

[Details](<evidence path>)

**Recommended: <choice> — <brief reason>**

**<Choice>** · **<Choice>** · **Review**
```

## Rules

- Present one matter at a time. Name the work and its actual stage; for a decision
  outside a workflow, name the scope and omit the stage line.
- Keep choices concise and comparable. Use one-word labels where clear, without a
  hard option limit. Include Architect or other useful choices when relevant.
- Keep Review available for another independent review, including after a previous
  `Good as is`. A successful review is evidence, not Ben's approval.
- State a material consequence of waiting accurately. Do not assume that doing
  nothing is always safe or that every decision is a choice between two alternatives.
- Accept a one-word selection or natural-language instruction. Bind it to the current
  item and version; ask only if ambiguous or changed. No exact approval phrase.
- Record authority through supported engine verbs. For a structured decision, the
  choice must map to a supported resolution; relayed answers retain their required
  decision address. The card itself grants no permission and launches nothing.
- Show a known missing worker or setup requirement before implying a choice can run.
  Never invent a route or widen an agreement to make the menu work.
- Link evidence rather than adding a long recap. Use plain language and aim for a
  phone-sized update; do not hide a material risk to meet a line count.
- For a design decision, link the actual Design and any existing Handoff before the
  recommendation, using absolute paths for local files. Omit links to unproduced artifacts.
- Do work already authorized when its conditions hold. Bring Ben true blockers and
  judgment calls, not requests to approve the same action twice.

Briefings can summarize the item, stage, status and recommendation with a link to the
full decision. A decision already resolved under Ben's instruction or an applicable
standing rule needs an outcome report, not another approval request.

<!-- Maintainers: the legacy gate renderer (tools/communication) has its own output schemas; this template does not change them. -->
