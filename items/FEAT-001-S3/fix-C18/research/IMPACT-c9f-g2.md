# M03-F1 — external card/action consumers

Revision read: application Git HEAD `7fede5571de0c24d696acc5c96f7fd839d2dc526`, verified with `git rev-parse HEAD`.

Isolation: procedural. Reads were confined to this dispatch's `in/`, the dispatched skill and its dependencies, the registered worker policy, and the permitted application `src/` and `context/`. No source was modified; no code was executed. No external repository or forbidden implementation was inspected.

All `src/…` and `context/…` citations below are relative to `/workspace/scratch/628c0886f810/emailpayments-resume-src`.

## Answer and reach

**M03-F1 is partial / trail cold at the application boundary.** The mounted application explicitly identifies `src/app/types.ts` as declarations only and assigns the behaving application layer to S6 (`src/app/types.ts:1`). `EmailPaymentsCore.act`, `cycleViews`, `billStatus`, `reminderPlans`, `attention`, and `monitoringEvents` are interface members (`src/app/types.ts:183`). `BillTapEmailHost.recordUserPayment` is likewise an interface member (`src/ports/host.ts:84`). The source searches described under Coverage found no implementation of those methods, no production caller of them, and no code mapping `CardSpec` into stored/public cards.

This is **enumerated** for the finite mounted `src/` file population, and **unresolved** for external application/host behavior. It does not establish that another revision, the external reference repository, a deployed application, or an unmounted implementation lacks them. The dispatch context registers BillTap only as an unmounted read-only reference and forbids inspecting its earlier email-payments implementation and tests. No inference about that implementation is made.

The trace below records the available boundary values and a few upstream producer cases that disconfirm an assumption that occurrences or payment choices always have one member. It cannot establish displayed results or committed BillTap financial records from user actions.

## Available path, in order

### 1. Engine output is a proposal, including separate identity/choice channels

`DecisionProposal` carries nullable top-level `billId` and `occurrence`, an `owner`, separate `candidates`, `changes`, `effects`, `cards`, and replay `inputs` (`src/engine/types.ts:282`). Its `candidates` elements contain a binding ID/revision and occurrence; its cards are `CardSpec[]` (`src/engine/types.ts:291`). `CardSpec` contains required bill IDs, occurrence array and action-kind array; optional amount/date; verified/priority/wording; and optional `attempts`, `payments`, and per-card `{billId, occurrence}` `options` (`src/engine/types.ts:225`). An attempt reference can be a stored `{id}` or a `{local, proposal?}` reference to a newly created record (`src/engine/types.ts:103`).

These are different shapes: `owner.kind === 'candidates'` uses binding ID/revision plus occurrence, while per-card options use bill ID plus occurrence. The owner schema also admits existing-attempt, single-owner, and none variants (`src/records/records.ts:63`). `decideUnit` copies the built changes/effects/cards into a returned proposal and constructs proposal candidates from several owners or a single resolution with multiple cycles (`src/engine/decide.ts:565`). `ownerResolutionOf` separately constructs candidate owner options and can return `none` when a past-due previous cycle is unavailable (`src/engine/decide.ts:615`).

Observed return-state change: fresh empty arrays in `buildProposal` become the selected proposal's changes/effects/cards, then become fields of the returned proposal; the immediate observer is the engine caller (`src/engine/decide.ts:634`, `src/engine/decide.ts:575`). This is not a storage commit.

### 2. Producer branches expose empty, single, and multiple choices

| Case read | Exact available output | Reach |
| --- | --- | --- |
| Single-owner Reconcile | `which_payment_failed`; occurrences `[occ ?? res.occurrence]`; actions `['didnt_go_through','reject']`; attempts use resolved attempts if present or if host payment IDs are defined, otherwise accepted email payments on the occurrence; host payment IDs use resolved IDs, otherwise the occurrence's entries when no attempt is resolved; emits medium `payment_needs_review` (`src/engine/decide.ts:668`). | Observed producer; action consumption unresolved. |
| Single-owner Review | `failure_unverified`; occurrences `[]` for null occurrence, otherwise `[occ]`; actions `['didnt_go_through','did_pay']`; attempt refs are mapped resolved IDs; `payments` prioritizes `paymentId`, then `paymentIds`; emits medium `payment_needs_review` (`src/engine/decide.ts:677`). | Observed producer, including an explicit empty-occurrence branch. |
| Several owners | Per-card options flatten each resolution's cycles or single occurrence; bill IDs are deduplicated, while occurrences are mapped directly from options. Ask produces `two_bills` with `['pick','reject']`; Review/Reconcile produce failure/which-payment cards with their corresponding action kinds and options. There is no deduplication of the occurrence array in this construction (`src/engine/decide.ts:726`). | Derived for this construction; coincident occurrence consumption unresolved. |
| One owner, multiple cycles | `two_cycles`; occurrences `res.cycles`; matching per-card options; `['pick','reject']`; attempt refs only when `res.places === true` (`src/engine/decide.ts:835`). | Observed producer; picker validation unresolved. |
| Known-payment Ask | `another_payment_email` with `['same_payment','separate_payment']` and resolved attempt refs; a differing host entry instead gets `receipt_differs` with `['update_entry','separate_payment','reject']`. The shared card base carries host payment ID(s), prioritizing the single ID (`src/engine/decide.ts:822`). | Observed producer; action effects unresolved. |
| New Auto payment row | Proposal changes create accepted reported attempt local 0 and allocate it; card is `payment_row`, occurrences `[res.occurrence]`, `['undo','remove']`, attempts `[{local:0}]`; silent `payment_confirmed` effect (`src/engine/decide.ts:806`). | Observed proposal values; persisted ID resolution and undo/remove unresolved. |
| Displaced live payment | One picker per live attempt; options are all open occurrences of the bill, so the construction can yield empty options/occurrences; actions `['pick','reject']`; attempts `[{id:attemptId}]`; proposal owner is existing attempt, candidates `[]`, top-level occurrence remains displaced key (`src/engine/displace.ts:82`). | Derived producer cardinality; action behavior unresolved. |

