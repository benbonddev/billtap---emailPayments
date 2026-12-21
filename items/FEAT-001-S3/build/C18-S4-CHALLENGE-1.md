# C18 repair 4 preservation challenge 1

The following is the developer's finding on the synthetic S-14 fixture. No historical test or expectation is changed by this checkpoint.

> Design preservation challenge on the historical S-14 exact proposal. The target preservation run found one extra `set_balance_assertion` on AUG. S-14's August host row is settled by p-aug (10000, Aug05), due Aug07, with no CycleState, no closure/redaction or dated basis; SEP is open, OCT owns the Oct01 qualifying zero past due. C10b as written admits AUG and applies its only zero assertion, while the original S-14 worked scenario explicitly pins ‘no change to bill-A@2026-08-07’ and the handoff requires preserving S-14. SEP still closes and OCT has its expected 10000. I am pausing any production/test changes for bounded design adjudication. Existing historical test and scenario are untouched.

> C10b lines 770–780 enumerate payment-settled + counted, no closure/privacy/user exclusions and newer basis. They do not require an existing CycleState or a maximum lookback. applyChanges can create CycleState for a known host key. S-14's Aug05 transfer is 57 days before Oct01, but inventing a 35-day retention limit would change this contract and exact-number correction behavior. S-14 scenario prose explicitly pins AUG untouched, so changing the old test silently would also be incorrect.

> The unchanged S-14 fixture is now reproduced independently on f91b06b, a59f85b and the candidate. Both historical versions output three changes; candidate adds only AUG's 0@Oct01 assertion. All three yield AUG 0 remaining/10000 spending settled, SEP 0/0 closed, OCT 10000/0 open, no cards or events. Three of four preservation suites pass, 132 of 133 tests overall. The challenge and exact gate state are documented. Candidate source/test hashes remain unchanged.

The 131 new cases passed. An ordinary coordinator source-suite rerun continues. This checkpoint preserves a disputed implementation for adjudication. No code-review or verification pass is claimed.
