# RESULT: 228-gate-c13-3

**Verdict: (d) incomplete.** Status `needs-decision`. Full reasoning is in `05_GATE.md`.

The rule fits the architecture and repairs the overpaid-cycle defect for `fixed` and `unset` bills. One case is missing, and it breaks the delta's order guarantee.

**Blocking.** An own statement that gives a date but no usable amount still writes its date (`decide.ts:1058`). That date then bars an older own statement's amount (`decide.ts:1048`). So the cycle's amount depends on which is read first, and the delta makes a $0.00 balance read that amount.

- BillTap has $80, the Apr 20 statement says $100, an Apr 25 statement gives no amount. Paid $100 and $80, $0.00 past due May 20, the $100 returned. True balance: $20.
- As built: 10000 in all 24 orders. Under the delta: 2000 in 12 and 0, settled, in 12.
- On a varying bill paid twice at $100: 0 in 12 and 10000 in 12, against 10000 in 24 as built.

**Needed to clear.**
1. One rule for the amount, and the minimum due, when the newest own statement gives none, holding for three statements too. Or a stated limit that names the false "paid", with the delta's order claims and D-016 corrected.
2. Proof over statements with no amount, a generic amount and a stale stamp, in every order.

**Not blocking:** two own statements of one date; the user's whole-bill amount deleted by a late older statement; who guarantees one host read for `amountKind`; a shared test helper also needs the field.

**Basis.** I built the delta from its text in `/tmp/g228` and compared it with the source as built. The 1,105 engine tests pass on that build. The designer's patch and sweeps were withheld, so their counts are not confirmed. In my sweep, every new order difference held an own statement with no usable amount.