`acceptedOn` selects accepted email-payment refs from `cycleFacts`; `entriesOn` finds the exact host occurrence key, sorts its payment IDs, and omits `payments` when empty (`src/engine/decide.ts:708`). This helper lookup is observed; it is not evidence of the lookup order inside `act`.

For displacement, before/after proposal values are explicit: each live allocation gets a `suspend_allocation` change; the first payment's proposal also ends the hold and marks the old occurrence displaced; each proposal includes its newly built picker (`src/engine/displace.ts:87`). A successor path instead returns reallocation/move-cycle-state changes and no picker for that cycle (`src/engine/displace.ts:63`). These are returned changes observed by the caller, not executed application writes.

### 3. Stored/public card mapping is missing

The stored `Card` schema declares `id`, kind, decision ID/revision, bill IDs, occurrences, cycle-revision and host-fingerprint maps, optional attempt/binding revisions, action kinds, state (`open|answered|stale`), and wording (`src/records/records.ts:153`). Its declared fields do not include `attempts`, `payments`, `options`, amount/date, verified, priority, or link. The public `Card` interface has token, kind, bill IDs, occurrences, action kinds, optional amount/date, verified, link, priority, and wording, but no attempt IDs, host payment IDs, or options (`src/app/types.ts:43`). `CardToken` is a string alias documented as a Card record ID; both host and email payment references are also string aliases (`src/core/types.ts:14`).

**Unresolved:** where and how the omitted fields are recovered, where local attempt references become IDs, how owner options versus proposal candidates versus card options are chosen, how a payment-reference string is distinguished, and how any of these are checked for membership or staleness. The field shapes alone do not answer these questions.

The generic store has a stamping hook, not the mapping implementation. After raising cycle and attempt revisions, the kernel invokes its supplied finalizer, then commits all writes (`src/store/kernel.ts:500`). During finalization it permits stamping cards written by the commit or changing an open card to stale; it rejects creation or semantic changes to a card (`src/store/kernel.ts:313`). The actual application finalizer deciding which revisions/fingerprints to stamp is unresolved. Thus the exact action validation order and stale-card replacement rules cannot be derived from the generic restrictions.

### 4. Action and host boundary values are declared

`pick` requires an occurrence; `didnt_go_through` has an optional host/email payment ref; `same_payment`, `separate_payment`, `update_entry`, undo and remove carry only a kind; `i_paid` has optional amount/date/paidInFull (`src/app/types.ts:20`). `ActResult` admits applied/already_applied with bill IDs, saving with bill IDs, stale with reason (`decision_changed|cycle_changed|sender_changed`) and current Card/null, or refused with a host refusal plus `above_billtap_amount|settlement_required` (`src/app/types.ts:58`). These are accepted TypeScript shapes, not observed runtime branches.

`RecordUserPaymentRequest` requires operation ID, occurrence, amount, paidOn, paidAt, time zone, settlement intent (`partial|settled`) and expected fingerprint (`src/ports/host.ts:62`). Its result is applied/already_applied with payment ID, already_paid, or refused with reason (`src/ports/host.ts:74`). Refusals are `target_changed|bill_changed|debt_reconciliation_required|account_changed|conflict|withdrawn_in_billtap|needs_reconciliation|amount_rejected|other` (`src/ports/host.ts:58`). A pending-manual-payment record schema can store saving/recorded/already_paid/refused, counted email refs, settlement intent, expected fingerprint, and optional result (`src/records/records.ts:127`). No caller in the searched source turns a card action into that record or host request.

**Unresolved:** lookup and validation order, preconditions, retries/resumption, refusal behavior, pending-card changes, actual host commits, host payment-history changes, undo/remove consequences, and whether any empty/single/multiple/coincident/historical/unresolvable occurrence is accepted, refused, or made stale.

### 5. Projection declarations stop before display/notification consumers

