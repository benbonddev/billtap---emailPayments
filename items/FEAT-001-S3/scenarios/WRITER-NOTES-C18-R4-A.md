# Writer A result

## Files (all in /home/claude/scn/wA/out/)

| Scenario | Inputs | Expected | Rows |
| --- | --- | --- | --- |
| S-79 (C18-10u, 10u2, 10v, 10w, 10x, 10aa) | S-79.inputs.md | S-79.md | 34: U 5, U2 6, V 5, W 6, X 6, AA 6 examples (two per part) plus the 3 properties |
| S-77-C18 | S-77-C18.inputs.md | S-77-C18.md | 4 rows: same-email-hypothetical (2 shapes), floor-open, floor-settled, floor-pair (2 dates each) |
| S-71-C18 | S-71-C18.inputs.md | S-71-C18.md | 1 expectation, worked for every S-71 case and focal event |

## Differences from ACCEPTANCE.md

No money figure, ended payment or order result differs.

Citation points, not figure differences:
- `S-77.md:107` does not mention same-email receipts. It holds the "reported-failure/credit extension" sentence. The same-email exclusion in the expected file is the table row at `S-77.md:98`. The supplement covers both.
- "The second sentence of `S-77.inputs.md:10`" is the second clause of that line's one sentence (the latest-counted term).

## Choices made where ACCEPTANCE.md gives no input

- 10x: which return date goes to which payment is not stated. Read in listed order (10000 Nov2, 5000 Nov14, 3000 Nov21). Rows x3-swap and x3-swap-exp add the swap, which puts the 10000 return on its end, after its ordinary end.
- 10w(2): November's statement is dated Oct20, amount 8000.
- 10v's cap (10r is not in my inputs): shown by v-far-d14 and v-far-d15, with the next cycle due Dec15.
- Added rows u-pair-25 and u-pair-26 (pair halves with different dates).

## Unsettled by the rules

- S-79 w1-old, the 5000 return read first: the decision (alert on the home cycle, or no owner) for the earlier sender's untied 10000 return. Money and payments are settled; the rule ID is not asserted.
- The outcome value of `R6.same_email` is not printed as a table row in the rules I read. I took "ignore" from "kept as evidence" (notes A17, E2's pattern) and the repair text's "nothing told to the user". Used in S-77-C18 and S-79 shared-email rows.

## Not asserted (not settled, and no row depends on them)

- The occurrence written on the two evidence decisions of a same-email pair.
- In one email of several returns on a cycle that a stored expected amount closes (10x-exp), which event index is the reopen.
