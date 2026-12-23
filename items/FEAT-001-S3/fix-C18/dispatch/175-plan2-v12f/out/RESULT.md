verdict: partial

Partial: G1.1, G1.2, G1.3, G1.4, G2.3. Answered: G1.5, G2.1, G2.2, G2.4, G3.1, G3.2, F1, F2 (stated absences and unbuilt parts are marked in the report).

Source read: `baa5d7c9a2d40520cb320217923307745d285579`. Detail and evidence are in `REPORT.md`.

## Summary
- No application layer exists: nothing supplies `reportedFailures` or `sentAt`, creates `manual` attempts or pending payments, or applies a card answer.
- The engine applies no age limit to reported failures.
- A host read missing a needed occurrence changes the outcome without an error.
- Notice results can depend on arrival order.
- The design does not state the date a user's card answer writes, or a transition for several card shapes.

## Requests for further work
- State the date and `dateMeaning` a producer writes for failed, returned and cancelled claims, including two-date emails.
- State the canceled-occurrence and date-filter rules for `listOccurrences`, and check BillTap's behavior.
- Resolve the watch-read reach difference between `H:415-416` and `S07:340`.
- Name the source records, "no known payment" test, verification requirement and age reference for `reportedFailures`.
- State the `act` transition and written date for each card shape.
- Name the supplier and value of `Decision.rulesVersion`.
- Establish which sent time an attempt should hold after a restating notice.
- Establish whether text order of overlay IDs may stand for "latest".