`cycleViews` declares a map of boxed cycle views; those views have email rows (including card token), overlays, toCheck, expected/balance/closure/scheduled fields, optional pendingUserPayment, revision, needsPlacing, manualPayments and withdrawnPayments (`src/app/types.ts:66`, `src/app/types.ts:189`). `billStatus` declares boxed cards and settings/status notes (`src/app/types.ts:105`). Reminder plans declare normal/hold/receipt/not_checked_yet variants; `reminderPlans` adds revision and host fingerprint to each returned value (`src/app/types.ts:113`, `src/app/types.ts:191`). Attention declares Card plus notify, and monitoring declares effect ID, sequence, kind, priority, bill ID, optional occurrence and time (`src/app/types.ts:119`, `src/app/types.ts:131`).

The available `cycleFacts` is explicitly the records-to-arithmetic mapping to which S6 adds cards and links (`src/engine/combine.ts:281`). The test fixture's `toView` creates placeholder `card-${ref}` tokens and null links/undo deadlines; its comment calls those placeholders opaque to the arithmetic (`src/engine/__tests__/fixturesB.ts:134`). That fixture disconfirms treating an engine combined-view test as evidence of a working public projection, token, screen, or action pipeline.

No display, reminder-delivery, attention-notification or monitoring-subscriber implementation was found by the finite searches. No displayed wording, financial record, revision comparison at delivery, or notification action can therefore be stated as built behavior.

## Tests and disconfirming cases read

- A twin-binding receipt test asserts two owner options/candidates, empty changes/effects, and a `two_bills` picker with both occurrence keys (`src/engine/__tests__/decideOwners.test.ts:43`). This pins proposal behavior, not `pick` execution.
- The unverified-return test asserts Review, existing-attempt owner, empty changes, medium review effect, and failure card action kinds (`src/engine/__tests__/decideCorrections.test.ts:117`).
- The mismatched-amount return test asserts Reconcile, no changes, medium review effect, a which-payment card and `attempts:[{id:'att-1'}]` (`src/engine/__tests__/decideCorrections.test.ts:237`).
- Combined-remaining tests assert `another_payment_email` and `receipt_differs` Ask cards (`src/engine/__tests__/matching.test.ts:212`). They do not call the public action methods.
- The public-view-shaped test adapter explicitly uses placeholder card tokens and links (`src/engine/__tests__/fixturesB.ts:134`). It cannot close the missing projection boundary.

No tests were executed: the missing implementation, rather than an executable failure in the available code, prevents the requested end-to-end observation.

## Contradictions and surprises

No contradiction was established between implemented public behavior and an authority, because that behavior is not present in the readable source. The declaration-only comment is consistent with the source search (`src/app/types.ts:1`).

What surprised me: all three identity/choice channels exist upstream (owner options, proposal candidates, per-card options), while both stored and public Card shapes omit per-card options and payment/attempt lists (`src/engine/types.ts:225`, `src/engine/types.ts:282`, `src/records/records.ts:153`, `src/app/types.ts:43`). This is a boundary observation; it does not establish whether an absent consumer reconstructs them correctly or incorrectly.

## Coverage line

Enumerated all files returned by `rg --files` under permitted application `src/` and `context/`. Three distinct searches for the absent continuation were completed: (1) identifier search across both roots for `EmailPaymentsCore`, `cycleViews`, `billStatus`, `attention`, `BillTapEmailHost`, `recordUserPayment`, `CardSpec`, `DecisionProposal` and action names; (2) behavior/call-site search across `src/` for method invocations, method/function/class definitions, imports from app, and Card/PendingManualPayment writes; (3) structural filename/registration search across the complete `src/` inventory for app, host, projection, reminder, attention, monitoring, adapter, screen, notification, paymentLifecycle and index files. Hits resolved to declarations, pure engine paths, generic store facilities, or test helpers; no application/host implementation was found.

Read `src/app/types.ts`, `src/ports/host.ts`, relevant `src/core/types.ts` aliases, `src/engine/types.ts` proposal/card/reference sections, the complete engine barrel, proposal/card branches at `src/engine/decide.ts:550`, `:634`, `:708`, `:726`, `:806`, `:822`, `:995`, displacement through `src/engine/displace.ts:115`, cycle-fact boundary at `src/engine/combine.ts:281`, record schemas through Card, the store port and kernel finalizer sections, memory backend, and the cited test sections. Read `context/CONTRACTS.md` only as contextual prose, not behavioral proof. No history query, generated artifact, external repository, prior report, design, or forbidden source was read.

## Cross-mission discoveries

There is one mission in this group. The distinct upstream identity/choice channels and the test-only placeholder projection are discoveries within M03-F1, not independently closed consumer paths.

## Partial/trail-cold remainder

M03-F1 remains partial. The decisive next observation is read access, at a named revision and permitted paths, to the actual CardSpec-to-card mapper, application action/projection/finalizer implementation, public display/notification consumers, and host adapter/manual-payment lifecycle plus their tests. That would permit tracing the declared values through actual validation, stamping, commits and final observations. Until then every requested occurrence-cardinality, historical/unresolvable, stale/refusal, reminder/monitoring and financial-commit conclusion downstream of the mapping remains open.
