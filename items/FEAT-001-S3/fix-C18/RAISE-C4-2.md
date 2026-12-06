# RAISE-C4-2

- Source: closer (`fix-plan-review-red`), review cycle C4, on `07_CYCLES/C4.handoff.md` (response verbatim in
  `07_CYCLES/C4.closer.md`)
- Section: Material findings
- Position: item 2 of the review

Verbatim:

**2. Medium, contract-tightening. Area: Slice 3, C7, the `askCard` `two_cycles` picker. verdict-class: minor-local**

- **Problem:** C7 sets every card's `occurrences` to the union of the unit's cycle and the last-held cycle of each attempt the card names. It exempts only `payment_row`, `earlier_open`, `past_due_after_payments` and the displacement picker. The `two_cycles` picker in `askCard` also names an attempt when a receipt places a scheduled payment that sits on no cycle.
- **Evidence (verified):**
  - `decide.ts` `askCard`: `occurrences: res.cycles`, `options` built from `res.cycles`, and `attempts` when `res.places === true`.
  - `owner.ts:395-400`: `places` happens only when every allocation of that payment is reversed.
  - Under C2, that payment's last-held allocation is therefore its most recently reversed one, on the cycle it was moved off (call it K). K need not be in `res.cycles`: `assignReceipt` offers only open cycles whose window has opened, so K drops out once it is closed or settled.
- **Consequence:**
  - Verified: the union puts K in `occurrences` while `options` leaves it out.
  - Inferred: answering the picker allocates on the chosen cycle and never touches K, so DD-23 does not need K stamped. Adding it makes a picker list a cycle it does not offer, which breaks the convention the plan itself protects for the displacement picker (C18-7e, S-62) and that `two_bills` follows (`occurrences` = the offered cycles).
  - Inferred: S6's renderer, per 07 "Two open cycles … A cycle", may show K as a choice.
- **Proposed amendment:** Add `two_cycles` (and any other pick card) to C7's exempt producers, with `occurrences` defined as its offered options. Add a negative case: a receipt places a payment whose reversed allocation sits on a closed cycle K; `occurrences` equals `options` and excludes K.
