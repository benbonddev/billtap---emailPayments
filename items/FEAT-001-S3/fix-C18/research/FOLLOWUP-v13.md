# Follow-up missions

Outside this group (the code read does not contain the answer):

1. From the governing design references and record definitions, identify which component supplies `EngineState.reportedFailures`, from which stored records, for which claim dispositions, and for how long. Source at `baa5d7c`: it is read at `engine/owner.ts:312` and `engine/decide.ts:348`, described at `engine/types.ts:61-67`, and produced nowhere.
2. From the governing design references, identify the specified consumer of `DecisionProposal` (`changes`, `effects`, `cards`, `inputs`) and of card answers (`app/types.ts:183-194`), including what each consumer reads from a stored decision about the other claims of the same email.
