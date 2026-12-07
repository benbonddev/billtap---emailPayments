# Shared text responses

Use for work briefings from Front Door / Front Desk, cloud Dot, and project,
delivery or technical leads. A response card means ordinary readable text in the
conversation. It is a presentation of existing records, not another state store.
Use this style on phones and by default when the destination's capabilities are unknown.

## Presentation

Lead with the answer and recognizable scope or work ID. Use short paragraphs,
bold labels, lists, ordinary links, and copyable text. A compact two-column table
is useful for several comparable items; use a list when titles make it wide.
Essential content must not require HTML, images, visualization attachments,
scripts, custom buttons, or collapsed sections. Do not produce an illustrated
phone screen as a work response. Rich desktop presentations remain optional.

For an initial phone briefing, highlight the work that matters most: give each
highlighted item a recognizable **ID/title · status** label and no more than one
short sentence with its most important fact, blocker or consequence. Use blank
lines between item blocks and short descriptive link labels such as **Ticket details**
or **Open mobile board**, rather than repeating long titles. Keep unstarted items
compact with a ticket link or source reference. Give history, checks, long handoff
prompts and additional detail on request or through the existing ticket Page.

Make **Next action:** or **Recommended:** stand out on its own line, with the
specific next step and owner when useful. Put a decision needed from Ben near the
top. Keep a material stale/unavailable warning beside the summary; put connection
diagnostics at the end or provide them on request. Do not hide facts that change
the recommendation. A plain invitation such as "Ask for T09 details" can help;
ordinary follow-up wording works too. Details requested by Ben and required decision
artifacts are not limited to the one-sentence briefing format.

A simple factual answer may be one sentence; these are flexible examples, not a
required form, field count, response-length gate or new schema.

Use the existing lead convention for an individual item: **Stage** is the actual
step reached; **Status** is its result or condition. Omit Stage for an overview.
Then include the useful outcome, **Recommended** or **Next** when meaningful,
and ordinary reply choices when a choice is needed. Preserve required full
decision artifacts and their version/digest; a short briefing does not replace
the evidence or exact artifact that the role must present for approval.

## Grounding and limits

- Use only the role's admitted tools and disclosure scope. Formatting adds no read,
  write, dispatch, approval, publication or notification rights. A status question
  remains read-only. Never read a broader source merely to populate a card or link.
- Distinguish current Agent OS records, a dated published Page, and interpretation.
  Preserve the source's actual observation time, freshness, IDs and material caveats.
  Name the actual computer when a live read is claimed and the role exposes it.
  A previous check-in or configured computer is not a current connection.
- Say stale or unavailable plainly when applicable. Missing access is not zero work.
  A failure to reach one source does not prevent a useful answer from admitted,
  clearly dated information. Do not fabricate a fresh timestamp.
- Separate report, execution, verification and acceptance. Captured is not read by
  a lead; queued is not running; completion is not automatically verification or
  approval. Use the actual receipt or record for each claim.
- Separate local recording from desktop/mobile publication. Report pending or failed
  destinations only when relevant to the request; never undo or repeat successful
  work solely because publication failed. Do not promise a notification or live
  follow-up unless an actual authorized return/watch route exists.

## Links and replies

Prefer verified mobile Page links for reading boards/tickets on a phone. Resolve
them from admitted published content or the existing destination bindings when
the role may read those; do not guess URLs. An unavailable Page is not a blocker:
include the useful details and a portable project/path reference instead.

Label machine-specific file paths with their host; a file link does not imply that
a phone can open Finder or another computer's checkout. Use the current host's
normal local-file links when useful on desktop. Raw lead logs, private instructions,
credentials and other-board content are never added just to enrich a response.

Action choices are plain words Ben can reply with, not fake buttons or executable
Markdown links. Accept ordinary language; resolve a choice against the item/version
just discussed and check current authority through the role's existing procedure.
Clarify real ambiguity without demanding magic wording or repeated approval.
Offer only the role's actual routes: a handoff-only lead offers a prompt, while a
coordinator may offer its configured execution path. A read-only Front Desk retains
its wrapper-only restrictions; it does not gain coordinator capabilities here.

On the tested phone client, Spaces Pages are the reading surface and the separate
Front Door / Dot / connected conversation carries replies. A Page link alone does
not establish a chat, a host connection, or permission to execute. Recheck actual
client behavior before offering a newly available interaction.

## Adaptable examples

Replace example facts with observed evidence; omit fields that add no value.

### Status or next work

```markdown
**Monitoring · Reliability**
<Actual source time; make stale/unavailable status visible here when applicable.>

<Observed counts and states, or a short direct answer.>

**<Work ID · short title · status>**
<One short sentence with the most important fact or blocker.>
[Ticket details](<verified mobile ticket URL, if available>)

**Next action: <next useful step, with work ID/owner when useful.>**

[Open mobile board](<verified mobile board URL, if available>)

Ask for <work ID> details, or reply in your own words.
<Further source/host context only when useful; no routine connection dump.>
```

### Needs you

```text
<Work ID and recognizable title>
Stage: <actual stage and condition>
Status: Decision needed

<The question, relevant evidence, and what this decision affects.>
Recommended: <choice and consequence>.
Other choice: <alternative and consequence, if meaningful>.

<Actual decision artifact/version and links required by this role.>
<Ordinary-language reply choices and source freshness.>
```

### Action receipt or completion

```text
<Work ID and action>
Status: <captured / queued / running / recorded complete / verified — as evidenced>

<What actually happened, accountable lead, and relevant request/run reference.>
<What remains: execution, evidence, acceptance or publication, when applicable.>

Next: <responsible owner and next useful action, if known>.
<Verified ticket/board/evidence links and source time.>
```

## Adoption

Local interactive roles read this reference when adopting or refreshing guidance.
Cloud Dot receives the full text in its resolved CLOUD/BOOTSTRAP brief, not merely
a local path. Restricted or conducted roles use the essential text rules embedded
in their entrypoint and keep their existing granted-input boundary. Missing access
to this optional reference never blocks an otherwise authorized answer.

Existing conversations must reload/adopt updated instructions; edited kit files
alone do not prove that a running chat changed. Validate a real response and its
phone rendering: ask a read-only question about an admitted board, check its grounding,
and have Ben read the reply and open its links on the phone. The repository runbook
`kit/runbooks/mobile-text-responses.md` gives more detail when available.
