# RAISE-C1-9

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Edge Cases & Failure Modes Not Covered
- Position: item 9 of the review

Verbatim:

- C10's not-settled branch says nothing about a `nothing_due` closure already on the statement's own cycle from an older $0.00 statement. The new $0.00 assertion would sit under a closure that `combineFacts` step 3 reads first (`combine.ts:139-144`). I found this reachable only through a contrived path (a payment after the first statement's date, failing after the second's, with the failure decided as "covered"). It changes nothing from today. Noted, not filed.
