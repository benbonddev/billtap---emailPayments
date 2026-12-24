# C15-2

### 2. Medium (contract-tightening): condition (i) misstates "Same payment" when two receipts share a confirmation number
**Area:** Slice 4, C10d condition (i). **verdict-class:** minor-local

**Problem.** (i) requires fitted receipts to be within 5 days of each other **and** have no conflicting numbers, citing 03 "Same payment". The spec makes "Same confirmation number" enough by itself; the 5-day test is a separate alternative (`03-Decisions-and-scheduling.md:28`, verified). The resolver also matches numbers with no date limit (`owner.ts:473-485`).

**Failing case.** One email, October owing 10000, November's statement Oct 12:
- $100 receipts of Oct 1 and Oct 8, both numbered C1, and an unnumbered $100 return of Oct 25.
- (i) reads two payments because they are 7 days apart, so the ordinary ends (Oct 15 and Oct 22) apply.
- The return alerts, the first receipt is recorded, the second attaches by number, and October shows 0 owed.
- In separate emails, receipts first or return first, October owes 10000.

This breaks the one-email equality that C10d and 10z promise. I rate it Medium because the alert is still shown.

**Amendment (proposed).** Define "one payment" in (i) as: the same confirmation number, **or** within 5 days with no conflicting numbers. Use the same definition in finding 1 (a). Add this case to 10z4.
