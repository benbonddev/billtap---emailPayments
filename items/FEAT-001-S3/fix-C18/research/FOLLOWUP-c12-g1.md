# Follow-up missions

Source revision `baa5d7c9a2d40520cb320217923307745d285579`. Paths are under `src/`.

## FU-1. Past-due claims and earlier senders (found outside group 1's claim kinds)

Trace a `past_due` claim from the current and from an earlier binding revision, from owner resolution (`engine/owner.ts:183-190`) through facts (`engine/decide.ts:517-542`) to its final observation. Record what, if anything, limits it by sender revision or by the dates of the payments on the cycle. Compare with `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:133`.

## FU-2. Holds ended by a claim tied to no payment

`engine/decide.ts:1116-1124` applies `endHold` to the decision's cycle for every correction outcome, including an alert with no tied payment. Trace which cycle that is, which holds exist on it, and what is finally observed. Read in source only in this round.

## FU-3. Orderings not covered in M04

Run the reading orders that combine displacement with a statement or receipt, and pairs of host-side changes (due date, occurrence inserted or removed) with a failure.
