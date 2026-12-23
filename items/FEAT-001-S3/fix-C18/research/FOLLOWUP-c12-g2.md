# Follow-up missions

Neutral questions met while answering M06–M11 that sit outside the group. Paths are under `src/`.

## F1 · Scheduled payments with no live allocation (D)
Find every operation that can leave a `scheduled` attempt with no unreversed allocation, and what each later reader of attempts, allocations, balances and holds shows for it. Starting point: `scheduledChanges` in `engine/decide.ts:953-991`, where `reverse_allocation` is emitted for a reschedule whether or not a new `allocate` follows.

## F2 · Which sender an attempt belongs to (J)
Find every site that reads `PaymentAttempt.bindingRevision` or otherwise decides which binding recorded a payment (engine, displacement, records, store). For each, state what it returns when one bill has several bindings. `records/records.ts:112-118` holds a revision and no binding id.

## F3 · Holds on a cycle whose user entry an email confirms (D)
Establish which holds or backup reminders can exist on a cycle when `R9.user_payment` applies (`engine/decide.ts:862-868`), and every operation that ends them.

## F4 · Interpretations allowed in one event (C)
Establish whether the ingest contract (`context/specs/`, the C6 handoff) allows one event to carry interpretations of different bindings, or of two revisions of one binding, and which producer would build them.
