# RAISE-C1-2

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Risk Register
- Position: item 2 of the review

Verbatim:

### M2. Slice 3, C5: when several failures fit a receipt, the resolution's shape is unstated and C18-5a's "naming both" cannot be observed (MED, contract-tightening · needs-investigation · area: Slice 3 / `resolveReceived` steps 1, 3, 3b)
- **Finding.**
  - Verified: `CardSpec` stays the same shape (`types.ts:225-241`). It can name attempts (`RecordRef`), the user's entries (`PaymentId`) or options.
  - A reported failure (`ReportedFailure`, `types.ts:71`) is a stored claim with neither kind of id. Step 3b returns `attemptIds: []` today (`owner.ts:476`).
  - So C18-5a's observation ("asks (`receipt_after_return`) naming both") has no field a test could assert without a shape change, and the design forbids one.
  - Also: C5 says "several resolve naming all" but, unlike C6, does not state the owner or occurrence. Today step 3 resolves through `at(failed, …)`, which returns `owner: existing(failed)` on that attempt's cycle (`owner.ts:408-416`). With two failed attempts on different cycles, the recorded `OwnerResolution` and the decision's `occurrence` are left to the implementer.
- **Why it matters.**
  - The persisted owner and the replay facts are observable contracts.
  - An acceptance observation nothing can prove is a ship criterion that proves nothing.
  - Inferred: the union of steps 3 and 3b can count one failure twice when this email's own failure claim already tied to an attempt. `reportedFailuresOf` includes `cand.claims` (`owner.ts:307-312`). The relation outcome is unchanged, but any count-based "several" test is affected.
- **What the evidence requires.**
  - State C5's owner and occurrence for several fitting failures, as C6 does.
  - Restate C18-5a in fields `CardSpec` carries: outcome R9.ask with relation `failed_after` in both orders, and `attempts` naming the failed attempts present.
  - If reported failures must be named, that is a shape change and an S6 obligation, and it needs a decision.
  - Say whether a reported failure that is the same claim as a step-3 attempt's failure is counted once.
