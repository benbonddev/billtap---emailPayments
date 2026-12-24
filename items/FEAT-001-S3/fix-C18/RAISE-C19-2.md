# C19-2

### 2. Medium (contract-tightening): C10e's same-email case does not give "the unverified question it would have had alone"
- **Area:** Slice 4, C10e, `resolveReceived` and `askCard`
- **verdict-class:** minor-local

**Verified in source:**
- When only a claim of the same email reports the failure, `resolveReceived` returns at `owner.ts:515-519`, before entries (`:528-556`) and placement (`:560-569`). It never works out several open cycles, an early payment, or a payment already on the cycle.
- C10e says the resolver "passes the difference in memory" and `askCard` gains one case. The same-email receipt then falls through to the amount-based cards (`decide.ts:941-960`), which know none of that.

**Example (inferred, not executed):**
- October owes $200 and holds an accepted $100 of Oct 1. An email with a failed signature carries a $100 receipt of Oct 10 and its return of Oct 20.
- Read alone, the receipt gets `another_payment_email`, naming the Oct 1 payment, with "same payment" or "separate payment".
- As described, it gets the plain `ask` card with `record` and `reject`, naming nothing. A tap on Record can count one payment twice, against 03:34 ("same payment, or a second one?").
- Two open cycles lose the `two_cycles` picker the same way, and an early payment loses its card.

**Proof gap:** 10z4 (13) tests only October owing exactly $100 with nothing else on it, where the two cards coincide.

**Smallest amendment (proposed):**
- State that for a `mismatch` receipt tied only by claims of its own email, the owner, relation and card come from resolving the receipt with those claims set aside.
- Add two rows to 10z4 (13): one with another accepted payment on the cycle, one with two open cycles.
