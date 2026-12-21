Verdict: **the design is wrong**.

The finding’s behavior is confirmed at reviewed commit `5dd687807ab76071fce23888c1a244bf75f80a22`, but its `incomplete implementation` classification is incorrect. The implementation follows C10a’s specified algorithm.

Evidence:

- `08_HANDOFF.md:793` explicitly raises the provisional opening using the latest **counted** payment in K’s combined result. `src/engine/relate.ts:135` implements that formula directly. `src/engine/owner.ts:640` selects it for current-revision, payment-dated failed/returned amount matches.
- `src/engine/combine.ts:125` excludes failed host payments from counting. Consequently, applying the $50 return removes its November 1 paid date from the endpoint calculation.
- For the October 10 payment, ordinary W is October 24. The provisional opening is November 15 minus 21 days = October 25. While the November 1 payment counts, its day-after floor extends the correction endpoint to November 2. After that payment fails, the endpoint contracts to October 25. These are the results required by C10a as written.

Independent synthetic execution through `decide` and `applyChanges` reproduced:

| Delivery order | Financial changes | Final remaining |
| --- | --- | ---: |
| $100 return effective Nov 2, then $50 return effective Nov 3 | Both payments marked failed | $200 |
| $50 return effective Nov 3, then $100 return effective Nov 2 | Only $50 payment marked failed; later proposal has no financial changes | $100 |

The host read, schedule, statement date, payment amounts and effective dates were unchanged between runs. Only observation order changed. The later-effective November 3 return therefore prevents recognition of another payment’s November 2 return.

This violates spec `03-Decisions-and-scheduling.md:21` and the handoff’s own R2 (`08_HANDOFF.md:214`): arrival order must not decide what happened to the money. C10a’s disclaimer about arbitrary schedule/host/payment changes (`08_HANDOFF.md:813`) does not justify different results for the same two verified corrections delivered in opposite orders. No governing ruling authorizes that exception; C10a expressly identifies its algorithm as a technical proposal rather than an owner-selected rule (`08_HANDOFF.md:815`).

The finding’s defect stands. Correcting it requires revising C10a’s endpoint contract, so the design must reopen before Slice 4 proceeds.

Verification used unchanged engine source, confirmed against the reviewed commit. No files were edited; no full-suite run was performed.
