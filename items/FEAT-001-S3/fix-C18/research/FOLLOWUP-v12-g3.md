# Follow-up missions (group 3)

Neutral questions that the code at `baa5d7c9a2d40520cb320217923307745d285579` cannot answer, because the part that would answer them is not in the repository.

1. **Reported failures, caller side.** Establish from the governing design which proposal outcomes count as a failure, return or cancellation that "tied to no known payment" (`src/engine/types.ts:61-67`), what is stored for each, for how long, and which later operations are required to read it. Observation that settles it: a design passage or ruling naming the outcomes and the store record, or its stated absence.
2. **Card answers.** Establish from the governing design what `act` must change for `didnt_go_through`, `did_pay` and `reject` on each card kind (`which_payment_failed`, `failure_unverified`), including a card that carries bill/cycle options but no payments, and one that lists no payment at all. Observation that settles it: a stated transition per card shape, or its stated absence.
