# Independent C18 S4 review 1

Reviewed commit 5dd687807ab76071fce23888c1a244bf75f80a22. On request, the coordinator confirmed the three current files in the rendered handoff as the target. The coordinator clarified that the review method governs reading within workspace boundaries. The example is synthetic. No baseline or outcome was supplied. The return follows verbatim.

One finding warrants a focused fix plan.

[F1][P1][incomplete implementation] A later return retroactively shortens another payment’s correction window.

Impact: Identical verified returns leave different balances depending on delivery order.

Evidence: [relate.ts](/workspace/scratch/23f000ce3682/ep/src/engine/relate.ts:140) computes the endpoint from currently counted payments. [owner.ts](/workspace/scratch/23f000ce3682/ep/src/engine/owner.ts:642) uses that endpoint to match payment-dated returns.

Reproduced with an October 15 cycle owing $200, containing $100 paid October 10 and $50 paid November 1. Its next occurrence is November 15, with an October 20 statement. Process returns of the $100 payment effective November 2 and the $50 payment effective November 3:

| Delivery order | Final remaining |
|---|---:|
| $100 return, then $50 return | $200 |
| $50 return, then $100 return | $100 |

Processing the $50 return first removes the November 1 transfer from `countedPayments`, shrinking the older payment’s endpoint from November 2 to October 25. Its November 2 return consequently changes no payment. This contradicts the arrival-order requirement at `03-Decisions-and-scheduling.md:21`.

Classification: `incomplete implementation` — commit `2c14f48` introduces the extended endpoint but omits historical qualification after another transfer ends; the preceding implementation rejected the older return in both orders.

Fix: Preserve or reconstruct the qualifying transfer floor as of the correction’s effective date. Add both delivery permutations to regression coverage.

Confidence: high; reproduced through `decide` and `applyChanges`.

No additional material defects confirmed in the assigned paths. Full-suite verification was not run.
