# Questions for the designer: change set, round 2

## Scope of this round

`CHANGE.md` marks C1 to C8 as carried and C9 as new this round. Per the change preset, missions cover **C9 only**.
C1 to C8 get no new missions here; where C9's missions touch their ground (C1's `move_cycle_state`, C2's allocation
states, C3's canonical order of units), that is because C9's own directions reach it, not a re-examination of those
entries.

## C9, sorted

- **Where:** `src/engine/decide.ts` `statementChanges`; emitted changes `set_balance_assertion`, `clear_closure`,
  `apply_statement` (`src/engine/types.ts`), applied in `src/engine/state.ts`.
- **Before (claims about today's code, all under test):** a statement not older than what the cycle's balance rests
  on writes `expected` and `statementDate`; a stored `balanceAssertion` is left in place, so the combined view keeps
  reading the owed amount from the older assertion; for a `nothing_due` closure and an amount above zero it emits
  `clear_closure`, after which the cycle reads `expected` less every counted payment. → M01, M02, M05, M06
- **After (the candidate):** emits `set_balance_assertion` (amount written to `expected`, the statement's date) when
  `expected` is written with a statement date and either (a) the stored assertion's `statementDate` is earlier, or
  (b) a `nothing_due` closure is cleared; same-day or older: none. Balance branch unchanged.
- **Reliance claims (each a mission):**
  - `olderThanBalance` gates every `expected` write on "not older than anything the balance rests on" → M03 (and M01
    for the paths that write `expected`)
  - `statementDateOf` supplies the date → M03
  - the balance branch of `combineFacts`: assertion amount, plus payments in effect on or before its date and ended
    after it, less counted payments after it → M05
- **Must keep true (authoritative; designer holds the texts):**
  - 03 "Balance as of the statement": newer statement replaces the assertion → M01, M05, M06
  - earlier payments are never subtracted again; 05 MN-62 → M05, M09
  - processing the same statement again changes nothing → M13, M11, M12
  - a statement older than the cycle's balance changes nothing → M03, M01
  - a $0.00 statement closes → M01 (amount-zero rows), M10
  - D-012 → not supplied in `CHANGE.md` beyond its number; the designer maps it to missions from its text. The nearest
    code facts are in M01, M05 and M09.

## Entry × direction → missions

| Direction | Missions | Note |
|---|---|---|
| relies on (B, C, I) | M02 (B), M03 (C), M04 (C/J), M09 (I) | `set_balance_assertion` application, the gate, the date, the amount, and whether the fields can disagree |
| depends on it (A, B, J) | M05 (A), M06 (A), M07 (J), M11 (A/B) | combined view, every reader to the final consumer, other deciders of owed amount and recency, the change list as an output (revisions, card staleness, digests) |
| competes with (D, E) | M08 (D) | every writer of the same cycle fields, including `move_cycle_state` and user answers |
| through time (F, G, H) | M10 (F), M12 (G), M13 (H) | cycle state lifecycle, stored decisions and replay, unit order and repeat processing |
| newly possible (A, D, F) | M01 (rows: assertion set with closure cleared; assertion equal to `expected`; amount zero with an earlier assertion), M05 and M06 (readers of those combinations), M11 (new change kind in a decision's list), M08 | — |

**Empty sub-direction, with reason.**
- *competes with, E (resource holders):* C9 names no shared resource that is acquired or held; it emits changes from a
  pure decision. Contention for the same cycle within or across calls is an outcome-writer question (M08) and an
  execution-model question (M13). If M08 or M11 finds a store, lock or queue in `src` that applies changes, that
  becomes an E mission next round.

## Claims under test (recorded, not established)

- That today a stored `balanceAssertion` survives a newer statement and the combined view keeps reading it (M01, M05).
- That after `clear_closure` the cycle reads `expected` less every counted payment (M05).
- That `olderThanBalance` already prevents an older statement from writing (M03), and compares against the assertion's
  date as well as `statementDate` (M03).
- That emitting `set_balance_assertion` alongside `apply_statement` and `clear_closure` leaves the intended fields, in
  any order of application (M02).
- That an additional change in the list has no effect beyond the fields it writes, for example on `cycleRevision` or
  card staleness when it writes values equal to stored ones (M11).

## Strengths of guarantee the entry leaves open

- **"A newer statement replaces the assertion":** (i) only when an assertion already exists and is older, or (ii) any
  newer statement makes its own figure the basis, whatever the cycle held. The candidate takes (i) plus case (b); the
  states where `expected` is written with a date but no assertion exists and no closure is cleared are left to the
  existing branch. M01 and M05 report what the combined view reads in those states.
- **"Processing the same statement again changes nothing":** (i) the stored fields are equal afterwards, or (ii) no
  change is emitted at all, so no revision moves and no shown card turns stale. M11 and M13 report which holds today.
- **Same-day statements:** the candidate emits nothing for a statement dated the same day as the assertion. Whether
  two statements of the same date with different amounts can occur, and which figure stands, is open; M13 reports
  what the code does with each.

## Product questions for the human

None. The behaviors above are governed by 03 "Balance as of the statement", MN-62 and D-012; any question left after
research is a design question against those texts.
