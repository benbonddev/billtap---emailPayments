Neutral follow-up missions (each answerable from the roots, the design copies, or a named additional read-only reference):

1. Locate every text in `context/` and the three design copies that states how stored `Decision.inputs` and `changes` carry record ids at the time S6 renames provisional ids `@N:M` to `${decisionId}:${local}`, and whether the stored context's own ids are rewritten.
2. Establish what builds `BindingRevisionView` for `EngineState.bindings`: the mapping from a stored `BillEmailBinding` (`id`, `revision`) to (`bindingId`, `revision`), and what is guaranteed about the uniqueness of that pair.
3. Reproduce, in a disposable copy, the `left` path of `decide` (`decide.ts:127-133`): an event whose re-resolution gains a unit absent from the provisional list. Record the resulting order and state seen.
4. Search `context/specs/` (especially 03 and 07) for any rule that orders claims of equal rank in one interpretation, orders two amounts of one meaning, or says which of statement balance and `due` a statement stands for, and record each citation or its absence.
5. Establish who writes `Overlay.amountCents` and `Overlay.effectiveDate` (07 exercise 37 "Update"), under which constraints, and whether any text limits the number of overlays per `paymentId`.
6. With BillTap as the read-only reference named in `context/HOST-REFERENCE.md`, establish whether host bill ids, occurrence keys, `dueDate` and payment ids are unique in a read, and whether `replaces` can name one cycle from two occurrences.
7. Enumerate for the supplied `reportedFailures` which order S6 is specified to supply, if any, and what bounds its size.
