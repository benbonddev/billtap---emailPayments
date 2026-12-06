# RAISE-C1-7

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Unverified Assumptions Still Standing
- Position: item 7 of the review

Verbatim:

- The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` is keyed by occurrence and read by `cycleFacts`' `manualPayments` (`combine.ts:377-380`, DD-34 `notLinkableTo`), but it stays on the replaced key.
  - Inferred: if the host carries the recorded payment to the successor, the pairing exclusion is lost there. An email payment could then pair with the user's recorded payment, count once and leave a false "owed". That is the safe direction, and it is rare.
  - It is not named in T-X2. Check against host lineage, H-03.
