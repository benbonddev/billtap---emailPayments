# RAISE-C1-6

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Unverified Assumptions Still Standing
- Position: item 6 of the review

Verbatim:

- The B3 wording "each decision a store commits carrying an instant later than every instant already stored (`now.device`, `observation.sentAt`, `displace`'s `now`)" reads as if `observation.sentAt` must be monotonic. That is impossible, because it comes from the email header. Only text-comparability matters for it (`owner.ts:579`). The obligation should say which instants are monotonic before it goes to CONTRACTS.md.
