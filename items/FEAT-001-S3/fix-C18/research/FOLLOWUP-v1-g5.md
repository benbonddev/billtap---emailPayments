# FOLLOWUP

Neutral missions found outside group 5 or not settleable from the given roots.

### F1 · C · assumption: what BillTap lists on a re-keyed occurrence
**Directive.** In the BillTap repository at the pinned reference commit named in `context/HOST-REFERENCE.md`
(`e7a512b0aaf8094ba3b731859a12f80146a06fd5`), establish, for a bill whose anchor or frequency was edited so that an upcoming
occurrence's identifier changed, which payments, attempts, reconciliation facts, deferrals and fingerprints the occurrence
reader (`billCurrentObligations.ts` and the files it calls) lists under the new identifier, which it lists under any
identifier that remains, and whether the old identifier is ever listed again.
**Sufficient evidence.** Per item: exists under the new identifier / under the old / both / neither, with `path:line`, and the
tests that exercise it.

### F2 · J · other deciders: is a user entry "held" by an email payment
**Directive.** Find every site in `src/engine/` that decides whether an accepted email payment is held by, linked to, or
excluded from pairing with a BillTap payment, however named (`heldByBilltap`, `emailHeldByBilltap`, `pairOf`, `pairedTo`,
`linkedTo`, `notLinkableTo`, `entryEnded`), and the inputs each reads (host payments, overlays, `PendingManualPayment`,
`PaymentAttempt.linkedPaymentId`).
**Sufficient evidence.** Each site with its test; whether the sites agree for every input the records accept.

### F3 · A · path trace: pending manual payment on a key the host no longer lists
**Directive.** Using the specs, `decisions/DECISIONS.md` and the design copies, and the code that exists at `f91b06b`, trace a
`PendingManualPayment` (states `saving`, `recorded`, `already_paid`, `refused`) whose `occurrence` is absent from a later host
read, from its commit to the final consumer of its `countedEmailPayments`, recording every record that names its occurrence.
**Sufficient evidence.** The path in order with `path:line`; which steps exist as code and which only as text.

### F4 · C · assumption: rulings on lineage in the workspace decision log
**Directive.** In `decisions/DECISIONS.md` and `decisions/IN-FORCE.md` of the emailPayments workspace, find every ruling that
mentions DD-09, H-03, `replaces`, displacement, or the move of cycle state, and state what each says about pending manual
payments, decisions, cards and non-live allocations of the replaced key.
**Sufficient evidence.** Verbatim passages with locations; stated / unstated per record kind.
