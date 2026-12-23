verdict: incomplete

P34, P35, P36 and P37 are all `answered`. No premise is partial or unknown. The verdict is `incomplete` only because the reading raised questions the set did not ask. Details and citations are in `VERIFICATION.md`.

Checkout: `baa5d7c9a2d40520cb320217923307745d285579`, clean before and after.

One limit on P35: whether consecutive `decide` calls can carry equal or decreasing device times depends on the S6 caller, which is not in this source. Nothing in `src/` prevents it.

Partial or unknown IDs: none.

Unasked questions:
- U1. Which state an event's primary claim is tied on when an earlier unit of the same call ended a payment, and whether the cached tie can differ from a fresh one.
- U2. For an attempt on two cycles, which cycle's closure, hold and coverage a correction reads and changes.
- U3. After such an attempt ends, which amount is added back to each cycle's balance.
- U4. When a claim fits nothing, how the cycle reported decides between an alert and a reconcile.
- U5. What a new statement on the next cycle does to the watch for `sent`-dated claims and cancellations.
- U6. Which reads in the received, scheduled and credit resolvers change when another payment has ended.
- U7. Whether one host payment ID on several occurrences makes a claim count as fitting several payments.
- U8. What the writers of merged, withdrawn and placed payments do to an attempt that has already ended.
- U9. How stored IDs order against each other once provisional IDs are replaced, since ties are decided by ID.
- U10. What a second notice about an already ended entry should leave; today it writes nothing.
- U11. Whether a linked entry's earlier failure date is meant to be replaced when its attempt ends later.
