# The scope ledger

<!-- plan3-design-fix/references/ · Loaded by the designer whenever `SCOPE.md` exists
     or a move lists `SCOPE`. The orchestration's *Scope triage* section says when the
     architect is dispatched and what it receives. -->

`SCOPE.md` holds the architect's triage rows (orchestration, *Scope triage*), each
with its reason. It is append-only. An item triaged more than once has one
**effective** disposition: the one from its latest triage. Earlier rows are history
and bind nothing.

Apply every effective row at the start of the move that receives it, before answering
other evidence:

| Disposition | Register row | Design |
|---|---|---|
| `fix-now` | owed as usual | unchanged |
| `ticket` | relationship `unrelated`, boundary: the triage row · closure `inapplicable` · chipped | file the drafted ticket in `CHIPS.md`; list it under Non-goals with the ticket |
| `other-layer` | stays owed, addressed by the named layer | replace the mechanism; the changed entries return `needs-impact` |
| `unreachable` | truth as established · relationship `unrelated`, boundary: the triage's evidence · closure `inapplicable` | remove what protected it; list it under Non-goals with that evidence, the severity the concern would have, and, when it rests on a deployment fact, its `exposure` line with the fact's id and date |
| `settled` | as the cited answer settles it | on an existing decision, proceed on the cited answer; on "yours to decide", make the choice yourself, weighing any recommendation as counsel. No question goes to the human |
| `owner` | stays open until the human's ruling in `SOURCE.md`, then as that ruling says | as the ruling says |

**Direction.** Each triage opens with a few lines of counsel: the smallest coherent
repair as the architect sees it, a misreading driving several items, a rule at its
scope. It is counsel and binds nothing. Record in `DIAGNOSIS.md` what you took from it
and what you did not, with the reason.

**When an item's effective disposition changes,** undo what the earlier one did and
apply the new one:
- take an exclusion off Non-goals and design what it now needs;
- replace an `other-layer` mechanism that no longer applies;
- move linked repeat rows to the new disposition with their ledger row.

A row the ledger closes (`ticket`, `unreachable`) is `supportive`, with the basis
`examined: SCOPE <n> @ <source revisions>`. It takes no closure check, is never set
`pending` and is never a contested repeat, and a changed design digest never touches
it. Source is the exception. When its recorded source revisions differ from the
current ones, the source-change research rules on it as on any closure. If the
changed paths bear on it, it goes back to triage. A report, a ruling or a raise its
triage did not have also sends it back to triage.

**Contesting a row.** You may contest a disposition once, in `RESULT.md`, as
`SCOPE: <ids> ← contested: <the new evidence>`. Evidence means one of two things:
- a report, a ruling or a raise showing that the required behavior stays wrong, or
  that the population exists;
- a misreading: the passage in the triage's own packet that the row contradicts,
  quoted with its path. The re-triage receives the quote and the path, and none of
  your argument.

Disagreement alone is not evidence. A second contest on the same row is the human's.

**A raise that repeats a ledger row** without new evidence gets its own register row,
linked to the ledger row, carrying that row's closure and basis. It needs no check
and changes nothing else, whatever the design digest or source basis. If it keeps
the closer from a clean verdict, it goes to the human as a contested repeat, with the
ledger row. A raise that brings new evidence sends the ledger row back to triage.
