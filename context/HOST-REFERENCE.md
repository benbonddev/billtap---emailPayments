# BillTap host reference

## Source and permission

- Repository: [benbonddev/BillTap](https://github.com/benbonddev/BillTap).
- Branch requested by the owner: `claude_system`.
- Existing branch resolved during setup: [`claud_system`](https://github.com/benbonddev/BillTap/tree/claud_system). GitHub returned no branch named `claude_system`; the branch list identified this spelling.
- Pinned reference commit: [`e7a512b0aaf8094ba3b731859a12f80146a06fd5`](https://github.com/benbonddev/BillTap/commit/e7a512b0aaf8094ba3b731859a12f80146a06fd5).
- Permission: designers and developers may inspect contracts and implementation; modifications to BillTap are outside this session's scope and are the owner's later Phase 2.

Use the pinned commit for reproducible research. If a later gate needs newer host evidence, resolve the named branch again, record the commit actually examined, and update the dependency deliberately. A branch name alone is not a research citation.

## What has and has not been established

Setup verified repository access, the branch and commit, and the existence of [`src/services-v2/services/billPaymentLifecycle.ts`](https://github.com/benbonddev/BillTap/blob/e7a512b0aaf8094ba3b731859a12f80146a06fd5/src/services-v2/services/billPaymentLifecycle.ts). Only its opening imports were inspected as an access/path check. Its behavior and the remaining file claims from the design have not yet been investigated. Their detailed verification is feature-design work.

The original integration document names files and historical line numbers without pinning its source revision. Treat these as research leads, not current behavioral proof.

## Host contracts the design requires

`07-BillTap-App-Integration.md` specifies the host's `listOccurrences`, `guardedCommit` and `recordUserPayment` contracts, and one shared suite for a fake host and a real host adapter. The presence of similarly named code is not evidence that those complete contracts are already satisfied.

Research the relevant obligation reconstruction, write locks, payment lifecycle, debt replay, reminder revision handling and data residency at the recorded commit. Preserve each confirmed behavior separately from the enhancements BillTap must implement later. Module fakes should explicitly model required contracts and distinguish unverified assumptions.

## Research entry points from the supplied design

- `src/services-v2/services/billCurrentObligations.ts`
- `src/services-v2/services/billService.ts`
- `src/services-v2/services/billPaymentLifecycle.ts`
- `src/domain/bills/currentSettlement.ts`
- `src/domain/bills/debtInterestReplay.ts`
- `src/notifications/sources/billsSource.ts`
- `src/notifications/reminderRuntime.ts`
- `src/notifications/reconciler.ts`
- `src/notifications/engine/compile.ts`
- `src/services/brain/cache/invalidationRules.ts`

Except for the payment-lifecycle path noted above, these paths are normalized research leads from the design, not paths verified by setup. Locate their current equivalents before citing them. Do not copy the BillTap source into this repository as a snapshot; cite pinned source and preserve concise contract evidence instead.
