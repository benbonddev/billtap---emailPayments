Neutral missions found outside this group:

- Establish, once the S6 application layer exists in `src/`, the order of every array it passes to `decide` and `displace`. Record where `EngineState.reportedFailures` is built, and the order of its entries.
- Establish which record writes a `put_overlay` change produces in the store (new record, replacement, or removal of the earlier overlay of the same payment), and which writer sets an `Overlay`'s `amountCents` or `effectiveDate`.
- Establish what the evidence seam emits for the order of claims within one interpretation and one event, where a `failed` and a `returned` claim can both appear.
- Establish how `displace` proposals (no `inputs`) are stored as `Decision` records and where their cards' `amountCents`, `paidOn`, `verified`, `attempts` and `options` are kept.
