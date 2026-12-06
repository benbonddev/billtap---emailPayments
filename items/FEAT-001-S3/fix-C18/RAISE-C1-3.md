# RAISE-C1-3

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Risk Register
- Position: item 3 of the review

Verbatim:

### M3. Slice 3, C7: the picker card is outside the builder list, so the slice's own stop condition will fire (MED, contract-tightening · minor-local · area: Slice 3 / C7, `displace.ts:85-89`)
- **Finding.**
  - Verified: the `displaced_payment` card names `attempts: [{ id: attemptId }]`. Its `occurrences` are the open options only (`displace.ts:85-86`).
  - That attempt's last-held allocation is the suspended one on the displaced key, which the card does not list.
  - C7's Change says "a card's `occurrences` is the … union of … the last-held occurrence of each attempt it names", which reads as every card. But the builder list in Seams ("Cards (C7)") omits `displace.ts`, although the Seam-closure table lists it as a `CardSpec` writer.
  - Slice 3's stop condition, "A card kind not listed in Seams names a payment on another cycle: back to design", therefore fires on this card.
- **Why it matters.**
  - The plan will predictably be sent back to design.
  - Inferred, DD-23: the picker's answer acts on the suspended allocation. A later write to it, such as the payment failing and its allocation being reversed, raises the displaced key's revision (`effects.ts:115-118`). A card that does not list that key is not made stale by it.
- **What the evidence requires.** Decide one way, with the reason:
  - include the displaced key (B3 already allows listed occurrences outside the host read: "`hostFingerprints` only for those in the host read"), or
  - exempt picker cards, with a DD-23 rationale. Either way, add the card to Seams and to a C18-7 case.
