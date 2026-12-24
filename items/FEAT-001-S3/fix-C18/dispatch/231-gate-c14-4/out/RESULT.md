# Result: 231-gate-c14-4

- Skill: vet2-gate, mounted, scoped re-gate of the C12 delta
- Verdict: **incomplete** (d); status `needs-decision`
- Output: `05_GATE.md`

Blocking: the rule treats the cycle's amount as its whole obligation. On 07's own example ($100 cycle, two $50 payments, $20 past due), once the $20 is paid, a $0.00 follows and the $20 is returned, the rule reads $0 and paid in all 12 orders. $20 is owed; the built engine says $20 in all 12, and the engine before the repair says $20 in date order.

Missing: (1) what a $0.00 balance owes when a verified past-due figure exceeded the amount less payments, in every reading order; (2) proof against true amounts with past-due figures above $0.00; (3) the restated-remainder case, stated or covered.

Verified: the overpaid case is fixed; the statement amount and minimum due do not depend on order (36,000 sampled runs); 1432 of 1432 tests pass on this gate's own build of the rule.

Writes: these two files, and a disposable copy at `/tmp/g231`. No source root or Git state changed.
