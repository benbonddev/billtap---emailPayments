# Coverage map, round c19 (designer only)

Source: `in/CHANGE.md`, the entries under "After c18 (gates 261 to 265)" and "After gate 265", what they do to the rest of C12, and "The scope of round c19". No repository was read. Every statement about code below is CHANGE.md's claim, under test.

Eleven missions in four groups, for one researcher. Tests are asked for in every mission, because each needs the same evidence as the behavior it pins.

## Entries × directions

| Id | Entry | Relies on | Depends on it | Competes with | Through time | Newly possible |
|---|---|---|---|---|---|---|
| A1 | `observation.sentOn`, its place in the stored context | M09 | M09, M07 | M05 (date comparisons) | M07, M11 | M09, M05 |
| A2 | Sent-dated return after an own statement goes to Reconcile | M09 | M02, M06 | M05 | M07 | M06, M03 |
| A3 | Stored `answered` and its change kind | M06, M11 | M01, M04, M10 | M05 | M10, M11, M07 | M06, M11 |
| A4 | A statement on the answer's own day | M05, M09 | M02 | M05 | M07 | M05 |
| A5 | The bound gone under a $0.00 | M01 | M02, M03, M04 | M05 | R1 | M02, M04 |
| A6 | A closure becoming its $0.00 balance (wider rule) | M05 | M02, M03 | M05 | M06, M07 | M06, M10 |
| B1 | `credits`, `note_credit`, `shared`, credit `answered` | M08 | M08, M07 | M08, M05 | M07, M10, M11 | M08, M11 |
| B2 | `refunds`, `laterWords`: a cycle read with others of its bill | M01, M10 | M02, M03, M04 | M05 | M07, M10 | M05, M06 |
| B3 | `closuresThatFall` in any decision about the bill | M05, M07 | M02, M03, M06 | M05 | M07 | M06, M10 |
| B4 | A second statement repeating its amount can ask | M05 | M06 | M05 | M07 | M06 |
| B5 | A statement after a refund can take a cycle to owing | M08 | M06, M03 | M05, M08 | M07 | M06 |
| B6 | New cards on credits and statements; `refund_matches` replaced | M08, M06 | M06, M04 | M06 | M06, M11 | M08, M11 |
| B7 | A return after a refund reopens, with the question | M08 | M02, M06, M03 | M08 | M07 | M06 |
| B8 | First statement after a payment; notices and later payments; an undated own $0.00 | M01, M09 | M02, M06 | M05 | M07 | M05, M09 |
| B9 | A user's entry like a payment that came back | M01 | M02, M03, M04 | M05 | M05 | M06 |
| B10 | More returns ask (DC-16) | M01, M10 | M03, M06 | M05 | M05, M07 | M03, M06 |
| B11 | `otherMonthsOwe`: the wording and check of an entered amount | M01, M10 | M06, M04 | R2 | M09 (clock), M06 | M06 |
| T1 | A settled month can come to have two figures later | M01, M05 | M02, M03, M04 | M05 | M06, M07 | M02, M03, M04, M06 |
| T2 | An answer or later email settles it, or changes its amount | M06 | M02, M03, M04 | M05 | M06, M07 | M06 |

Empty directions:
- **R1** (A5, through time): it stores nothing of its own. The same figure is recomputed from state, whose storage M07 and M11 cover.
- **R2** (B11, competes with): a pure read that writes nothing and holds no resource.

## Must keep true → missions

| Requirement | Missions |
|---|---|
| A credit or refund never changes a bill by itself (MN-13), and never proves or undoes a payment (03:114) | M08, M05 |
| ROLE-14's question where nothing came back | M08, M06 |
| The same question for the same emails in any order; 03:21 | M05, M08, M07 |
| MN-04: a late notice never reopens a bill another payment covers | M02, M05 |
| MN-01: a past-due email never closes a bill | M02, M05 |
| 03:161: the same statement again changes nothing | M05, M07 |
| 00: ask, never guess | M02, M06 |
| Replay gives the same outcome, rule, facts, cards and changes | M07, M09, M11 |
| Change list and stored record of every single-statement cycle | M05, M07, M11 |
| DD-23: staleness covers every cycle the answer can act on | M06 |

## Reliance claims under test

| Claim | Missions |
|---|---|
| No built reader of `CombinedCycle` outside `src/engine` | M04 |
| The host read lists every entry of the occurrences it names, and enough other months for `laterWords` | M10 |
| Such a credit or unowned decision writes nothing as built | M08 |
| Only a return, or a statement of its own, lifts a closure as built | M05 |
| S6's writer mirrors `applyChanges`; S6 keeps the reminder on | M07, M03 (specified only, unless built code is found) |
| No stored record of these kinds exists (DF-01) | M11 covers producible and observed shapes. What devices hold is a deployment fact |
| A user's entry like a returned payment covers the bill as built, with a pinning test | M01, M05 |
| `R6.date_unknown` is reached through an undated own $0.00 as built | M09 |

## Contradictory or unclear in CHANGE.md

1. **`sentOn`'s readers.** C12(b) says it is read only for an own statement with no date, and "No window, balance or earlier cycle reads it". The later entry closes an undated own $0.00 as of `sentOn`. That date can also reach `ownStated`, which `laterWords` reads for other months. The limit in C12(b) no longer seems to hold.
2. **MN-13 against `refunds`.** A credit "never changes a bill by itself", yet `note_credit` feeds the combined view. A credit alone may therefore raise `remainingCents`, make `settled` false and bring the question. State which of these MN-13 permits.
3. **What triggers the question.** C12(d) asks after a proposal "that changes a cycle of the bill", for that cycle. Under `laterWords` the affected cycle may have no change of its own. The text does not say how many cycles are examined, how many cards one decision may carry, or which cycle the event is about.
4. **Changes made in the application.** The scope says a skip, entry or undo can bring two figures. C12 says a change made in BillTap raises no event, and a falling closure is described only for a decision. Who raises the card, and who writes a closure's fall, is not stated.
5. **`answered` names two things:** the balance answer on `CycleState`, "written only by `answer_balance`", and a flag on a `credits` item, written by `note_credit`. Where `balance_check` replaces `refund_matches`, it is unclear which answer sets the credit's flag.
6. **Two closure rules.** C12(c) lists when a closure becomes a balance; `closuresThatFall` is wider. It is not said whether the second replaces the first, or how it treats closures by a later statement, by the user, or redacted ones.
7. **"The bound that is gone under a $0.00" (A5)** is not identified. C12(a) still states one lower bound there and drops a limit to today's figure. The map assumes the latter.
8. **"Every single-statement cycle's change list and stored record"** must stay, yet credits, first statements after a payment and falling closures can now add changes or cards to such cycles. The exception needs stating.
9. **`R6.date_unknown`** gains a route (A2) and loses one (B8). The final condition is not written in one place.
10. **Terms not defined in the file:** rules 10, 13 and 14, DC-15, DC-16, `exact` in `laterWords`, and "the form before". For the pinned case S-78-T K-missing, it is not said whether the test is to change.
11. **Repeated statements.** 03:161 (the same statement again) and B4 (a second statement with the same amount) are compatible only if repetition is recognized by the email's identity. M05 and M07 ask how it is.

## Strengths of guarantee left open

- "The same question for the same emails in any order": the same final open card, or the same cards and events along the way.
- "A card is replaced or withdrawn": at the next decision about the bill, or at once after any action.
- "A reminder stops" or "stays on": the engine's value, or what the user is shown once S6 exists.

## Questions only the human can answer

None from this round. Items 2, 3 and 4 may become product choices if the governing texts do not settle them.
