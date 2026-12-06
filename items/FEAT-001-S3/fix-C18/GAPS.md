# GAPS: round e1 (requested at the fold of the external review, re-entry 1)

Three questions of fact. The source is the item branch as built through the fix's Slices 1 and 2, at revision
`7fede55` (the application root in `CONTEXT.md`). Report what the code and the texts say; the questions do not ask
what should be done.

## G1. Which engine paths read a claim's amount without naming its meaning, or fall back to an amount of another meaning, and what does each do with it?

At `7fede55`, find every code path in `src/engine` that reads an amount from a claim (`Claim.amounts`, `ClaimView`)
either without naming the meaning it reads, or by naming meanings and then, when the claim carries none of them,
taking an amount of another meaning (for example through `anyAmount`, the last step of `claimAmount`, or any other
helper). For each path:
- the claim kinds that reach it, and through which callers;
- what the amount it reads is used for: compared with another amount, recorded in a record or a proposal, used to
  create, allocate, reschedule or end a payment, used to hold or end a reminder, shown on a card, or used to choose an
  outcome or rule;
- for a claim carrying amounts of two or more meanings, none of them the meaning the path names (for example a
  scheduled notice carrying `due` and `balance`; a credit carrying `balance` and `paid`; a failure carrying `due` and
  `balance`), which amount the path reads, and whether the supply order of the amounts changes it;
- for a claim carrying no amount at all, what the path does.
Probe where reading leaves it unsettled; say which answers are observed and which are read.

## G2. What do the specs and the design texts say about the meanings of a claim's amounts, and about a rule that reads an amount a claim does not carry?

From `context/specs/` and the design copies named in `CONTEXT.md`: which amount meanings each claim kind carries or
may carry (the extraction rules, the field-meaning rules, any per-kind field list), and how each rule that reads an
amount names the amount it reads (03's rules for scheduled notices, "Enough money" and holds, receipts and the Auto
row, failures, returns and cancellations, credits, statements, past-due notices, cards). Say whether any text states
what is done when a claim lacks an amount of the meaning a rule reads (ask, skip, use another meaning, or otherwise).
Quote each with its file and line; say plainly where the texts are silent.

## G3. Which arrays does a recorded decision carry, in what order, and does anything read or compare that order?

At `7fede55`, list every array, at any depth, that `contextOf` and every other writer of a decision's recorded inputs
(`DecisionInputs`, its `context` and anything the proposal records for replay) copy into a proposal. For each:
- whether its order is set by a sort in the engine or follows the order it was supplied in;
- every reader of it in the engine, in `replay`, and in the store, records and codec layers (`src/store`,
  `src/records`, any digest or comparison of stored decisions or their inputs), and whether any reader's result,
  digest or comparison depends on that order.
