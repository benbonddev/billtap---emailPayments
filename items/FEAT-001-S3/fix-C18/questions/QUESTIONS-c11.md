# Coverage map for the designer: C10c only

Entry: **C10c, the state a correction's reach is read from**. C1–C11, C7a and C7b are history in this round and have no missions of their own. No repository was read to write this. Every statement below about the code is `CHANGE.md`'s claim until a report settles it.

## Entry → direction → missions

| Direction | What it asks of C10c | Missions |
|---|---|---|
| Relies on | the four reads are the ones that set reach; ended records keep what the derivation needs; marks identify the ending operation; pairing and last-held rules | M01, M02, M04, M05, M06, M07, M08, M16 |
| Depends on it | everything that receives the resolved owner, relation, occurrence or candidate count, to the visible result; other sites deciding the same facts | M09, M11, M12, M16 |
| Competes with | other operations that change the same transfer's result; shared or cached state objects | M10, M15 |
| Through time | arrival order, repeated notices, equal instants, stored contexts recomputed by later rules, retry | M08, M13, M14 |
| Newly possible | ties admitted by a later end date, a second fitting candidate, host entries still excluded, mixed views of one payment in one resolution | M03, M04, M09, M12, M13 |

No direction is empty. One sub-question of "through time" asks nothing: C10c states that nothing new is stored, so there is no new container to migrate or reset. M14 still covers existing stored contexts.

## Each part of the change → missions

| Part of C10c | Missions |
|---|---|
| Read 1: earlier-revision filter, `watchEnds(state, attempt)` | M01, M02, M03, M09 |
| Read 2: end date for went-out attempts and host entries | M01, M02, M03, M13 |
| Read 3: occurrence key from the last-held allocation | M01, M06 (5), M09 |
| Read 4: inferred pairs left out of the amount route | M04, M12, M13 (4, 5) |
| `failed`/`cancelled`, source not `scheduled` → `accepted`, no `endedOn` | M03, M05 (could it have ended without being accepted; can `source` change) |
| Allocations with the latest `reversedAt` read as unreversed | M06 (1–4), M08 |
| `suspendedAt`/`mergedAt` stay; earlier reversals stay | M06, shapes S5 and S6 |
| Overlay `failed` → `confirmed`, no `failedOn` | M07, shapes S10 and S11 |
| Withdrawn, scheduled, cycles, assertions, closures, redaction, host rows and links unchanged | M02, M05, M07, shapes S8 and S9 |
| No ended payment → same as the current state | M03, M15 (a cache or comparison on object identity would matter) |
| Formulas unchanged; derivation used only in `resolveCorrection` | M02 and M11 (callers and other deciders), M15 (imports) |
| Everything else in `resolveCorrection` reads the current state | M01, M09 |
| Nothing new stored or emitted | M09, M14 |

## Reliance claims under test

| Claim in `CHANGE.md` | Missions | What would break it |
|---|---|---|
| Payments already failed or cancelled do not count in reads 1 and 2, and their pairs are not inferred in read 4 | M02, M03, M04 | a helper that already counts them |
| Ended attempts, reversed allocations and failed overlays keep amounts, dates and marks | M05, M06, M07 | a writer that clears or replaces one, or an overlay created directly as `failed` |
| One correction gives every allocation it reverses the same instant | M06 (1), M08 | instants taken per allocation or per unit |
| The latest `reversedAt` is the ending operation's | M06 (3), M08 | an attempt displaced earlier that held nothing when it ended; equal instants from separate operations |
| Later decisions carry later instants | M08 | shared or earlier instants in one run, retry or re-decision |
| Newly allowed: only ties whose end date becomes later | M03, M13 | a date that becomes earlier because another ended payment counts again |
| Newly refused: only host entries excluded as half of an inferred pair | M04, M09, M13 | a second candidate turning a tie into a question, or a restored attempt changing which other pairs are inferred |

The last two rows matter most. The entry names one newly allowed and one newly refused result, and M03, M04 and M13 are worded to show movement in either direction.

## Must keep true → missions

| Requirement (authoritative) | Missions |
|---|---|
| Arrival order never decides what happened to the money | M13, M16 |
| The watch lasts until the later of the next window's opening and 14 days after the mark, never more than 35 days | M02, M03, M13, M16 |
| Failed is final | M05, M09, M16 |
| A correction ties by amount when exactly one accepted payment fits | M01, M09, M13, M16 |

## Strength left open by the text

- **Arrival order.** It could mean equal final money for every order of the same facts, or also equal cards, questions and relations. M13 reports both.
- **"Exactly one accepted payment".** "Accepted" could mean accepted now or accepted when the payment went out. C10c reads the current state for the pool and the derived state for reach, so the two senses can meet in one resolution. M16 reports what the text says.
- **"The next cycle's window opening".** It could be the opening as now known, or as known had no payment ended. Statements and closures stay current under C10c, so only ended payments are read differently. M13 (6) covers histories with statements between events.

## Questions only the human can answer

None now. If M16 finds the text silent or divided on the points above and M13 shows orders that differ visibly, that becomes a product choice. The scope triage should see it first.
