# Follow-up missions

Neutral questions that came up and were not in this round's scope, or could not be answered from this tree.

1. **B (contract).** How `events`, `eventIndex` and interpretations are to be produced from one email: which claims share an event, what order the events take, and whether one email can give two events for one payment. The design line is `08_HANDOFF.md:195`; no parser is in this tree.
2. **B (contract).** What the designed `act` checks against the engine's state when a card is answered after a later email was decided with no changes (a kept receipt, a silent or alert-only return). `act` is not built.
3. **B (contract).** How the caller is to derive `reportedFailures` from stored `Observation`, `Claim` and `Decision` records (`types.ts:61-69`), including the 35-day limit, and whether every condition listed there can be read back from those records.
4. **J (other deciders).** Whether any design rule outside the engine (copy detection, DD-27 linking, displacement) treats a kept or ignored receipt as evidence that a payment stands.
