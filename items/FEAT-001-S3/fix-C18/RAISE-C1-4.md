# RAISE-C1-4

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Risk Register
- Position: item 4 of the review

Verbatim:

### M4. Slice 1, C18-1b: the expected figure does not prove the moved ended row is read (MED, contract-tightening · minor-local · area: Slice 1 / acceptance C18-1b)
- **Finding.** Verified: on a cycle with no expected amount and no balance figure, an ended email row changes `remainingCents` only through `billtapSide`'s `stillSettles` (`combine.ts:249-261`), and only when the user's entry has settlement intent `settled`.
  - If C18-1b's $40 entry is `partial` (the design does not pin it), the successor reads 6000 whether or not the ended row moved.
  - If the entry is `settled`, the unfixed engine reads 0 on the successor. That is the false "paid" this case exists to catch.
  - The figure also assumes the host's successor occurrence lists the user's $40 entry. That is host lineage behaviour (H-03) the design does not state.
- **Why it matters.** C18-1b is the stated closure for F1's expanded truth ("a key whose only email state is an ended payment is never moved"). As written, only "the plan holds one move" is proven.
- **What the evidence requires.**
  - Pin the entry's intent as `settled`. The expected figure 6000 then differs from the unfixed 0. Derivation: owed 10000 − 4000; the failed email payment of Oct 17 is on or before the entry's Oct 20 date, so the entry does not settle the cycle.
  - State the host-read assumption the fixture encodes.
