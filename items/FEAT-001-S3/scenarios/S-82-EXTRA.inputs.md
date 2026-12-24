# Ten more rows, inputs only

Base: S-82's complete base records. One email per row, every index order. Statement of L and K's amount as stated.

Rows 1 to 7: L's statement 10-20, K owes 10000, bindings `b77`/1 and the earlier revision `b77/0`. Receipt R(10-10) by `b77`/1. The return's event has two interpretations: `b77`/1 reads X(10-25); `b77/0` reads the same claim but for one field:
1. `kind` failed. 2. `dateMeaning` sent. 3. cents 5000. 4. amount meaning scheduled. 5. amount currency `unsupported`. 6. one more identifier `{funding, 4242}`. 7. `scheduleId S1`.

Rows 8 and 9: statement 10-12, K owes 20000, and a second binding `b78` of the same bill beside `b77`. Receipt R(10-01) by `b77`/1, a second receipt R(10-08) by `b78`, X(10-25) by `b77`/1.
8. `b78` is paused. 9. `b78` is active and its `accountSuffix` is 1111, so the claims' account number 7715 rules it out.

Row 10: statement 10-12, K owes 10000. The user's entry `h0` (10000, paidOn 10-10, intent settled) stands on K, and a failed overlay marks it failed on 10-20. An email whose signature failed (verdict `mismatch`) holds the receipt R(10-10) alone, read 10-26.

For each: the ends that matter, whether the email is a lone pair and why, each claim's rule and outcome, the card's kind, actions, reason and what it names, what is recorded or ended, and K's remaining, settled and counted.
