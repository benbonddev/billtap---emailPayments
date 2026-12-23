# Follow-up missions (neutral)

1. **Host payment identity (B).** Establish what the host guarantees about `HostOccurrence.payments[].paymentId` across edit, delete, undo, and movement between occurrences, and whether one ID can appear on two occurrences. Start: `src/ports/host.ts`; the host's source is not in the pinned root.
2. **Change-to-store mapping (B, H).** When an application layer exists, establish how `put_overlay` replacement, provisional IDs, decision `contentDigest` and retried runs become store writes. Start: `src/engine/state.ts`, `src/store/port.ts`. Nothing to trace at this revision.
3. **Payments held only on absent occurrences (A).** Trace every reader that could show or act on an attempt whose allocations are all on an occurrence the host read no longer lists, including ended and suspended ones. Start: `src/engine/combine.ts` `cycleFacts`, `src/engine/displace.ts`.
